import React, { useState, useEffect, useCallback } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import "../../styles/GameSchedule.css";

const GameSchedulePage = () => {
  const [events, setEvents] = useState([]);
  const [games, setGames] = useState([]);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [dailyGames, setDailyGames] = useState([]);
  const [activeRange, setActiveRange] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (activeRange) {
      fetchMonthSchedules(activeRange);
    }
  }, [activeRange]);

  // 초기 로드 시 해당 날짜 경기 필터링
  useEffect(() => {
    const key = selectedDate?.slice(0, 10);
    const list = games.filter((game) => game.date === key);
    setDailyGames(list);
  }, [selectedDate, games]);

  const fetchMonthSchedules = useCallback(async (range) => {
    try {
      const res = await api.get("/games", {
        params: {
          sortBy: "gameDateTime",
          sortDir: "asc",
          page: 0,
          size: 200,
        },
      });
      const payload = res?.data?.data ?? res?.data;
      const list = payload?.content ?? payload ?? [];
      const start = range?.startStr;
      const end = range?.endStr;
      const filtered = list.filter((g) => {
        const date = g.gameDateTime?.split("T")[0];
        if (!date) return false;
        if (start && date < start) return false;
        if (end && date >= end) return false;
        return true;
      });
      const formattedGames = filtered.map((g) => ({
        id: g.gameId ?? g.id,
        date: g.gameDateTime?.slice(0, 10),
        time: g.gameDateTime,
        stadium: g.stadiumName,
        home: g.homeTeamName,
        away: g.awayTeamName,
        homeTeamId: g.homeTeamId ?? g.homeTeam?.id,
      }));
      setGames(formattedGames);

      const uniqueDates = Array.from(
        new Set(formattedGames.map((g) => g.date).filter(Boolean))
      );
      const calendarEvents = uniqueDates.map((date) => ({
        id: `day-${date}`,
        title: "game",
        start: date,
      }));
      setEvents(calendarEvents);
    } catch (e) {
      setEvents([]);
      setGames([]);
    }
  }, []);

  const handleDateClick = (arg) => {
    setSelectedDate(arg.dateStr);
  };

  const formatTime = (gameDateTime) => {
    if (!gameDateTime) return "";
    const time = gameDateTime.split("T")[1] || "";
    return time.slice(0, 5);
  };

  return (
    <div className="pt-24 min-h-screen bg-slate-50 pb-20">
      <div className="max-w-6xl mx-auto px-4">
        <style>{`
          .fc-daygrid-day:hover {
            background: rgba(0, 31, 63, 0.06);
            cursor: pointer;
          }
          .fc-daygrid-event {
            background: transparent !important;
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
          }
          .fc-daygrid-event .fc-event-main {
            color: inherit !important;
          }
        `}</style>
        <div className="mb-10">
          <h2 className="text-4xl font-black italic text-[#001F3F] tracking-tighter uppercase">
            Game <span className="text-red-600">Schedule</span>
          </h2>
          <p className="text-slate-500 font-bold mt-2 uppercase tracking-widest text-xs">
            전체 경기 일정 및 구장 정보
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 왼쪽: 달력 영역 (2컬럼 차지) */}
          <div className="lg:col-span-2 bg-white p-6 rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-slate-100">
            <FullCalendar
              plugins={[dayGridPlugin, interactionPlugin]}
              initialView="dayGridMonth"
              locale="ko"
              events={events}
              dateClick={handleDateClick}
              eventClick={(info) => setSelectedDate(info.event.startStr)}
              datesSet={(info) => setActiveRange(info)}
              height="auto"
              headerToolbar={{
                left: "prev,next",
                center: "title",
                right: "today",
              }}
              dayMaxEvents={false}
              eventContent={() => (
                <span className="inline-flex items-center justify-center text-[14px]">
                  ⚾
                </span>
              )}
            />
          </div>

          {/* 오른쪽: 선택한 날짜 경기 리스트 (1컬럼 차지) */}
          <div className="bg-white p-6 rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100">
            <div className="mb-4">
              <div className="bg-[#001F3F] text-white p-4 rounded-2xl">
                <h3 className="text-xl font-black italic">{selectedDate}</h3>
                <p className="text-red-500 text-xs font-bold mt-1">
                  선택한 날짜의 경기
                </p>
              </div>
            </div>

            <div className="space-y-2">
              {dailyGames.length > 0 ? (
                dailyGames.map((game) => (
                  <div
                    key={`${game.id}-${game.time}`}
                    className="bg-gradient-to-r from-white to-[#F7FAFF] p-4 rounded-2xl border border-slate-100 shadow-sm hover:border-red-500 hover:shadow-md transition-all group cursor-pointer"
                    onClick={() =>
                      navigate("/games", {
                        state: {
                          teamId: game.homeTeamId,
                          date: selectedDate,
                        },
                      })
                    }
                  >
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-[10px] font-black bg-[#E9F2FF] text-[#0B1F3A] px-2 py-1 rounded-md">
                        {formatTime(game.time)}
                      </span>
                      <span className="text-[10px] font-bold text-slate-400">
                        {game.stadium}
                      </span>
                    </div>
                    <div className="flex items-center justify-around text-center">
                      <div className="w-20">
                        <p className="text-sm font-black text-slate-800">
                          {game.away}
                        </p>
                      </div>
                      <span className="text-red-600 font-black italic">VS</span>
                      <div className="w-20">
                        <p className="text-sm font-black text-slate-800">
                          {game.home}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="bg-slate-100 py-20 rounded-3xl text-center border-2 border-dashed border-slate-200">
                  <p className="text-slate-400 font-bold">
                    경기가 없는 날입니다.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GameSchedulePage;
