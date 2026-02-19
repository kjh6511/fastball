import React, { useEffect, useState } from "react";
import api, { getErrorMessage } from "../../services/api";

const ScheduleList = () => {
  const [schedules, setSchedules] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [page, setPage] = useState(0);
  const [size] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [stadiumId, setStadiumId] = useState("");
  const [teamId, setTeamId] = useState("");
  const [date, setDate] = useState("");
  const [status, setStatus] = useState("");
  const [sortBy, setSortBy] = useState("gameDateTime");
  const [sortDir, setSortDir] = useState("asc");
  const [keywordInput, setKeywordInput] = useState("");
  const [keyword, setKeyword] = useState("");
  const [stadiums, setStadiums] = useState([]);
  const [teams, setTeams] = useState([]);
  const statusLabels = {
    BEFORE: "경기전",
    PROCEEDING: "예매중",
    CANCEL: "우천취소",
    END: "종료",
  };

  const fetchSchedules = async () => {
    try {
      setIsLoading(true);
      setLoadError("");
      const params = { page, size, sortBy, sortDir };
      if (stadiumId) params.stadiumId = stadiumId;
      if (teamId) params.teamId = teamId;
      if (date) params.date = date;
      if (status) params.status = status;
      if (keyword) params.keyword = keyword;
      const res = await api.get("/admin/games", { params });
      const payload = res?.data?.data ?? res?.data;
      setSchedules(payload?.content ?? []);
      setTotalPages(payload?.totalPages ?? 0);
      setTotalElements(payload?.totalElements ?? 0);
    } catch (e) {
      console.error(e);
      setLoadError("경기 목록을 불러오지 못했습니다.");
      setSchedules([]);
      setTotalPages(0);
      setTotalElements(0);
    } finally {
      setIsLoading(false);
    }
  };

  const updateStatus = async (gameId, nextStatus) => {
    try {
      await api.patch(`/admin/games/${gameId}/status`, {
        status: nextStatus,
      });
      setSchedules((prev) =>
        prev.map((g) =>
          g.gameId === gameId ? { ...g, status: nextStatus } : g,
        ),
      );
    } catch (e) {
      alert(`상태 변경 실패: ${getErrorMessage(e)}`);
    }
  };

  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const [stadiumRes, teamRes] = await Promise.all([
          api.get("/stadiums/options"),
          api.get("/admin/teams", { params: { page: 0, size: 200 } }),
        ]);
        const stadiumPayload = stadiumRes?.data?.data ?? stadiumRes?.data;
        const teamPayload = teamRes?.data?.data ?? teamRes?.data;
        setStadiums(stadiumPayload ?? []);
        setTeams(teamPayload?.content ?? []);
      } catch (e) {
        setStadiums([]);
        setTeams([]);
      }
    };
    fetchOptions();
  }, []);

  useEffect(() => {
    fetchSchedules();
  }, [page, size, stadiumId, teamId, date, status, sortBy, sortDir, keyword]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-red-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-2 text-xs font-black uppercase text-[#0B1F3A]">
            Schedule List
            <span className="h-1 w-8 rounded-full bg-[#C8102E]"></span>
          </span>
        </div>
        <p className="text-xs text-slate-500 font-black">
          총 {totalElements}개
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <select
          value={stadiumId}
          onChange={(e) => {
            setPage(0);
            setStadiumId(e.target.value);
          }}
          className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs font-bold text-slate-700"
        >
          <option value="">전체 구장</option>
          {stadiums.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
        <select
          value={teamId}
          onChange={(e) => {
            setPage(0);
            setTeamId(e.target.value);
          }}
          className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs font-bold text-slate-700"
        >
          <option value="">전체 구단</option>
          {teams.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
        <select
          value={status}
          onChange={(e) => {
            setPage(0);
            setStatus(e.target.value);
          }}
          className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs font-bold text-slate-700"
        >
          <option value="">전체 상태</option>
          <option value="BEFORE">경기전</option>
          <option value="PROCEEDING">예매중</option>
          <option value="CANCEL">우천취소</option>
          <option value="END">종료</option>
        </select>
        <input
          type="date"
          value={date}
          onChange={(e) => {
            setPage(0);
            setDate(e.target.value);
          }}
          className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs font-bold text-slate-700"
        />
        <button
          type="button"
          onClick={() => {
            setPage(0);
            setSortBy("gameDateTime");
            setSortDir((d) => (d === "asc" ? "desc" : "asc"));
          }}
          className="h-8 px-3 rounded-lg text-xs font-black text-slate-600 bg-slate-100 hover:bg-slate-200"
        >
          날짜정렬 {sortDir === "asc" ? "▲" : "▼"}
        </button>
        <button
          type="button"
          onClick={() => {
            setPage(0);
            setStadiumId("");
            setTeamId("");
            setDate("");
            setStatus("");
            setKeyword("");
            setKeywordInput("");
            setSortBy("gameDateTime");
            setSortDir("asc");
          }}
          className="h-8 px-3 rounded-lg text-xs font-black text-slate-600 bg-slate-100 hover:bg-slate-200"
        >
          전체보기
        </button>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="h-8 px-3 rounded-lg text-xs font-black text-slate-600 bg-slate-100 hover:bg-slate-200 disabled:opacity-50"
          >
            이전
          </button>
          <div className="h-8 px-3 rounded-lg bg-slate-100 text-xs font-black text-slate-600 flex items-center">
            {totalPages === 0 ? 0 : page + 1} / {totalPages}
          </div>
          <button
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={totalPages === 0 || page >= totalPages - 1}
            className="h-8 px-3 rounded-lg text-xs font-black text-slate-600 bg-slate-100 hover:bg-slate-200 disabled:opacity-50"
          >
            다음
          </button>
        </div>
        <div className="flex items-center gap-2">
          <input
            value={keywordInput}
            onChange={(e) => setKeywordInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                setPage(0);
                setKeyword(keywordInput.trim());
              }
            }}
            placeholder="팀/구장 검색"
            className="h-8 w-64 rounded-lg border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20"
          />
          <button
            onClick={() => {
              setPage(0);
              setKeyword(keywordInput.trim());
            }}
            className="h-8 px-3 rounded-lg bg-[#0B1F3A] text-white text-xs font-black shadow-sm hover:bg-[#0E2746]"
          >
            검색
          </button>
          {keyword && (
            <button
              onClick={() => {
                setKeywordInput("");
                setKeyword("");
                setPage(0);
              }}
              className="h-8 px-3 rounded-lg text-xs font-black text-slate-600 bg-slate-100 hover:bg-slate-200"
            >
              초기화
            </button>
          )}
        </div>
      </div>

      {loadError && (
        <div className="text-sm font-bold text-red-500">{loadError}</div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-[0_10px_30px_rgba(10,30,60,0.08)]">
        <table className="w-full text-left">
          <thead>
            <tr className="text-white text-[10px] uppercase bg-[#0B1F3A]">
              <th className="py-3 px-4 font-black">Date/Time</th>
              <th className="py-3 px-4 font-black">Match</th>
              <th className="py-3 px-4 font-black">Stadium</th>
              <th className="py-3 px-4 font-black">Status</th>
              <th className="py-3 px-4 font-black text-right">Seats</th>
            </tr>
          </thead>
          <tbody className="text-sm font-bold text-slate-700">
            {schedules.length > 0 ? (
              schedules.map((g) => {
                const dt = g.gameDateTime?.split("T") ?? [];
                const dateStr = dt[0] ?? "-";
                const timeStr = dt[1]?.slice(0, 5) ?? "-";
                return (
                  <tr
                    key={g.gameId}
                    className="border-b border-slate-100 odd:bg-[#F6F7FA] hover:bg-[#EDF2FF] transition-colors"
                  >
                    <td className="py-3 px-4">
                      <div className="text-[10px] text-slate-400 font-black">
                        {dateStr}
                      </div>
                      <div className="text-sm font-black text-[#0B1F3A]">
                        {timeStr}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-black italic">
                        {g.awayTeamName}{" "}
                        <span className="text-[#C8102E] not-italic">VS</span>{" "}
                        {g.homeTeamName}
                      </div>
                    </td>
                    <td className="py-3 px-4">{g.stadiumName}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-1 rounded text-[10px] bg-[#0B1F3A]/10 text-[#0B1F3A]">
                          {statusLabels[g.status] ?? g.status}
                        </span>
                        <select
                          value={g.status}
                          onChange={(e) =>
                            updateStatus(g.gameId, e.target.value)
                          }
                          className="h-7 rounded-md border border-slate-200 bg-white px-2 text-[10px] font-black text-slate-600"
                        >
                          <option value="BEFORE">경기전</option>
                          <option value="PROCEEDING">예매중</option>
                          <option value="CANCEL">우천취소</option>
                          <option value="END">종료</option>
                        </select>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="text-[10px] text-slate-400 font-black">
                        SOLD {g.seatStats?.soldSeats ?? 0} / TOTAL{" "}
                        {g.seatStats?.totalSeats ?? 0}
                      </div>
                      <div className="text-xs font-black text-[#0B1F3A]">
                        AVAILABLE {g.seatStats?.availableSeats ?? 0}
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td
                  colSpan="5"
                  className="py-16 text-center text-slate-400 font-medium"
                >
                  등록된 경기 일정이 없습니다.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ScheduleList;
