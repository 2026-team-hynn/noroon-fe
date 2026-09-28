"use client";

import {
  useEffect,
  useMemo,
  useState,
  type FocusEvent,
  type CSSProperties,
  type Dispatch,
  type SetStateAction,
} from "react";
import { useRouter } from "next/navigation";

import AppHeader from "@/components/common/AppHeader";
import BottomSheet from "@/components/common/BottomSheet";
import Button from "@/components/common/Button";
import Input from "@/components/common/Input";
import StationTag from "@/components/common/StationTag";
import TagButton from "@/components/common/TagButton";
import IcBottom from "@/src/assets/icon/ic_bottom.svg";
import IcTooltipTail from "@/src/assets/icon/ic_tooltip_tail.svg";
import { saveOnboardingSetup, searchStations } from "@/src/lib/onboarding";
import { COLORS } from "@/src/lib/colors";
import { ROUTES } from "@/src/lib/routes";
import { getStoredSession } from "@/src/lib/session";
import type {
  OnboardingSaveRequest,
  StationSearchResult,
} from "@/src/types/onboarding";

type SetupStepKey =
  | "depositBudget"
  | "monthlyBudget"
  | "residencePeriod"
  | "targetStation"
  | "maxCommuteMinutes";

interface SetupStepConfig {
  key: SetupStepKey;
  label: string;
  title: string;
  description: string;
}

interface SetupValues {
  depositBudget: number | null;
  monthlyBudget: number | null;
  residencePeriod: number | null;
  targetStation: StationSearchResult | null;
  maxCommuteMinutes: number | null;
  hasNoCommuteLimit: boolean;
}

interface NumericStepPreset {
  label: string;
  amount: number;
}

interface SetupColorStyle extends CSSProperties {
  "--setup-bg": string;
  "--setup-text": string;
  "--setup-muted": string;
  "--setup-progress-track": string;
  "--setup-progress-fill": string;
  "--setup-summary-bg": string;
  "--setup-dim": string;
  "--setup-sheet-bg": string;
  "--setup-tooltip-bg": string;
}

interface BottomSheetSetupStyle extends CSSProperties {
  "--bottom-sheet-bg": string;
}

const SETUP_STEPS: SetupStepConfig[] = [
  {
    key: "depositBudget",
    label: "보증금 예산",
    title: "보증금은 최대 얼마까지 준비하실 수 있나요?",
    description: "보증금이 높을수록 월세가 낮아지는 경향이 있어요.",
  },
  {
    key: "monthlyBudget",
    label: "월 주거비 예산",
    title: "매달 주거비로 얼마까지 지출하실 수 있나요?",
    description: "관리비와 월세를 함께 고려해 추천해드릴게요.",
  },
  {
    key: "residencePeriod",
    label: "예상 거주 기간",
    title: "예상 거주 기간은 얼마인가요?",
    description: "얼마나 오래 머무를지에 따라 조건을 다르게 볼 수 있어요.",
  },
  {
    key: "targetStation",
    label: "기준 역",
    title: "자주 방문하는 지하철 역이 있나요?",
    description: "출퇴근이나 통학 시간을 고려해 추천해드릴게요.",
  },
  {
    key: "maxCommuteMinutes",
    label: "이동 가능 시간",
    title: "해당 역까지 최대 몇 분 정도 걸려도 괜찮으신가요?",
    description: "이동 시간을 기준으로 접근성이 좋은 동네를 추려드릴게요.",
  },
];

const INITIAL_VALUES: SetupValues = {
  depositBudget: 2000,
  monthlyBudget: 50,
  residencePeriod: 24,
  targetStation: null,
  maxCommuteMinutes: 30,
  hasNoCommuteLimit: false,
};

const DEPOSIT_PRESETS: NumericStepPreset[] = [
  { label: "+ 100만", amount: 100 },
  { label: "+ 500만", amount: 500 },
  { label: "+ 1,000만", amount: 1000 },
  { label: "+ 5,000만", amount: 5000 },
];

const MONTHLY_PRESETS: NumericStepPreset[] = [
  { label: "+ 1만", amount: 1 },
  { label: "+ 5만", amount: 5 },
  { label: "+ 10만", amount: 10 },
  { label: "+ 50만", amount: 50 },
];

const RESIDENCE_PRESETS: NumericStepPreset[] = [
  { label: "+ 1개월", amount: 1 },
  { label: "+ 6개월", amount: 6 },
  { label: "+ 12개월", amount: 12 },
  { label: "+ 24개월", amount: 24 },
];

const COMMUTE_PRESETS: NumericStepPreset[] = [
  { label: "+ 10분", amount: 10 },
  { label: "+ 30분", amount: 30 },
  { label: "+ 60분", amount: 60 },
];

const DESKTOP_STATION_VISIBLE_COUNT = 5;
const MORE_ICON_STROKE_WIDTH = 1.2;
const DIRECT_INPUT_TOOLTIP_DURATION = 3000;

const STEP_INDEX_BY_KEY = SETUP_STEPS.reduce<Record<SetupStepKey, number>>(
  (accumulator, step, index) => ({
    ...accumulator,
    [step.key]: index,
  }),
  {
    depositBudget: 0,
    monthlyBudget: 0,
    residencePeriod: 0,
    targetStation: 0,
    maxCommuteMinutes: 0,
  },
);

/**
 * @function joinClassNames
 *
 * @param {Array<string | false | null | undefined>} classNames - 병합할 className 목록입니다.
 * @returns {string} - falsy 값을 제거하고 공백으로 병합한 className 문자열입니다.
 * @example joinClassNames("flex", condition && "hidden")
 * @note 외부 유틸 의존성 없이 Tailwind className을 조합하기 위한 내부 헬퍼입니다.
 * @author 목소연
 */
function joinClassNames(
  ...classNames: Array<string | false | null | undefined>
): string {
  return classNames.filter(Boolean).join(" ");
}

/**
 * @function noop
 *
 * @returns {void}
 * @example noop()
 * @note 데스크탑에서는 입력 후 자동 step 이동이 없어 공통 핸들러의 완료 콜백 자리에 사용합니다.
 * @author 목소연
 */
function noop(): void {
  return undefined;
}

/**
 * @function createAlphaColor
 *
 * @param {string} hexColor - alpha를 적용할 HEX 컬러팔레트 토큰입니다.
 * @param {number} alpha - 적용할 투명도 값입니다.
 * @returns {string} - CSS rgb alpha 색상 문자열입니다.
 * @example createAlphaColor(COLORS.common.black, 0.6)
 * @note dim overlay처럼 alpha가 필요한 색상을 팔레트 토큰 기준으로 생성합니다.
 * @author 목소연
 */
