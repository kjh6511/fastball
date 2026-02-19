import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import StadiumModal from "../../components/admin/StadiumModal";
import TeamModal from "../../components/admin/TeamModal";
import ScheduleModal from "../../components/admin/ScheduleModal";

// 개별 리스트 컴포넌트
import StadiumList from "../../components/admin/StadiumList";
import TeamList from "../../components/admin/TeamList";
import ScheduleList from "../../components/admin/ScheduleList";
import MemberList from "../../components/admin/MemberList";
import QueueMonitor from "../../components/admin/QueueMonitor";
import TicketStatusList from "../../components/admin/TicketStatusList";
import ActuatorMetrics from "../../components/admin/ActuatorMetrics";

const AdminDashboard = ({ onLogout }) => {
  const navigate = useNavigate();

  // 모달 제어 상태
  const [isStadiumModalOpen, setIsStadiumModalOpen] = useState(false);
  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [teamRefreshKey, setTeamRefreshKey] = useState(0);
  const [scheduleRefreshKey, setScheduleRefreshKey] = useState(0);

  // 메뉴 리스트
  const menuList = [
    "대기열 모니터링",
    "회원관리",
    "야구장관리",
    "구단관리",
    "경기관리",
    "예매현황",
    "Actuator",
  ];

  const getInitialMenu = () => {
    const saved = window.localStorage.getItem("adminCurrentMenu");
    if (saved && menuList.includes(saved)) return saved;
    const legacyMap = {
      "실시간모니터링": "대기열 모니터링",
      "실시간 대기열 관리": "대기열 모니터링",
      "경기일정등록": "경기관리",
    };
    const mapped = legacyMap[saved];
    if (mapped && menuList.includes(mapped)) return mapped;
    return "야구장관리";
  };

  const [currentMenu, setCurrentMenu] = useState(getInitialMenu);

  useEffect(() => {
    window.localStorage.setItem("adminCurrentMenu", currentMenu);
  }, [currentMenu]);

  // 현재 메뉴에 따라 본문 컴포넌트를 렌더링하는 함수
  const renderContent = () => {
    switch (currentMenu) {
      case "야구장관리":
        return <StadiumList key="stadium-list" />;
      case "구단관리":
        return <TeamList key={`team-list-${teamRefreshKey}`} />;
      case "경기관리":
        return <ScheduleList key={`schedule-list-${scheduleRefreshKey}`} />;
      case "회원관리":
        return <MemberList key="member-list" />;
      case "대기열 모니터링":
        return <QueueMonitor key="queue-monitor" />;
      case "예매현황":
        return <TicketStatusList key="ticket-status" />;
      case "Actuator":
        return <ActuatorMetrics key="actuator-metrics" />;
      default:
        return (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <p className="text-lg font-bold">
              "{currentMenu}" 메뉴는 준비 중입니다.
            </p>
          </div>
        );
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50 text-gray-800 font-sans">
      {/* 모달 레이어 */}
      <StadiumModal
        isOpen={isStadiumModalOpen}
        onClose={() => setIsStadiumModalOpen(false)}
        onRefresh={() => setCurrentMenu("야구장관리")} // 등록 후 목록 갱신 트리거
      />
      <TeamModal
        isOpen={isTeamModalOpen}
        onClose={() => setIsTeamModalOpen(false)}
        onRefresh={() => {
          setCurrentMenu("구단관리");
          setTeamRefreshKey((k) => k + 1);
        }}
      />
      <ScheduleModal
        isOpen={isScheduleModalOpen}
        onClose={() => setIsScheduleModalOpen(false)}
        onRefresh={() => {
          setCurrentMenu("경기관리");
          setScheduleRefreshKey((k) => k + 1);
        }}
      />

      {/* 사이드바 */}
      <aside className="w-64 bg-[#00152b] text-white p-6 flex flex-col fixed h-full z-10 shadow-2xl">
        <div className="mb-10 text-center">
          <h2 className="text-xl font-black italic text-red-500 tracking-tighter">
            FASTBALL
          </h2>
          <p className="text-[10px] text-gray-400 mt-1 uppercase tracking-widest">
            Admin Control
          </p>
        </div>

        <nav className="flex-1 space-y-1">
          {menuList.map((menu) => (
            <button
              key={menu}
              onClick={() => {
                setCurrentMenu(menu);
                window.localStorage.setItem("adminCurrentMenu", menu);
              }}
              className={`w-full text-left px-4 py-3 rounded-xl font-bold transition-all ${
                currentMenu === menu
                  ? "bg-red-600 text-white shadow-lg shadow-red-900/40"
                  : "text-gray-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              {menu}
            </button>
          ))}
        </nav>

        <div className="pt-6 border-t border-white/10 text-center space-y-3">
          <button
            onClick={() => navigate("/")}
            className="w-full text-sm font-black text-gray-200 hover:text-white transition inline-flex items-center justify-end gap-2"
          >
            나가기
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
          </button>
          <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">
            © 2026 Fastball Project
          </p>
        </div>
      </aside>

      {/* 메인 영역 */}
      <main className="flex-1 ml-64 p-10">
        <header className="flex justify-between items-end mb-10">
          <div>
            <h1 className="text-4xl font-black text-[#001F3F] uppercase italic tracking-tighter">
              {currentMenu}
            </h1>
            <p className="text-sm text-gray-400 mt-2 font-bold uppercase tracking-widest">
              Data Management System
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-black text-[#0B1F3A]">
              Role: ADMIN
            </span>
            <span className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-red-200 bg-red-50 text-xs font-black text-red-600">
              Auth: Protected
            </span>
            {/* 메뉴에 따른 등록 버튼 분기 */}
            {currentMenu === "야구장관리" && (
              <button
                onClick={() => setIsStadiumModalOpen(true)}
                className="bg-[#001F3F] text-white px-6 py-3 rounded-2xl font-black hover:bg-blue-800 shadow-xl transition-all active:scale-95"
              >
                + 구장 등록
              </button>
            )}
            {currentMenu === "구단관리" && (
              <button
                onClick={() => setIsTeamModalOpen(true)}
                className="bg-red-600 text-white px-6 py-3 rounded-2xl font-black hover:bg-red-700 shadow-xl transition-all active:scale-95"
              >
                + 구단 등록
              </button>
            )}
            {currentMenu === "경기관리" && (
              <button
                onClick={() => setIsScheduleModalOpen(true)}
                className="bg-[#0B1F3A] text-white px-6 py-3 rounded-2xl font-black hover:bg-[#0E2746] shadow-xl transition-all active:scale-95"
              >
                + 경기 등록
              </button>
            )}
          </div>
        </header>

        {/* 본문 리스트 영역 */}
        <section className="bg-white rounded-[2.5rem] p-6 shadow-[0_20px_50px_rgba(0,0,0,0.04)] border border-gray-100 min-h-[70vh]">
          {renderContent()}
        </section>
      </main>
    </div>
  );
};

export default AdminDashboard;
