import React, { useState, useEffect } from "react";

const WaitingModal = ({ isOpen, onFinish, position }) => {
  const INITIAL_COUNT = 82; // 초기 인원 설정
  const [queueCount, setQueueCount] = useState(INITIAL_COUNT);

  useEffect(() => {
    if (!isOpen) {
      setQueueCount(INITIAL_COUNT); // 모달이 닫히면 다시 초기화
      return;
    }

    if (typeof position === "number") {
      setQueueCount(position);
      return;
    }

    const timer = setInterval(() => {
      setQueueCount((prev) => {
        // 1. 다음 감소할 숫자를 계산 (10~60명 사이 랜덤)
        const decrease = Math.floor(Math.random() * 50 + 10);
        const nextValue = prev - decrease;

        // 2. 0보다 작아지면 타이머를 멈추고 0을 반환
        if (nextValue <= 0) {
          clearInterval(timer);
          // 0이 되고 나서 0.5초 정도 대기 화면을 보여준 뒤 종료하면 더 자연스러움
          setTimeout(() => {
            onFinish();
          }, 500);
          return 0;
        }

        return nextValue;
      });
    }, 800);

    return () => clearInterval(timer);
  }, [isOpen, onFinish]);

  useEffect(() => {
    if (typeof position === "number") {
      setQueueCount(position);
    }
  }, [position]);

  // 진행률 계산 (초기값 대비 현재 남은 인원 비율)
  const progress = ((INITIAL_COUNT - queueCount) / INITIAL_COUNT) * 100;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-[#001F3F]/90 backdrop-blur-md">
      <div className="bg-white w-full max-w-md rounded-[3rem] p-10 text-center shadow-2xl animate-fadeIn">
        <div className="mb-6 relative inline-block">
          {/* 로딩 스피너 */}
          <div className="w-24 h-24 border-8 border-gray-100 border-t-red-600 rounded-full animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-[10px] font-black text-[#001F3F] tracking-tighter">
              LOADING
            </span>
          </div>
        </div>

        <h2 className="text-2xl font-black text-[#001F3F] mb-2 font-sans">
          접속 대기 안내
        </h2>
        <p className="text-gray-400 text-sm font-bold mb-8 leading-relaxed">
          현재 서비스 접속자가 많아 대기 중입니다.
          <br />
          잠시만 기다려 주시면 자동으로 예매창으로 연결됩니다.
        </p>

        <div className="bg-gray-50 rounded-[2.5rem] p-8 mb-8 border border-gray-100 shadow-inner">
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">
            My Waiting Order
          </p>
          <p className="text-6xl font-black text-[#001F3F] tabular-nums">
            {queueCount.toLocaleString()}
            <span className="text-xl ml-2 text-red-600 font-bold">명</span>
          </p>
        </div>

        {/* 진행 바 */}
        <div className="relative w-full bg-gray-100 h-4 rounded-full overflow-hidden mb-4 shadow-inner">
          <div
            className="absolute top-0 left-0 h-full bg-gradient-to-r from-red-500 to-red-700 transition-all duration-700 ease-out"
            style={{ width: `${progress}%` }}
          ></div>
        </div>

        <div className="flex justify-between items-center px-1">
          <p className="text-[10px] text-gray-400 font-bold italic">
            ※ 새로고침 시 순번이 뒤로 밀릴 수 있습니다.
          </p>
          <p className="text-[10px] text-red-600 font-black animate-pulse">
            {Math.floor(progress)}%
          </p>
        </div>
      </div>
    </div>
  );
};

export default WaitingModal;
