package com.fastball.domain.booking.service;

import com.fastball.domain.booking.dto.response.BookingAggregate;
import com.fastball.domain.booking.dto.response.BookingSummaryResponse;
import com.fastball.domain.booking.dto.response.SectionSeatResponse;
import com.fastball.domain.booking.dto.response.ZoneSummaryResponse;
import com.fastball.domain.booking.entity.Booking;
import com.fastball.domain.booking.entity.BookingSeat;
import com.fastball.domain.booking.entity.GameSeat;
import com.fastball.domain.booking.entity.enums.BookingStatus;
import com.fastball.domain.booking.entity.enums.SeatStatus;
import com.fastball.domain.booking.infra.SeatLockManager;
import com.fastball.domain.booking.repository.BookingRepository;
import com.fastball.domain.booking.repository.BookingSeatRepository;
import com.fastball.domain.booking.repository.GameSeatRepository;
import com.fastball.domain.game.entity.Game;
import com.fastball.domain.game.repository.GameRepository;
import com.fastball.domain.member.entity.Member;
import com.fastball.domain.member.repository.MemberRepository;
import com.fastball.domain.ticket.entity.Ticket;
import com.fastball.domain.ticket.repository.TicketRepository;
import com.fastball.global.error.BusinessException;
import com.fastball.global.error.ErrorCode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.TimeUnit;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class BookingService {

    private static final int MAX_SEATS_PER_BOOKING = 4;
    private static final String BOOKING_EXPIRE_KEY_PREFIX = "booking:expire:";
    private static final long BOOKING_HOLD_TTL_MINUTES = 2L;

    @Qualifier("stringRedisTemplate")
    private final RedisTemplate<String, String> redisTemplate;
    private final MemberRepository memberRepository;
    private final GameRepository gameRepository;
    private final GameSeatRepository gameSeatRepository;
    private final BookingRepository bookingRepository;
    private final BookingSeatRepository bookingSeatRepository;
    private final TicketRepository ticketRepository;
    private final SeatLockManager seatLockManager;
    private final QueueService queueService;

    // 대기열 입장 완료 사용자에게만 구역별 좌석 요약을 제공
    @Transactional(readOnly = true)
    public List<ZoneSummaryResponse> getZoneSummaries(Long gameId, Long memberId) {
        if (gameId == null) {
            throw new BusinessException(ErrorCode.INVALID_INPUT_VALUE, "gameId는 필수입니다.");
        }
        // 직링크로 우회 진입하는 경우를 서버에서 차단
        queueService.validateActiveOrThrow(gameId, memberId);
        return gameRepository.getSectionSummaries(gameId);
    }

    // 대기열 입장 완료 사용자에게만 구역 좌석 목록을 제공
    @Transactional(readOnly = true)
    public List<SectionSeatResponse> getZoneSeats(Long gameId, String sectionName, Long memberId) {
        if (gameId == null) {
            throw new BusinessException(ErrorCode.INVALID_INPUT_VALUE, "gameId는 필수입니다.");
        }
        if (sectionName == null || sectionName.isBlank()) {
            throw new BusinessException(ErrorCode.INVALID_INPUT_VALUE, "sectionName은 필수입니다.");
        }
        // 직링크로 우회 진입하는 경우를 서버에서 차단
        queueService.validateActiveOrThrow(gameId, memberId);
        return gameRepository.getSectionSeats(gameId, sectionName);
    }

    //좌석 선점
    @Transactional
    public Long holdSeatsWithLock(Long memberId, Long gameId, List<Long> seatIds) {
        //좌석 선택 개수 확인
        validateSeatSelection(seatIds);
        Member member = getMember(memberId);
        Game game = getGame(gameId);
        //active 권한 확인
        queueService.validateActiveOrThrow(gameId, memberId);

        //좌석 Lock 획득
        return seatLockManager.withSeatLocks(
                seatIds,
                () -> createHoldingBooking(member, game, gameId, seatIds)
        );
    }

    // 구역/수량 기준으로 좌석을 자동 배정
    @Transactional
    public Long autoHoldSeats(Long memberId, Long gameId, String zone, int count) {
        if (gameId == null) {
            throw new BusinessException(ErrorCode.INVALID_INPUT_VALUE, "gameId는 필수입니다.");
        }
        if (zone == null || zone.isBlank()) {
            throw new BusinessException(ErrorCode.INVALID_INPUT_VALUE, "zone은 필수입니다.");
        }
        if (count < 1 || count > MAX_SEATS_PER_BOOKING) {
            throw new BusinessException(ErrorCode.BUSINESS_RULE_VIOLATION, "한 번에 최대 4좌석까지만 예매할 수 있습니다.");
        }

        // 경쟁 상황에서 좌석이 바뀔 수 있어 짧게 재시도
        for (int attempt = 1; attempt <= 3; attempt++) {
            List<GameSeat> availableSeats = gameSeatRepository.findAvailableSeatsForAutoAssign(gameId, zone);
            if (availableSeats.size() < count) {
                throw new BusinessException(ErrorCode.BUSINESS_RULE_VIOLATION, "자동 배정 가능한 좌석이 부족합니다.");
            }

            List<Long> seatIds = selectSeatIdsForAutoAssign(availableSeats, count);
            if (seatIds.size() < count) {
                throw new BusinessException(ErrorCode.BUSINESS_RULE_VIOLATION, "자동 배정 가능한 좌석이 부족합니다.");
            }

            try {
                return holdSeatsWithLock(memberId, gameId, seatIds);
            } catch (BusinessException e) {
                if (e.getErrorCode() == ErrorCode.ALREADY_OCCUPIED_OR_SOLD && attempt < 3) {
                    continue;
                }
                throw e;
            }
        }

        throw new BusinessException(ErrorCode.BUSINESS_RULE_VIOLATION, "자동 배정 중 좌석이 변경되었습니다. 다시 시도해주세요.");
    }

    //결제 요약 정보
    @Transactional(readOnly = true)
    public BookingSummaryResponse getBookingSummary(Long bookingId, Long memberId) {
        BookingAggregate agg = loadHoldingBooking(bookingId, memberId);
        return BookingSummaryResponse.from(agg);
    }

    //결제 완료
    @Transactional
    public void completePayment(Long bookingId, Long memberId) {
        BookingAggregate agg = loadHoldingBooking(bookingId, memberId);
        Booking booking = agg.getBooking();
        List<BookingSeat> bookingSeats = agg.getBookingSeats();

        for (BookingSeat bs : bookingSeats) {
            GameSeat seat = bs.getGameSeat();

            if (seat.getStatus() != SeatStatus.PENDING) {
                throw new BusinessException(
                        ErrorCode.ALREADY_OCCUPIED_OR_SOLD,
                        "결제 불가능한 좌석이 포함되어 있습니다."
                );
            }

            if (!bookingId.equals(seat.getHoldingBookingId())) {
                throw new BusinessException(
                        ErrorCode.ALREADY_OCCUPIED_OR_SOLD,
                        "다른 예약이 선점한 좌석이 포함되어 있습니다."
                );
            }
        }

        for (BookingSeat bs : bookingSeats) {
            Long seatId = bs.getGameSeat().getId();
            int updated = gameSeatRepository.markSoldAtomically(seatId, bookingId);
            if (updated == 0) {
                throw new BusinessException(ErrorCode.ALREADY_OCCUPIED_OR_SOLD, "결제 불가능한 좌석이 포함되어 있습니다.");
            }
            ticketRepository.save(Ticket.create(booking, bs.getGameSeat()));
        }
        booking.markPaid(agg.getTotalPrice());
        clearExpireAndLeaveQueue(booking, memberId);
    }

    //만료처리
    @Transactional
    public void expireBookingHold(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId).orElse(null);
        if (booking == null) return;

        if (booking.getStatus() != BookingStatus.HOLDING) return;

        releaseHeldSeats(booking);
        booking.markExpired();
        clearExpireAndLeaveQueue(booking, booking.getMember().getId());
    }

    //좌석 취소
    @Transactional
    public void cancelBooking(Long bookingId, Long memberId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new BusinessException(
                        ErrorCode.ENTITY_NOT_FOUND, "예약을 찾을 수 없습니다."
                ));

        if (!booking.getMember().getId().equals(memberId)) {
            throw new BusinessException(
                    ErrorCode.HANDLE_ACCESS_DENIED, "본인 예약만 취소할 수 있습니다."
            );
        }
        queueService.validateActiveOrThrow(booking.getGame().getId(), memberId);

        if (booking.getStatus() != BookingStatus.HOLDING) {
            throw new BusinessException(
                    ErrorCode.BUSINESS_RULE_VIOLATION, "선점 중인 예약만 취소할 수 있습니다."
            );
        }

        releaseHeldSeats(booking);
        booking.markCancelled();
        clearExpireAndLeaveQueue(booking, memberId);
    }

    //결제 실패
    @Transactional
    public void markPaymentFailed(Long bookingId, Long memberId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new BusinessException(
                        ErrorCode.ENTITY_NOT_FOUND, "예약을 찾을 수 없습니다."
                ));

        if (!booking.getMember().getId().equals(memberId)) {
            throw new BusinessException(
                    ErrorCode.HANDLE_ACCESS_DENIED, "본인 예약만 처리할 수 있습니다."
            );
        }
        queueService.validateActiveOrThrow(booking.getGame().getId(), memberId);

        if (booking.getStatus() != BookingStatus.HOLDING) {
            throw new BusinessException(
                    ErrorCode.BUSINESS_RULE_VIOLATION, "처리 가능한 예약 상태가 아닙니다."
            );
        }

        releaseHeldSeats(booking);
        booking.markFailed();
        clearExpireAndLeaveQueue(booking, memberId);
    }

    /*내부 메서드*/
    //좌석 검증 메서드
    @Transactional(readOnly = true)
    private BookingAggregate loadHoldingBooking(Long bookingId, Long memberId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new BusinessException(
                        ErrorCode.ENTITY_NOT_FOUND,
                        "예약을 찾을 수 없습니다."
                ));

        if (!booking.getMember().getId().equals(memberId)) {
            throw new BusinessException(
                    ErrorCode.HANDLE_ACCESS_DENIED,
                    "본인 예약만 접근할 수 있습니다."
            );
        }

        queueService.validateActiveOrThrow(booking.getGame().getId(), memberId);

        if (booking.getStatus() != BookingStatus.HOLDING) {
            throw new BusinessException(
                    ErrorCode.BUSINESS_RULE_VIOLATION,
                    "결제 가능한 예약 상태가 아닙니다."
            );
        }

        List<BookingSeat> bookingSeats = bookingSeatRepository.findByBookingId(bookingId);
        if (bookingSeats.isEmpty()) {
            throw new BusinessException(
                    ErrorCode.BUSINESS_RULE_VIOLATION,
                    "예약된 좌석이 없습니다."
            );
        }

        int totalPrice = bookingSeats.stream()
                .mapToInt(bs -> bs.getGameSeat().getPrice())
                .sum();

        return new BookingAggregate(booking, bookingSeats, totalPrice);
    }

    //좌석 원복
    private void releaseHeldSeats(Booking booking) {
        Long bookingId = booking.getId();
        List<BookingSeat> bookingSeats = bookingSeatRepository.findByBookingId(bookingId);
        for (BookingSeat bs : bookingSeats) {
            gameSeatRepository.releaseHoldAtomically(bs.getGameSeat().getId(), bookingId);
        }
    }
    //대기열 제거
    private void clearExpireAndLeaveQueue(Booking booking, Long memberId) {
        clearExpireKey(booking.getId());
        queueService.leaveQueue(booking.getGame().getId(), memberId);
    }

    //좌석 예매 생성
    private Long createHoldingBooking(Member member, Game game, Long gameId, List<Long> seatIds) {
        List<GameSeat> seats = loadAndValidateSeats(gameId, seatIds);
        Booking booking = bookingRepository.save(Booking.create(member, game));
        Long bookingId = booking.getId();

        applySeatHolds(seatIds, bookingId);
        saveBookingSeats(booking, seats);
        saveExpireKey(bookingId);
        return bookingId;
    }

    private void validateSeatSelection(List<Long> seatIds) {
        if (seatIds == null || seatIds.isEmpty()) {
            throw new BusinessException(ErrorCode.INVALID_INPUT_VALUE, "좌석을 1개 이상 선택해야 합니다.");
        }
        if (seatIds.size() > MAX_SEATS_PER_BOOKING) {
            throw new BusinessException(ErrorCode.BUSINESS_RULE_VIOLATION, "한 번에 최대 4좌석까지만 예매할 수 있습니다.");
        }
    }

    private Member getMember(Long memberId) {
        return memberRepository.findById(memberId)
                .orElseThrow(() -> new BusinessException(ErrorCode.ENTITY_NOT_FOUND, "회원을 찾을 수 없습니다."));
    }

    private Game getGame(Long gameId) {
        return gameRepository.findById(gameId)
                .orElseThrow(() -> new BusinessException(ErrorCode.ENTITY_NOT_FOUND, "경기를 찾을 수 없습니다."));
    }
    //좌석 여부 확인
    private List<GameSeat> loadAndValidateSeats(Long gameId, List<Long> seatIds) {
        List<GameSeat> seats = gameSeatRepository.findAllById(seatIds);
        if (seats.size() != seatIds.size()) {
            throw new BusinessException(ErrorCode.ENTITY_NOT_FOUND, "존재하지 않는 좌석이 포함되어 있습니다.");
        }
        boolean invalidGameSeat = seats.stream().anyMatch(seat -> !seat.getGame().getId().equals(gameId));
        if (invalidGameSeat) {
            throw new BusinessException(ErrorCode.BUSINESS_RULE_VIOLATION, "서로 다른 경기의 좌석은 함께 예매할 수 없습니다.");
        }
        return seats;
    }
    //선점 좌석 확인
    private void applySeatHolds(List<Long> seatIds, Long bookingId) {
        for (Long seatId : seatIds) {
            int updated = gameSeatRepository.holdAtomically(seatId, bookingId);
            if (updated == 0) {
                throw new BusinessException(ErrorCode.ALREADY_OCCUPIED_OR_SOLD, "이미 선택되었거나 판매 완료된 좌석입니다.");
            }
        }
    }
    //예매 생성
    private void saveBookingSeats(Booking booking, List<GameSeat> seats) {
        List<BookingSeat> bookingSeats = seats.stream()
                .map(seat -> BookingSeat.create(booking, seat))
                .toList();
        bookingSeatRepository.saveAll(bookingSeats);
    }

    private void saveExpireKey(Long bookingId) {
        redisTemplate.opsForValue().set(bookingExpireKey(bookingId), "HOLD", BOOKING_HOLD_TTL_MINUTES, TimeUnit.MINUTES);
    }
    //대기열키 만료 처리
    private void clearExpireKey(Long bookingId) {
        redisTemplate.delete(bookingExpireKey(bookingId));
    }
    //예약키 return
    private String bookingExpireKey(Long bookingId) {
        return BOOKING_EXPIRE_KEY_PREFIX + bookingId;
    }
    //자동 좌석 선점 로직
    private List<Long> selectSeatIdsForAutoAssign(List<GameSeat> availableSeats, int count) {
        List<GameSeat> sorted = availableSeats.stream()
                .sorted(Comparator.comparing(GameSeat::getSeatRow).thenComparing(GameSeat::getSeatNumber))
                .toList();

        //각 행으로 좌석을 정렬
        Map<String, List<GameSeat>> byRow = new LinkedHashMap<>();
        for (GameSeat seat : sorted) {
            byRow.computeIfAbsent(seat.getSeatRow(), k -> new ArrayList<>()).add(seat);
        }
        //연속 좌석을 찾는다 없으면 back
        for (List<GameSeat> rowSeats : byRow.values()) {
            List<Long> consecutive = findConsecutiveSeatIds(rowSeats, count);
            if (!consecutive.isEmpty()) {
                return consecutive;
            }
        }
        //연속 좌석이 없으면 기본 정렬을 넘겨줌
        return sorted.stream()
                .limit(count)
                .map(GameSeat::getId)
                .toList();
    }
    //연속 좌석 찾기
    private List<Long> findConsecutiveSeatIds(List<GameSeat> rowSeats, int count) {
        if (rowSeats.size() < count) {
            return List.of();
        }

        List<GameSeat> sorted = rowSeats.stream()
                .sorted(Comparator.comparingInt(GameSeat::getSeatNumber))
                .toList();

        for (int i = 0; i <= sorted.size() - count; i++) {
            boolean consecutive = true;
            for (int j = 1; j < count; j++) {
                int prev = sorted.get(i + j - 1).getSeatNumber();
                int current = sorted.get(i + j).getSeatNumber();
                if (current != prev + 1) {
                    consecutive = false;
                    break;
                }
            }
            if (consecutive) {
                return sorted.subList(i, i + count).stream()
                        .map(GameSeat::getId)
                        .toList();
            }
        }
        return List.of();
    }


}
