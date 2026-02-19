import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
// 1. 이미지 임포트 (경로 확인 필수!)
import stadiumImage from "../../assets/images/stadium-map.png";
import api from "../../services/api";

const SeatSectionPage = () => {
  const navigate = useNavigate();
  const { gameId } = useParams();
  const [selectedInfo, setSelectedInfo] = useState("구역을 선택해주세요");
  const [sections, setSections] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const redirectToQueue = () => {
    setSections([]);
    alert("아직 입장 순서가 아닙니다. 대기열 상태를 확인해주세요.");
    navigate("/games");
  };

  const handleSectionClick = (section) => {
    if (!section.id) {
      setSelectedInfo("구역 정보를 불러오지 못했습니다.");
      return;
    }
    setSelectedInfo(`${section.name}이 선택되었습니다!`);
    setTimeout(() => {
      navigate(`/booking/${gameId}/seats?zone=${encodeURIComponent(section.id)}`);
    }, 800);
  };

  useEffect(() => {
    const fetchSections = async () => {
      try {
        setIsLoading(true);
        const statusRes = await api.get(`/queue/games/${gameId}/status`);
        const statusData = statusRes?.data?.data ?? statusRes?.data;
        if (!statusData?.allowed) {
          redirectToQueue();
          return;
        }
        const res = await api.get(
          `/bookings/games/${gameId}/zones/summary`,
        );
        const payload = res?.data?.data ?? res?.data;
        const list = payload ?? [];
        const colors = [
          "bg-gray-400",
          "bg-blue-500",
          "bg-red-500",
          "bg-orange-500",
          "bg-blue-900",
          "bg-green-600",
          "bg-yellow-400",
          "bg-gray-500",
        ];
        setSections(
          list
            .map((z, idx) => {
              const zone =
                z.zone ??
                z.zoneName ??
                z.name ??
                z.sectionName ??
                z.section;
              return {
                id: zone,
                name: zone,
                seats: z.availableSeats ?? z.remainingSeats ?? "-",
                color: colors[idx % colors.length],
              };
            })
            .filter((z) => z.id),
        );
      } catch (e) {
        const code = e?.response?.data?.errorCode;
        if (e?.response?.status === 401) {
          navigate("/login");
          return;
        }
        if (e?.response?.status === 403 && code === "Q001") {
          redirectToQueue();
          return;
        }
        if (e?.response?.status === 403) {
          setSelectedInfo("접근 권한이 없습니다.");
          return;
        }
        setSections([]);
      } finally {
        setIsLoading(false);
      }
    };
    if (gameId) fetchSections();
  }, [gameId]);

  return (
    <div className="min-h-screen bg-gray-100 pb-20 pt-10">
      <div className="max-w-5xl mx-auto px-6">
        {/* 상단 안내 */}
        <div className="text-center mb-10">
          <h2 className="text-4xl font-black text-[#001F3F] italic uppercase tracking-tighter">
            Select Section
          </h2>
          <div className="mt-4 inline-block">
            <p className="bg-red-600 text-white font-bold px-6 py-2 rounded-full shadow-lg animate-bounce">
              {selectedInfo}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-6">
          {/* 왼쪽: 이미지 */}
          <div className="bg-white rounded-[2.5rem] p-4 shadow-lg border border-gray-200 h-fit">
            <div className="relative w-full overflow-hidden rounded-2xl">
              <img
                src={stadiumImage}
                alt="Stadium Map"
                className="w-full h-auto object-contain"
              />
              <div className="absolute bottom-3 right-3 bg-black/50 backdrop-blur-md text-white text-[10px] px-3 py-1 rounded-full font-bold">
                ※ 오른쪽 리스트에서 구역을 선택하세요
              </div>
            </div>
          </div>

          {/* 오른쪽: 구역 리스트 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {isLoading ? (
              <div className="col-span-full flex justify-center items-center py-10">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-red-600"></div>
              </div>
            ) : sections.length > 0 ? (
              sections.map((section) => (
                <button
                  key={section.id}
                  onClick={() => handleSectionClick(section)}
                  className="group relative bg-white hover:bg-[#001F3F] border-2 border-gray-100 hover:border-[#001F3F] rounded-3xl p-5 transition-all duration-300 shadow-sm hover:shadow-xl hover:-translate-y-1 flex items-center gap-4"
                >
                  <div className="text-left">
                  <p className="text-base font-black text-gray-800 group-hover:text-white transition-colors">
                    <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#0B1F3A] mr-2 align-middle"></span>
                    {section.name}
                  </p>
                    <p className="text-xs font-bold text-blue-600 group-hover:text-blue-300 transition-colors">
                      남은 좌석: <span className="text-sm">{section.seats}</span>
                    </p>
                  </div>
                  <div className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-white text-xl">→</span>
                  </div>
                </button>
              ))
            ) : (
              <div className="col-span-full py-12 text-center text-gray-400 font-bold">
                구역 정보를 불러올 수 없습니다.
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default SeatSectionPage;
