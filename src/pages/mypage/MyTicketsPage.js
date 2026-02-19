import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

const MyTicketsPage = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("ISSUED");
  const [tickets, setTickets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [page, setPage] = useState(0);
  const [size] = useState(10);
  const [totalPages, setTotalPages] = useState(0);

  const statusLabel = {
    ISSUED: "발권",
    CANCELLED: "취소",
    USED: "사용",
  };

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        setIsLoading(true);
        setLoadError("");
        const res = await api.get("/tickets", {
          params: {
            status: activeTab,
            sortBy: "gameDateTime",
            sortDir: "asc",
            page,
            size,
          },
        });
        const payload = res?.data?.data ?? res?.data;
        setTickets(payload?.content ?? []);
        setTotalPages(payload?.totalPages ?? 0);
      } catch (e) {
        setLoadError("티켓 목록을 불러오지 못했습니다.");
        setTickets([]);
        setTotalPages(0);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTickets();
  }, [activeTab, page, size]);

  return (
    <div className="min-h-screen bg-[#F3F6FB] p-6 font-sans">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-end justify-between mb-6">
          <h2 className="text-2xl font-black text-[#001F3F]">
            내 티켓 목록
          </h2>
        </div>

        <div className="flex items-end gap-2 mb-6 border-b border-gray-200">
          {["ISSUED", "CANCELLED", "USED"].map((key) => {
            const isActive = activeTab === key;
            const tabColor =
              key === "ISSUED"
                ? "text-[#0B1F3A]"
                : key === "CANCELLED"
                  ? "text-[#C8102E]"
                  : "text-gray-500";
            const borderColor =
              key === "ISSUED"
                ? "border-[#0B1F3A]"
                : key === "CANCELLED"
                  ? "border-[#C8102E]"
                  : "border-gray-500";
            const lineColor =
              key === "ISSUED"
                ? "bg-[#0B1F3A]"
                : key === "CANCELLED"
                  ? "bg-[#C8102E]"
                  : "bg-gray-500";
            return (
              <button
                key={key}
                onClick={() => {
                  setActiveTab(key);
                  setPage(0);
                }}
                className={`relative px-5 py-2 text-xs font-black transition ${
                  isActive
                    ? `bg-white ${tabColor} border ${borderColor} border-b-white rounded-t-lg -mb-px shadow-sm`
                    : "text-gray-400 hover:text-[#001F3F]"
                }`}
              >
                {statusLabel[key]}
                {isActive && (
                  <span className={`absolute left-0 right-0 -bottom-[1px] h-[2px] ${lineColor}`}></span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-3">
          {isLoading ? (
            <div className="py-16 text-center text-gray-400 font-bold">
              불러오는 중...
            </div>
          ) : loadError ? (
            <div className="py-16 text-center text-red-500 font-bold">
              {loadError}
            </div>
          ) : tickets.length > 0 ? (
            tickets.map((ticket) => (
              <div
                key={ticket.ticketId}
                onClick={() => navigate(`/mypage/tickets/${ticket.ticketId}`)}
                className="relative overflow-hidden rounded-[1.2rem] border border-[#E2E8F0] bg-white shadow-[0_10px_24px_rgba(0,31,63,0.10)] cursor-pointer transition-all group"
              >
                <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,#ffffff_0,#ffffff_14px,#F7FAFF_14px,#F7FAFF_18px)] opacity-80 pointer-events-none"></div>

                <div className="relative z-10 grid grid-cols-[88px_1fr_120px]">
                  <div className="bg-[#0B1F3A] text-white px-3 py-4 flex flex-col items-center justify-between">
                    <span className="text-[10px] font-black tracking-[0.3em] text-white/70">
                      TICKET
                    </span>
                    <div className="w-10 h-10 rounded-full border-2 border-white/30 flex items-center justify-center text-[12px] font-black">
                      FB
                    </div>
                    <span className="text-[10px] font-bold text-white/60">
                      #{ticket.ticketId}
                    </span>
                  </div>

                  <div className="p-4">
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] font-black text-[#B10D12] uppercase tracking-[0.3em]">
                        {ticket.gameDateTime?.split("T")[1]?.slice(0, 5) ?? "-"}
                      </p>
                      <span className="text-[11px] text-gray-500 font-medium italic">
                        {ticket.stadiumName}
                      </span>
                    </div>
                    <p className="text-2xl font-black text-[#001F3F] mt-1">
                      {ticket.gameDateTime?.split("T")[0]}
                    </p>
                    <div className="mt-3">
                      <p className="text-lg font-black text-[#0B1F3A]">
                        {ticket.awayTeamName}{" "}
                        <span className="text-gray-300 mx-2 text-sm italic">
                          vs
                        </span>{" "}
                        {ticket.homeTeamName}
                      </p>
                      <p className="mt-1 text-[11px] text-gray-600 font-bold">
                        <span className="text-red-600">{ticket.zone}</span>{" "}
                        <span className="text-red-600">
                          {ticket.seatRow}-{ticket.seatNumber}
                        </span>{" "}
                        / {ticket.price?.toLocaleString?.() ?? "-"}원
                      </p>
                    </div>
                  </div>

                  <div className="relative bg-[#F8FAFF] border-l border-dashed border-[#E2E8F0] p-4 flex flex-col items-center justify-center gap-3">
                    <span className="text-[10px] font-black tracking-[0.3em] text-[#0B1F3A]">
                      STATUS
                    </span>
                    <span className="bg-[#0B1F3A] text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider">
                      {statusLabel[ticket.ticketStatus]}
                    </span>
                    <div className="h-8 w-16 bg-[repeating-linear-gradient(90deg,#0B1F3A_0,#0B1F3A_2px,transparent_2px,transparent_4px)] opacity-70 rounded-sm"></div>
                    <span className="text-[10px] text-gray-400 font-bold">
                      상세보기 〉
                    </span>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="py-16 text-center text-gray-400 font-bold">
              해당 티켓이 없습니다.
            </div>
          )}
        </div>

        <div className="flex items-center justify-center gap-2 mt-6">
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

export default MyTicketsPage;
