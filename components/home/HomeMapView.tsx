"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import BottomSheet from "@/components/common/BottomSheet";
import { createRegionDetailRoute, ROUTES } from "@/src/lib/routes";

interface MapRegion {
  housingCost: string;
  housingCostLabel: string;
  categoryScores: {
    traffic: number;
    convenience: number;
    safety: number;
    noise: number;
  };
  destinationLabel: string;
  districtName: string;
  eggScore: number;
  regionCode: string;
  regionName: string;
  travelTime: string;
}

const CUSTOM_SETUP_EDIT_ROUTE = `${ROUTES.setupEdit}?next=${encodeURIComponent(
  ROUTES.customSettings,
)}`;

const MAP_REGIONS: Record<string, MapRegion> = {
  myeongdong: {
    housingCost: "100만 원",
    housingCostLabel: "평균 월세",
    categoryScores: { traffic: 92, convenience: 96, safety: 82, noise: 71 },
    destinationLabel: "강남역까지",
    districtName: "중구",
    eggScore: 82,
    regionCode: "1114016600",
    regionName: "명동",
    travelTime: "52분",
  },
  suyu: {
    housingCost: "100만 원",
    housingCostLabel: "평균 월세",
    categoryScores: { traffic: 88, convenience: 83, safety: 79, noise: 84 },
    destinationLabel: "강남역까지",
    districtName: "강북구",
    eggScore: 82,
    regionCode: "1130510300",
    regionName: "수유동",
    travelTime: "91분",
  },
  itaewon: {
    housingCost: "100만 원",
    housingCostLabel: "평균 월세",
    categoryScores: { traffic: 94, convenience: 89, safety: 91, noise: 87 },
    destinationLabel: "강남역까지",
    districtName: "용산구",
    eggScore: 82,
    regionCode: "1117013000",
    regionName: "이태원동",
    travelTime: "23분",
  },
};

/**
 * @component HomeMapView
 * @returns {JSX.Element} 지도 배경과 선택 지역 바텀시트를 제공하는 홈 화면입니다.
 * @author 송은지
 */
export default function HomeMapView({
  selectedRegionId,
}: {
  selectedRegionId?: string;
}) {
  const router = useRouter();
  const selectedRegion = selectedRegionId
    ? MAP_REGIONS[selectedRegionId]
    : undefined;

  return (
    <main className="relative min-h-dvh overflow-hidden bg-pri-50 text-gray-900">
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,194,5,0.18)_1px,transparent_1px),linear-gradient(rgba(255,194,5,0.18)_1px,transparent_1px)] bg-[size:48px_48px]" />
      <header className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-5 py-4">
        <Link className="typo-head2-sb-20" href={ROUTES.home}>
          노른
        </Link>
        <div className="flex items-center gap-2">
          <Link
            className="rounded-lg bg-white px-4 py-2 text-sm font-semibold shadow-sm"
            href={ROUTES.search}
          >
            검색
          </Link>
          <Link
            className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-semibold text-white shadow-sm"
            href={CUSTOM_SETUP_EDIT_ROUTE}
          >
            맞춤 추천
          </Link>
        </div>
      </header>

      {selectedRegion && (
        <BottomSheet
          defaultSheetState="default"
          isOpen
          onClose={() => router.replace(ROUTES.home)}
          onDetailClick={() =>
            router.push(createRegionDetailRoute(selectedRegion.regionCode))
          }
          region={selectedRegion}
          variant="map"
        />
      )}
    </main>
  );
}
