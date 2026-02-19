package com.fastball.domain.booking.infra;

import com.fastball.domain.booking.service.BookingService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.connection.Message;
import org.springframework.data.redis.listener.KeyExpirationEventMessageListener;
import org.springframework.data.redis.listener.RedisMessageListenerContainer;
import org.springframework.stereotype.Component;

@Slf4j
@Component
public class BookingExpirationListener extends KeyExpirationEventMessageListener {

    private final BookingService bookingService;

    public BookingExpirationListener(
            RedisMessageListenerContainer listenerContainer,
            BookingService bookingService
    ) {
        super(listenerContainer);
        this.bookingService = bookingService;
    }

    //자동 만료 처리
    @Override
    public void onMessage(Message message, byte[] pattern) {
        String expiredKey = message.toString();

        // booking:expire:{bookingId}
        if (!expiredKey.startsWith("booking:expire:")) {
            return;
        }

        try {
            Long bookingId = Long.parseLong(expiredKey.split(":")[2]);
            log.info("[BookingExpire] redis key expired. bookingId={}", bookingId);

            bookingService.expireBookingHold(bookingId);

        } catch (Exception e) {
            log.error("[BookingExpire] failed to handle expired key={}", expiredKey, e);
        }
    }
}
