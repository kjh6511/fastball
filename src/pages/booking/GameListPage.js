import React, { useEffect, useRef, useState } from "react";
import WaitingModal from "../../components/common/WaitingModal";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../../services/api";

const GameListPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const appliedFilterRef = useRef(false);
  const [teams, setTeams] = useState([]);
  const [games, setGames] = useState([]);
  const [selectedTeamId, setSelectedTeamId] = useState("");
  const [selectedDate, setSelectedDate] = useState(""); // 날짜 상태 추가
  const [isWaiting, setIsWaiting] = useState(false); // 대기열 모달 상태
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [size] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [queueGameId, setQueueGameId] = useState(null);
  const [queueInfo, setQueueInfo] = useState(null);
  const fetchSeqRef = useRef(0);

  const handleBookingClick = async (gameId) => {
    try {
      const res = await api.post(`/queue/games/${gameId}/enter`);
      const data = res?.data?.data ?? res?.data;
      if (data?.allowed) {
        navigate(`/booking/${gameId}/sections`);
        return;
      }
      setQueueGameId(gameId);
      setQueueInfo(data ?? null);
      setIsWaiting(true);
    } catch (e) {
      alert("대기열 입장에 실패했습니다.");
    }
  };

  useEffect(() => {
    if (!isWaiting || !queueGameId) return;
    const timer = setInterval(async () => {
      try {
        const res = await api.get(`/queue/games/${queueGameId}/status`);
        const data = res?.data?.data ?? res?.data;
        setQueueInfo(data ?? null);
        if (data?.allowed) {
          clearInterval(timer);
          setIsWaiting(false);
          navigate(`/booking/${queueGameId}/sections`);
        }
      } catch (e) {
        // keep polling
      }
    }, 1500);
    return () => clearInterval(timer);
  }, [isWaiting, queueGameId, navigate]);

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
    const fetchGames = async () => {
      const seq = ++fetchSeqRef.current;
      try {
        setIsLoading(true);
        const params = { page, size, sortBy: "gameDateTime", sortDir: "asc" };
        if (selectedTeamId) params.teamId = selectedTeamId;
        if (selectedDate) params.date = selectedDate;
        const res = await api.get("/games", { params });
        const payload = res?.data?.data ?? res?.data;
        if (seq === fetchSeqRef.current) {
          setGames(payload?.content ?? []);
          setTotalPages(payload?.totalPages ?? 0);
        }
      } catch (e) {
        if (seq === fetchSeqRef.current) {
          setGames([]);
          setTotalPages(0);
        }
      } finally {
        if (seq === fetchSeqRef.current) {
          setIsLoading(false);
        }
      }
    };
    fetchGames();
  }, [page, size, selectedTeamId, selectedDate]);

  useEffect(() => {
    const initialTeamId = location.state?.teamId;
    const initialDate = location.state?.date;
    if (!appliedFilterRef.current && (initialTeamId || initialDate)) {
      setSelectedTeamId(initialTeamId ? String(initialTeamId) : "");
      setSelectedDate(initialDate || "");
      setPage(0);
      appliedFilterRef.current = true;
      return;
    }
    const autoQueueGameId = location.state?.autoQueueGameId;
    if (autoQueueGameId) {
      handleBookingClick(autoQueueGameId);
      navigate("/games", { replace: true, state: null });
    }
  }, [location.state, navigate]);

  return (
    <div className="min-h-screen bg-[#F3F6FB] font-sans pb-20">
      {/* 대기열 모달 레이어 */}
      <WaitingModal
        isOpen={isWaiting}
        position={queueInfo?.position}
        onFinish={() => {
          setIsWaiting(false);
          if (queueGameId) navigate(`/booking/${queueGameId}/sections`);
        }}
      />

      <div className="max-w-6xl mx-auto px-6 py-10">
        {/* 1. 구단 선택 섹션 */}
        <div className="relative bg-white rounded-[2.5rem] p-6 shadow-[0_12px_30px_rgba(0,31,63,0.12)] border border-[#DFE3EA] mb-6 overflow-hidden">
          <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,#ffffff_0,#ffffff_16px,#F5F8FF_16px,#F5F8FF_20px)] opacity-60 pointer-events-none"></div>
          <div className="absolute left-0 top-0 h-2 w-full bg-gradient-to-r from-[#C8102E] via-[#B10D12] to-[#001F3F]"></div>
          <h3 className="text-lg font-black text-[#001F3F] mb-4 uppercase tracking-[0.12em] relative z-10">
            Team Select
          </h3>
          <div className="flex flex-wrap gap-4 justify-center relative z-10">
            {teams.map((team) => (
              <div
                key={team.id}
                onClick={() => {
                  setPage(0);
                  setSelectedTeamId(
                    selectedTeamId === String(team.id) ? "" : String(team.id),
                  );
                }}
                className="group flex flex-col items-center cursor-pointer"
              >
                <div
                  className={`w-14 h-14 md:w-16 md:h-16 bg-white border rounded-[1.3rem] flex items-center justify-center transition-all duration-300
                  ${selectedTeamId === String(team.id) ? "border-[#C8102E] shadow-2xl -translate-y-2 ring-2 ring-[#C8102E]/20" : "border-gray-100 shadow-md group-hover:shadow-xl group-hover:-translate-y-1"}`}
                >
                  {team.logoUrl ? (
                    <img
                      src={
                        team.logoUrl.startsWith("http")
                          ? team.logoUrl
                          : `http://localhost:8080/api${team.logoUrl}`
                      }
                      alt={team.name}
                      className="h-9 w-9 md:h-10 md:w-10 object-contain drop-shadow-[0_4px_8px_rgba(0,0,0,0.2)]"
                    />
                  ) : (
                    <span className="text-[10px] font-black text-gray-300 group-hover:text-[#0074D9]">
                      LOGO
                    </span>
                  )}
                </div>
                <span
                  className={`text-[11px] mt-2 font-bold transition-colors ${selectedTeamId === String(team.id) ? "text-[#C8102E]" : "text-gray-400"}`}
                >
                  {team.shortName ?? team.name}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-6 relative z-10 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 bg-white/80 px-4 py-2 rounded-2xl border border-[#E5E7EB] shadow-sm">
              <span className="text-xs font-black text-gray-400 uppercase italic">
                Date Select
              </span>
              <input
                type="date"
                value={selectedDate}
                className="font-bold text-[#001F3F] outline-none cursor-pointer bg-transparent"
                onChange={(e) => {
                  setPage(0);
                  setSelectedDate(e.target.value);
                }}
              />
              <button
                onClick={() => {
                  setPage(0);
                  setSelectedTeamId("");
                  setSelectedDate("");
                }}
                className="h-8 px-3 rounded-lg text-xs font-black text-slate-600 bg-gray-100 hover:bg-gray-200"
              >
                전체보기
              </button>
            </div>
            <span className="text-[11px] font-bold text-[#001F3F]/70 whitespace-nowrap">
              티켓예매는 경기 일주일 전 14시 오픈
            </span>
          </div>
        </div>

        {/* 3. 경기 리스트 섹션 */}
        <div className="grid grid-cols-1 gap-2 max-w-4xl mx-auto">
          {isLoading ? (
            <div className="flex justify-center items-center py-20">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-red-600"></div>
            </div>
          ) : games.length > 0 ? (
            games.map((g) => {
              const [dateStr, timeStr] = g.gameDateTime?.split("T") ?? [];
              return (
                <div
                  key={g.gameId}
                  className="relative overflow-hidden rounded-[1.4rem] border border-[#DFE3EA] bg-white shadow-[0_10px_24px_rgba(0,31,63,0.12)]"
                >
                  <div className="absolute inset-0 bg-[repeating-linear-gradient(135deg,#ffffff_0,#ffffff_8px,#F2F6FF_8px,#F2F6FF_12px)] opacity-70 pointer-events-none"></div>
                  <div className="absolute left-0 top-0 h-full w-3 bg-gradient-to-b from-[#C8102E] via-[#B10D12] to-[#001F3F]"></div>
                  <div className="absolute right-0 top-0 h-full w-12 bg-[#0B1F3A]"></div>
                  <div className="absolute right-12 top-0 h-full w-[1px] bg-white/20"></div>
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-[#F3F6FB] border border-[#DFE3EA]"></div>
                  <div className="absolute right-0 top-1/2 translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-[#F3F6FB] border border-[#DFE3EA]"></div>
                  <div className="absolute right-36 top-1/2 -translate-y-1/2 rotate-[8deg] text-[120px] font-black italic text-[#C8102E]/10 select-none pointer-events-none">
                    VS
                  </div>

                  <div className="relative z-10 flex items-stretch">
                    <div className="flex-1 p-5">
                      <div className="flex items-center gap-4">
                        <div className="text-center">
                          <p className="text-2xl font-black text-[#001F3F]">
                            {dateStr ?? "-"}
                          </p>
                          <p className="text-[10px] font-black text-[#B10D12] uppercase tracking-[0.3em]">
                            {timeStr?.slice(0, 5) ?? "-"}
                          </p>
                        </div>
                        <div className="h-12 w-[2px] bg-gradient-to-b from-transparent via-[#D1D5DB] to-transparent"></div>
                        <div className="min-w-0 flex-1 pr-3 relative">
                          <span className="absolute right-0 -top-1 text-[13px] text-gray-500 font-semibold italic z-10">
                            {g.stadiumName}
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-1 rounded-md bg-[#E9F2FF] text-[#0B1F3A] text-[10px] font-black tracking-widest">
                              AWAY
                            </span>
                            <p className="text-lg font-black text-[#0B1F3A]">
                              {g.awayTeamName}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 mt-2">
                            <span className="px-2 py-1 rounded-md bg-[#FFE5E8] text-[#B10D12] text-[10px] font-black tracking-widest">
                              HOME
                            </span>
                            <p className="text-lg font-black text-[#C8102E]">
                              {g.homeTeamName}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="w-40 flex flex-col items-center justify-center gap-2 text-white bg-[#0B1F3A] p-4 relative overflow-hidden">
                      <span className="text-xs font-black tracking-[0.35em] text-white/70">
                        MATCH
                      </span>
                      <button
                        onClick={() => handleBookingClick(g.gameId)}
                        disabled={g.status !== "PROCEEDING"}
                        className={`px-5 py-2 rounded-xl font-black text-xs transition-all shadow-lg relative z-10 ${
                          g.status === "PROCEEDING"
                            ? "bg-[#C8102E] text-white hover:bg-[#8F0B1A]"
                            : "bg-white/20 text-white/50 cursor-not-allowed"
                        }`}
                      >
                        예매하기
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="py-20 text-center text-gray-400 font-bold italic uppercase">
              No Games
            </div>
          )}
        </div>

        <div className="flex items-center justify-center gap-2 mt-8">
          <button
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="h-8 px-3 rounded-lg text-xs font-black text-slate-600 bg-white border border-gray-100 hover:bg-gray-50 disabled:opacity-50"
          >
            이전
          </button>
          <div className="h-8 px-3 rounded-lg bg-white border border-gray-100 text-xs font-black text-slate-600 flex items-center">
            {totalPages === 0 ? 0 : page + 1} / {totalPages}
          </div>
          <button
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={totalPages === 0 || page >= totalPages - 1}
            className="h-8 px-3 rounded-lg text-xs font-black text-slate-600 bg-white border border-gray-100 hover:bg-gray-50 disabled:opacity-50"
          >
            다음
          </button>
        </div>
      </div>
    </div>
  );
};

export default GameListPage;