function createAlphaColor(hexColor: string, alpha: number): string {
  const normalizedHexColor = hexColor.replace("#", "");
  const red = Number.parseInt(normalizedHexColor.slice(0, 2), 16);
  const green = Number.parseInt(normalizedHexColor.slice(2, 4), 16);
  const blue = Number.parseInt(normalizedHexColor.slice(4, 6), 16);

  return `rgb(${red} ${green} ${blue} / ${alpha})`;
}

/**
 * @function createSetupColorStyle
 *
 * @returns {SetupColorStyle} - setup 페이지에서 사용하는 컬러팔레트 CSS variable입니다.
 * @example createSetupColorStyle()
 * @note 모든 색상은 src/lib/colors.ts의 COLORS 상수에서 가져옵니다.
 * @author 목소연
 */
function createSetupColorStyle(): SetupColorStyle {
  return {
    "--setup-bg": COLORS.common.white,
    "--setup-text": COLORS.common.black,
    "--setup-muted": COLORS.gray[500],
    "--setup-progress-track": COLORS.gray[100],
    "--setup-progress-fill": COLORS.secon[700],
    "--setup-summary-bg": COLORS.gray[100],
    "--setup-dim": createAlphaColor(COLORS.common.black, 0.6),
    "--setup-sheet-bg": COLORS.gray[50],
    "--setup-tooltip-bg": COLORS.gray[700],
  };
}

/**
 * @component SetupFlow
 *
 * @returns {JSX.Element} - /setup 초기 조건 입력 플로우입니다.
 * @example <SetupFlow />
 * @note 모바일은 바텀시트 입력 플로우, desktop 이상은 전체 질문 리스트와 우측 요약 패널로 분기합니다.
 * @author 목소연
 */
export default function SetupFlow() {
  const router = useRouter();
  const [activeStepKey, setActiveStepKey] =
    useState<SetupStepKey>("depositBudget");
  const [maxReachedIndex, setMaxReachedIndex] = useState(0);
  const [values, setValues] = useState<SetupValues>(INITIAL_VALUES);
  const [stationKeyword, setStationKeyword] = useState("");
  const [stationResults, setStationResults] = useState<StationSearchResult[]>(
    [],
  );
  const [isComplete, setIsComplete] = useState(false);
  const [isEditingAfterComplete, setIsEditingAfterComplete] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDirectInputTooltipVisible, setIsDirectInputTooltipVisible] =
    useState(true);
  const setupColorStyle = useMemo(() => createSetupColorStyle(), []);
  const bottomSheetSetupStyle: BottomSheetSetupStyle = {
    "--bottom-sheet-bg": "var(--setup-sheet-bg)",
  };
  const activeStep = SETUP_STEPS[STEP_INDEX_BY_KEY[activeStepKey]];
  const activeStepIndex = STEP_INDEX_BY_KEY[activeStepKey];

  useEffect(() => {
    let shouldIgnore = false;

    const loadStations = async () => {
      const response = await searchStations({ keyword: stationKeyword });

      if (!shouldIgnore) {
        setStationResults(response.stations);
      }
    };

    void loadStations();

    return () => {
      shouldIgnore = true;
    };
  }, [stationKeyword]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setIsDirectInputTooltipVisible(false);
    }, DIRECT_INPUT_TOOLTIP_DURATION);

    return () => window.clearTimeout(timer);
  }, []);

  const goToStep = (stepKey: SetupStepKey) => {
    if (isComplete) {
      setIsEditingAfterComplete(true);
    }

    setActiveStepKey(stepKey);
  };

  const goToNextStep = () => {
    const nextIndex = Math.min(activeStepIndex + 1, SETUP_STEPS.length - 1);

    setMaxReachedIndex((currentIndex) => Math.max(currentIndex, nextIndex));

    if (activeStepIndex === SETUP_STEPS.length - 1) {
      setIsComplete(true);
      setIsEditingAfterComplete(false);
      return;
    }

    setActiveStepKey(SETUP_STEPS[nextIndex].key);
  };

  const applyNoMatter = (stepKey: SetupStepKey, onDone: () => void) => {
    if (stepKey === "targetStation") {
      setStationKeyword("");
      setStationResults([]);
    }

    handleNoMatter(stepKey, setValues, onDone);
  };

  const saveSetup = async () => {
    const storedSession = getStoredSession();
    const request = createOnboardingSaveRequest(
      storedSession?.sessionId ?? "demo-session",
      values,
    );

    setIsSaving(true);

    try {
      await saveOnboardingSetup(request);
      router.push(ROUTES.home);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <main
      className="min-h-dvh bg-[var(--setup-bg)] text-[var(--setup-text)]"
      style={setupColorStyle}
    >
      <div className="relative h-dvh w-full overflow-hidden bg-[var(--setup-bg)] desktop:hidden">
        <AppHeader
          className="relative z-10"
          onBackClick={() => router.back()}
          variant="none"
        />
        <section className="relative z-10 flex flex-col gap-5">
          <SetupProgressBar maxReachedIndex={maxReachedIndex} />
          <SetupSummary
            activeStepKey={activeStepKey}
            isComplete={isComplete}
            maxReachedIndex={maxReachedIndex}
            onSummaryClick={goToStep}
            values={values}
          />
        </section>

        {isEditingAfterComplete && (
          <div className="absolute inset-0 z-20 bg-[var(--setup-dim)]" />
        )}

        {!isComplete && (
          <BottomSheet
            canExpandToLong={
              activeStepKey === "targetStation" && stationResults.length > 3
            }
            className="z-30 max-w-none"
            presentation="contained"
            style={bottomSheetSetupStyle}
            variant="onboarding"
          >
            <SetupStepPanel
              activeStepKey={activeStepKey}
              onNext={goToNextStep}
              onNoMatter={() => applyNoMatter(activeStepKey, goToNextStep)}
              onStationKeywordChange={setStationKeyword}
              onStationSelect={(station) => {
                setValues((currentValues) => ({
                  ...currentValues,
                  targetStation: station,
                }));
                setStationKeyword(station.station_name.replace(/역$/, ""));
              }}
              onValuesChange={setValues}
              shouldShowDirectInputTooltip={
                activeStepKey === "depositBudget" && isDirectInputTooltipVisible
              }
              stationKeyword={stationKeyword}
              stationResults={stationResults}
              step={activeStep}
              values={values}
            />
          </BottomSheet>
        )}

        {isComplete && (
          <CompleteActions
            isEditingAfterComplete={isEditingAfterComplete}
            isSaving={isSaving}
            onSave={saveSetup}
          />
        )}

        {isComplete && isEditingAfterComplete && (
          <BottomSheet
            canExpandToLong={
              activeStepKey === "targetStation" && stationResults.length > 3
            }
            className="z-30 max-w-none"
            presentation="contained"
            style={bottomSheetSetupStyle}
            variant="onboarding"
          >
            <SetupStepPanel
              activeStepKey={activeStepKey}
              onNext={() => {
                setIsEditingAfterComplete(false);
              }}
              onNoMatter={() =>
                applyNoMatter(activeStepKey, () =>
                  setIsEditingAfterComplete(false),
                )
              }
              onStationKeywordChange={setStationKeyword}
              onStationSelect={(station) => {
                setValues((currentValues) => ({
                  ...currentValues,
                  targetStation: station,
                }));
                setStationKeyword(station.station_name.replace(/역$/, ""));
              }}
              onValuesChange={setValues}
              stationKeyword={stationKeyword}
              stationResults={stationResults}
              step={activeStep}
              submitLabel="수정"
              values={values}
            />
          </BottomSheet>
        )}
      </div>
      <DesktopSetupFlow
        isSaving={isSaving}
        onNoMatter={(stepKey) => applyNoMatter(stepKey, noop)}
        onSave={saveSetup}
        onStationKeywordChange={setStationKeyword}
        onStationSelect={(station) => {
          setValues((currentValues) => ({
            ...currentValues,
            targetStation: station,
          }));
          setStationKeyword(station.station_name.replace(/역$/, ""));
        }}
        onValuesChange={setValues}
        stationKeyword={stationKeyword}
        stationResults={stationResults}
        values={values}
      />
    </main>
  );
}

