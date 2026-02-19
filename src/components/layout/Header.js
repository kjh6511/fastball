import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import logo from "../../assets/images/fastball-logo.png";

const Header = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const isLoggedIn = !!user;
  const nickname = user?.nickname || user?.name || "USER";
  const role = user?.role; // "ADMIN" / "USER"

  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  // 바깥 클릭 닫기
  useEffect(() => {
    const handler = (e) => {
      if (
        open &&
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  // 라우트 이동 시 드롭다운 닫기
  useEffect(() => setOpen(false), [location.pathname]);

  const isActive = (path) => location.pathname === path;

  const menuLinkClass = (path) =>
    `whitespace-nowrap font-black text-sm md:text-lg px-3 py-2 transition
     ${isActive(path) ? "text-white border-b-2 border-red-500" : "text-white/80 hover:text-white hover:border-b-2 hover:border-red-500/90"}`;

  return (
    <header className="fixed top-0 left-0 w-full z-[1000] bg-[#001F3F]/95 backdrop-blur border-b border-white/10">
      <div className="h-14 md:h-18 px-3 md:px-8 flex items-center justify-start gap-4">
        {/* LEFT: logo */}
        <div className="flex items-center gap-2 shrink-0">
          <Link to="/" className="flex items-center gap-2">
            <img
              src={logo}
              alt="Fastball"
              className="w-11 h-11 md:w-14 md:h-14 object-contain"
            />
            <span className="hidden sm:block text-white font-black tracking-[0.28em] text-lg md:text-xl italic skew-x-[-10deg]">
              FASTBALL
            </span>
          </Link>
        </div>

        {/* CENTER: menu (절대 안 사라지게: overflow-x-auto) */}
        <nav className="flex-1 min-w-0 flex items-center justify-start ml-6">
          <div
            className="flex items-center gap-2 md:gap-3 whitespace-nowrap overflow-x-auto no-scrollbar px-1"
            style={{ WebkitOverflowScrolling: "touch" }}
          >
            <Link to="/games" className={menuLinkClass("/games")}>
              티켓예매
            </Link>
            <Link to="/schedule" className={menuLinkClass("/schedule")}>
              경기일정
            </Link>
            {isLoggedIn && (
              <Link
                to="/mypage/tickets"
                className={menuLinkClass("/mypage/tickets")}
              >
                예매내역
              </Link>
            )}
          </div>
        </nav>

        {/* RIGHT: login or dropdown */}
        <div className="shrink-0 flex items-center gap-2 ml-auto">
          {!isLoggedIn ? (
            <button
              onClick={() => navigate("/login")}
              className="px-4 md:px-6 py-2 rounded-full bg-red-600 hover:bg-red-700 text-white font-black text-xs md:text-sm transition whitespace-nowrap"
            >
              Login
            </button>
          ) : (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setOpen((p) => !p)}
                className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-white/10 transition whitespace-nowrap"
              >
                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-white/10 border border-white/20 text-white">
                  <svg
                    viewBox="0 0 24 24"
                    className="w-4 h-4"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4Zm0 2c-3.33 0-6 1.34-6 3v1h12v-1c0-1.66-2.67-3-6-3Z" />
                  </svg>
                </span>
                <span className="flex flex-col leading-none items-start">
                  <span className="text-white/60 text-[9px] md:text-[10px] font-bold tracking-[0.14em]">
                    {role || "USER"}
                  </span>
                  <span className="text-white font-black text-sm md:text-base">
                    {nickname}님
                  </span>
                </span>
                <span className="ml-1 hidden md:inline-flex items-center px-2 py-0.5 rounded-full border border-white/20 text-[9px] font-black text-white/70">
                  Auth OK
                </span>
                <span
                  className={`text-white/80 text-xs transition-transform ${open ? "rotate-180" : ""}`}
                >
                  ▼
                </span>
              </button>

              {open && (
                <div className="absolute right-0 mt-2 w-36 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
                  {role === "ADMIN" && (
                    <Link
                      to="/admin"
                      className="block px-3 py-2 text-sm font-black text-red-600 hover:bg-red-50"
                      onClick={() => setOpen(false)}
                    >
                      관리자 센터
                    </Link>
                  )}

                  <button
                    onClick={async () => {
                      setOpen(false);
                      await onLogout?.();
                      navigate("/");
                    }}
                    className="w-full text-left px-3 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50 border-t border-slate-100"
                  >
                    로그아웃
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </header>
  );
};

export default Header;
