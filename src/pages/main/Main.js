import React, { useState, useEffect } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Autoplay, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

const Main = ({ isLoggedIn, userName, userRole }) => {
  const navigate = useNavigate();
  const [teams, setTeams] = useState([]);
  const [upcomingGames, setUpcomingGames] = useState([]);

  const handleTicketClick = (gameId) => {
    navigate("/games");
  };

  const getTicketOpenBadge = (gameDateTime) => {
    if (!gameDateTime) return "D-DAY";
    const gameDate = new Date(gameDateTime);
    if (Number.isNaN(gameDate.getTime())) return "D-DAY";
    const openDate = new Date(gameDate);
    openDate.setDate(openDate.getDate() - 7);
    openDate.setHours(0, 0, 0, 0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diffDays = Math.ceil(
      (openDate.getTime() - today.getTime()) / 86400000
    );
    if (diffDays > 0) return `D-${diffDays}`;
    if (diffDays === 0) return "D-DAY";
    return "OPEN";
  };

  const formatGameDateTime = (gameDateTime) => {
    if (!gameDateTime) return "";
    const [datePart, timePart = ""] = gameDateTime.split("T");
    const hhmm = timePart.slice(0, 5);
    return hhmm ? `${datePart} ${hhmm}` : datePart;
  };

  const formatDateParts = (gameDateTime) => {
    if (!gameDateTime) return { year: "-", monthDay: "-" };
    const datePart = gameDateTime.split("T")[0];
    const [year, month, day] = datePart.split("-");
    return {
      year: year || "-",
      monthDay:
        month && day ? `${Number(month)}.${Number(day)}` : datePart || "-",
    };
  };

  useEffect(() => {
    const fetchTeams = async () => {
      try {
        const res = await api.get("/teams");
        const payload = res?.data?.data ?? res?.data;
        setTeams(payload ?? []);
      } catch (e) {
        setTeams([]);
      }
    };
    fetchTeams();
  }, []);

  useEffect(() => {
    const fetchUpcoming = async () => {
      try {
        const res = await api.get("/games", {
          params: {
            status: "BEFORE",
            sortBy: "gameDateTime",
            sortDir: "asc",
            page: 0,
            size: 5,
          },
        });
        const payload = res?.data?.data ?? res?.data;
        setUpcomingGames(payload?.content ?? []);
      } catch (e) {
        setUpcomingGames([]);
      }
    };
    fetchUpcoming();
  }, []);

  return (
    <div className="min-h-screen bg-[#F3F6FB] font-sans overflow-x-hidden">
      <main className="px-4 py-6 md:p-8 max-w-7xl mx-auto">
        <section className="relative overflow-hidden rounded-[2rem] border border-[#DFE3EA] bg-white shadow-[0_12px_30px_rgba(0,31,63,0.12)] p-6">
          <div className="absolute inset-0 bg-white/80 pointer-events-none"></div>
          <div className="absolute left-0 top-0 h-full w-2 bg-gradient-to-b from-[#C8102E] via-[#B10D12] to-[#001F3F]"></div>
          <h3 className="text-2xl font-black text-[#001F3F] mb-6 flex items-center gap-2 relative z-10">
            <span className="text-2xl leading-none">⚾</span>
            구단별 예매
          </h3>
          <div className="h-[2px] w-full bg-gradient-to-r from-[#0B1F3A] via-[#C8102E] to-transparent mb-6 relative z-10"></div>
          <div className="flex flex-wrap gap-4 md:gap-8 justify-center md:justify-start relative z-10">
            {teams.map((team) => (
              <div
                key={team.id}
                className="group flex flex-col items-center cursor-pointer"
                onClick={() =>
                  navigate("/games", { state: { teamId: team.id } })
                }
              >
                  <div className="w-14 h-14 md:w-20 md:h-20 bg-white border border-[#DFE3EA] rounded-3xl flex items-center justify-center shadow-md group-hover:shadow-xl group-hover:border-[#C8102E] group-hover:-translate-y-2 transition-all duration-300">
                    {team.logoUrl ? (
                      <img
                        src={
                          team.logoUrl.startsWith("http")
                            ? team.logoUrl
                            : `http://localhost:8080/api${team.logoUrl}`
                        }
                        alt={team.name}
                        className="h-8 w-8 md:h-10 md:w-10 object-contain drop-shadow-[0_4px_8px_rgba(0,0,0,0.2)]"
                      />
                    ) : (
                    <span className="text-xs font-bold text-gray-400 group-hover:text-[#0074D9]">
                      LOGO
                    </span>
                  )}
                </div>
                <span className="text-sm mt-3 font-bold text-gray-800 group-hover:text-[#C8102E]">
                  {team.shortName ?? team.name}
                </span>
              </div>
            ))}
          </div>
          <div className="my-8 h-px w-full bg-transparent"></div>

          {/* 2. 예매 일정 슬라이드 */}
          <div className="relative z-10">
            <h3 className="text-2xl font-black text-[#001F3F] mb-6 flex items-center gap-2">
            <span className="text-2xl leading-none">🎟️</span>곧 시작되는 예매
            </h3>
            <div className="h-[2px] w-full bg-gradient-to-r from-[#0B1F3A] via-[#C8102E] to-transparent mb-6"></div>

            <div className="relative group px-0 md:px-2">
            <Swiper
              modules={[Navigation]}
              navigation={{
                nextEl: ".custom-next",
                prevEl: ".custom-prev",
              }}
              spaceBetween={20}
              slidesPerView={1.2}
              breakpoints={{
                640: { slidesPerView: 2.2 },
                1024: { slidesPerView: 3 },
              }}
              className="mySwiper relative"
            >
              {upcomingGames.map((game) => (
                <SwiperSlide key={game.gameId ?? game.id}>
                  <div className="relative overflow-hidden rounded-[1.4rem] border border-[#DFE3EA] bg-white shadow-[0_10px_24px_rgba(0,31,63,0.12)]">
                    <div className="absolute inset-0 bg-[repeating-linear-gradient(135deg,#ffffff_0,#ffffff_8px,#F2F6FF_8px,#F2F6FF_12px)] opacity-70 pointer-events-none"></div>
                    <div className="absolute left-0 top-0 h-full w-3 bg-gradient-to-b from-[#C8102E] via-[#B10D12] to-[#001F3F]"></div>
                    <div className="absolute right-0 top-0 h-full w-10 bg-[#0B1F3A]"></div>
                    <div className="absolute right-10 top-0 h-full w-[1px] bg-white/20"></div>
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-[#F3F6FB] border border-[#DFE3EA]"></div>
                    <div className="absolute right-0 top-1/2 translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-[#F3F6FB] border border-[#DFE3EA]"></div>

                    <div className="relative z-10 grid grid-cols-[92px_1fr_120px]">
                      <div className="p-4 text-center flex flex-col justify-center">
                        <p className="text-[10px] font-black text-[#B10D12] uppercase tracking-[0.3em]">
                          {formatDateParts(game.gameDateTime).year}
                        </p>
                        <p className="text-xl font-black text-[#001F3F] mt-1">
                          {formatDateParts(game.gameDateTime).monthDay}
                        </p>
                        <p className="mt-1 text-[10px] font-bold text-gray-400">
                          {game.gameDateTime?.split("T")[1]?.slice(0, 5) ?? "-"}
                        </p>
                      </div>
                      <div className="p-4 min-w-0">
                        <p className="text-lg font-black text-[#0B1F3A] leading-tight">
                          {game.awayTeamName}
                        </p>
                        <p className="text-sm text-gray-400 font-bold italic">
                          vs
                        </p>
                        <p className="text-lg font-black text-[#0B1F3A] leading-tight">
                          {game.homeTeamName}
                        </p>
                        <p className="mt-2 text-xs text-gray-500 font-medium italic">
                          {game.stadiumName}
                        </p>
                      </div>
                      <div className="bg-[#0B1F3A] text-white p-3 flex flex-col items-center justify-center gap-2">
                        <span className="text-[10px] font-black tracking-[0.3em] text-white/70">
                          OPEN
                        </span>
                        <span className="bg-white/10 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider">
                          {getTicketOpenBadge(game.gameDateTime)}
                        </span>
                        <button
                          onClick={() =>
                            navigate("/games", {
                              state: {
                                teamId: game.homeTeamId ?? game.homeTeam?.id,
                                date: game.gameDateTime?.split("T")[0],
                              },
                            })
                          }
                          className="mt-2 px-4 py-2 rounded-xl font-black text-xs bg-[#C8102E] hover:bg-[#8F0B1A] transition-all shadow-lg"
                        >
                          TICKET OPEN
                        </button>
                      </div>
                    </div>
                  </div>
                </SwiperSlide>
              ))}
              {/* 커스텀 내비게이션 버튼 */}
              <div className="custom-prev absolute left-2 top-1/2 -translate-y-1/2 z-20 w-10 h-10 bg-white/80 rounded-full flex items-center justify-center cursor-pointer shadow-md hover:bg-white transition-all">
                <svg width="12" height="20" viewBox="0 0 12 20" fill="none">
                  <path
                    d="M10 2L2 10L10 18"
                    stroke="#4B5563"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <div className="custom-next absolute right-2 top-1/2 -translate-y-1/2 z-20 w-10 h-10 bg-white/80 rounded-full flex items-center justify-center cursor-pointer shadow-md hover:bg-white transition-all">
                <svg width="12" height="20" viewBox="0 0 12 20" fill="none">
                  <path
                    d="M2 2L10 10L2 18"
                    stroke="#4B5563"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </Swiper>
          </div>
          </div>

          <div className="my-8 h-px w-full bg-transparent"></div>

          {/* 3. 이벤트 배너 */}
          <div className="relative z-10">
            <Swiper
              modules={[Autoplay, Pagination]}
              autoplay={{ delay: 6500, disableOnInteraction: false }}
              slidesPerView={1}
              pagination={{ clickable: true }}
              className="mySwiper"
            >
            <SwiperSlide>
              <div className="bg-gradient-to-r from-[#0B1F3A] via-[#001F3F] to-[#0B1F3A] rounded-[2rem] p-10 md:p-16 text-white flex flex-col md:flex-row justify-between items-center shadow-2xl relative overflow-hidden">
                <div className="z-10 text-center md:text-left">
                  <h4 className="text-2xl md:text-5xl font-black italic tracking-tighter uppercase leading-tight">
                    Opening Day
                    <br />
                    Baseball Week
                  </h4>
                  <p className="text-lg md:text-xl mt-4 opacity-80 font-medium">
                    개막 기념{" "}
                    <span className="text-[#FFDC00] font-bold text-3xl">
                      주중 경기
                    </span>{" "}
                    할인
                  </p>
                </div>
                <div className="text-7xl md:text-9xl mt-8 md:mt-0 z-10 drop-shadow-2xl">
                  ⚾
                </div>
                <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_20%_30%,rgba(255,65,54,0.25),transparent_40%),radial-gradient(circle_at_80%_70%,rgba(0,116,217,0.35),transparent_45%)] pointer-events-none"></div>
              </div>
            </SwiperSlide>

            <SwiperSlide>
              <div className="bg-gradient-to-r from-[#1A1A1A] via-[#0B1F3A] to-[#00152b] rounded-[2rem] p-10 md:p-16 text-white flex flex-col md:flex-row justify-between items-center shadow-2xl relative overflow-hidden">
                <div className="z-10 text-center md:text-left">
                  <h4 className="text-2xl md:text-5xl font-black italic tracking-tighter uppercase leading-tight">
                    Friday Night
                    <br />
                    Baseball
                  </h4>
                  <p className="text-lg md:text-xl mt-4 opacity-80 font-medium">
                    금요일 야간 경기{" "}
                    <span className="text-[#FFDC00] font-bold text-3xl">
                      스페셜 티켓
                    </span>{" "}
                    오픈
                  </p>
                </div>
                <div className="text-7xl md:text-9xl mt-8 md:mt-0 z-10 drop-shadow-2xl">
                  🧢
                </div>
                <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_30%_40%,rgba(0,116,217,0.25),transparent_45%),radial-gradient(circle_at_70%_60%,rgba(255,65,54,0.2),transparent_40%)] pointer-events-none"></div>
              </div>
            </SwiperSlide>

            <SwiperSlide>
              <div className="bg-gradient-to-r from-[#00152b] via-[#0B1F3A] to-[#001F3F] rounded-[2rem] p-10 md:p-16 text-white flex flex-col md:flex-row justify-between items-center shadow-2xl relative overflow-hidden">
                <div className="z-10 text-center md:text-left">
                  <h4 className="text-2xl md:text-5xl font-black italic tracking-tighter uppercase leading-tight">
                    Rivalry
                    <br />
                    Match Day
                  </h4>
                  <p className="text-lg md:text-xl mt-4 opacity-80 font-medium">
                    라이벌전{" "}
                    <span className="text-[#FFDC00] font-bold text-3xl">
                      프리미엄
                    </span>{" "}
                    예매 시작
                  </p>
                </div>
                <div className="text-7xl md:text-9xl mt-8 md:mt-0 z-10 drop-shadow-2xl">
                  🥎
                </div>
                <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_20%_50%,rgba(255,65,54,0.2),transparent_45%),radial-gradient(circle_at_80%_20%,rgba(0,212,255,0.25),transparent_45%)] pointer-events-none"></div>
              </div>
            </SwiperSlide>
            </Swiper>
          </div>
        </section>
      </main>

      {/* Swiper 화살표 스타일 */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
        .swiper-button-next, .swiper-button-prev { display: none !important; }
        .swiper-pagination-bullet {
          width: 10px;
          height: 10px;
          background: rgba(255,255,255,0.9);
          opacity: 1;
        }
        .swiper-pagination-bullet-active {
          background: #FF4136;
        }
      `,
        }}
      />
    </div>
  );
};

export default Main;