interface DesktopSetupFlowProps {
  isSaving: boolean;
  stationKeyword: string;
  stationResults: StationSearchResult[];
  values: SetupValues;
  onNoMatter: (stepKey: SetupStepKey) => void;
  onSave: () => void;
  onStationKeywordChange: (keyword: string) => void;
  onStationSelect: (station: StationSearchResult) => void;
  onValuesChange: Dispatch<SetStateAction<SetupValues>>;
}

/**
 * @component DesktopSetupFlow
 *
 * @param {DesktopSetupFlowProps} props - 데스크탑 셋업 입력값과 이벤트 핸들러입니다.
 * @returns {JSX.Element} - 1024px 이상에서 사용하는 데스크탑 셋업 화면입니다.
 * @example <DesktopSetupFlow values={values} onSave={saveSetup} />
 * @note Figma 데스크탑 UI처럼 전체 질문을 스크롤 리스트로 펼치고 우측에 요약 패널을 고정합니다.
 * @author 목소연
 */
function DesktopSetupFlow({
  isSaving,
  onNoMatter,
  onSave,
  onStationKeywordChange,
  onStationSelect,
  onValuesChange,
  stationKeyword,
  stationResults,
  values,
}: DesktopSetupFlowProps) {
  return (
    <section className="hidden min-h-dvh w-full bg-[var(--setup-bg)] desktop:flex desktop:justify-center">
      <div className="flex w-full max-w-[1280px] items-start justify-between gap-[100px] px-4">
        <div className="flex w-[655px] shrink-0 flex-col gap-[100px] py-10 pb-20">
          <DesktopNumericSection
            onNoMatter={() => onNoMatter("depositBudget")}
            onPresetClick={(amount) =>
              onValuesChange((currentValues) =>
                setNumericValue(
                  currentValues,
                  "depositBudget",
                  (currentValues.depositBudget ?? 0) + amount,
                ),
              )
            }
            onValueChange={(value) =>
              onValuesChange((currentValues) =>
                setNumericValue(currentValues, "depositBudget", value),
              )
            }
            presets={DEPOSIT_PRESETS}
            step={SETUP_STEPS[0]}
            suffix="만 원"
            value={values.depositBudget ?? 0}
          />
          <DesktopNumericSection
            onNoMatter={() => onNoMatter("monthlyBudget")}
            onPresetClick={(amount) =>
              onValuesChange((currentValues) =>
                setNumericValue(
                  currentValues,
                  "monthlyBudget",
                  (currentValues.monthlyBudget ?? 0) + amount,
                ),
              )
            }
            onValueChange={(value) =>
              onValuesChange((currentValues) =>
                setNumericValue(currentValues, "monthlyBudget", value),
              )
            }
            presets={MONTHLY_PRESETS}
            step={SETUP_STEPS[1]}
            suffix="만 원"
            value={values.monthlyBudget ?? 0}
          />
          <DesktopNumericSection
            onNoMatter={() => onNoMatter("residencePeriod")}
            onPresetClick={(amount) =>
              onValuesChange((currentValues) =>
                setNumericValue(
                  currentValues,
                  "residencePeriod",
                  (currentValues.residencePeriod ?? 0) + amount,
                ),
              )
            }
            onValueChange={(value) =>
              onValuesChange((currentValues) =>
                setNumericValue(currentValues, "residencePeriod", value),
              )
            }
            presets={RESIDENCE_PRESETS}
            step={SETUP_STEPS[2]}
            suffix="개월"
            value={values.residencePeriod ?? 0}
          />
          <DesktopStationSection
            keyword={stationKeyword}
            onKeywordChange={onStationKeywordChange}
            onNoMatter={() => onNoMatter("targetStation")}
            onStationSelect={onStationSelect}
            results={stationResults}
            selectedStation={values.targetStation}
            step={SETUP_STEPS[3]}
          />
          <DesktopNumericSection
            onNoMatter={() => onNoMatter("maxCommuteMinutes")}
            onPresetClick={(amount) =>
              onValuesChange((currentValues) =>
                setNumericValue(
                  currentValues,
                  "maxCommuteMinutes",
                  (currentValues.maxCommuteMinutes ?? 0) + amount,
                ),
              )
            }
            onValueChange={(value) =>
              onValuesChange((currentValues) =>
                setNumericValue(currentValues, "maxCommuteMinutes", value),
              )
            }
            presets={COMMUTE_PRESETS}
            step={SETUP_STEPS[4]}
            suffix="분"
            value={
              values.hasNoCommuteLimit ? 0 : (values.maxCommuteMinutes ?? 0)
            }
          />
        </div>
        <DesktopSummaryPanel
          isSaving={isSaving}
          onSave={onSave}
          values={values}
        />
      </div>
    </section>
  );
}

