import React, { useEffect, useState } from "react";
import api from "../../services/api";

const TicketStatusList = () => {
  const [tickets, setTickets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [page, setPage] = useState(0);
  const [size] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [teamId, setTeamId] = useState("");
  const [date, setDate] = useState("");
  const [status, setStatus] = useState("");
  const [sortBy, setSortBy] = useState("gameDateTime");
  const [sortDir, setSortDir] = useState("asc");
  const [teams, setTeams] = useState([]);

  const statusLabel = {
    ISSUED: "발권",
    CANCELLED: "취소",
    USED: "사용",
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
    const fetchTickets = async () => {
      try {
        setIsLoading(true);
        setLoadError("");
        const params = { page, size, sortBy, sortDir };
        if (teamId) params.teamId = teamId;
        if (date) params.date = date;
        if (status) params.status = status;
        const res = await api.get("/admin/tickets", { params });
        const payload = res?.data?.data ?? res?.data;
        setTickets(payload?.content ?? []);
        setTotalPages(payload?.totalPages ?? 0);
        setTotalElements(payload?.totalElements ?? 0);
      } catch (e) {
        setLoadError("예매 현황을 불러오지 못했습니다.");
        setTickets([]);
        setTotalPages(0);
        setTotalElements(0);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTickets();
  }, [page, size, teamId, date, status, sortBy, sortDir]);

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
        <h3 className="text-sm font-black text-[#0B1F3A]">예매 현황</h3>
        <p className="text-xs text-slate-500 font-black">
          총 {totalElements}개
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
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
          <option value="ISSUED">발권</option>
          <option value="CANCELLED">취소</option>
          <option value="USED">사용</option>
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
            setTeamId("");
            setDate("");
            setStatus("");
            setSortBy("gameDateTime");
            setSortDir("asc");
          }}
          className="h-8 px-3 rounded-lg text-xs font-black text-slate-600 bg-slate-100 hover:bg-slate-200"
        >
          전체보기
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="grid grid-cols-7 gap-2 bg-[#0B1F3A] text-white text-xs font-black px-4 py-3">
          <span>티켓번호</span>
          <span>상태</span>
          <span>경기일</span>
          <span>매치</span>
          <span>회원ID</span>
          <span>로그인ID</span>
          <span>등록일</span>
        </div>

        {loadError ? (
          <div className="py-16 text-center text-red-500 font-bold">
            {loadError}
          </div>
        ) : tickets.length > 0 ? (
          tickets.map((t) => (
            <div
              key={t.ticketId}
              className="grid grid-cols-7 gap-2 px-4 py-3 text-xs text-slate-700 border-t border-slate-100"
            >
              <span className="font-bold">{t.ticketNumber}</span>
              <span>{statusLabel[t.status] ?? t.status}</span>
              <span>{t.gameDateTime?.split("T")[0]}</span>
              <span className="text-slate-800 font-bold">
                {t.awayTeamName} vs {t.homeTeamName}
              </span>
              <span>{t.memberId}</span>
              <span>{t.memberLoginId}</span>
              <span>{t.createdAt?.replace("T", " ").slice(0, 16)}</span>
            </div>
          ))
        ) : (
          <div className="py-16 text-center text-gray-400 font-bold">
            예매 내역이 없습니다.
          </div>
        )}
      </div>

      <div className="flex items-center justify-center gap-2">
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
    </div>
  );
};

export default TicketStatusList;
