export const STADIUM_PRESETS = {
  "잠실 야구장": "서울",
  "사직 야구장": "부산",
  "창원 NC파크": "창원",
  "문학 야구장": "인천",
  "수원 위즈파크": "수원",
  "대전 이글스파크": "대전",
  "대구 라이온즈파크": "대구",
  "광주 챔피언스필드": "광주",
  "고척 스카이돔": "서울",
};

export const COMMON_SEATS = [
  "1루 블루석",
  "1루 레드석",
  "1루 오렌지석",
  "1루 네이비석",
  "1루 테이블석",
  "3루 블루석",
  "3루 레드석",
  "3루 오렌지석",
  "3루 네이비석",
  "3루 테이블석",
  "외야 그린석",
  "외야 옐로우석",
  "외야 테이블석",
].map((zoneName) => ({
  zone: zoneName,
  startRow: "A",
  endRow: "G",
  startNumber: 1,
  endNumber: 10,
  grade: "A",
  basePrice: 10000 + Math.floor(Math.random() * 11) * 1000,
}));

export const TOTAL_SEATS_COUNT = COMMON_SEATS.length * 70;
