import React, { useEffect, useState } from "react";
import api, { getErrorMessage } from "../../services/api";

const TeamModal = ({
  isOpen,
  onClose,
  onRefresh,
  registeredStadiums,
  mode = "create",
  initialTeam,
}) => {
  const [teamData, setTeamData] = useState({
    name: "",
    shortName: "",
    stadiumId: "", // 선택된 구장의 ID
  });
  const [logoFile, setLogoFile] = useState(null);
  const [stadiums, setStadiums] = useState(registeredStadiums ?? []);
  const [isLoadingStadiums, setIsLoadingStadiums] = useState(false);
  const [dupStatus, setDupStatus] = useState("idle"); // idle | checking | ok | duplicate | error
  const [dupMessage, setDupMessage] = useState("");

  const logoPreviewUrl =
    initialTeam?.logoUrl && !logoFile
      ? initialTeam.logoUrl.startsWith("http")
        ? initialTeam.logoUrl
        : `http://localhost:8080/api${initialTeam.logoUrl}`
      : null;

  useEffect(() => {
    if (!isOpen) return;
    if (registeredStadiums && registeredStadiums.length > 0) {
      setStadiums(registeredStadiums);
      return;
    }
    if (stadiums.length > 0) return;
    const fetchStadiums = async () => {
      try {
        setIsLoadingStadiums(true);
        const res = await api.get("/stadiums/options");
        const payload = res?.data?.data ?? res?.data;
        setStadiums(payload ?? []);
      } catch (e) {
        console.error(e);
        setStadiums([]);
      } finally {
        setIsLoadingStadiums(false);
      }
    };
    fetchStadiums();
  }, [isOpen, registeredStadiums, stadiums.length]);

  useEffect(() => {
    if (!isOpen) return;
    if (mode !== "edit" || !initialTeam) {
      setTeamData({ name: "", shortName: "", stadiumId: "" });
      setLogoFile(null);
      setDupStatus("idle");
      setDupMessage("");
      return;
    }
    setTeamData({
      name: initialTeam.name ?? "",
      shortName: initialTeam.shortName ?? "",
      stadiumId: initialTeam.stadiumId ?? "",
    });
    setLogoFile(null);
    setDupStatus("idle");
    setDupMessage("");
  }, [isOpen, mode, initialTeam]);

  const handleSubmit = async () => {
    try {
      if (!teamData.name.trim()) {
        alert("구단명을 입력해주세요.");
        return;
      }
      if (!teamData.shortName.trim()) {
        alert("구단 약칭을 입력해주세요.");
        return;
      }
      if (!teamData.stadiumId) {
        alert("홈구장을 선택해주세요.");
        return;
      }
      const request = {
        name: teamData.name,
        shortName: teamData.shortName,
        stadiumId: teamData.stadiumId ? Number(teamData.stadiumId) : null,
      };
      const formData = new FormData();
      formData.append(
        "request",
        new Blob([JSON.stringify(request)], { type: "application/json" }),
      );
      if (logoFile) formData.append("logo", logoFile);
      if (mode === "edit") {
        await api.put(`/admin/teams/${initialTeam.id}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        alert("구단 수정이 완료되었습니다!");
      } else {
        await api.post("/admin/teams", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        alert("구단 등록이 완료되었습니다!");
      }
      onRefresh?.();
      onClose();
    } catch (e) {
      alert(`등록 실패: ${getErrorMessage(e)}`);
    }
  };

  const handleDuplicateCheck = async () => {
    if (!teamData.name.trim() || !teamData.shortName.trim()) {
      alert("구단명과 약칭을 모두 입력해주세요.");
      return;
    }
    try {
      setDupStatus("checking");
      setDupMessage("");
      const res = await api.get("/admin/teams/check/duplicate", {
        params: {
          name: teamData.name.trim(),
          shortName: teamData.shortName.trim(),
        },
      });
      const payload = res?.data?.data ?? res?.data;
      const isDuplicate =
        typeof payload === "boolean"
          ? payload
          : !!payload?.duplicate ?? false;
      if (isDuplicate) {
        setDupStatus("duplicate");
        setDupMessage("이미 사용 중인 구단명 또는 약칭입니다.");
      } else {
        setDupStatus("ok");
        setDupMessage("사용 가능한 구단명/약칭입니다.");
      }
    } catch (e) {
      setDupStatus("error");
      setDupMessage("중복 검사에 실패했습니다.");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-[2.5rem] w-full max-w-md p-8 shadow-2xl text-gray-800">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-black text-[#001F3F] italic">
            {mode === "edit" ? "구단 수정" : "구단 등록"}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-300 hover:text-red-500 text-3xl"
          >
            &times;
          </button>
        </div>

        <form className="space-y-6">
          {/* 1. 구단명 입력 */}
          <div>
            <label className="block text-[10px] font-black text-gray-400 mb-2 uppercase tracking-widest">
              구단명
            </label>
            <input
              type="text"
              value={teamData.name}
              placeholder="예: LG 트윈스"
              className="w-full bg-gray-50 border border-gray-200 p-4 rounded-2xl font-bold outline-none focus:ring-2 focus:ring-red-500"
              onChange={(e) =>
                setTeamData({ ...teamData, name: e.target.value })
              }
            />
          </div>

          {/* 2. 약칭 (자동입력/수정) */}
          <div>
            <label className="block text-[10px] font-black text-gray-400 mb-2 uppercase tracking-widest">
              구단 약칭
            </label>
            <input
              type="text"
              value={teamData.shortName}
              className="w-full bg-gray-50 border border-gray-200 p-4 rounded-2xl font-bold outline-none"
              onChange={(e) =>
                setTeamData({ ...teamData, shortName: e.target.value })
              }
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[11px] font-black text-red-600">
                * 다른 구단의 이름과 약칭이 중복되면 안됩니다.
              </p>
              <button
                type="button"
                onClick={handleDuplicateCheck}
                className="h-10 px-4 rounded-xl bg-[#0B1F3A] text-white text-xs font-black shadow-sm hover:bg-[#0E2746] disabled:opacity-50"
                disabled={dupStatus === "checking"}
              >
                {dupStatus === "checking" ? "검사 중..." : "중복 검사"}
              </button>
            </div>
            {dupMessage && (
              <p
                className={`text-xs font-black ${
                  dupStatus === "ok"
                    ? "text-green-600"
                    : dupStatus === "duplicate"
                      ? "text-red-600"
                      : "text-gray-500"
                }`}
              >
                {dupMessage}
              </p>
            )}
          </div>

          {/* 3. 홈구장 연결 (가장 중요!) */}
          <div>
            <label className="block text-[10px] font-black text-gray-400 mb-2 uppercase tracking-widest">
              홈구장 연결
            </label>
            <select
              value={teamData.stadiumId}
              onChange={(e) =>
                setTeamData({ ...teamData, stadiumId: e.target.value })
              }
              className="w-full bg-[#001F3F] text-white border-none p-4 rounded-2xl font-bold outline-none shadow-lg shadow-blue-900/20"
            >
              <option value="">구장을 선택하세요</option>
              {stadiums.map((stadium) => (
                <option key={stadium.id} value={stadium.id}>
                  {stadium.name}({stadium.location})
                </option>
              ))}
            </select>
            <p className="text-[10px] text-gray-400 mt-2 ml-1">
              {isLoadingStadiums && stadiums.length === 0
                ? "* 구장 목록을 불러오는 중..."
                : "* 등록된 야구장 데이터가 없으면 선택할 수 없습니다."}
            </p>
          </div>

          <div>
            <label className="block text-[10px] font-black text-gray-400 mb-2 uppercase tracking-widest">
              로고 이미지
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setLogoFile(e.target.files?.[0] ?? null)}
              className="w-full bg-gray-50 border border-gray-200 p-4 rounded-2xl font-bold outline-none"
            />
            {logoPreviewUrl && (
              <div className="mt-3 flex items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-white border border-slate-200 overflow-hidden flex items-center justify-center">
                  <img
                    src={logoPreviewUrl}
                    alt="현재 로고"
                    className="h-10 w-10 object-contain"
                  />
                </div>
                <p className="text-[10px] text-gray-400 font-bold">
                  현재 로고
                </p>
              </div>
            )}
            {logoFile && (
              <p className="text-[10px] text-gray-400 mt-2 ml-1">
                선택됨: {logoFile.name}
              </p>
            )}
          </div>

          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-4 bg-gray-100 rounded-2xl font-bold text-gray-400 hover:bg-gray-200 transition-all uppercase text-xs tracking-widest"
            >
              취소
            </button>
            <button
              type="button"
              className="flex-[2] py-4 bg-red-600 text-white rounded-2xl font-bold shadow-xl hover:bg-red-700 transition-all uppercase text-xs tracking-widest"
              onClick={handleSubmit}
            >
              {mode === "edit" ? "구단 수정" : "구단 등록"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TeamModal;
