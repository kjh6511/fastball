package com.fastball.global.init;

import com.fastball.domain.game.dto.request.GameCreateRequest;
import com.fastball.domain.game.repository.GameRepository;
import com.fastball.domain.game.service.GameService;
import com.fastball.domain.member.entity.Member;
import com.fastball.domain.member.entity.enums.Gender;
import com.fastball.domain.member.entity.enums.MemberStatus;
import com.fastball.domain.member.entity.enums.UserRole;
import com.fastball.domain.member.repository.MemberRepository;
import com.fastball.domain.stadium.entity.SeatPolicy;
import com.fastball.domain.stadium.entity.Stadium;
import com.fastball.domain.stadium.repository.SeatPolicyRepository;
import com.fastball.domain.stadium.repository.StadiumRepository;
import com.fastball.domain.team.entity.Team;
import com.fastball.domain.team.repository.TeamRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Component
@RequiredArgsConstructor
public class DataInit implements CommandLineRunner {

    private final MemberRepository memberRepository;
    private final PasswordEncoder passwordEncoder;

    private final StadiumRepository stadiumRepository;
    private final SeatPolicyRepository seatPolicyRepository;

    private final TeamRepository teamRepository;
    private final GameService gameService;
    private final GameRepository gameRepository;

    @Value("${file.upload.team-logo-dir:./uploads/teamLogo}")
    private String teamLogoDir;

    @Override
    @Transactional
    public void run(String... args) {
        initAdminIfNotExists();
        initStadiumsTeamsSeatPoliciesIfEmpty();
        initTestMembersIfEmpty();
        initFebGamesIfEmpty();
    }

    private void initAdminIfNotExists() {
        String adminEmail = "admin@fastball.com";
        if (memberRepository.existsByEmail(adminEmail)) return;

        Member admin = Member.builder()
                .name("관리자")
                .nickname("관리자")
                .memberNo("FB-ADMIN")
                .email(adminEmail)
                .loginId("admin")
                .password(passwordEncoder.encode("admin"))
                .phoneNumber("010-0000-0000")
                .birthDate(LocalDate.of(1995, 1, 1))
                .gender(Gender.MALE)
                .role(UserRole.ADMIN)
                .status(MemberStatus.ACTIVE)
                .build();

        memberRepository.save(admin);
    }

    private void initStadiumsTeamsSeatPoliciesIfEmpty() {
        // 이미 있으면 한번만 생성(요청대로)
        if (stadiumRepository.count() > 0) return;

        //(A~G, 1~10)
        List<SeatPolicySeed> commonSeatSeeds = List.of(
                new SeatPolicySeed("1루 블루석", "A", "G", 1, 10),
                new SeatPolicySeed("1루 레드석", "A", "G", 1, 10),
                new SeatPolicySeed("1루 오렌지석", "A", "G", 1, 10),
                new SeatPolicySeed("1루 네이비석", "A", "G", 1, 10),
                new SeatPolicySeed("1루 테이블석", "A", "G", 1, 10),
                new SeatPolicySeed("3루 블루석", "A", "G", 1, 10),
                new SeatPolicySeed("3루 레드석", "A", "G", 1, 10),
                new SeatPolicySeed("3루 오렌지석", "A", "G", 1, 10),
                new SeatPolicySeed("3루 네이비석", "A", "G", 1, 10),
                new SeatPolicySeed("3루 테이블석", "A", "G", 1, 10),
                new SeatPolicySeed("외야 그린석", "A", "G", 1, 10),
                new SeatPolicySeed("외야 옐로우석", "A", "G", 1, 10),
                new SeatPolicySeed("외야 테이블석", "A", "G", 1, 10)
        );

        initFullStadiumSet("잠실 야구장", "서울", commonSeatSeeds,
                List.of(new TeamSeed("LG 트윈스", "LG"), new TeamSeed("두산 베어스", "두산")));

        initFullStadiumSet("인천 SSG 랜더스필드", "인천", commonSeatSeeds,
                List.of(new TeamSeed("SSG 랜더스", "SSG")));

        initFullStadiumSet("수원 KT 위즈파크", "수원", commonSeatSeeds,
                List.of(new TeamSeed("KT 위즈", "KT")));

        initFullStadiumSet("광주 기아 챔피언스 필드", "광주", commonSeatSeeds,
                List.of(new TeamSeed("KIA 타이거즈", "KIA")));

        initFullStadiumSet("창원 NC 파크", "창원", commonSeatSeeds,
                List.of(new TeamSeed("NC 다이노스", "NC")));

        initFullStadiumSet("대구 삼성 라이온즈 파크", "대구", commonSeatSeeds,
                List.of(new TeamSeed("삼성 라이온즈", "삼성")));

        initFullStadiumSet("대전 한화생명 이글스파크", "대전", commonSeatSeeds,
                List.of(new TeamSeed("한화 이글스", "한화")));

        initFullStadiumSet("사직 야구장", "부산", commonSeatSeeds,
                List.of(new TeamSeed("롯데 자이언츠", "롯데")));

        initFullStadiumSet("고척 스카이돔", "서울", commonSeatSeeds,
                List.of(new TeamSeed("키움 히어로즈", "키움")));
    }

