import React, { useEffect, useState, useRef } from "react";
import api, { getErrorMessage } from "../../services/api";

const ScheduleModal = ({
  isOpen,
  onClose,
  onRefresh,
  teams = [],
  stadiums = [],
}) => {
  const [teamOptions, setTeamOptions] = useState(teams);
  const [stadiumOptions, setStadiumOptions] = useState(stadiums);
  const [isLoadingOptions, setIsLoadingOptions] = useState(false);
  const [activeTab, setActiveTab] = useState("manual");
  const fileInputRef = useRef(null);

  const [scheduleData, setScheduleData] = useState({
    homeTeamId: "",
    awayTeamId: "",
    stadiumId: "",
    gameDate: "",
  });

  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const sampleFileUrl = "/sample/kbo_2026.docx";

  const handleFileSelect = (file, inputEl) => {
    if (!file) return;
    const fileExtension = file.name.split(".").pop().toLowerCase();
    if (fileExtension !== "docx") {
      alert(
        "⚠️ .docx 확장자만 업로드 가능합니다!\nKBO 공식 일정 파일을 다시 확인해주세요.",
      );
      if (inputEl) inputEl.value = "";
      setSelectedFile(null);
      return;
    }
    setSelectedFile(file);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    handleFileSelect(file, e.target);
  };

  const handleSampleUpload = async () => {
    try {
      setIsUploading(true);
      const res = await fetch(sampleFileUrl);
      if (!res.ok) throw new Error("샘플 파일을 불러오지 못했습니다.");
      const blob = await res.blob();
      const file = new File([blob], "kbo-schedule-sample.docx", {
        type: blob.type || "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      });
      setSelectedFile(file);
      const formData = new FormData();
      formData.append("file", file);
      await api.post("/admin/games/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      alert("샘플 일정 등록이 완료되었습니다.");
      onRefresh?.();
      onClose();
    } catch (e) {
      alert(`샘플 등록 실패: ${getErrorMessage(e)}`);
    } finally {
      setIsUploading(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    const fetchOptions = async () => {
      try {
        setIsLoadingOptions(true);
        const [teamRes, stadiumRes] = await Promise.all([
          api.get("/teams"),
          api.get("/stadiums/options"),
        ]);
        const teamPayload = teamRes?.data?.data ?? teamRes?.data;
        const stadiumPayload = stadiumRes?.data?.data ?? stadiumRes?.data;
        setTeamOptions(teamPayload ?? []);
        setStadiumOptions(stadiumPayload ?? []);
      } catch (e) {
        console.error(e);
        setTeamOptions([]);
        setStadiumOptions([]);
      } finally {
        setIsLoadingOptions(false);
      }
    };
    if (teamOptions.length === 0 || stadiumOptions.length === 0) {
      fetchOptions();
    }
  }, [isOpen, teamOptions.length, stadiumOptions.length]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-[2rem] w-full max-w-3xl shadow-2xl overflow-hidden text-gray-900 border border-slate-200">
        <div className="flex items-center justify-between px-8 py-6 border-b border-slate-100 bg-gradient-to-r from-[#0B1F3A] to-[#001F3F]">
          <div>
            <h2 className="text-2xl font-black text-white tracking-tight">
              경기 일정 등록
            </h2>
            <p className="text-xs text-white/70 font-bold mt-1">
              직접 입력 또는 KBO 일정 파일 업로드
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-white/70 hover:text-white text-3xl transition-colors"
          >
            &times;
          </button>
        </div>

        <div className="px-8 pt-6 pb-8">
          <div className="flex gap-3 mb-8 bg-slate-50 p-2 rounded-2xl border border-slate-100">
            <button
              onClick={() => setActiveTab("manual")}
              className={`flex-1 py-3 rounded-xl text-sm font-black transition-all ${
                activeTab === "manual"
                  ? "bg-[#001F3F] text-white shadow-lg"
                  : "text-gray-400 hover:text-[#001F3F]"
              }`}
            >
              직접 입력
            </button>
            <button
              onClick={() => setActiveTab("file")}
              className={`flex-1 py-3 rounded-xl text-sm font-black transition-all ${
                activeTab === "file"
                  ? "bg-[#001F3F] text-white shadow-lg"
                  : "text-gray-400 hover:text-[#001F3F]"
              }`}
            >
              파일 업로드
            </button>
          </div>

        <div className="min-h-[350px] flex flex-col justify-center">
          {activeTab === "manual" ? (
            /* 방법 1: 직접 입력 폼 (한글화) */
            <div className="space-y-6 animate-fadeIn">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-black text-gray-400 ml-1">
                    원정 팀
                  </label>
                  <select
                    className="w-full bg-gray-50 border border-gray-100 p-4 rounded-2xl font-bold outline-none focus:ring-2 focus:ring-red-500"
                    value={scheduleData.awayTeamId}
                    onChange={(e) => {
                      setScheduleData({
                        ...scheduleData,
                        awayTeamId: e.target.value,
                      });
                    }}
                  >
                    <option value="">
                      {isLoadingOptions ? "불러오는 중..." : "원정 팀 선택"}
                    </option>
                    {teamOptions.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-gray-400 ml-1">
                    홈 팀
                  </label>
                  <select
                    className="w-full bg-gray-50 border border-gray-100 p-4 rounded-2xl font-bold outline-none focus:ring-2 focus:ring-red-500"
                    value={scheduleData.homeTeamId}
                    onChange={(e) => {
                      const nextHomeId = e.target.value;
                      const matched = teamOptions.find(
                        (t) => String(t.id) === String(nextHomeId),
                      );
                      setScheduleData({
                        ...scheduleData,
                        homeTeamId: nextHomeId,
                        stadiumId: matched?.stadiumId ?? scheduleData.stadiumId,
                      });
                    }}
                  >
                    <option value="">
                      {isLoadingOptions ? "불러오는 중..." : "홈 팀 선택"}
                    </option>
                    {teamOptions.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black text-gray-400 ml-1">
                  경기 장소 (야구장)
                </label>
                <select
                  className="w-full bg-gray-50 border border-gray-100 p-4 rounded-2xl font-bold outline-none focus:ring-2 focus:ring-red-500"
                  value={scheduleData.stadiumId}
                  onChange={(e) =>
                    setScheduleData({
                      ...scheduleData,
                      stadiumId: e.target.value,
                    })
                  }
                >
                  <option value="">
                    {isLoadingOptions ? "불러오는 중..." : "경기 장소 선택"}
                  </option>
                  {stadiumOptions.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.location})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black text-gray-400 ml-1">
                  경기 날짜 (18:30 고정)
                </label>
                <input
                  type="date"
                  className="w-full bg-gray-50 border border-gray-100 p-4 rounded-2xl font-bold outline-none focus:ring-2 focus:ring-red-500"
                  onChange={(e) =>
                    setScheduleData({
                      ...scheduleData,
                      gameDate: e.target.value,
                    })
                  }
                />
              </div>
            </div>
          ) : (
            /* 방법 2: 파일 업로드 (디자인 강조) */
            <div
              onClick={() => fileInputRef.current.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const file = e.dataTransfer.files?.[0];
                handleFileSelect(file);
              }}
              className={`group flex flex-col items-center justify-center h-[320px] border-2 border-dashed rounded-[2rem] transition-all cursor-pointer 
                ${selectedFile ? "border-green-400 bg-green-50" : "border-slate-200 bg-slate-50 hover:border-blue-400 hover:bg-blue-50"}
                ${isDragging ? "border-blue-500 bg-blue-50/80" : ""}`}
            >
              {isUploading && (
                <div className="absolute inset-0 bg-white/70 backdrop-blur-sm flex flex-col items-center justify-center gap-3 rounded-[2rem] z-10">
                  <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-red-600"></div>
                  <p className="text-sm font-black text-[#001F3F]">
                    등록중입니다...
                  </p>
                </div>
              )}
              <div
                className={`p-8 rounded-full mb-4 transition-all ${selectedFile ? "bg-green-100 text-green-600" : "bg-white text-blue-500 shadow-sm group-hover:scale-110"}`}
              >
                {selectedFile ? (
                  <svg
                    className="w-16 h-16"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                ) : (
                  <svg
                    className="w-16 h-16"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                    />
                  </svg>
                )}
              </div>

              <div className="text-center">
                <p className="text-lg font-black text-gray-900">
                  {selectedFile
                    ? "파일이 준비되었습니다!"
                    : "KBO 공식 일정 파일(.docx)"}
                </p>
                <p
                  className={`text-sm font-bold mt-2 ${selectedFile ? "text-green-600" : "text-gray-500"}`}
                >
                  {selectedFile
                    ? selectedFile.name
                    : "이곳을 클릭하거나 파일을 끌어다 놓으세요."}
                </p>
              </div>

              <div className="mt-6 flex gap-3">
                <a
                  href={sampleFileUrl}
                  download
                  onClick={(e) => e.stopPropagation()}
                  className="px-4 py-2 rounded-full text-xs font-black bg-white text-[#001F3F] border border-[#E5E7EB] shadow-sm hover:bg-gray-50"
                >
                  샘플 다운로드
                </a>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSampleUpload();
                  }}
                  disabled={isUploading}
                  className="px-4 py-2 rounded-full text-xs font-black bg-[#C8102E] text-white shadow-sm hover:bg-[#8F0B1A]"
                >
                  샘플로 바로 등록
                </button>
              </div>

              <input
                type="file"
                ref={fileInputRef}
                accept=".docx"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          )}
        </div>

        {/* 하단 버튼 영역 */}
        <div className="flex gap-4 mt-10">
          <button
            onClick={onClose}
            className="flex-1 py-3 bg-white rounded-2xl font-bold text-gray-400 hover:bg-gray-100 transition-all border border-white/60"
          >
            취소
          </button>
          <button
            className={`flex-[2] py-3 rounded-2xl font-bold shadow-xl transition-all text-white
              ${activeTab === "manual" ? "bg-[#001F3F] hover:bg-blue-900" : "bg-green-600 hover:bg-green-700"}`}
            onClick={async () => {
              try {
                if (activeTab === "file") {
                  if (!selectedFile) {
                    alert("업로드할 파일을 선택해주세요.");
                    return;
                  }
                  setIsUploading(true);
                  const formData = new FormData();
                  formData.append("file", selectedFile);
                  await api.post("/admin/games/upload", formData, {
                    headers: { "Content-Type": "multipart/form-data" },
                  });
                  alert("일정 파일 업로드가 완료되었습니다.");
                  onRefresh?.();
                  onClose();
                  return;
                }

                if (
                  !scheduleData.homeTeamId ||
                  !scheduleData.awayTeamId ||
                  !scheduleData.stadiumId ||
                  !scheduleData.gameDate
                ) {
                  alert("필수 항목을 모두 입력해주세요.");
                  return;
                }
                const payload = {
                  stadiumId: Number(scheduleData.stadiumId),
                  gameDateTime: `${scheduleData.gameDate}T18:30:00`,
                  homeTeamId: scheduleData.homeTeamId,
                  awayTeamId: scheduleData.awayTeamId,
                };
                await api.post("/admin/games", payload);
                alert("경기 등록이 완료되었습니다.");
                onRefresh?.();
                onClose();
              } catch (e) {
                alert(`등록 실패: ${getErrorMessage(e)}`);
              } finally {
                setIsUploading(false);
              }
            }}
          >
            일정 등록
          </button>
        </div>
      </div>
    </div>
    </div>
  );
};

export default ScheduleModal;
