import { useEffect, useState } from "react";
import { Routes, Route, useLocation, Navigate } from "react-router-dom";

import Header from "./components/layout/Header";
import Main from "./pages/main/Main";

import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";

import AdminDashboard from "./pages/admin/AdminDashboard";

import GameListPage from "./pages/booking/GameListPage";
import GameSchedulePage from "./pages/booking/GameSchedulePage";
import SeatSectionPage from "./pages/booking/SeatSectionPage";
import SeatDetailPage from "./pages/booking/SeatDetailPage";
import PaymentPage from "./pages/booking/PaymentPage";

import MyTicketsPage from "./pages/mypage/MyTicketsPage";
import TicketDetailPage from "./pages/mypage/TicketDetailPage";

import { meApi, logoutApi } from "./services/authService";
import { tokenStore } from "./services/tokenStore";

function App() {
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const location = useLocation();

  const isAuthPage =
    location.pathname === "/login" || location.pathname === "/register";
  const isAdminPage = location.pathname.startsWith("/admin");

  useEffect(() => {
    const init = async () => {
      const hasRefresh =
        !!tokenStore.getRefreshToken() && !!tokenStore.getDeviceId();

      if (!hasRefresh) {
        setUser(null);
        setAuthChecked(true);
        return;
      }

      try {
        const me = await meApi();
        setUser(me);
      } catch (e) {
        setUser(null);
      } finally {
        setAuthChecked(true);
      }
    };

    init();
  }, []);

  const handleLoginSuccess = async () => {
    const me = await meApi();
    setUser(me);
  };

  const handleLogout = async () => {
    try {
      await logoutApi();
    } finally {
      setUser(null);
      tokenStore.clearAll();
    }
  };

  if (!authChecked) return <div style={{ padding: 40 }}>Loading...</div>;

  return (
    <>
      {!isAuthPage && !isAdminPage && (
        <Header user={user} onLogout={handleLogout} />
      )}

      <div className={!isAuthPage && !isAdminPage ? "pt-16" : ""}>
        <Routes>
          {/* main */}
          <Route path="/" element={<Main />} />

          {/* auth */}
          <Route
            path="/login"
            element={<LoginPage onLoginSuccess={handleLoginSuccess} />}
          />
          <Route path="/register" element={<RegisterPage />} />

          {/* booking */}
          <Route path="/games" element={<GameListPage />} />
          <Route path="/schedule" element={<GameSchedulePage />} />
          <Route
            path="/booking/:gameId/sections"
            element={<SeatSectionPage />}
          />
          <Route path="/booking/:gameId/seats" element={<SeatDetailPage />} />
          <Route path="/payment" element={<PaymentPage />} />

          {/* mypage */}
          <Route path="/mypage/tickets" element={<MyTicketsPage />} />
          <Route path="/mypage/tickets/:id" element={<TicketDetailPage />} />

          {/* admin */}
          <Route
            path="/admin"
            element={
              user?.role === "ADMIN" ? (
                <AdminDashboard onLogout={handleLogout} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/admin/*"
            element={
              user?.role === "ADMIN" ? (
                <AdminDashboard onLogout={handleLogout} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
        </Routes>
      </div>
    </>
  );
}

export default App;
