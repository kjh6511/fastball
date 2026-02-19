import React, { useEffect, useState } from "react";
import api, { getErrorMessage } from "../../services/api";

const ActuatorMetrics = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [lastUpdated, setLastUpdated] = useState("");
  const [forbidden, setForbidden] = useState(false);
  const [cards, setCards] = useState({
    health: { data: null, error: "" },
    memory: { data: null, error: "" },
    cpu: { data: null, error: "" },
    http: { data: null, error: "" },
    queue: { data: null, error: "" },
  });

  const formatBytes = (value) => {
    const num = Number(value);
    if (!Number.isFinite(num)) return "-";
    if (num >= 1024 ** 3) return `${(num / 1024 ** 3).toFixed(2)} GB`;
    if (num >= 1024 ** 2) return `${(num / 1024 ** 2).toFixed(2)} MB`;
    if (num >= 1024) return `${(num / 1024).toFixed(2)} KB`;
    return `${num.toFixed(0)} B`;
  };

  const getMetricValue = (payload, statistic = "VALUE") => {
    const measurements = payload?.measurements ?? [];
    const matched = measurements.find((m) => m.statistic === statistic);
    return matched?.value ?? measurements[0]?.value ?? null;
  };

  const fetchAll = async () => {
    if (isLoading) return;
    setIsLoading(true);
    setForbidden(false);
    const requests = await Promise.allSettled([
      api.get("/actuator/health"),
      api.get("/actuator/metrics/jvm.memory.used"),
      api.get("/actuator/metrics/system.cpu.usage"),
      api.get("/actuator/metrics/http.server.requests"),
      api.get("/actuator/metrics/http.server.requests", {
        params: { tag: "status:5xx" },
      }),
      api.get("/admin/queues/summary"),
    ]);

    const nextCards = { ...cards };

    const handleError = (key, err) => {
      const status = err?.response?.status;
      if (status === 403) setForbidden(true);
      nextCards[key] = { data: null, error: getErrorMessage(err) };
    };

    const [healthRes, memRes, cpuRes, httpRes, http5xxRes, queueRes] =
      requests;

    if (healthRes.status === "fulfilled") {
      const payload = healthRes.value?.data?.data ?? healthRes.value?.data;
      nextCards.health = {
        data: payload?.status ?? "-",
        error: "",
      };
    } else {
      handleError("health", healthRes.reason);
    }

    if (memRes.status === "fulfilled") {
      const payload = memRes.value?.data?.data ?? memRes.value?.data;
      const value = getMetricValue(payload, "VALUE");
      nextCards.memory = {
        data: value,
        error: "",
      };
    } else {
      handleError("memory", memRes.reason);
    }

    if (cpuRes.status === "fulfilled") {
      const payload = cpuRes.value?.data?.data ?? cpuRes.value?.data;
      const value = getMetricValue(payload, "VALUE");
      nextCards.cpu = {
        data: value,
        error: "",
      };
    } else {
      handleError("cpu", cpuRes.reason);
    }

    if (httpRes.status === "fulfilled") {
      const payload = httpRes.value?.data?.data ?? httpRes.value?.data;
      const count = getMetricValue(payload, "COUNT");
      const totalTime = getMetricValue(payload, "TOTAL_TIME");
      nextCards.http = {
        data: { count, totalTime, fiveXX: null },
        error: "",
      };
    } else {
      handleError("http", httpRes.reason);
    }

    if (http5xxRes.status === "fulfilled") {
      const payload = http5xxRes.value?.data?.data ?? http5xxRes.value?.data;
      const count = getMetricValue(payload, "COUNT");
      if (nextCards.http?.data) {
        nextCards.http = {
          data: { ...nextCards.http.data, fiveXX: count },
          error: "",
        };
      }
    }

    if (queueRes.status === "fulfilled") {
      const payload = queueRes.value?.data?.data ?? queueRes.value?.data;
      nextCards.queue = { data: payload ?? null, error: "" };
    } else {
      handleError("queue", queueRes.reason);
    }

    setCards(nextCards);
    setLastUpdated(new Date().toLocaleString());
    setIsLoading(false);
  };

  useEffect(() => {
    if (!autoRefresh) return;
    fetchAll();
    const id = setInterval(fetchAll, 30000);
    return () => clearInterval(id);
  }, [autoRefresh]);

  useEffect(() => {
    fetchAll();
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-black text-[#0B1F3A]">Actuator Metrics</h3>
          <p className="text-[11px] text-slate-500 font-bold mt-1">
            관리자 전용 메트릭 조회
          </p>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-xs font-bold text-slate-600">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
              className="h-4 w-4"
            />
            자동 갱신 (30초)
          </label>
          <button
            type="button"
            onClick={fetchAll}
            disabled={isLoading}
            className="h-9 px-4 rounded-xl bg-[#0B1F3A] text-white text-xs font-black hover:bg-[#0E2746] disabled:opacity-50"
          >
            {isLoading ? "조회 중..." : "새로고침"}
          </button>
        </div>
      </div>

      {forbidden && (
        <div className="py-3 px-4 rounded-xl bg-red-50 text-red-600 font-bold text-sm">
          관리자 권한이 필요합니다.
        </div>
      )}

      <div className="text-xs text-slate-500 font-bold">
        마지막 업데이트: {lastUpdated || "-"}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <p className="text-[11px] font-black text-slate-400 uppercase">
            서버 상태
          </p>
          {cards.health.error ? (
            <p className="text-sm font-bold text-red-500 mt-2">
              조회 실패
            </p>
          ) : (
            <p className="text-2xl font-black text-[#0B1F3A] mt-2">
              {cards.health.data ?? "-"}
            </p>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <p className="text-[11px] font-black text-slate-400 uppercase">
            메모리 사용량
          </p>
          {cards.memory.error ? (
            <p className="text-sm font-bold text-red-500 mt-2">
              조회 실패
            </p>
          ) : (
            <p className="text-2xl font-black text-[#0B1F3A] mt-2">
              {formatBytes(cards.memory.data)}
            </p>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <p className="text-[11px] font-black text-slate-400 uppercase">
            CPU 사용률
          </p>
          {cards.cpu.error ? (
            <p className="text-sm font-bold text-red-500 mt-2">
              조회 실패
            </p>
          ) : (
            <p className="text-2xl font-black text-[#0B1F3A] mt-2">
              {cards.cpu.data == null
                ? "-"
                : `${(Number(cards.cpu.data) * 100).toFixed(2)}%`}
            </p>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <p className="text-[11px] font-black text-slate-400 uppercase">
            HTTP 요청 지표
          </p>
          {cards.http.error ? (
            <p className="text-sm font-bold text-red-500 mt-2">
              조회 실패
            </p>
          ) : (
            <div className="mt-2 text-sm font-bold text-slate-700 space-y-1">
              <div>
                요청 수:{" "}
                <span className="font-black text-[#0B1F3A]">
                  {cards.http.data?.count ?? "-"}
                </span>
              </div>
              <div>
                5xx 요청:{" "}
                <span className="font-black text-[#C8102E]">
                  {cards.http.data?.fiveXX ?? "-"}
                </span>
              </div>
              <div>
                총 처리 시간:{" "}
                <span className="font-black text-[#0B1F3A]">
                  {cards.http.data?.totalTime ?? "-"}
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm lg:col-span-2">
          <p className="text-[11px] font-black text-slate-400 uppercase">
            대기열 요약
          </p>
          {cards.queue.error ? (
            <p className="text-sm font-bold text-red-500 mt-2">
              조회 실패
            </p>
          ) : (
            <div className="mt-2 grid grid-cols-2 md:grid-cols-4 gap-3 text-sm font-bold text-slate-700">
              <div className="bg-slate-50 rounded-xl px-3 py-2">
                대기{" "}
                <span className="font-black text-[#0B1F3A]">
                  {cards.queue.data?.totalWaitingCount ?? 0}
                </span>
              </div>
              <div className="bg-slate-50 rounded-xl px-3 py-2">
                활성{" "}
                <span className="font-black text-[#0B1F3A]">
                  {cards.queue.data?.totalActiveCount ?? 0}
                </span>
              </div>
              <div className="bg-slate-50 rounded-xl px-3 py-2">
                오늘 허용{" "}
                <span className="font-black text-[#0B1F3A]">
                  {cards.queue.data?.todayAllowedCount ?? 0}
                </span>
              </div>
              <div className="bg-slate-50 rounded-xl px-3 py-2">
                오늘 활성{" "}
                <span className="font-black text-[#0B1F3A]">
                  {cards.queue.data?.todayActivatedCount ?? 0}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ActuatorMetrics;
