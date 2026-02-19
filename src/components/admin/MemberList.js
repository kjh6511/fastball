import React, { useEffect, useState } from "react";
import api from "../../services/api";

const MemberList = () => {
  const [members, setMembers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [page, setPage] = useState(0);
  const [size] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [keywordInput, setKeywordInput] = useState("");
  const [keyword, setKeyword] = useState("");

  useEffect(() => {
    const fetchMembers = async () => {
      try {
        setIsLoading(true);
        setLoadError("");
        const params = { page, size };
        if (keyword) params.keyword = keyword;
        const res = await api.get("/admin/members", { params });
        const payload = res?.data?.data ?? res?.data;
        const list = payload?.content ?? [];
        setMembers(list);
        setTotalPages(payload?.totalPages ?? 0);
        setTotalElements(payload?.totalElements ?? 0);
      } catch (error) {
        console.error("회원 목록 로드 실패:", error);
        setLoadError("회원 목록을 불러오지 못했습니다.");
        setMembers([]);
        setTotalPages(0);
        setTotalElements(0);
      } finally {
        setIsLoading(false);
      }
    };

    fetchMembers();
  }, [page, size, keyword]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-red-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-2 text-xs font-black uppercase text-[#0B1F3A]">
            Member List
            <span className="h-1 w-8 rounded-full bg-[#C8102E]"></span>
          </span>
        </div>
        <p className="text-xs text-slate-500 font-black">
          총 {totalElements}명
        </p>
      </div>
      {loadError && (
        <div className="text-sm font-bold text-red-500">{loadError}</div>
      )}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-[0_10px_30px_rgba(10,30,60,0.08)]">
        <table className="w-full text-left">
          <thead>
            <tr className="text-white text-[10px] uppercase bg-[#0B1F3A]">
              <th className="py-3 px-4 font-black">Member No</th>
              <th className="py-3 px-4 font-black">Login ID</th>
              <th className="py-3 px-4 font-black">Name</th>
              <th className="py-3 px-4 font-black">Nickname</th>
              <th className="py-3 px-4 font-black">Email</th>
              <th className="py-3 px-4 font-black">Role</th>
              <th className="py-3 px-4 font-black">Favorite Team</th>
            </tr>
          </thead>
          <tbody className="text-sm font-bold text-slate-700">
            {members.length > 0 ? (
              members.map((m) => (
                <tr
                  key={m.id ?? m.memberNo ?? m.loginId ?? m.email}
                  className="border-b border-slate-100 odd:bg-[#F6F7FA] hover:bg-[#EDF2FF]"
                >
                  <td className="py-3 px-4 text-slate-500">
                    {m.memberNo ?? "-"}
                  </td>
                  <td className="py-3 px-4">{m.loginId ?? "-"}</td>
                  <td className="py-3 px-4">{m.name ?? "-"}</td>
                  <td className="py-3 px-4">{m.nickname ?? "-"}</td>
                  <td className="py-3 px-4 font-medium">{m.email ?? "-"}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-1 rounded text-[10px] ${
                        m.role === "ADMIN"
                          ? "bg-[#C8102E]/10 text-[#C8102E]"
                          : "bg-[#0B1F3A]/10 text-[#0B1F3A]"
                      }`}
                    >
                      {m.role ?? "-"}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    {m.favoriteTeamName ?? "-"}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="7"
                  className="py-16 text-center text-slate-400 font-medium"
                >
                  등록된 회원 정보가 없습니다.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between pt-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="h-8 px-3 rounded-lg text-xs font-black text-slate-600 bg-slate-100 hover:bg-slate-200 disabled:opacity-50"
          >
            이전
          </button>
          <div className="h-8 px-3 rounded-lg bg-slate-100 text-xs font-black text-slate-600 flex items-center">
            {totalPages === 0 ? 0 : page + 1} / {totalPages}
          </div>
          <button
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={totalPages === 0 || page >= totalPages - 1}
            className="h-8 px-3 rounded-lg text-xs font-black text-slate-600 bg-slate-100 hover:bg-slate-200 disabled:opacity-50"
          >
            다음
          </button>
        </div>
        <div className="flex items-center gap-2">
          <input
            value={keywordInput}
            onChange={(e) => setKeywordInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                setPage(0);
                setKeyword(keywordInput.trim());
              }
            }}
            placeholder="아이디, 이름, 이메일 검색"
            className="h-8 w-64 rounded-lg border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20"
          />
          <button
            onClick={() => {
              setPage(0);
              setKeyword(keywordInput.trim());
            }}
            className="h-8 px-3 rounded-lg bg-[#0B1F3A] text-white text-xs font-black shadow-sm hover:bg-[#0E2746]"
          >
            검색
          </button>
          {keyword && (
            <button
              onClick={() => {
                setKeywordInput("");
                setKeyword("");
                setPage(0);
              }}
              className="h-8 px-3 rounded-lg text-xs font-black text-slate-600 bg-slate-100 hover:bg-slate-200"
            >
              초기화
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default MemberList;
