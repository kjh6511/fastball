import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";
import { loginApi } from "../../services/authService";

const RegisterPage = () => {
  const navigate = useNavigate();

  // ✅ 전부 controlled: 리렌더/중복확인/검증해도 값 안 날아감
  const [form, setForm] = useState({
    loginId: "",
    password: "",
    email: "",
    name: "",
    nickname: "",
    phoneNumber: "",
    address: "",
    birthDate: "",
    gender: "MALE",
    teamId: "",
  });

  const [teams, setTeams] = useState([]);

  const [idChecked, setIdChecked] = useState(false);
  const [emailChecked, setEmailChecked] = useState(false);
  const [checkingId, setCheckingId] = useState(false);
  const [checkingEmail, setCheckingEmail] = useState(false);

  const idRegex = /^[a-zA-Z0-9_]+$/;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneRegex = /^01[016789]-\d{3,4}-\d{4}$/;

  // ===== teams =====
  useEffect(() => {
    (async () => {
      const res = await api.get("/teams");
      if (res.data.success) {
        const list = res.data.data ?? [];
        setTeams(list);
        if (list.length > 0) {
          setForm((p) => ({ ...p, teamId: String(list[0].id) }));
        }
      }
    })().catch(console.error);
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((p) => ({ ...p, [name]: value }));

    if (name === "loginId") setIdChecked(false);
    if (name === "email") setEmailChecked(false);
  };

  const validateBeforeSubmit = () => {
    const loginId = form.loginId.trim();
    const email = form.email.trim();

    if (!loginId || loginId.length < 4 || loginId.length > 20)
      return "아이디는 4~20자";
    if (!idRegex.test(loginId)) return "아이디는 영문/숫자/_ 만 가능";
    if (!form.password || form.password.length < 4)
      return "비밀번호는 4자 이상";
    if (!emailRegex.test(email)) return "이메일 형식 확인";
    if (!form.name.trim()) return "이름은 필수";
    if (!form.nickname.trim()) return "닉네임은 필수";
    if (form.phoneNumber && !phoneRegex.test(form.phoneNumber))
      return "휴대폰 형식(010-0000-0000) 확인";
    if (!idChecked) return "아이디 중복확인을 완료해주세요.";
    if (!emailChecked) return "이메일 중복확인을 완료해주세요.";
    return null;
  };

  // ===== dup check =====
  const checkLoginId = async () => {
    const loginId = form.loginId.trim();
    if (loginId.length < 4 || loginId.length > 20)
      return alert("아이디는 4~20자");
    if (!idRegex.test(loginId)) return alert("아이디는 영문/숫자/_ 만 가능");

    setCheckingId(true);
    try {
      const res = await api.get("/members/check/login-id", {
        params: { loginId },
      });
      if (res.data.success) {
        setIdChecked(true);
        alert("사용 가능한 아이디입니다.");
      }
    } catch (e) {
      alert(e.response?.data?.message || "아이디 중복 확인 실패");
    } finally {
      setCheckingId(false);
    }
  };

  const checkEmail = async () => {
    const email = form.email.trim();
    if (!emailRegex.test(email)) return alert("이메일 형식 확인");

    setCheckingEmail(true);
    try {
      const res = await api.get("/members/check/email", { params: { email } });
      if (res.data.success) {
        setEmailChecked(true);
        alert("사용 가능한 이메일입니다.");
      }
    } catch (e) {
      alert(e.response?.data?.message || "이메일 중복 확인 실패");
    } finally {
      setCheckingEmail(false);
    }
  };

  // ===== submit =====
  const onSubmit = async (e) => {
    e.preventDefault();

    const msg = validateBeforeSubmit();
    if (msg) return alert(msg);

    const payload = {
      ...form,
      loginId: form.loginId.trim(),
      email: form.email.trim(),
      teamId: form.teamId ? Number(form.teamId) : null,
      birthDate: form.birthDate?.trim() ? form.birthDate.trim() : null,
    };

    try {
      const res = await api.post("/members/signup", payload);
      if (!res.data.success) return alert(res.data.message || "회원가입 실패");

      // ✅ 자동 로그인 (회원가입한 계정이 로그인 안 되는 문제는
      // 여기서 실제로 /auth/login이 401/400 떨어지는지 네트워크로 바로 확인 가능)
      await loginApi({ loginId: payload.loginId, password: payload.password });

      alert("가입 & 로그인 완료!");
      navigate("/");
    } catch (err) {
      alert(
        err.response?.data?.message || err.message || "회원가입/로그인 실패",
      );
    }
  };

  // ===== UI =====
  const inputBase =
    "w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-slate-900 " +
    "placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-red-500/30 focus:border-red-500 transition";

  const inputLocked = "bg-slate-100 text-slate-600 cursor-not-allowed";

  const selectBase =
    "w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-slate-900 " +
    "outline-none focus:ring-2 focus:ring-red-500/30 focus:border-red-500 transition";

  const btnBase =
    "shrink-0 px-4 h-[44px] rounded-xl font-black text-xs border transition";
  const btnDisabled =
    "bg-slate-300 text-slate-500 border-slate-300 cursor-not-allowed";
  const btnActive =
    "bg-white hover:bg-slate-50 text-slate-800 border-slate-300";

  return (
    <div className="min-h-[calc(100vh-0px)] bg-gradient-to-b from-slate-50 to-white">
      <div className="max-w-3xl mx-auto px-4 py-10">
        <div className="mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-slate-200 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-red-600" />
            <span className="text-xs font-black tracking-widest text-[#001F3F] uppercase">
              FASTBALL
            </span>
            <span className="text-xs font-bold text-slate-400">Sign Up</span>
          </div>

          <h1 className="mt-4 text-3xl md:text-4xl font-black tracking-tight text-[#001F3F]">
            Create your account<span className="text-red-600">.</span>
          </h1>
          <p className="mt-2 text-slate-600">
            아이디/이메일 중복확인 후 가입해주세요.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden">
          <div className="h-2 bg-gradient-to-r from-[#001F3F] via-[#001F3F] to-red-600" />

          <form onSubmit={onSubmit} className="p-6 md:p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* loginId */}
              <div className="space-y-1">
                <div className="flex items-end justify-between">
                  <label className="text-sm font-bold text-slate-700">
                    아이디 <span className="text-red-600">*</span>
                  </label>
                  <span className="text-[11px] text-slate-400">
                    {idChecked ? "확인 완료 (수정 불가)" : "중복확인 필요"}
                  </span>
                </div>
                <div className="flex gap-2">
                  <input
                    name="loginId"
                    value={form.loginId}
                    onChange={handleChange}
                    readOnly={idChecked}
                    className={`${inputBase} ${idChecked ? inputLocked : ""}`}
                    placeholder="예) fastball_fan"
                    autoComplete="username"
                  />
                  <button
                    type="button"
                    onClick={checkLoginId}
                    disabled={idChecked || checkingId}
                    className={`${btnBase} ${idChecked || checkingId ? btnDisabled : btnActive}`}
                  >
                    {idChecked
                      ? "확인완료"
                      : checkingId
                        ? "확인중"
                        : "중복확인"}
                  </button>
                </div>
              </div>

              {/* password */}
              <div className="space-y-1">
                <div className="flex items-end justify-between">
                  <label className="text-sm font-bold text-slate-700">
                    비밀번호 <span className="text-red-600">*</span>
                  </label>
                  <span className="text-[11px] text-slate-400">
                    일단 4자 이상
                  </span>
                </div>
                <input
                  name="password"
                  type="password"
                  value={form.password}
                  onChange={handleChange}
                  className={inputBase}
                  placeholder="****"
                  autoComplete="new-password"
                />
              </div>

              {/* email */}
              <div className="space-y-1">
                <div className="flex items-end justify-between">
                  <label className="text-sm font-bold text-slate-700">
                    이메일 <span className="text-red-600">*</span>
                  </label>
                  <span className="text-[11px] text-slate-400">
                    {emailChecked ? "확인 완료 (수정 불가)" : "중복확인 필요"}
                  </span>
                </div>
                <div className="flex gap-2">
                  <input
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    readOnly={emailChecked}
                    className={`${inputBase} ${emailChecked ? inputLocked : ""}`}
                    placeholder="test@example.com"
                    autoComplete="email"
                  />
                  <button
                    type="button"
                    onClick={checkEmail}
                    disabled={emailChecked || checkingEmail}
                    className={`${btnBase} ${emailChecked || checkingEmail ? btnDisabled : btnActive}`}
                  >
                    {emailChecked
                      ? "확인완료"
                      : checkingEmail
                        ? "확인중"
                        : "중복확인"}
                  </button>
                </div>
              </div>

              {/* team */}
              <div className="space-y-1">
                <div className="flex items-end justify-between">
                  <label className="text-sm font-bold text-slate-700">
                    선호 구단
                  </label>
                  <span className="text-[11px] text-slate-400">선택</span>
                </div>
                <select
                  className={selectBase}
                  value={form.teamId}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, teamId: e.target.value }))
                  }
                >
                  {teams.length === 0 ? (
                    <option value="">불러오는 중...</option>
                  ) : (
                    teams.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))
                  )}
                </select>
              </div>
            </div>

            <div className="my-7 flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-xs font-black text-slate-400 tracking-widest uppercase">
                Profile
              </span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-1">
                <label className="text-sm font-bold text-slate-700">
                  이름 <span className="text-red-600">*</span>
                </label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  className={inputBase}
                  placeholder="예) 홍길동"
                />
              </div>

              <div className="space-y-1">
                <label className="text-sm font-bold text-slate-700">
                  닉네임 <span className="text-red-600">*</span>
                </label>
                <input
                  name="nickname"
                  value={form.nickname}
                  onChange={handleChange}
                  className={inputBase}
                  placeholder="예) 피치어"
                />
              </div>

              <div className="space-y-1">
                <label className="text-sm font-bold text-slate-700">
                  휴대폰
                </label>
                <input
                  name="phoneNumber"
                  value={form.phoneNumber}
                  onChange={handleChange}
                  className={inputBase}
                  placeholder="010-0000-0000"
                />
              </div>

              <div className="space-y-1">
                <label className="text-sm font-bold text-slate-700">주소</label>
                <input
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  className={inputBase}
                  placeholder="예) 서울시 ..."
                />
              </div>

              <div className="space-y-1">
                <label className="text-sm font-bold text-slate-700">
                  생년월일
                </label>
                <input
                  name="birthDate"
                  value={form.birthDate}
                  onChange={handleChange}
                  className={inputBase}
                  placeholder="1999-01-01"
                />
              </div>

              <div className="space-y-1">
                <label className="text-sm font-bold text-slate-700">성별</label>
                <div className="flex items-center gap-6 bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5">
                  <label className="flex items-center gap-2 cursor-pointer font-bold text-slate-700">
                    <input
                      type="radio"
                      checked={form.gender === "MALE"}
                      onChange={() =>
                        setForm((p) => ({ ...p, gender: "MALE" }))
                      }
                    />
                    남자
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer font-bold text-slate-700">
                    <input
                      type="radio"
                      checked={form.gender === "FEMALE"}
                      onChange={() =>
                        setForm((p) => ({ ...p, gender: "FEMALE" }))
                      }
                    />
                    여자
                  </label>
                </div>
              </div>
            </div>

            <div className="mt-8">
              <button
                type="submit"
                className="w-full py-4 rounded-2xl font-black text-base md:text-lg bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-200 transition"
              >
                회원가입 완료 (자동 로그인)
              </button>

              <div className="mt-4 text-sm text-slate-600 text-center">
                이미 계정이 있나요?{" "}
                <Link
                  to="/login"
                  className="text-[#001F3F] font-black hover:underline"
                >
                  로그인
                </Link>
              </div>
            </div>
          </form>
        </div>

        <div className="h-6" />
      </div>
    </div>
  );
};

export default RegisterPage;
