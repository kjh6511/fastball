import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "../../assets/images/fastball-logo.png";
import { loginApi } from "../../services/authService";

const Login = ({ onLoginSuccess }) => {
  const navigate = useNavigate();

  // 1. 상태 변수 정의 (이게 빠져있으면 입력이 안 됩니다)
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      await loginApi({ loginId, password });

      // 로그인 성공 후 /me로 닉네임/role 최신값 가져오기 (App.js에서 onLoginSuccess가 이거면 베스트)
      if (onLoginSuccess) {
        await onLoginSuccess();
      }

      navigate("/");
    } catch (error) {
      console.error("Login Error:", error);
      alert(error?.response?.data?.message || error.message || "로그인 실패");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 px-4">
      <div className="max-w-md w-full bg-slate-800 rounded-2xl shadow-2xl p-8 border border-slate-700">
        <div className="text-center mb-8">
          <img
            src={logo}
            alt="Fastball Logo"
            className="w-32 h-32 mx-auto mb-4 object-contain"
          />
          <h2 className="text-3xl font-black text-white italic tracking-tighter">
            WELCOME BACK!
          </h2>
          <p className="text-slate-400 mt-2">오늘의 티켓을 확인하세요.</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              아이디
            </label>
            <input
              type="text"
              className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-red-500 focus:outline-none transition-all placeholder:text-slate-500"
              placeholder="아이디를 입력하세요"
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              비밀번호
            </label>
            <input
              type="password"
              className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-red-500 focus:outline-none transition-all placeholder:text-slate-500"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="w-full py-4 bg-red-600 hover:bg-red-700 text-white font-black rounded-xl transition-all shadow-lg transform hover:scale-[1.02] active:scale-95 text-lg"
          >
            로그인하기
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-slate-700 text-center text-slate-400">
          <p className="text-sm">아직 Fastball 회원이 아니신가요?</p>
          <Link
            to="/register"
            className="inline-block mt-3 text-red-500 font-bold hover:text-red-400 transition-all border-b border-transparent hover:border-red-400"
          >
            지금 바로 가입하고 빠른 티켓을 예매하세요!
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