    private void initFullStadiumSet(
            String stadiumName,
            String location,
            List<SeatPolicySeed> seatSeeds,
            List<TeamSeed> teams
    ) {
        Stadium stadium = stadiumRepository.save(
                Stadium.builder()
                        .name(stadiumName)
                        .location(location)
                        .build()
        );

        // SeatPolicy 생성
        List<SeatPolicy> policies = seatSeeds.stream()
                .map(seed -> SeatPolicy.builder()
                        .stadium(stadium)
                        .zone(seed.zone)
                        .startRow(seed.startRow)
                        .endRow(seed.endRow)
                        .startNumber(seed.startNumber)
                        .endNumber(seed.endNumber)
                        .grade(deriveGrade(seed.zone))
                        .basePrice(deriveBasePrice(seed.zone))
                        .build())
                .toList();
        seatPolicyRepository.saveAll(policies);

        // Team 생성 + 로고 복사 + logoUrl 세팅
        List<Team> teamEntities = teams.stream()
                .map(t -> {
                    String logoUrl = copyTeamLogoFromResources(t.shortName); // ✅ 여기서 로고 준비
                    return Team.builder()
                            .name(t.name)
                            .shortName(t.shortName)
                            .homeStadium(stadium)
                            .logoUrl(logoUrl)
                            .hasMembership(false)
                            .build();
                })
                .toList();
        teamRepository.saveAll(teamEntities);
    }

    /**
     * resources/static/teamLogo/{shortName}.svg -> {teamLogoDir}/{shortName}.svg 로 복사
     * DB에는 프론트 접근용 URL(/uploads/...)을 저장
     */
    private String copyTeamLogoFromResources(String shortName) {
        try {
            String resourcePath = "static/teamLogo/" + shortName + ".svg";
            ClassPathResource resource = new ClassPathResource(resourcePath);

            if (!resource.exists()) {
                // 로고 파일이 없으면 null로 두고 넘어가도 됨 (원하면 예외로 바꿔도 됨)
                return null;
            }

            Path uploadDir = Paths.get(teamLogoDir);
            Files.createDirectories(uploadDir);

            Path targetPath = uploadDir.resolve(shortName + ".svg");

            try (InputStream in = resource.getInputStream()) {
                Files.copy(in, targetPath, StandardCopyOption.REPLACE_EXISTING);
            }

            // 프론트에서 접근할 URL (WebMvcConfigurer에서 /uploads/** 매핑 필요)
            return "/uploads/teamLogo/" + shortName + ".svg";

        } catch (Exception e) {
            throw new IllegalStateException("팀 로고 복사 실패: shortName=" + shortName, e);
        }
    }

    private String deriveGrade(String zone) {
        if (zone.contains("테이블")) return "TABLE";
        if (zone.contains("네이비")) return "NAVY";
        if (zone.contains("오렌지")) return "ORANGE";
        if (zone.contains("레드")) return "RED";
        if (zone.contains("블루")) return "BLUE";
        if (zone.contains("그린")) return "GREEN";
        if (zone.contains("옐로우")) return "YELLOW";
        return "NORMAL";
    }

    private int deriveBasePrice(String zone) {
        if (zone.contains("테이블")) return 45000;
        if (zone.contains("블루")) return 20000;
        if (zone.contains("레드")) return 18000;
        if (zone.contains("오렌지")) return 16000;
        if (zone.contains("네이비")) return 14000;
        if (zone.contains("외야")) return 10000;
        return 12000;
    }

    private void initTestMembersIfEmpty() {
        // 이미 테스트 유저가 있으면 다시 만들지 않음(원하는 기준으로 변경 가능)
        if (memberRepository.existsByLoginId("user01")) return;

        List<Team> teams = teamRepository.findAll();
        if (teams.isEmpty()) return; // 팀이 먼저 생성돼야 함

        for (int i = 1; i <= 15; i++) {
            Team favorite = teams.get((i - 1) % teams.size()); // 팀을 순환 배정

            String loginId = String.format("user%02d", i);
            String email = String.format("user%02d@fastball.com", i);

            Member member = Member.builder()
                    .memberNo("FB-USER-" + String.format("%03d", i))
                    .loginId(loginId)
                    .password(passwordEncoder.encode("1234")) // 테스트용
                    .email(email)
                    .name("테스트유저" + i)
                    .nickname("닉네임" + i)
                    .team(favorite) // ✅ 선호 구단 연결
                    .role(UserRole.USER)
                    .status(MemberStatus.ACTIVE)
                    .build();

            memberRepository.save(member);
        }
    }

    private void initFebGamesIfEmpty() {
        if (gameRepository.count() > 0) return;

        List<Team> teams = teamRepository.findAll();
        if (teams.size() < 2) return;

        LocalDate date = LocalDate.of(2026, 2, 10);
        int created = 0;

        while (created < 20) {
            LocalDateTime gameTime = date.atTime(18, 30);

            Team home = teams.get(created % teams.size());
            Team away = teams.get((created + 1) % teams.size());

            if (!home.getId().equals(away.getId())) {
                Long stadiumId = home.getHomeStadium().getId();

                GameCreateRequest req = GameCreateRequest.builder()
                        .stadiumId(stadiumId)
                        .homeTeamId(home.getId())
                        .awayTeamId(away.getId())
                        .gameDateTime(gameTime)
                        .build();

                gameService.createGame(req);
                created++;
            }

            date = date.plusDays(1);
        }
    }


    private record SeatPolicySeed(String zone, String startRow, String endRow, int startNumber, int endNumber) {}
    private record TeamSeed(String name, String shortName) {}
}