interface DesktopNumericSectionProps {
  presets: NumericStepPreset[];
  step: SetupStepConfig;
  suffix: string;
  value: number;
  onNoMatter: () => void;
  onPresetClick: (amount: number) => void;
  onValueChange: (value: number) => void;
}

/**
 * @component DesktopNumericSection
 *
 * @param {DesktopNumericSectionProps} props - 데스크탑 숫자 입력 섹션 속성입니다.
 * @returns {JSX.Element} - 데스크탑 예산/기간/시간 입력 섹션입니다.
 * @example <DesktopNumericSection step={step} value={50} suffix="만 원" />
 * @note 모바일 바텀시트 입력과 동일한 값을 사용하되 데스크탑에서는 전체 질문을 펼쳐 보여줍니다.
 * @author 목소연
 */
function DesktopNumericSection({
  onNoMatter,
  onPresetClick,
  onValueChange,
  presets,
  step,
  suffix,
  value,
}: DesktopNumericSectionProps) {
  return (
    <section className="flex flex-col gap-6">
      <DesktopQuestionHeader step={step} />
      <div className="flex flex-col gap-3">
        <DesktopPresetRow
          onNoMatter={onNoMatter}
          presets={presets}
          onPresetClick={onPresetClick}
        />
        <Input
          className="max-w-none"
          idleIcon="none"
          inputMode="numeric"
          onChange={(event) =>
            onValueChange(parseNumberInput(event.target.value))
          }
          onClear={() => onValueChange(0)}
          placeholder="0"
          state={value > 0 ? "fill" : "focus"}
          suffix={suffix}
          value={value > 0 ? value.toLocaleString("ko-KR") : ""}
        />
      </div>
    </section>
  );
}

interface DesktopStationSectionProps {
  keyword: string;
  results: StationSearchResult[];
  selectedStation: StationSearchResult | null;
  step: SetupStepConfig;
  onKeywordChange: (keyword: string) => void;
  onNoMatter: () => void;
  onStationSelect: (station: StationSearchResult) => void;
}

/**
 * @component DesktopStationSection
 *
 * @param {DesktopStationSectionProps} props - 데스크탑 역 검색 섹션 속성입니다.
 * @returns {JSX.Element} - 데스크탑 기준 역 검색 섹션입니다.
 * @example <DesktopStationSection keyword="수유" results={stations} />
 * @note 자동완성 결과는 input 아래에 표시해 서버 연동 전에도 확인할 수 있게 합니다.
 * @author 목소연
 */
