"use client";

import { useState } from "react";

import BottomSheet from "@/components/common/BottomSheet";
import Button from "@/components/common/Button";
import Input from "@/components/common/Input";
import StationTag from "@/components/common/StationTag";

type BottomSheetState = "collapsed" | "default" | "long";

const BOTTOM_SHEET_STATES: BottomSheetState[] = [
  "collapsed",
  "default",
  "long",
];

const REGION_PREVIEW_DATA = {
  housingCost: "56만 원",
  housingCostLabel: "평균 월세",
  categoryScores: {
    traffic: 43,
    convenience: 58,
    safety: 58,
    noise: 82,
  },
  destinationLabel: "수유역까지",
  districtName: "강동구",
  eggScore: 82,
  regionName: "암사동",
  travelTime: "1시간 40분",
} as const;

const STATION_RESULT_ITEMS = [
  { id: "hongdae-entrance-1", stationName: "홍대입구역" },
  { id: "seoul-national-univ-1", stationName: "서울대입구역" },
  { id: "jamsil-1", stationName: "잠실역" },
  { id: "hongdae-entrance-2", stationName: "홍대입구역" },
  { id: "seoul-national-univ-2", stationName: "서울대입구역" },
  { id: "jamsil-2", stationName: "잠실역" },
  { id: "hongdae-entrance-3", stationName: "홍대입구역" },
  { id: "seoul-national-univ-3", stationName: "서울대입구역" },
] as const;

/**
 * @component BottomSheetPlayground
 *
 * @returns {JSX.Element} - BottomSheet의 드래그와 상태 전환을 직접 테스트하는 개발용 컴포넌트입니다.
 * @example <BottomSheetPlayground />
 * @note /dev 페이지에서만 사용하는 client-side 바텀시트 테스트 영역입니다.
 * @author 목소연
 */
export default function BottomSheetPlayground() {
  const [onboardingSheetState, setOnboardingSheetState] =
    useState<BottomSheetState>("default");
  const [isMapSheetOpen, setIsMapSheetOpen] = useState(true);

  const handleMapSheetClose = () => {
    setIsMapSheetOpen(false);
  };

  const handleMapSheetOpen = () => {
    setIsMapSheetOpen(true);
  };

  return (
    <div className="grid gap-8">
      <div className="grid gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="typo-body1-b-15">onboarding 상태:</span>
          {BOTTOM_SHEET_STATES.map((state) => (
            <button
              className={`rounded-lg border px-3 py-2 typo-body3-m-13 ${
                onboardingSheetState === state
                  ? "border-pri-500 bg-pri-400 text-black"
                  : "border-gray-200 bg-white text-gray-700"
              }`}
              key={state}
              onClick={() => setOnboardingSheetState(state)}
              type="button"
            >
              {state}
            </button>
          ))}
        </div>
        <p className="typo-body3-r-13 text-gray-600">
          핸들을 위로 드래그하면 long, 아래로 드래그하면 default 또는
          collapsed로 바뀝니다.
        </p>
        <div className="flex min-h-[680px] w-full max-w-[360px] items-end overflow-hidden rounded-lg bg-gray-200 pt-12">
          <BottomSheet
            footer={
              <div className="flex gap-2">
                <Button
                  className="flex-1"
                  leftIcon={null}
                  rightIcon={null}
                  size="l"
                  variant="outline"
                >
                  상관없음
                </Button>
                <Button
                  className="flex-1"
                  leftIcon={null}
                  rightIcon={null}
                  size="l"
                  variant="pri"
                >
                  다음
                </Button>
              </div>
            }
            onSheetStateChange={setOnboardingSheetState}
            presentation="inline"
            sheetState={onboardingSheetState}
            title="자주 방문하는 지하철 역이 있나요?"
            variant="onboarding"
          >
            <div className="grid gap-4">
              <p className="typo-caption1-r-11 text-gray-500">
                출퇴근이나 통학 시간을 고려해 추천을 조정합니다.
              </p>
              <Input idleIcon="none" readOnly suffix="역" value="서울" />
              <div className="grid gap-3">
                {STATION_RESULT_ITEMS.map(({ id, stationName }) => (
                  <div className="flex items-center justify-between" key={id}>
                    <span className="flex items-center gap-1.5">
                      <StationTag line="2" />
                      <span className="typo-body3-m-13">{stationName}</span>
                    </span>
                    <span className="typo-caption1-r-11 text-gray-500">
                      12.4 km
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </BottomSheet>
        </div>
      </div>

      <div className="grid gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="typo-body1-b-15">map 닫힘 테스트:</span>
          <button
            className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-gray-700 typo-body3-m-13"
            onClick={handleMapSheetOpen}
            type="button"
          >
            다시 열기
          </button>
        </div>
        <p className="typo-body3-r-13 text-gray-600">
          map 버전은 위로 늘어나지 않고, 핸들을 아래로 드래그하면 닫힙니다.
        </p>
        <div className="flex min-h-[300px] w-full max-w-[360px] items-end overflow-hidden rounded-lg bg-gray-200 pt-12">
          <BottomSheet
            isOpen={isMapSheetOpen}
            onClose={handleMapSheetClose}
            presentation="inline"
            region={REGION_PREVIEW_DATA}
            variant="map"
          />
        </div>
      </div>
    </div>
  );
}
