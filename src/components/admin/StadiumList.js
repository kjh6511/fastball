import React, { useEffect, useState } from "react";
import api from "../../services/api";

const StadiumList = () => {
  const [stadiums, setStadiums] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [openId, setOpenId] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [page, setPage] = useState(0);
  const [size] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [keywordInput, setKeywordInput] = useState("");
  const [keyword, setKeyword] = useState("");
  const [sortBy, setSortBy] = useState("id");
  const [sortDir, setSortDir] = useState("asc");

  // 데이터 가져오기 함수
  const fetchStadiums = async () => {
    try {
      setIsLoading(true);
      setLoadError("");
      const params = { page, size };
      if (sortBy) {
        params.sortBy = sortBy;
        params.sortDir = sortDir;
      }
      if (keyword) params.keyword = keyword;
      const res = await api.get("/admin/stadiums", { params });
      const payload = res?.data?.data ?? res?.data;
      const list = payload?.content ?? [];
      setStadiums(list);
      setTotalPages(payload?.totalPages ?? 0);
      setTotalElements(payload?.totalElements ?? 0);
    } catch (error) {
      console.error("야구장 목록 로드 실패:", error);
      setLoadError("야구장 목록을 불러오지 못했습니다.");
      setStadiums([]);
      setTotalPages(0);
      setTotalElements(0);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStadiums();
  }, [page, size, keyword, sortBy, sortDir]);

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
            Stadium List
            <span className="h-1 w-8 rounded-full bg-[#C8102E]"></span>
          </span>
        </div>
        <div className="flex items-center gap-3">
          <p className="text-xs text-slate-500 font-black">
            총 {totalElements}개
          </p>
          <button
            onClick={fetchStadiums}
            className="h-8 px-3 rounded-lg bg-[#0B1F3A] text-white text-xs font-black shadow-sm hover:bg-[#0E2746]"
          >
            새로고침
          </button>
        </div>
      </div>

      {loadError && (
        <div className="text-sm font-bold text-red-500">{loadError}</div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-[0_10px_30px_rgba(10,30,60,0.08)]">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="text-white text-[10px] uppercase bg-[#0B1F3A]">
              <th className="py-3 px-4 font-black">ID</th>
              <th className="py-3 px-4 font-black">
                <button
                  type="button"
                  onClick={() => {
                    setSortBy("name");
                    setSortDir((d) => (d === "asc" ? "desc" : "asc"));
                  }}
                  className="inline-flex items-center gap-1 text-white/90 hover:text-white"
                  aria-label="이름 정렬"
                >
                  Stadium Name
                  <span className="text-[10px]">
                    {sortDir === "asc" ? "▲" : "▼"}
                  </span>
                </button>
              </th>
              <th className="py-3 px-4 font-black">Location</th>
              <th className="py-3 px-4 font-black text-center">Seat Layout</th>
            </tr>
          </thead>
          <tbody className="text-sm font-bold text-slate-700">
            {stadiums.length > 0 ? (
              stadiums.map((s) => (
                <React.Fragment key={s.id}>
                  <tr className="border-b border-slate-100 odd:bg-[#F6F7FA] hover:bg-[#EDF2FF] transition-colors group">
                    <td className="py-3 px-4 text-slate-500">#{s.id}</td>
                    <td className="py-3 px-4 text-[#0B1F3A]">{s.name}</td>
                    <td className="py-3 px-4">{s.location}</td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() =>
                          setOpenId((prev) => (prev === s.id ? null : s.id))
                        }
                        className="text-xs font-black text-[#0B1F3A] hover:text-white bg-[#0B1F3A]/10 hover:bg-[#C8102E] px-3 py-1 rounded-full transition-colors shadow-sm inline-flex items-center gap-1"
                      >
                        <i className="fas fa-th-large"></i>
                        {openId === s.id ? "접기" : "좌석배치"}
                      </button>
                    </td>
                  </tr>
                  {openId === s.id && (
                    <tr className="bg-[#F9FAFC]">
                      <td colSpan="4" className="px-4 py-4">
                        {s.seatPolicies && s.seatPolicies.length > 0 ? (
                          <div className="rounded-xl border-2 border-[#C8102E]/30 bg-white overflow-hidden shadow-[0_6px_18px_rgba(200,16,46,0.12)]">
                            <table className="w-full text-left">
                              <thead>
                                <tr className="text-[10px] uppercase text-slate-500 bg-slate-100">
                                  <th className="py-2 px-3 font-black">
                                    Zone
                                  </th>
                                  <th className="py-2 px-3 font-black">
                                    Rows
                                  </th>
                                  <th className="py-2 px-3 font-black">
                                    Numbers
                                  </th>
                                  <th className="py-2 px-3 font-black">
                                    Grade
                                  </th>
                                  <th className="py-2 px-3 font-black">
                                    Base Price
                                  </th>
                                </tr>
                              </thead>
                              <tbody className="text-xs font-bold text-slate-700">
                                {s.seatPolicies.map((p) => (
                                  <tr
                                    key={p.id}
                                    className="border-t border-slate-100"
                                  >
                                    <td className="py-2 px-3">{p.zone}</td>
                                    <td className="py-2 px-3">
                                      {p.startRow}~{p.endRow}
                                    </td>
                                    <td className="py-2 px-3">
                                      {p.startNumber}~{p.endNumber}
                                    </td>
                                    <td className="py-2 px-3">{p.grade}</td>
                                    <td className="py-2 px-3">
                                      {p.basePrice?.toLocaleString?.() ?? "-"}{" "}
                                      원
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        ) : (
                          <div className="text-xs text-slate-400 font-bold">
                            등록된 좌석 정책이 없습니다.
                          </div>
                        )}
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))
            ) : (
              <tr>
                <td
                  colSpan="4"
                  className="py-16 text-center text-slate-400 font-medium"
                >
                  등록된 야구장 정보가 없습니다.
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
            placeholder="구장명, 지역 검색"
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

export default StadiumList;
