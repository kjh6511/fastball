import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api, { getErrorMessage } from "../../services/api";

const TicketDetailPage = () => {
  const { id } = useParams();
  const ticketId = id;
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    const fetchTicket = async () => {
      try {
        setIsLoading(true);
        setLoadError("");
        const res = await api.get(`/tickets/${ticketId}`);
        const payload = res?.data?.data ?? res?.data;
        setTicket(payload ?? null);
      } catch (e) {
        setTicket(null);
        setLoadError(`티켓 정보를 불러오지 못했습니다. ${getErrorMessage(e)}`);
      } finally {
        setIsLoading(false);
      }
    };
    if (ticketId) fetchTicket();
    else {
      setIsLoading(false);
      setLoadError("티켓 정보를 찾을 수 없습니다.");
    }
  }, [ticketId]);

  // 취소 핸들러
  const handleCancel = async () => {
    if (!ticket?.cancelable) return;
    const confirmCancel = window.confirm(
      "정말로 예매를 취소하시겠습니까? 취소 시 복구가 불가능합니다.",
    );
    if (confirmCancel) {
      try {
        await api.post(`/tickets/${ticketId}/cancel`);
        alert(
          "예매 취소가 완료되었습니다. 환불은 결제 수단에 따라 3~5일 소요됩니다.",
        );
        navigate("/mypage/tickets"); // 목록으로 돌아가기
      } catch (e) {
        alert(`취소 실패: ${getErrorMessage(e)}`);
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#001F3F] p-6 flex items-center justify-center font-sans">
      <div className="max-w-sm w-full bg-white rounded-[2.5rem] overflow-hidden shadow-2xl">
        {isLoading ? (
          <div className="p-10 text-center text-gray-400 font-bold">
            불러오는 중...
          </div>
        ) : loadError ? (
          <div className="p-10 text-center text-red-500 font-bold">
            {loadError}
          </div>
        ) : ticket ? (
          <>
        {/* 티켓 상단 (점선 효과) */}
        <div className="bg-red-600 p-6 text-white text-center">
          <p className="text-[10px] font-black opacity-70 uppercase tracking-[0.2em] mb-1">
            Mobile Ticket
          </p>
          <h2 className="text-2xl font-black">
            {ticket.awayTeamName} vs {ticket.homeTeamName}
          </h2>
          <p className="text-sm font-bold opacity-90">
            {ticket.stadiumName} | {ticket.gameDateTime?.replace("T", " ")}
          </p>
        </div>

        {/* 티켓 중앙 (바코드 영역) */}
        <div className="p-8 flex flex-col items-center border-b-2 border-dashed border-gray-100 relative">
          {/* 티켓 옆면 홈 효과 */}
          <div className="absolute -left-3 top-[-12px] w-6 h-6 bg-[#001F3F] rounded-full"></div>
          <div className="absolute -right-3 top-[-12px] w-6 h-6 bg-[#001F3F] rounded-full"></div>

          <div className="w-full h-24 bg-gray-100 rounded-lg flex items-center justify-center mb-4">
            {/* 바코드 이미지 들어갈 자리 */}
            <div className="flex gap-1 items-end h-12">
              {[2, 4, 1, 3, 2, 5, 2, 4, 1, 3, 2].map((h, i) => (
                <div
                  key={i}
                  className="bg-black w-1"
                  style={{ height: `${h * 10}%` }}
                ></div>
              ))}
              <div className="bg-black w-3 h-full mx-1"></div>
              {[3, 1, 4, 2, 5, 1, 3].map((h, i) => (
                <div
                  key={i}
                  className="bg-black w-1"
                  style={{ height: `${h * 10}%` }}
                ></div>
              ))}
            </div>
          </div>
          <p className="text-[10px] font-mono text-gray-400 font-bold">
            {ticket.tickeNumber ?? ticket.ticketNumber ?? ticketId}
          </p>
        </div>

        {/* 티켓 하단 (상세 정보) */}
        <div className="p-8">
          <div className="grid grid-cols-2 gap-y-4 mb-8">
            <div>
              <p className="text-[10px] text-gray-400 font-black uppercase">
                구역
              </p>
              <p className="font-black text-lg text-[#001F3F]">
                {ticket.zone}
              </p>
            </div>
            <div>
              <p className="text-[10px] text-gray-400 font-black uppercase">
                좌석
              </p>
              <p className="font-black text-lg text-red-600">
                {ticket.seatRow}-{ticket.seatNumber}
              </p>
            </div>
            <div>
              <p className="text-[10px] text-gray-400 font-black uppercase">
                예매자
              </p>
              <p className="font-bold text-gray-700">
                {ticket.memberName}
                {ticket.memberEmail ? ` (${ticket.memberEmail})` : ""}
              </p>
            </div>
            <div>
              <p className="text-[10px] text-gray-400 font-black uppercase">
                결제금액
              </p>
              <p className="font-bold text-gray-700">
                {ticket.seatPrice?.toLocaleString?.() ?? "-"}원
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <button
              onClick={() => navigate("/my-tickets")}
              onClick={() => navigate("/mypage/tickets")}
              className="w-full bg-gray-100 text-gray-400 py-3 rounded-xl font-black text-sm hover:bg-gray-200"
            >
              목록으로 돌아가기
            </button>
            <button
              onClick={handleCancel}
              disabled={!ticket.cancelable}
              className="w-full text-red-600 py-2 rounded-xl font-black text-xs hover:bg-red-50 underline underline-offset-4 disabled:text-gray-300 disabled:no-underline disabled:hover:bg-transparent"
            >
              예매 취소하기
            </button>
            {!ticket.cancelable && ticket.notCancelableReason && (
              <p className="text-[10px] text-gray-400 font-bold text-center">
                {ticket.notCancelableReason}
              </p>
            )}
          </div>
        </div>
        </>
        ) : null}
      </div>
    </div>
  );
};

export default TicketDetailPage;
