import React, { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import api, { getErrorMessage } from "../../services/api";
import { tokenStore } from "../../services/tokenStore";

const PaymentPage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // 이전 페이지에서 넘어온 데이터 (좌석 정보, 구역 등)
  // 데이터가 없을 경우를 대비한 더미 데이터 포함
  const {
    bookingId: stateBookingId,
    selectedSeats = [],
    sectionName = "",
    totalPrice = 0,
  } = location.state || {};
  const bookingId =
    stateBookingId ?? window.sessionStorage.getItem("bookingId");

  const [summary, setSummary] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCoupon, setSelectedCoupon] = useState("none");
  const [paymentMethod, setPaymentMethod] = useState("card");
  const isPaidRef = useRef(false);
  const cancelRequestedRef = useRef(false);

  const handleQueueBlocked = (error) => {
    const code = error?.response?.data?.errorCode;
    if (error?.response?.status === 403 && code === "Q001") {
      alert("아직 입장 순서가 아닙니다. 대기열 상태를 확인해주세요.");
      navigate("/games");
      return true;
    }
    return false;
  };

  const cancelBooking = useCallback(
    async ({ silent = false, redirect = true } = {}) => {
      if (!bookingId || isPaidRef.current || cancelRequestedRef.current) {
        return;
      }
      try {
        cancelRequestedRef.current = true;
        await api.post(`/bookings/${bookingId}/cancel`);
        window.sessionStorage.removeItem("bookingId");
        if (!silent) {
          alert("예매가 취소되었습니다.");
        }
        if (redirect) {
          navigate("/games");
        }
      } catch (e) {
        cancelRequestedRef.current = false;
        if (!silent) {
          alert(`예매 취소 실패: ${getErrorMessage(e)}`);
        }
      }
    },
    [bookingId, navigate]
  );

  const cancelBookingOnUnload = useCallback(() => {
    if (!bookingId || isPaidRef.current || cancelRequestedRef.current) return;
    cancelRequestedRef.current = true;
    const token = tokenStore.getAccessToken();
    fetch(`${api.defaults.baseURL}/bookings/${bookingId}/cancel`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      keepalive: true,
    }).catch(() => {});
  }, [bookingId]);

  useEffect(() => {
    const fetchSummary = async () => {
      if (!bookingId) {
        setIsLoading(false);
        return;
      }
      try {
        setIsLoading(true);
        const res = await api.get(`/bookings/${bookingId}/summary`);
        const payload = res?.data?.data ?? res?.data;
        setSummary(payload ?? null);
      } catch (e) {
        if (handleQueueBlocked(e)) return;
        setSummary(null);
      } finally {
        setIsLoading(false);
      }
    };
    fetchSummary();
  }, [bookingId]);

  useEffect(() => {
    const onBeforeUnload = () => {
      cancelBookingOnUnload();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => {
      cancelBookingOnUnload();
      window.removeEventListener("beforeunload", onBeforeUnload);
    };
  }, [cancelBookingOnUnload]);

  const displaySeats = summary?.seats ?? selectedSeats;
  const displayStadium = summary?.stadiumName ?? sectionName;
  const displayGameTime = summary?.gameDateTime ?? "";
  const displayTotal = summary?.totalPrice ?? totalPrice;
  const displayMemberName = summary?.memberName ?? "회원";
  const displayMemberEmail = summary?.memberEmail ?? "";
  const displayHomeTeam = summary?.homeTeamName ?? "";
  const displayAwayTeam = summary?.awayTeamName ?? "";

  // 쿠폰 할인 계산
  const discount = selectedCoupon === "welcome" ? 3000 : 0;
  const finalAmount = displayTotal - discount;

  const handlePayment = async () => {
    try {
      if (!bookingId) {
        alert("결제 정보를 찾을 수 없습니다.");
        navigate("/games");
        return;
      }
      await api.post(`/bookings/${bookingId}/pay`);
      isPaidRef.current = true;
      alert("결제가 완료되었습니다! 즐거운 관람 되세요.");
      navigate("/mypage/tickets"); // 내 티켓 목록으로 이동
    } catch (e) {
      if (handleQueueBlocked(e)) return;
      if (e?.response?.status === 403) {
        alert("결제 권한이 없습니다.");
        await cancelBooking({ silent: true, redirect: true });
        return;
      }
      await cancelBooking({ silent: true, redirect: false });
      alert(`결제 실패: ${getErrorMessage(e)}`);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20 font-sans pt-16">
      {/* 상단 헤더 */}
      <div className="bg-white border-b border-gray-100 py-4 px-8 flex justify-between items-center sticky top-16 z-50 shadow-sm">
        <button
          onClick={async () => {
            const ok = window.confirm("결제를 취소하고 예매를 종료할까요?");
            if (!ok) return;
            await cancelBooking({ silent: false, redirect: true });
          }}
          className="text-gray-400 hover:text-black font-bold text-sm"
        >
          〈 결제 취소
        </button>
        <h2 className="text-xl font-black text-[#001F3F]">결제하기</h2>
        <div className="w-16"></div>
      </div>

      <div className="max-w-4xl mx-auto mt-8 px-4 grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* 왼쪽 영역: 정보 입력 및 선택 */}
        <div className="md:col-span-2 flex flex-col gap-6">
          {/* 1. 예매 정보 확인 */}
          <section className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-black mb-4 flex items-center gap-2">
              <span className="w-1.5 h-5 bg-[#001F3F] rounded-full"></span>
              예매 정보 확인
            </h3>
            {isLoading ? (
              <div className="flex justify-center items-center py-10">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-red-600"></div>
              </div>
            ) : !bookingId ? (
              <div className="py-10 text-center text-gray-400 font-bold">
                결제 정보를 찾을 수 없습니다.
              </div>
            ) : (
            <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-xl">
              <div>
                <p className="text-[10px] text-gray-400 font-bold uppercase">
                  선택 구역
                </p>
                <p className="font-black text-[#001F3F]">{displayStadium}</p>
              </div>
              <div>
                <p className="text-[10px] text-gray-400 font-bold uppercase">
                  선택 좌석
                </p>
                <p className="font-black text-red-600">
                  {Array.isArray(displaySeats)
                    ? displaySeats.join(", ")
                    : String(displaySeats)}
                </p>
              </div>
              <div className="col-span-2 border-t border-gray-200 pt-2 mt-2">
                <p className="text-[10px] text-gray-400 font-bold uppercase">
                  경기 일시
                </p>
                <p className="font-bold text-gray-700">
                  {displayGameTime.replace("T", " ")}
                </p>
              </div>
              <div className="col-span-2 border-t border-gray-200 pt-2 mt-2">
                <p className="text-[10px] text-gray-400 font-bold uppercase">
                  경기
                </p>
                <p className="font-bold text-gray-700">
                  {displayAwayTeam && displayHomeTeam
                    ? `${displayAwayTeam} vs ${displayHomeTeam}`
                    : "-"}
                </p>
              </div>
              <div className="col-span-2 border-t border-gray-200 pt-2 mt-2">
                <p className="text-[10px] text-gray-400 font-bold uppercase">
                  예매자 정보
                </p>
                <p className="font-bold text-gray-700">
                  {displayMemberName}
                  {displayMemberEmail ? ` (${displayMemberEmail})` : ""}
                </p>
              </div>
            </div>
            )}
          </section>

          {/* 2. 할인 쿠폰 선택 */}
          <section className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-black mb-4 flex items-center gap-2">
              <span className="w-1.5 h-5 bg-[#001F3F] rounded-full"></span>
              할인 쿠폰
            </h3>
            <select
              value={selectedCoupon}
              onChange={(e) => setSelectedCoupon(e.target.value)}
              className="w-full p-4 border-2 border-gray-100 rounded-xl outline-none focus:border-[#001F3F] font-bold text-gray-700 appearance-none bg-white cursor-pointer"
            >
              <option value="none">사용 가능한 쿠폰을 선택하세요</option>
              <option value="welcome">
                신규 회원 가입 기념 할인 (-3,000원)
              </option>
              <option value="event">시즌 개막 기념 이벤트 쿠폰 (준비중)</option>
            </select>
          </section>

          {/* 3. 결제 수단 선택 */}
          <section className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-black mb-4 flex items-center gap-2">
              <span className="w-1.5 h-5 bg-[#001F3F] rounded-full"></span>
              결제 수단
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { id: "card", name: "신용카드" },
                { id: "kakao", name: "카카오페이" },
                { id: "naver", name: "네이버페이" },
                { id: "bank", name: "계좌이체" },
              ].map((method) => (
                <button
                  key={method.id}
                  onClick={() => setPaymentMethod(method.id)}
                  className={`py-4 rounded-xl font-black text-sm transition-all border-2
                    ${
                      paymentMethod === method.id
                        ? "border-[#001F3F] bg-blue-50 text-[#001F3F]"
                        : "border-gray-50 bg-gray-50 text-gray-400 hover:bg-gray-100"
                    }`}
                >
                  {method.name}
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* 오른쪽 영역: 최종 결제 금액 요약 (Sticky) */}
        <div className="md:col-span-1 min-w-[320px]">
          <div className="bg-[#001F3F] text-white p-8 rounded-[2.5rem] shadow-xl sticky top-24">
            <h3 className="text-xl font-black mb-6 border-b border-white/10 pb-4 italic uppercase">
              Order Summary
            </h3>

            <div className="space-y-4 mb-10">
              <div className="flex justify-between items-center opacity-70">
                <span className="text-sm font-bold">주문 금액</span>
                <span className="font-black">
                  {displayTotal.toLocaleString()}원
                </span>
              </div>
              <div className="flex justify-between items-center text-red-400 font-bold">
                <span className="text-sm">쿠폰 할인</span>
                <span className="font-black">
                  -{discount.toLocaleString()}원
                </span>
              </div>
              <div className="flex justify-between items-center pt-4 border-t border-white/10 mt-4">
                <span className="text-lg font-black">최종 결제 금액</span>
                <span className="text-2xl font-black text-white">
                  {finalAmount.toLocaleString()}원
                </span>
              </div>
            </div>

            <button
              onClick={handlePayment}
              className="w-full bg-red-600 hover:bg-red-500 text-white py-5 rounded-2xl font-black text-xl transition-all shadow-lg active:scale-95"
            >
              결제하기
            </button>
            <button
              onClick={async () => {
                const ok = window.confirm("결제를 취소하고 예매를 종료할까요?");
                if (!ok) return;
                await cancelBooking({ silent: false, redirect: true });
              }}
              className="w-full mt-3 bg-white/10 hover:bg-white/20 text-white py-3 rounded-2xl font-black text-sm transition-all"
            >
              취소
            </button>
            <p className="text-[10px] text-center mt-4 opacity-40 font-bold">
              위 결제 내용을 확인하였으며, <br />
              취소 및 환불 규정에 동의합니다.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentPage;
