import React, { useEffect, useState } from "react";
import api, { getErrorMessage } from "../../services/api";

const QueueMonitor = () => {
  const [mode, setMode] = useState("AUTO"); // FORCE_ON | FORCE_OFF | AUTO
  const [threshold, setThreshold] = useState(50);
  const [batchSize, setBatchSize] = useState(10);
  const [policyLoading, setPolicyLoading] = useState(true);
  const [policySaving, setPolicySaving] = useState(false);

  const [summary, setSummary] = useState(null);
  const [summaryLoading, setSummaryLoading] = useState(true);

  const [monitoring, setMonitoring] = useState([]);
  const [monitoringLoading, setMonitoringLoading] = useState(true);
  const [gameIdFilter, setGameIdFilter] = useState("");

  const fetchPolicy = async () => {
    try {
      setPolicyLoading(true);
      const res = await api.get("/admin/queues/policy");
      const payload = res?.data?.data ?? res?.data;
      setMode(payload?.mode ?? "AUTO");
      setThreshold(Number(payload?.threshold ?? 50));
      setBatchSize(Number(payload?.batchSize ?? 10));
    } catch (e) {
      // keep defaults
    } finally {
      setPolicyLoading(false);
    }
  };

  const fetchMonitoring = async () => {
    try {
      setMonitoringLoading(true);
      const params = {};
      if (gameIdFilter) params.gameId = gameIdFilter;
      const res = await api.get("/admin/queues/monitoring", { params });
      const payload = res?.data?.data ?? res?.data;
      setMonitoring(payload ?? []);
    } catch (e) {
      setMonitoring([]);
    } finally {
      setMonitoringLoading(false);
    }
  };

  const fetchSummary = async () => {
    try {
      setSummaryLoading(true);
      const res = await api.get("/admin/queues/summary");
      const payload = res?.data?.data ?? res?.data;
      setSummary(payload ?? null);
    } catch (e) {
      setSummary(null);
    } finally {
      setSummaryLoading(false);
    }
  };

  useEffect(() => {
    fetchPolicy();
    fetchSummary();
    fetchMonitoring();
  }, []);

  const monitoringSorted = [...monitoring].sort((a, b) => {
    const aTime = new Date(a.gameDateTime ?? a.gameDate ?? 0).getTime();
    const bTime = new Date(b.gameDateTime ?? b.gameDate ?? 0).getTime();
    return bTime - aTime;
  });

  const formatGameName = (m) => {
    const ko =
      m.matchName ??
      m.koreanName ??
      m.nameKo ??
      m.nameKorean ??
      m.gameNameKorean ??
      m.gameNameKo ??
      m.gameName ??
      (m.awayTeamName && m.homeTeamName
        ? `${m.awayTeamName} vs ${m.homeTeamName}`
        : null);
    const origin =
      m.originalName ??
      m.nameOriginal ??
      m.nameEn ??
      m.gameNameOriginal ??
      m.gameNameEn;
    if (ko && origin) return `${ko}(${origin})`;
    return ko ?? "-";
  };

  const formatDate = (value) => {
    if (!value) return "-";
    if (typeof value === "string") {
      const compact = value.replace(/[^0-9]/g, "");
      if (compact.length === 8) {
        return `${compact.slice(0, 4)}-${compact.slice(4, 6)}-${compact.slice(6, 8)}`;
      }
      return value.replace("T", " ").slice(0, 10);
    }
    try {
      const d = new Date(value);
      if (Number.isNaN(d.getTime())) return String(value);
      return d.toISOString().slice(0, 10);
    } catch (e) {
      return String(value);
    }
  };

  return (
    <div className="space-y-6">
      <div className="h-0"></div>

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-[0_12px_28px_rgba(15,23,42,0.08)] space-y-4 flex-1">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-black text-[#0B1F3A] uppercase">
              정책 관리
            </p>
            <p className="text-[11px] text-slate-500 font-bold mt-1">
              모드/임계치를 한 번에 설정하고 저장합니다.
            </p>
          </div>
          <button
            type="button"
            onClick={async () => {
              try {
                const ok = window.confirm("대기열 정책을 저장할까요?");
                if (!ok) return;
                setPolicySaving(true);
                await api.patch("/admin/queues/policy", {
                  mode,
                  threshold: Number(threshold),
                  batchSize: Number(batchSize),
                });
                await fetchPolicy();
              } catch (e) {
                alert(`정책 저장 실패: ${getErrorMessage(e)}`);
              } finally {
                setPolicySaving(false);
              }
            }}
            className="px-4 py-2 rounded-xl text-xs font-black bg-[#0B1F3A] text-white hover:bg-[#0E2746] disabled:opacity-50 shadow-sm"
            disabled={policySaving}
          >
            {policySaving ? "저장 중..." : "저장"}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4 relative">
            <p className="text-xs font-black text-[#0B1F3A] uppercase">모드</p>
            <div className="mt-2 text-[10px] text-slate-500 font-bold space-y-1">
              <div>FORCE_ON: 혼잡 모드 (항상 대기열)</div>
              <div>FORCE_OFF: 오픈 모드 (즉시 입장)</div>
              <div>AUTO: 자동 모드 (임계치 이상 시 대기열)</div>
            </div>
            <span
              className={`absolute top-4 right-4 px-2 py-1 rounded-full text-[10px] font-black ${
                mode === "FORCE_ON"
                  ? "bg-red-100 text-red-700"
                  : mode === "FORCE_OFF"
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-slate-200 text-slate-700"
              }`}
            >
              {mode}
            </span>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="mt-3 h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-black text-slate-700"
              disabled={policyLoading}
            >
              <option value="FORCE_ON">FORCE_ON</option>
              <option value="FORCE_OFF">FORCE_OFF</option>
              <option value="AUTO">AUTO</option>
            </select>
          </div>

          <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-black text-[#0B1F3A] uppercase">
                임계치
              </p>
              <span className="text-xs font-black text-[#0B1F3A]">
                {Number(threshold || 0).toLocaleString()}
              </span>
            </div>
            <input
              type="number"
              min="1"
              value={threshold === 0 ? "" : threshold}
              onChange={(e) => {
                const v = e.target.value;
                if (v === "") {
                  setThreshold(0);
                } else {
                  setThreshold(Number(v));
                }
              }}
              className="mt-3 w-full h-9 rounded-xl border border-slate-200 px-3 text-sm font-black text-slate-700"
              disabled={policyLoading}
            />
          </div>

          <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-black text-[#0B1F3A] uppercase">
                입장 인원
              </p>
              <span className="text-xs font-black text-[#0B1F3A]">
                {Number(batchSize || 0).toLocaleString()}
              </span>
            </div>
            <input
              type="number"
              min="1"
              value={batchSize === 0 ? "" : batchSize}
              onChange={(e) => {
                const v = e.target.value;
                if (v === "") {
                  setBatchSize(0);
                } else {
                  setBatchSize(Number(v));
                }
              }}
              className="mt-3 w-full h-9 rounded-xl border border-slate-200 px-3 text-sm font-black text-slate-700"
              disabled={policyLoading}
            />
          </div>
        </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-[0_12px_28px_rgba(15,23,42,0.08)] flex-1">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-xs font-black text-[#0B1F3A] uppercase">
              요약
            </p>
            <p className="text-[11px] text-slate-500 font-bold mt-1">
              대기열 운영 현황 요약
            </p>
          </div>
          <button
            type="button"
            onClick={fetchSummary}
            className="h-8 px-3 rounded-lg bg-slate-100 text-xs font-black text-slate-600 hover:bg-slate-200"
          >
            새로고침
          </button>
        </div>
        {summaryLoading ? (
          <div className="flex justify-center items-center py-10">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-red-600"></div>
          </div>
        ) : summary ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4">
              <p className="text-[10px] font-black text-slate-500 uppercase">
                기준일
              </p>
              <p className="text-xl font-black text-[#0B1F3A] mt-1">
                {formatDate(summary.date)}
              </p>
              <p className="text-[10px] text-slate-500 font-bold mt-1">
                모드 {summary.mode ?? "-"} / 임계치{" "}
                {summary.threshold ?? "-"} / 입장{" "}
                {summary.batchSize ?? "-"}
              </p>
            </div>
            <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4">
              <p className="text-[10px] font-black text-slate-500 uppercase">
                진행 경기
              </p>
              <p className="text-xl font-black text-[#0B1F3A] mt-1">
                {summary.proceedingGameCount ?? 0}
              </p>
              <p className="text-[10px] text-slate-500 font-bold mt-1">
                대기열 적용 경기{" "}
                {summary.queueRequiredGameCount ?? 0}
              </p>
            </div>
            <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4">
              <p className="text-[10px] font-black text-slate-500 uppercase">
                대기열 현황
              </p>
              <p className="text-xl font-black text-[#0B1F3A] mt-1">
                대기 {summary.totalWaitingCount ?? 0} / 활성{" "}
                {summary.totalActiveCount ?? 0}
              </p>
              <p className="text-[10px] text-slate-500 font-bold mt-1">
                오늘 활성 {summary.todayActivatedCount ?? 0} / 허용{" "}
                {summary.todayAllowedCount ?? 0}
              </p>
            </div>
          </div>
        ) : (
          <div className="py-10 text-center text-slate-400 font-bold">
            요약 데이터가 없습니다.
          </div>
        )}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-[0_12px_28px_rgba(15,23,42,0.08)]">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-xs font-black text-[#0B1F3A] uppercase">
              오늘 경기 모니터링
            </p>
            <p className="text-[11px] text-slate-500 font-bold mt-1">
              최신 경기 우선 정렬
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              placeholder="gameId"
              value={gameIdFilter}
              onChange={(e) => setGameIdFilter(e.target.value)}
              className="h-8 w-24 rounded-lg border border-slate-200 px-2 text-xs font-bold text-slate-700 bg-white"
            />
            <button
              type="button"
              onClick={fetchMonitoring}
              className="h-8 w-8 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 flex items-center justify-center"
              aria-label="새로고침"
              title="새로고침"
            >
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
                <path d="M21 12a9 9 0 1 1-2.64-6.36" />
                <polyline points="22 4 21 12 13 11" />
              </svg>
            </button>
            <button
              type="button"
              onClick={fetchMonitoring}
              className="h-8 px-3 rounded-lg bg-[#0B1F3A] text-xs font-black text-white hover:bg-[#0E2746]"
            >
              조회
            </button>
          </div>
        </div>
        {monitoringLoading ? (
          <div className="flex justify-center items-center py-10">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-red-600"></div>
          </div>
        ) : monitoringSorted.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-center">
              <colgroup>
                <col style={{ width: "6%" }} />
                <col style={{ width: "14%" }} />
                <col style={{ width: "22%" }} />
                <col style={{ width: "9%" }} />
                <col style={{ width: "9%" }} />
                <col style={{ width: "10%" }} />
                <col style={{ width: "8%" }} />
                <col style={{ width: "8%" }} />
                <col style={{ width: "7%" }} />
                <col style={{ width: "7%" }} />
              </colgroup>
              <thead>
                <tr className="text-[10px] uppercase text-white border-b border-slate-200 bg-[#0B1F3A]">
                  <th className="py-2 px-2 font-black">Game ID</th>
                  <th className="py-2 px-2 font-black">경기일시</th>
                  <th className="py-2 px-2 font-black">경기명</th>
                  <th className="py-2 px-2 font-black">Waiting</th>
                  <th className="py-2 px-2 font-black">Active</th>
                  <th className="py-2 px-2 font-black">Allowed/min</th>
                  <th className="py-2 px-2 font-black">총좌석</th>
                  <th className="py-2 px-2 font-black">판매</th>
                  <th className="py-2 px-2 font-black">선점</th>
                  <th className="py-2 px-2 font-black">잔여</th>
                </tr>
              </thead>
              <tbody className="text-sm font-bold text-slate-700">
                {monitoringSorted.map((m) => (
                  <tr key={m.gameId} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="py-2 px-2">{m.gameId}</td>
                    <td className="py-2 px-2">
                      {(m.gameDateTime ?? m.gameDate ?? "-").replace("T", " ")}
                    </td>
                    <td className="py-2 px-2">{formatGameName(m)}</td>
                    <td className="py-2 px-2">{m.waitingCount ?? 0}</td>
                    <td className="py-2 px-2">{m.activeCount ?? 0}</td>
                    <td className="py-2 px-2">{m.allowedPerMinute ?? 0}</td>
                    <td className="py-2 px-2">{m.totalSeats ?? 0}</td>
                    <td className="py-2 px-2">{m.soldSeats ?? 0}</td>
                    <td className="py-2 px-2">{m.pendingSeats ?? 0}</td>
                    <td className="py-2 px-2">{m.availableSeats ?? 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-10 text-center text-slate-400 font-bold">
            모니터링 데이터가 없습니다.
          </div>
        )}
      </div>
    </div>
  );
};

export default QueueMonitor;
