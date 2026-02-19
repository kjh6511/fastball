import React, { useState } from "react";
import api from "../../services/api";
import { STADIUM_PRESETS, COMMON_SEATS } from "../../utils/stadiumData";

const StadiumModal = ({ isOpen, onClose }) => {
  const [stadiumData, setStadiumData] = useState({
    name: Object.keys(STADIUM_PRESETS)[0], // 첫 번째 구장 기본 선택
    location: STADIUM_PRESETS[Object.keys(STADIUM_PRESETS)[0]],
    seatPolicies: COMMON_SEATS,
  });

  const isManualInput = !STADIUM_PRESETS[stadiumData.name];

  const handleStadiumSelect = (e) => {
    const selectedName = e.target.value;
    if (selectedName === "직접 입력") {
      setStadiumData({
        name: "",
        location: "",
        seatPolicies: COMMON_SEATS,
      });
    } else {
      setStadiumData({
        name: selectedName,
        location: STADIUM_PRESETS[selectedName],
        seatPolicies: COMMON_SEATS,
      });
    }
  };

  const handleBatchInsert = async () => {
    try {
      const payload = {
        name: stadiumData.name,
        location: stadiumData.location,
        seatPolicies: stadiumData.seatPolicies,
      };
      // 실제 API 호출 (컨텍스트 패스 /api 고려)
      await api.post("/admin/stadiums", payload);
      alert("야구장 및 좌석 등록이 완료되었습니다!");
      onClose();
    } catch (error) {
      alert("등록 실패: " + error.message);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 font-sans">
      <div className="w-full max-w-5xl overflow-hidden rounded-[2.5rem] shadow-2xl bg-white">
        <div className="grid grid-cols-1 md:grid-cols-5">
          {/* LEFT: form */}
          <div className="md:col-span-2 bg-[#0B1F3A] text-white p-8">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-2xl font-black italic tracking-tighter uppercase">
                  구장 등록
                </h2>
                <p className="text-xs text-white/60 font-bold mt-1">
                  좌석 구역 기본값 적용
                </p>
              </div>
              <button
                onClick={onClose}
                className="text-white/50 hover:text-white text-3xl transition-colors"
              >
                &times;
              </button>
            </div>

            <div className="mt-8 space-y-6">
              <div>
                <label className="block text-[10px] font-black text-white/60 mb-2 uppercase tracking-widest">
                  구장 선택
                </label>
                <select
                  value={
                    STADIUM_PRESETS[stadiumData.name]
                      ? stadiumData.name
                      : "직접 입력"
                  }
                  onChange={handleStadiumSelect}
                  className="w-full bg-white text-[#0B1F3A] border border-white/20 p-3 rounded-xl font-black shadow-sm outline-none focus:ring-2 focus:ring-[#C8102E] transition-all"
                >
                  {Object.keys(STADIUM_PRESETS).map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                  <option value="직접 입력">직접 입력</option>
                </select>
                {isManualInput && (
                  <input
                    type="text"
                    placeholder="구장 명칭 입력"
                    className="w-full mt-3 bg-white text-[#0B1F3A] border-2 border-[#C8102E]/30 p-3 rounded-xl text-sm font-bold outline-none focus:border-[#C8102E]"
                    onChange={(e) =>
                      setStadiumData({ ...stadiumData, name: e.target.value })
                    }
                  />
                )}
              </div>

              <div>
                <label className="block text-[10px] font-black text-white/60 mb-2 uppercase tracking-widest">
                  지역
                </label>
                <input
                  type="text"
                  value={stadiumData.location}
                  readOnly={!isManualInput}
                  placeholder={isManualInput ? "예: 강원" : ""}
                  className={`w-full p-3 rounded-xl font-bold outline-none transition-all ${
                    isManualInput
                      ? "bg-white text-[#0B1F3A] border-2 border-[#C8102E]/30 shadow-inner"
                      : "bg-white/20 text-white/70 cursor-not-allowed border-transparent"
                  }`}
                  onChange={(e) =>
                    setStadiumData({ ...stadiumData, location: e.target.value })
                  }
                />
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-[10px] font-black text-white/60 uppercase tracking-widest">
                  기본 좌석 정책
                </p>
                <p className="mt-2 text-sm font-black">
                  {stadiumData.seatPolicies.length}개 구역 자동 적용
                </p>
                <p className="text-[10px] text-white/60 mt-1">
                  가격 범위 10,000 ~ 20,000원
                </p>
              </div>
            </div>
          </div>

          {/* RIGHT: preview */}
          <div className="md:col-span-3 p-8 bg-[#F7F8FB]">
            <div className="flex justify-between items-center mb-5">
              <h3 className="font-black text-[#0B1F3A] uppercase tracking-tighter">
                좌석 구성 미리보기
              </h3>
              <span className="text-[10px] font-black bg-[#C8102E] text-white px-3 py-1 rounded-full shadow-lg shadow-red-500/20">
                좌석 자동 배정
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 overflow-y-auto max-h-[420px] pr-2 custom-scrollbar">
              {stadiumData.seatPolicies.map((s, idx) => (
                <div
                  key={idx}
                  className="bg-white border border-slate-200 p-4 rounded-2xl shadow-sm hover:border-[#C8102E]/40 transition-colors group"
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-black text-[#0B1F3A] group-hover:text-[#C8102E] transition-colors">
                      {s.zone}
                    </span>
                    <span className="text-[10px] font-black text-slate-400">
                      {s.basePrice?.toLocaleString?.() ?? 0}원
                    </span>
                  </div>
                  <div className="h-[2px] w-full bg-slate-100 mb-2 rounded-full overflow-hidden">
                    <div className="h-full bg-[#0B1F3A] w-full opacity-20"></div>
                  </div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">
                    {s.startRow}-{s.endRow}열 / {s.startNumber}-{s.endNumber}번
                  </p>
                </div>
              ))}
            </div>

            <button
              type="button"
              className="mt-8 w-full py-4 bg-[#0B1F3A] text-white rounded-2xl font-black shadow-xl hover:bg-[#C8102E] transition-all uppercase text-xs tracking-widest"
              onClick={handleBatchInsert}
            >
              구장 등록하기
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StadiumModal;
