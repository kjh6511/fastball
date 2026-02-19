import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import api from "../../services/api";

const SeatDetailPage = () => {
  const { gameId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const zone = new URLSearchParams(location.search).get("zone");

  const [seats, setSeats] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isHolding, setIsHolding] = useState(false);
  const [isAutoHolding, setIsAutoHolding] = useState(false);
  const redirectToQueue = () => {
    setSeats([]);
    alert("아직 입장 순서가 아닙니다. 대기열 상태를 확인해주세요.");
    navigate("/games");
  };
  const [personCount, setPersonCount] = useState(1);
  const [selectedSeats, setSelectedSeats] = useState([]);

  useEffect(() => {
    setSelectedSeats([]);
  }, [personCount]);

  const handleAutoSelectSubmit = async () => {
    if (!zone) {
      alert("구역 정보가 없습니다.");
      return;
    }
    if (selectedSeats.length > 0) {
      const ok = window.confirm(
        "자동배정을 진행하면 기존 선택 좌석은 해제됩니다. 계속할까요?"
      );
      if (!ok) return;
      setSelectedSeats([]);
    }
    try {
      setIsAutoHolding(true);
      const statusRes = await api.get(`/queue/games/${gameId}/status`);
      const statusData = statusRes?.data?.data ?? statusRes?.data;
      if (!statusData?.allowed) {
        redirectToQueue();
        return;
      }
      const res = await api.post(`/bookings/games/${gameId}/auto-hold`, {
        zone,
        count: personCount,
      });
      const bookingPayload = res?.data?.data ?? res?.data;
      const bookingId =
        typeof bookingPayload === "object"
          ? bookingPayload?.bookingId
          : bookingPayload;
      if (!bookingId) {
        alert("예약 정보를 가져오지 못했습니다.");
        return;
      }
      window.sessionStorage.setItem("bookingId", String(bookingId));
      navigate("/payment", {
        state: {
          bookingId,
          sectionName: zone,
        },
      });
    } catch (e) {
      const code = e?.response?.data?.errorCode;
      if (e?.response?.status === 401) {
        navigate("/login");
        return;
      }
      if (e?.response?.status === 403 && code === "Q001") {
        redirectToQueue();
        return;
      }
      if (e?.response?.status === 403) {
        alert("접근 권한이 없습니다.");
        return;
      }
      fetchSeats();
      alert("예매가능한 좌석이 없습니다.");
    } finally {
      setIsAutoHolding(false);
    }
  };
  const handlePaymentGo = async () => {
    if (selectedSeats.length < personCount) return;
    if (selectedSeats.length > 4) {
      alert("한 번에 최대 4좌석까지만 예매할 수 있습니다.");
      return;
    }
    try {
      setIsHolding(true);
      const statusRes = await api.get(`/queue/games/${gameId}/status`);
      const statusData = statusRes?.data?.data ?? statusRes?.data;
      if (!statusData?.allowed) {
        redirectToQueue();
        return;
      }
      const res = await api.post(`/bookings/games/${gameId}/hold`, {
        seatIds: selectedSeats.map((id) => Number(id)),
      });
      const bookingPayload = res?.data?.data ?? res?.data;
      const bookingId =
        typeof bookingPayload === "object"
          ? bookingPayload?.bookingId
          : bookingPayload;
      if (!bookingId) {
        alert("예약 정보를 가져오지 못했습니다.");
        return;
      }
      window.sessionStorage.setItem("bookingId", String(bookingId));
      navigate("/payment", {
        state: {
          bookingId,
          sectionName: zone,
        },
      });
    } catch (e) {
      const code = e?.response?.data?.errorCode;
      if (e?.response?.status === 401) {
        navigate("/login");
        return;
      }
      if (e?.response?.status === 403 && code === "Q001") {
        redirectToQueue();
        return;
      }
      if (e?.response?.status === 403) {
        alert("접근 권한이 없습니다.");
        return;
      }
      if (e?.response?.status === 409 || code === "B002") {
        alert("이미 선택되었거나 판매 완료된 좌석입니다.");
        setSelectedSeats([]);
        fetchSeats();
        return;
      }
      alert("좌석 선점에 실패했습니다.");
    } finally {
      setIsHolding(false);
    }
  };

  const fetchSeats = useCallback(async () => {
    if (!gameId || !zone) return;
    try {
      setIsLoading(true);
      const statusRes = await api.get(`/queue/games/${gameId}/status`);
      const statusData = statusRes?.data?.data ?? statusRes?.data;
      if (!statusData?.allowed) {
        redirectToQueue();
        return;
      }
      const res = await api.get(`/bookings/games/${gameId}/zones/seats`, {
        params: { zone },
      });
      const payload = res?.data?.data ?? res?.data;
      setSeats(payload ?? []);
    } catch (e) {
      const code = e?.response?.data?.errorCode;
      if (e?.response?.status === 401) {
        navigate("/login");
        return;
      }
      if (e?.response?.status === 403 && code === "Q001") {
        redirectToQueue();
        return;
      }
      if (e?.response?.status === 403) {
        alert("접근 권한이 없습니다.");
        return;
      }
      setSeats([]);
    } finally {
      setIsLoading(false);
    }
  }, [gameId, zone]);

  useEffect(() => {
    fetchSeats();
  }, [fetchSeats]);

  const toggleSeat = useCallback(
    (seatId) => {
      if (selectedSeats.includes(seatId)) {
        setSelectedSeats(selectedSeats.filter((s) => s !== seatId));
      } else {
        if (selectedSeats.length >= personCount)
          return alert(`${personCount}명까지 선택 가능합니다.`);
        setSelectedSeats([...selectedSeats, seatId]);
      }
    },
    [personCount, selectedSeats]
  );

  const handleSeatClick = useCallback(
    (seatKey, status) => {
      if (status && status !== "AVAILABLE") {
        alert("이미 선택되었거나 판매 완료된 좌석입니다.");
        fetchSeats();
        return;
      }
      toggleSeat(seatKey);
    },
    [fetchSeats, toggleSeat]
  );

  const { rows, cols, seatMap, seatById } = useMemo(() => {
    const map = new Map();
    const byId = new Map();
    const rowSet = new Set();
    const colSet = new Set();
    seats.forEach((s) => {
      const rowNum =
        s.rowNum ??
        s.row ??
        s.rowIndex ??
        s.rowNo;
      const colNum =
        s.colNum ??
        s.col ??
        s.colIndex ??
        s.colNo;
      const id = s.seatId ?? s.id;
      if (id != null) byId.set(id, s);
      if (rowNum != null && colNum != null) {
        rowSet.add(Number(rowNum));
        colSet.add(Number(colNum));
        map.set(`${rowNum}-${colNum}`, s);
      }
    });
    const rowNums = Array.from(rowSet).sort((a, b) => a - b);
    const colNums = Array.from(colSet).sort((a, b) => a - b);
    return { rows: rowNums, cols: colNums, seatMap: map, seatById: byId };
  }, [seats]);

  const getSeatPrice = (seatId) => {
    const seat = seatById.get(seatId);
    const price =
      seat?.price ??
      seat?.seatPrice ??
      seat?.basePrice ??
      seat?.base_price ??
      0;
    return Number(price) || 0;
  };

  const totalPrice = selectedSeats.reduce(
    (sum, id) => sum + getSeatPrice(id),
    0
  );

  return (
    // 전체 페이지를 h-screen(화면 높이 100%)으로 고정
    <div className="h-screen w-full flex flex-col bg-white overflow-hidden relative pt-16">
      {/* [1. 상단 정보 바] 고정 높이 */}
      <div className="h-14 border-b border-gray-100 px-8 flex justify-between items-center bg-white shrink-0 z-30">
        <button
          onClick={() => navigate(-1)}
          className="text-gray-400 hover:text-black font-bold text-sm"
        >
          〈 구역 선택
        </button>
        <h2 className="text-xl font-black text-[#001F3F]">
          {zone || "구역 선택"}
        </h2>
        <div className="w-16"></div>
      </div>

      {/* [2. 중앙 좌석 영역] flex-1로 남는 모든 공간 차지, 내용이 넘치면 여기만 스크롤 */}
      <div className="flex-1 overflow-y-auto bg-gray-50 flex flex-col items-center pt-8 pb-32">
        {/* 그라운드 방향 */}
        <div className="w-full max-w-md bg-gray-200 py-1.5 rounded-lg mb-10 flex items-center justify-center border-b-2 border-gray-300">
          <span className="text-[10px] text-gray-500 font-bold tracking-[0.5em]">
            GROUND
          </span>
        </div>

        {/* 좌석 그리드: 크기를 키우고 간격을 안정적으로 배치 */}
        {isLoading ? (
          <div className="flex justify-center items-center py-10">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-red-600"></div>
          </div>
        ) : rows.length > 0 ? (
          <div className="flex flex-col gap-3 shrink-0">
            {rows.map((rowNum) => (
              <div key={rowNum} className="flex gap-3 items-center">
                <span className="w-8 text-xs font-black text-gray-300 text-center">
                  {String.fromCharCode(65 + Math.max(0, Number(rowNum) - 1))}
                </span>
                {cols.map((colNum) => {
                  const seatId = `${rowNum}-${colNum}`;
                  const seat = seatMap.get(seatId);
                  const seatKey = seat?.seatId ?? seat?.id ?? seatId;
                  const isSelected = selectedSeats.includes(seatKey);
                  const status = seat?.status ?? seat?.seatStatus;
                  const isReserved = status && status !== "AVAILABLE";
                  return (
                    <button
                      key={seatId}
                      disabled={isReserved}
                      onClick={() => handleSeatClick(seatKey, status)}
                      className={`w-9 h-11 rounded-t-xl transition-all font-bold text-xs
                        ${
                          isReserved
                            ? "bg-gray-200 text-transparent cursor-not-allowed"
                            : isSelected
                              ? "bg-red-600 text-white shadow-lg scale-110 -translate-y-1"
                              : "bg-white border-2 border-[#001F3F] text-[#001F3F] hover:bg-blue-50"
                        }
                      `}
                    >
                      {Number(colNum)}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        ) : (
          <div className="py-12 text-center text-gray-400 font-bold">
            좌석 정보를 불러올 수 없습니다.
          </div>
        )}

        {/* 범례: 좌석 바로 아래에 배치 */}
        <div className="flex justify-center gap-8 mt-10 py-2 shrink-0">
          <div className="flex items-center gap-2 text-xs font-bold text-gray-400">
            <div className="w-4 h-4 bg-white border-2 border-[#001F3F] rounded-sm"></div>{" "}
            선택가능
          </div>
          <div className="flex items-center gap-2 text-xs font-bold text-gray-400">
            <div className="w-4 h-4 bg-red-600 rounded-sm"></div> 선택됨
          </div>
          <div className="flex items-center gap-2 text-xs font-bold text-gray-400">
            <div className="w-4 h-4 bg-gray-200 rounded-sm"></div> 예매완료
          </div>
        </div>
      </div>

      {/* [3. 하단 액션 바] fixed로 화면 맨 아래에 강제 고정 */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-6 z-40 shadow-[0_-10px_30px_rgba(0,0,0,0.08)]">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-6">
          {/* 인원 선택 부분 */}
          <div className="flex flex-col gap-1 border-r border-gray-100 pr-8 shrink-0">
            <span className="font-black text-gray-300 text-[10px] uppercase">
              인원 선택
            </span>
            <div className="flex gap-2">
              {[1, 2, 3, 4].map((num) => (
                <button
                  key={num}
                  onClick={() => setPersonCount(num)}
                  className={`w-10 h-10 rounded-xl font-black text-sm transition-all
                    ${personCount === num ? "bg-[#001F3F] text-white" : "bg-gray-100 text-gray-400 hover:bg-gray-200"}`}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>

          {/* 선택된 좌석 텍스트 정보 */}
          <div className="flex-1 px-4 min-w-0">
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
              Selected ({selectedSeats.length}/{personCount})
            </span>
            <div className="flex gap-2 mt-1 min-h-[30px] items-center overflow-x-auto whitespace-nowrap">
              {selectedSeats.length > 0 ? (
                selectedSeats.map((seatId) => {
                  const seat = seatById.get(seatId);
                  return (
                    <span
                      key={seatId}
                      className="text-red-600 text-lg font-black"
                    >
                      {seat?.seatNumber ?? seatId}
                    </span>
                  );
                })
              ) : (
                <span className="text-sm text-gray-300 font-bold italic">
                  좌석을 선택해 주세요
                </span>
              )}
            </div>
          </div>

          {/* 결제 및 버튼 그룹 */}
          <div className="flex items-center gap-4 shrink-0">
            <div className="text-right mr-2">
              <p className="text-[10px] font-black text-gray-400 uppercase leading-none mb-1">
                Total
              </p>
              <p className="text-2xl font-black text-[#001F3F]">
                {totalPrice.toLocaleString()}{" "}
                <span className="text-sm font-bold">원</span>
              </p>
            </div>

            <button
              onClick={handleAutoSelectSubmit}
              disabled={isAutoHolding}
              className="bg-blue-600 text-white px-8 py-4 rounded-xl font-black text-lg hover:bg-blue-700 shadow-lg active:scale-95 transition-all disabled:bg-blue-200 disabled:text-white/70"
            >
              {isAutoHolding ? "자동배정 중..." : "자동배정"}
            </button>

            <button
              onClick={handlePaymentGo}
              disabled={selectedSeats.length < personCount || isHolding}
              className="bg-[#001F3F] text-white px-10 py-4 rounded-xl font-black text-lg hover:bg-red-600 transition-all disabled:bg-gray-200 disabled:text-gray-400 shadow-xl active:scale-95"
            >
              {isHolding ? "선점 중..." : "예매하기"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SeatDetailPage;