function DesktopStationSection({
  keyword,
  onKeywordChange,
  onNoMatter,
  onStationSelect,
  results,
  selectedStation,
  step,
}: DesktopStationSectionProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [resultViewState, setResultViewState] = useState({
    keyword,
    visibleCount: DESKTOP_STATION_VISIBLE_COUNT,
  });
  const visibleCount =
    resultViewState.keyword === keyword
      ? resultViewState.visibleCount
      : DESKTOP_STATION_VISIBLE_COUNT;
  const shouldShowResults = isFocused || Boolean(keyword || selectedStation);
  const shouldShowMoreButton = results.length > visibleCount;
  const visibleResults = results.slice(0, visibleCount);
  const handleResultsBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setIsFocused(false);
    }
  };

  return (
    <section className="flex flex-col gap-6">
      <DesktopQuestionHeader step={step} />
      <div className="flex flex-col gap-3" onBlur={handleResultsBlur}>
        <div>
          <DesktopNoMatterButton onClick={onNoMatter} />
        </div>
        <Input
          className="max-w-none"
          onChange={(event) => onKeywordChange(event.target.value)}
          onClear={() => onKeywordChange("")}
          onFocus={() => setIsFocused(true)}
          placeholder="수유"
          state={keyword || selectedStation ? "focus" : "default"}
          suffix="역"
          value={keyword}
        />
        {shouldShowResults && results.length > 0 && (
          <div className="flex flex-col items-center justify-center gap-2 rounded-lg bg-[var(--setup-bg)] px-2 py-2 shadow-[0_4px_16px_rgb(0_0_0/0.08)]">
            <div className="flex w-full flex-col items-start">
              {visibleResults.map((station) => (
                <button
                  className="flex h-11 w-full items-center justify-between gap-3 rounded-md px-2 text-left transition-colors hover:bg-[var(--setup-summary-bg)]"
                  key={station.station_id}
                  onClick={() => {
                    onStationSelect(station);
                    setIsFocused(false);
                  }}
                  type="button"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="flex -space-x-0.5">
                      {station.lines.map((line) => (
                        <StationTag
                          className="border-[1.5px] border-[var(--setup-bg)]"
                          key={`${station.station_id}-${line}`}
                          line={line}
                        />
                      ))}
                    </span>
                    <span className="truncate typo-body1-r-15">
                      {station.station_name}
                    </span>
                  </span>
                  {station.distance_km != null && (
                    <span className="shrink-0 typo-body1-r-15">
                      {station.distance_km.toFixed(1)} km
                    </span>
                  )}
                </button>
              ))}
            </div>
            {shouldShowMoreButton && (
              <Button
                leftIcon={null}
                onClick={() =>
                  setResultViewState({
                    keyword,
                    visibleCount: Math.min(
                      visibleCount + DESKTOP_STATION_VISIBLE_COUNT,
                      results.length,
                    ),
                  })
                }
                rightIcon={
                  <IcBottom
                    aria-hidden="true"
                    className="size-3"
                    height={12}
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={MORE_ICON_STROKE_WIDTH}
                    width={12}
                  />
                }
                size="s"
                variant="outline"
              >
                더보기
              </Button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

interface DesktopQuestionHeaderProps {
  step: SetupStepConfig;
}

/**
 * @component DesktopQuestionHeader
 *
 * @param {DesktopQuestionHeaderProps} props - 질문 섹션 정보입니다.
 * @returns {JSX.Element} - 데스크탑 질문 제목과 설명입니다.
 * @example <DesktopQuestionHeader step={SETUP_STEPS[0]} />
 * @note 데스크탑 Figma 기준 head1_m_24와 body1_r_15를 적용합니다.
 * @author 목소연
 */
function DesktopQuestionHeader({ step }: DesktopQuestionHeaderProps) {
  return (
    <div className="flex flex-col gap-2">
      <h1 className="typo-head1-m-24">{step.title}</h1>
      <p className="typo-body1-r-15 text-[var(--setup-muted)]">
        {step.description}
      </p>
    </div>
  );
}

interface DesktopPresetRowProps {
  presets: NumericStepPreset[];
  onNoMatter: () => void;
  onPresetClick: (amount: number) => void;
}

/**
 * @component DesktopPresetRow
 *
 * @param {DesktopPresetRowProps} props - 상관없음 버튼과 프리셋 목록입니다.
 * @returns {JSX.Element} - 데스크탑 입력 보조 버튼 행입니다.
 * @example <DesktopPresetRow presets={DEPOSIT_PRESETS} />
 * @note Figma의 구분선 간격을 맞추기 위해 상관없음과 프리셋 그룹을 분리합니다.
 * @author 목소연
 */
function DesktopPresetRow({
  onNoMatter,
  onPresetClick,
  presets,
}: DesktopPresetRowProps) {
  return (
    <div className="flex h-11 items-center gap-4">
      <DesktopNoMatterButton onClick={onNoMatter} />
      <span className="h-6 w-px bg-[var(--setup-progress-track)]" />
      <div className="flex gap-2">
        {presets.map((preset) => (
          <TagButton
            key={preset.label}
            label={preset.label}
            onClick={() => onPresetClick(preset.amount)}
            size="s"
            state="on"
          />
        ))}
      </div>
    </div>
  );
}

interface DesktopNoMatterButtonProps {
  onClick: () => void;
}

/**
 * @component DesktopNoMatterButton
 *
 * @param {DesktopNoMatterButtonProps} props - 클릭 핸들러입니다.
 * @returns {JSX.Element} - 데스크탑 상관없음 태그 버튼입니다.
 * @example <DesktopNoMatterButton onClick={handleNoMatter} />
 * @note 모바일 outline Button보다 작은 pill 형태라 데스크탑 섹션 내부 전용으로 둡니다.
 * @author 목소연
 */
function DesktopNoMatterButton({ onClick }: DesktopNoMatterButtonProps) {
  return (
    <button
      className="flex h-8 items-center justify-center rounded-[44px] border border-[var(--setup-muted)] bg-[var(--setup-bg)] px-3 py-1.5 text-[var(--setup-muted)] transition-colors hover:bg-[var(--setup-summary-bg)] active:bg-[var(--setup-progress-track)] typo-body1-r-15"
      onClick={onClick}
      type="button"
    >
      상관없음
    </button>
  );
}

interface DesktopSummaryPanelProps {
  isSaving: boolean;
  values: SetupValues;
  onSave: () => void;
}

/**
 * @component DesktopSummaryPanel
 *
 * @param {DesktopSummaryPanelProps} props - 요약값과 저장 상태입니다.
 * @returns {JSX.Element} - 데스크탑 우측 요약 및 완료 버튼 패널입니다.
 * @example <DesktopSummaryPanel values={values} onSave={saveSetup} />
 * @note Figma 기준 236px 너비 패널을 sticky로 유지합니다.
 * @author 목소연
 */
function DesktopSummaryPanel({
  isSaving,
  onSave,
  values,
}: DesktopSummaryPanelProps) {
  return (
    <aside className="sticky top-10 flex w-[236px] shrink-0 flex-col gap-[60px] py-10">
      <div className="flex flex-col">
        {SETUP_STEPS.map((step) => (
          <div
            className="flex h-11 items-center justify-between gap-4 typo-body1-r-15"
            key={step.key}
          >
            <span className="shrink-0">{step.label}</span>
            <SummaryValue isActive={false} step={step} values={values} />
          </div>
        ))}
      </div>
      <Button
        className="w-full"
        isDisabled={isSaving}
        leftIcon={null}
        onClick={onSave}
        rightIcon={null}
        size="l"
        state={isSaving ? "progress" : "default"}
        variant="pri"
      >
        완료
      </Button>
    </aside>
  );
}

interface SetupProgressBarProps {
  maxReachedIndex: number;
}

/**
 * @component SetupProgressBar
 *
 * @param {SetupProgressBarProps} props - 최대 도달 step 인덱스입니다.
 * @returns {JSX.Element} - 입력 진행 상태를 보여주는 progress bar입니다.
 * @example <SetupProgressBar maxReachedIndex={2} />
 * @note 수정으로 이전 step을 열어도 progress는 마지막 도달 단계에서 줄어들지 않습니다.
 * @author 목소연
 */
function SetupProgressBar({ maxReachedIndex }: SetupProgressBarProps) {
  const progressWidth = `${((maxReachedIndex + 1) / SETUP_STEPS.length) * 100}%`;

  return (
    <div className="px-4">
      <div className="h-2 w-full overflow-hidden rounded bg-[var(--setup-progress-track)]">
        <div
          className="h-full rounded bg-[var(--setup-progress-fill)] transition-[width] duration-300"
          style={{ width: progressWidth }}
        />
      </div>
    </div>
  );
}

interface SetupSummaryProps {
  activeStepKey: SetupStepKey;
  isComplete: boolean;
  maxReachedIndex: number;
  values: SetupValues;
  onSummaryClick: (stepKey: SetupStepKey) => void;
}

/**
 * @component SetupSummary
 *
 * @param {SetupSummaryProps} props - 누적 입력값과 수정 클릭 핸들러입니다.
 * @returns {JSX.Element} - 현재까지 입력된 셋업 값을 위에서부터 쌓아 보여줍니다.
 * @example <SetupSummary maxReachedIndex={3} values={values} onSummaryClick={setStep} />
 * @note 완료 후에는 사용자가 요약 값을 터치해 수정할 수 있음을 안내합니다.
 * @author 목소연
 */
function SetupSummary({
  activeStepKey,
  isComplete,
  maxReachedIndex,
  onSummaryClick,
  values,
}: SetupSummaryProps) {
  const visibleSteps = isComplete
    ? [...SETUP_STEPS].reverse()
    : SETUP_STEPS.slice(
        0,
        Math.min(maxReachedIndex, SETUP_STEPS.length - 1),
      ).reverse();

  return (
    <div className="relative flex flex-col">
      {visibleSteps.map((step) => (
        <button
          className="flex h-11 w-full items-center justify-between px-4 text-left typo-body1-r-15"
          key={step.key}
          onClick={() => onSummaryClick(step.key)}
          type="button"
        >
          <span>{step.label}</span>
          <SummaryValue
            isActive={activeStepKey === step.key}
            step={step}
            values={values}
          />
        </button>
      ))}

      {isComplete && (
        <div className="absolute right-4 top-[236px]">
          <SetupEditCallout content="항목을 터치해서 수정할 수 있어요." />
        </div>
      )}
    </div>
  );
}

interface SummaryValueProps {
  isActive: boolean;
  step: SetupStepConfig;
  values: SetupValues;
}

/**
 * @component SummaryValue
 *
 * @param {SummaryValueProps} props - 표시할 step과 입력값입니다.
 * @returns {JSX.Element} - 입력 요약 pill입니다.
 * @example <SummaryValue step={step} values={values} isActive />
 * @note 기준 역은 StationTag와 역명을 함께 표시합니다.
 * @author 목소연
 */
function SummaryValue({ isActive, step, values }: SummaryValueProps) {
  const valueText = formatSummaryValue(step.key, values);

  if (step.key === "targetStation" && values.targetStation) {
    return (
      <span
        className={joinClassNames(
          "flex h-8 items-center gap-2 rounded px-2 py-1",
          isActive
            ? "bg-[var(--setup-summary-bg)]"
            : "bg-[var(--setup-summary-bg)]",
        )}
      >
        <span className="flex -space-x-0.5">
          {values.targetStation.lines.map((line) => (
            <StationTag
              className="border-[1.5px] border-[var(--setup-summary-bg)]"
              key={`${values.targetStation?.station_id}-${line}`}
              line={line}
            />
          ))}
        </span>
        <span>{valueText}</span>
      </span>
    );
  }

  return (
    <span className="flex h-8 items-center justify-center rounded bg-[var(--setup-summary-bg)] px-2 py-1">
      {valueText}
    </span>
  );
}

interface SetupStepPanelProps {
  activeStepKey: SetupStepKey;
  step: SetupStepConfig;
  values: SetupValues;
  stationKeyword: string;
  stationResults: StationSearchResult[];
  submitLabel?: string;
  shouldShowDirectInputTooltip?: boolean;
  onNext: () => void;
  onNoMatter: () => void;
  onStationKeywordChange: (keyword: string) => void;
  onStationSelect: (station: StationSearchResult) => void;
  onValuesChange: Dispatch<SetStateAction<SetupValues>>;
}

/**
 * @component SetupStepPanel
 *
 * @param {SetupStepPanelProps} props - 현재 step, 입력값과 이벤트 핸들러입니다.
 * @returns {JSX.Element} - BottomSheet 내부에서 사용하는 step별 입력 폼입니다.
 * @example <SetupStepPanel step={step} values={values} onNext={goToNextStep} />
 * @note 숫자 입력 step과 역 검색 step을 같은 footer 액션 구조로 관리합니다.
 * @author 목소연
 */
function SetupStepPanel({
  activeStepKey,
  onNext,
  onNoMatter,
  onStationKeywordChange,
  onStationSelect,
  onValuesChange,
  stationKeyword,
  stationResults,
  step,
  shouldShowDirectInputTooltip = false,
  submitLabel = "다음",
  values,
}: SetupStepPanelProps) {
  const numericStep = getNumericStep(activeStepKey, values);

  return (
    <div className="mx-auto grid w-full max-w-none gap-4">
      <div className="grid gap-2">
        <h1 className="typo-body1-m-15">{step.title}</h1>
        <p className="typo-body3-r-13 text-[var(--setup-muted)]">
          {step.description}
        </p>
      </div>

      {numericStep && (
        <NumericSetupInput
          onPresetClick={(amount) =>
            onValuesChange((currentValues) =>
              setNumericValue(
                currentValues,
                activeStepKey,
                numericStep.value + amount,
              ),
            )
          }
          onValueChange={(value) =>
            onValuesChange((currentValues) =>
              setNumericValue(currentValues, activeStepKey, value),
            )
          }
          presets={numericStep.presets}
          shouldShowDirectInputTooltip={shouldShowDirectInputTooltip}
          suffix={numericStep.suffix}
          value={numericStep.value}
        />
      )}

      {activeStepKey === "targetStation" && (
        <StationSetupInput
          keyword={stationKeyword}
          onKeywordChange={onStationKeywordChange}
          onStationSelect={onStationSelect}
          results={stationResults}
          selectedStation={values.targetStation}
        />
      )}

      <div className="flex gap-2">
        <Button
          className="w-[91px]"
          leftIcon={null}
          onClick={onNoMatter}
          rightIcon={null}
          size="l"
          variant="outline"
        >
          상관없음
        </Button>
        <Button
          className="min-w-0 flex-1"
          leftIcon={null}
          onClick={onNext}
          rightIcon={null}
          size="l"
          variant="pri"
        >
          {submitLabel}
        </Button>
      </div>
    </div>
  );
}

interface NumericSetupInputProps {
  presets: NumericStepPreset[];
  shouldShowDirectInputTooltip?: boolean;
  suffix: string;
  value: number;
  onPresetClick: (amount: number) => void;
  onValueChange: (value: number) => void;
}

/**
 * @component NumericSetupInput
 *
 * @param {NumericSetupInputProps} props - 숫자 입력값, 단위, 프리셋 버튼입니다.
 * @returns {JSX.Element} - 예산/기간/시간 입력 UI입니다.
 * @example <NumericSetupInput value={50} suffix="만 원" presets={MONTHLY_PRESETS} />
 * @note 공통 Input의 suffix prop으로 삭제 불가능한 단위를 표현합니다.
 * @author 목소연
 */
function NumericSetupInput({
  onPresetClick,
  onValueChange,
  presets,
  shouldShowDirectInputTooltip = false,
  suffix,
  value,
}: NumericSetupInputProps) {
  return (
    <div className="grid w-full gap-3 pb-2">
      <div className="flex flex-wrap gap-2">
        {presets.map((preset) => (
          <TagButton
            key={preset.label}
            label={preset.label}
            onClick={() => onPresetClick(preset.amount)}
            size="s"
            state="on"
          />
        ))}
      </div>
      <div className="relative w-full">
        <Input
          idleIcon="none"
          inputMode="numeric"
          onChange={(event) =>
            onValueChange(parseNumberInput(event.target.value))
          }
          onClear={() => onValueChange(0)}
          placeholder="0"
          state={value > 0 ? "fill" : "focus"}
          suffix={suffix}
          value={value > 0 ? value.toLocaleString("ko-KR") : ""}
        />
        {shouldShowDirectInputTooltip && <SetupDirectInputTooltip />}
      </div>
    </div>
  );
}

/**
 * @component SetupDirectInputTooltip
 *
 * @returns {JSX.Element} - 첫 번째 셋업 step에서 직접 입력 가능함을 안내하는 말풍선입니다.
 * @example <SetupDirectInputTooltip />
 * @note 3초 자동 숨김은 부모 상태에서 제어하고, 이 컴포넌트는 동동 모션과 Tooltip 시각 규칙만 담당합니다.
 * @author 목소연
 */
function SetupDirectInputTooltip() {
  return (
    <div
      aria-live="polite"
      className="pointer-events-none absolute top-full left-1/2 z-50 flex -translate-x-1/2 animate-[setup-direct-input-tooltip_1.4s_ease-in-out_infinite] flex-col items-center"
      role="tooltip"
    >
      <IcTooltipTail
        aria-hidden="true"
        className="h-[13px] w-[15px] text-[var(--setup-tooltip-bg)]"
        focusable="false"
      />
      <div className="rounded-lg bg-[var(--setup-tooltip-bg)] p-3 text-white typo-body3-r-13 whitespace-nowrap">
        직접 입력할 수도 있어요.
      </div>
    </div>
  );
}

interface StationSetupInputProps {
  keyword: string;
  results: StationSearchResult[];
  selectedStation: StationSearchResult | null;
  onKeywordChange: (keyword: string) => void;
  onStationSelect: (station: StationSearchResult) => void;
}

/**
 * @component StationSetupInput
 *
 * @param {StationSetupInputProps} props - 역 검색어, 검색 결과와 선택 이벤트입니다.
 * @returns {JSX.Element} - 기준 지하철 역 검색/자동완성 UI입니다.
 * @example <StationSetupInput keyword="잠실" results={stations} />
 * @note 서버 배포 전에는 lib/onboarding의 mock station 목록으로 테스트합니다.
 * @author 목소연
 */
function StationSetupInput({
  keyword,
  onKeywordChange,
  onStationSelect,
  results,
  selectedStation,
}: StationSetupInputProps) {
  return (
    <div className="grid gap-3 pb-2">
      <Input
        onChange={(event) => onKeywordChange(event.target.value)}
        onClear={() => onKeywordChange("")}
        placeholder="수유"
        state={keyword || selectedStation ? "focus" : "default"}
        suffix="역"
        value={keyword}
      />
      <div className="grid max-h-[132px] gap-2 overflow-y-auto pr-1 transition-[max-height] duration-300 group-data-[sheet-state=long]/bottom-sheet:max-h-[min(352px,calc(100dvh-280px))]">
        {results.map((station) => (
          <button
            className="flex h-9 items-center justify-between gap-3 rounded-md px-1 text-left transition-colors hover:bg-[var(--setup-summary-bg)]"
            key={station.station_id}
            onClick={() => onStationSelect(station)}
            type="button"
          >
            <span className="flex min-w-0 items-center gap-2">
              <span className="flex -space-x-0.5">
                {station.lines.map((line) => (
                  <StationTag
                    className="border-[1.5px] border-[var(--setup-sheet-bg)]"
                    key={`${station.station_id}-${line}`}
                    line={line}
                  />
                ))}
              </span>
              <span className="truncate typo-body1-r-15">
                {station.station_name}
              </span>
            </span>
            {station.distance_km != null && (
              <span className="shrink-0 typo-body3-r-13 text-[var(--setup-muted)]">
                {station.distance_km.toFixed(1)} km
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

interface CompleteActionsProps {
  isEditingAfterComplete: boolean;
  isSaving: boolean;
  onSave: () => void;
}

/**
 * @component CompleteActions
 *
 * @param {CompleteActionsProps} props - 완료 버튼 상태와 저장 핸들러입니다.
 * @returns {JSX.Element} - setup 최종 완료 버튼 영역입니다.
 * @example <CompleteActions isSaving={false} onSave={saveSetup} />
 * @note 수정 바텀시트가 열려 있을 때는 버튼 영역을 dim 아래에 둡니다.
 * @author 목소연
 */
function CompleteActions({
  isEditingAfterComplete,
  isSaving,
  onSave,
}: CompleteActionsProps) {
  return (
    <div
      className={joinClassNames(
        "absolute inset-x-0 bottom-0 z-10 px-4 pb-6",
        isEditingAfterComplete && "z-20",
      )}
    >
      <Button
        className="w-full"
        isDisabled={isSaving}
        leftIcon={null}
        onClick={onSave}
        rightIcon={null}
        size="l"
        state={isSaving ? "progress" : "default"}
        variant="pri"
      >
        완료
      </Button>
    </div>
  );
}

interface SetupEditCalloutProps {
  content: string;
}

/**
 * @component SetupEditCallout
 *
 * @param {SetupEditCalloutProps} props - 안내 문구입니다.
 * @returns {JSX.Element} - 완료 후 수정 가능함을 알려주는 말풍선입니다.
 * @example <SetupEditCallout content="항목을 터치해서 수정할 수 있어요." />
 * @note 기존 Tooltip의 dark 말풍선 시각 규칙을 setup 요약값 위치에 맞춰 표현합니다.
 * @author 목소연
 */
function SetupEditCallout({ content }: SetupEditCalloutProps) {
  return (
    <div className="flex flex-col items-end">
      <span className="mr-9 h-0 w-0 border-x-[7px] border-b-[12px] border-x-transparent border-b-[var(--setup-tooltip-bg)]" />
      <div className="rounded-lg bg-[var(--setup-tooltip-bg)] p-3 text-white typo-body3-r-13">
        {content}
      </div>
    </div>
  );
}

interface NumericStepState {
  presets: NumericStepPreset[];
  suffix: string;
  value: number;
}

/**
 * @function getNumericStep
 *
 * @param {SetupStepKey} stepKey - 현재 step key입니다.
 * @param {SetupValues} values - 현재 입력값입니다.
 * @returns {NumericStepState | null} - 숫자 입력 step 정보 또는 null입니다.
 * @example getNumericStep("depositBudget", values)
 * @note 역 검색 step을 제외한 입력 UI를 하나의 컴포넌트로 처리하기 위해 사용합니다.
 * @author 목소연
 */
function getNumericStep(
  stepKey: SetupStepKey,
  values: SetupValues,
): NumericStepState | null {
  if (stepKey === "depositBudget") {
    return {
      presets: DEPOSIT_PRESETS,
      suffix: "만 원",
      value: values.depositBudget ?? 0,
    };
  }

  if (stepKey === "monthlyBudget") {
    return {
      presets: MONTHLY_PRESETS,
      suffix: "만 원",
      value: values.monthlyBudget ?? 0,
    };
  }

  if (stepKey === "residencePeriod") {
    return {
      presets: RESIDENCE_PRESETS,
      suffix: "개월",
      value: values.residencePeriod ?? 0,
    };
  }

  if (stepKey === "maxCommuteMinutes") {
    return {
      presets: COMMUTE_PRESETS,
      suffix: "분",
      value: values.hasNoCommuteLimit ? 0 : (values.maxCommuteMinutes ?? 0),
    };
  }

  return null;
}

/**
 * @function setNumericValue
 *
 * @param {SetupValues} values - 현재 입력값입니다.
 * @param {SetupStepKey} stepKey - 수정할 step key입니다.
 * @param {number} value - 다음 숫자 값입니다.
 * @returns {SetupValues} - 숫자 입력값이 반영된 다음 상태입니다.
 * @example setNumericValue(values, "monthlyBudget", 80)
 * @note 음수 입력은 0으로 보정하고 이동시간 입력 시 상관없음 상태를 해제합니다.
 * @author 목소연
 */
function setNumericValue(
  values: SetupValues,
  stepKey: SetupStepKey,
  value: number,
): SetupValues {
  const normalizedValue = Math.max(value, 0);

  if (stepKey === "depositBudget") {
    return { ...values, depositBudget: normalizedValue };
  }

  if (stepKey === "monthlyBudget") {
    return { ...values, monthlyBudget: normalizedValue };
  }

  if (stepKey === "residencePeriod") {
    return { ...values, residencePeriod: normalizedValue };
  }

  if (stepKey === "maxCommuteMinutes") {
    return {
      ...values,
      hasNoCommuteLimit: false,
      maxCommuteMinutes: normalizedValue,
    };
  }

  return values;
}

/**
 * @function handleNoMatter
 *
 * @param {SetupStepKey} stepKey - 현재 step key입니다.
 * @param {React.Dispatch<React.SetStateAction<SetupValues>>} setValues - 셋업 값 상태 setter입니다.
 * @param {() => void} onDone - 값 반영 후 실행할 콜백입니다.
 * @returns {void}
 * @example handleNoMatter("maxCommuteMinutes", setValues, goToNextStep)
 * @note 상관없음은 해당 step의 선택값을 null로 정리합니다.
 * @author 목소연
 */
function handleNoMatter(
  stepKey: SetupStepKey,
  setValues: Dispatch<SetStateAction<SetupValues>>,
  onDone: () => void,
): void {
  setValues((currentValues) => {
    if (stepKey === "targetStation") {
      return { ...currentValues, targetStation: null };
    }

    if (stepKey === "maxCommuteMinutes") {
      return {
        ...currentValues,
        hasNoCommuteLimit: true,
        maxCommuteMinutes: null,
      };
    }

    return setNumericValue(currentValues, stepKey, 0);
  });
  onDone();
}

/**
 * @function parseNumberInput
 *
 * @param {string} value - input에 표시된 문자열입니다.
 * @returns {number} - 숫자만 추출한 값입니다.
 * @example parseNumberInput("5,000")
 * @note 콤마가 포함된 숫자 입력을 공통 Input value에 사용할 수 있게 보정합니다.
 * @author 목소연
 */
function parseNumberInput(value: string): number {
  return Number(value.replace(/\D/g, "")) || 0;
}

/**
 * @function formatSummaryValue
 *
 * @param {SetupStepKey} stepKey - 표시할 step key입니다.
 * @param {SetupValues} values - 현재 입력값입니다.
 * @returns {string} - 요약 영역에 표시할 문자열입니다.
 * @example formatSummaryValue("depositBudget", values)
 * @note null 값은 Figma 문구에 맞춰 상관 없음으로 표시합니다.
 * @author 목소연
 */
function formatSummaryValue(
  stepKey: SetupStepKey,
  values: SetupValues,
): string {
  if (stepKey === "depositBudget") {
    return values.depositBudget
      ? `${values.depositBudget.toLocaleString("ko-KR")}만 원`
      : "상관 없음";
  }

  if (stepKey === "monthlyBudget") {
    return values.monthlyBudget
      ? `${values.monthlyBudget.toLocaleString("ko-KR")}만 원`
      : "상관 없음";
  }

  if (stepKey === "residencePeriod") {
    return values.residencePeriod
      ? `${values.residencePeriod} 개월`
      : "상관 없음";
  }

  if (stepKey === "targetStation") {
    return values.targetStation?.station_name ?? "상관 없음";
  }

  if (values.hasNoCommuteLimit || values.maxCommuteMinutes === null) {
    return "상관 없음";
  }

  return `${values.maxCommuteMinutes} 분`;
}

/**
 * @function createOnboardingSaveRequest
 *
 * @param {string} sessionId - 비로그인 사용자 세션 ID입니다.
 * @param {SetupValues} values - 현재 셋업 입력값입니다.
 * @returns {OnboardingSaveRequest} - POST /onboarding 요청 body입니다.
 * @example createOnboardingSaveRequest(sessionId, values)
 * @note 프론트 상태명과 백엔드 snake_case 필드를 이 함수에서 매핑합니다.
 * @author 목소연
 */
function createOnboardingSaveRequest(
  sessionId: string,
  values: SetupValues,
): OnboardingSaveRequest {
  return {
    session_id: sessionId,
    deposit_budget: getPositiveNumberOrUndefined(values.depositBudget),
    monthly_budget: getPositiveNumberOrUndefined(values.monthlyBudget),
    residence_period_months: getPositiveNumberOrUndefined(
      values.residencePeriod,
    ),
    target_station_id: values.targetStation?.station_id,
    target_station_name: values.targetStation?.station_name,
    max_commute_minutes: values.hasNoCommuteLimit
      ? undefined
      : getPositiveNumberOrUndefined(values.maxCommuteMinutes),
  };
}

/**
 * @function getPositiveNumberOrUndefined
 *
 * @param {number | null} value - 셋업 숫자 입력값입니다.
 * @returns {number | undefined} - 1 이상 값만 API 요청값으로 반환합니다.
 * @example getPositiveNumberOrUndefined(0)
 * @note 숫자 step의 상관 없음은 내부적으로 0이므로 optional 필드로 생략합니다.
 * @author 목소연
 */
function getPositiveNumberOrUndefined(value: number | null): number | undefined {
  return typeof value === "number" && value > 0 ? value : undefined;
}
