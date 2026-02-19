import React, { useEffect, useState } from "react";
import api from "../../services/api";
import TeamModal from "./TeamModal";

const TeamList = () => {
  const [teams, setTeams] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [page, setPage] = useState(0);
  const [size] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editTeam, setEditTeam] = useState(null);

  const fetchTeams = async () => {
    try {
      setIsLoading(true);
      setLoadError("");
      const res = await api.get("/admin/teams", { params: { page, size } });
      const payload = res?.data?.data ?? res?.data;
      const list = payload?.content ?? [];
      setTeams(list);
      setTotalPages(payload?.totalPages ?? 0);
      setTotalElements(payload?.totalElements ?? 0);
    } catch (e) {
      console.error(e);
      setLoadError("구단 목록을 불러오지 못했습니다.");
      setTeams([]);
      setTotalPages(0);
      setTotalElements(0);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTeams();
  }, [page, size]);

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
            Team List
            <span className="h-1 w-8 rounded-full bg-[#C8102E]"></span>
          </span>
        </div>
        <p className="text-xs text-slate-500 font-black">
          총 {totalElements}개
        </p>
      </div>

      {loadError && (
        <div className="text-sm font-bold text-red-500">{loadError}</div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-[0_10px_30px_rgba(10,30,60,0.08)]">
        <table className="w-full text-left">
          <thead>
            <tr className="text-white text-[10px] uppercase bg-[#0B1F3A]">
              <th className="py-3 px-4 font-black">Logo</th>
              <th className="py-3 px-4 font-black">Name</th>
              <th className="py-3 px-4 font-black">Short</th>
              <th className="py-3 px-4 font-black">Home Stadium</th>
              <th className="py-3 px-4 font-black text-center">Manage</th>
            </tr>
          </thead>
          <tbody className="text-sm font-bold text-slate-700">
            {teams.length > 0 ? (
              teams.map((t) => (
                <tr
                  key={t.id}
                  className="border-b border-slate-100 odd:bg-[#F6F7FA] hover:bg-[#EDF2FF] transition-colors"
                >
                  <td className="py-3 px-4">
                    <div className="h-10 w-10 rounded-full bg-white border border-slate-200 overflow-hidden flex items-center justify-center">
                      {t.logoUrl ? (
                        <img
                          src={
                            t.logoUrl.startsWith("http")
                              ? t.logoUrl
                              : `http://localhost:8080/api${t.logoUrl}`
                          }
                          alt={t.name}
                          className="h-8 w-8 object-contain"
                        />
                      ) : (
                        <span className="text-[10px] text-slate-400">
                          NO LOGO
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-[#0B1F3A]">{t.name}</td>
                  <td className="py-3 px-4 text-slate-500">
                    {t.shortName ?? "-"}
                  </td>
                  <td className="py-3 px-4">{t.stadiumName || "미지정"}</td>
                  <td className="py-3 px-4 text-center">
                    <button
                      onClick={() => {
                        setEditTeam(t);
                        setIsEditOpen(true);
                      }}
                      className="text-xs font-black text-[#0B1F3A] hover:text-white bg-[#0B1F3A]/10 hover:bg-[#C8102E] px-3 py-1 rounded-full transition-colors shadow-sm"
                    >
                      수정
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="5"
                  className="py-16 text-center text-slate-400 font-medium"
                >
                  등록된 구단 정보가 없습니다.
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
      </div>

      {isEditOpen && editTeam && (
        <TeamModal
          isOpen={isEditOpen}
          onClose={() => {
            setIsEditOpen(false);
            setEditTeam(null);
          }}
          onRefresh={fetchTeams}
          mode="edit"
          initialTeam={editTeam}
        />
      )}
    </div>
  );
};

export default TeamList;
