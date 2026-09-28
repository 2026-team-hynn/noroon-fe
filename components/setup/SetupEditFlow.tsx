"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type Dispatch,
  type FocusEvent,
  type ReactNode,
  type SetStateAction,
} from "react";
import { useRouter } from "next/navigation";

import AppHeader from "@/components/common/AppHeader";
import BottomSheet from "@/components/common/BottomSheet";
import Button from "@/components/common/Button";
import Input from "@/components/common/Input";
import MenuBar from "@/components/common/MenuBar";
import StationTag from "@/components/common/StationTag";
import TagButton from "@/components/common/TagButton";
import IcBottom from "@/src/assets/icon/ic_bottom.svg";
import {
  getOnboardingSetup,
  searchStations,
  updateOnboardingSetup,
} from "@/src/lib/onboarding";
import { COLORS } from "@/src/lib/colors";
import { ROUTES } from "@/src/lib/routes";
import {
  createGuestSession,
  getStoredSession,
  setStoredSession,
} from "@/src/lib/session";
import type {
  OnboardingDetailResponse,
  OnboardingUpdateRequest,
  StationSearchResult,
} from "@/src/types/onboarding";

type SetupEditStepKey =
  | "depositBudget"
  | "monthlyBudget"
  | "residencePeriod"
  | "targetStation"
  | "maxCommuteMinutes";

interface SetupEditStepConfig {
  key: SetupEditStepKey;
  label: string;
  title: string;
  description: string;
}

interface SetupEditValues {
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

interface SetupEditColorStyle extends CSSProperties {
  "--setup-edit-bg": string;
  "--setup-edit-text": string;
  "--setup-edit-muted": string;
  "--setup-edit-primary": string;
  "--setup-edit-row-bg": string;
  "--setup-edit-row-hover": string;
  "--setup-edit-sheet-bg": string;
  "--setup-edit-dim": string;
}

interface BottomSheetSetupEditStyle extends CSSProperties {
  "--bottom-sheet-bg": string;
}

const SETUP_EDIT_STEPS: SetupEditStepConfig[] = [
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

const SUMMARY_STEP_KEYS: SetupEditStepKey[] = [
  "maxCommuteMinutes",
  "targetStation",
  "residencePeriod",
  "monthlyBudget",
  "depositBudget",
];

const DEFAULT_VALUES: SetupEditValues = {
  depositBudget: null,
  monthlyBudget: null,
  residencePeriod: null,
  targetStation: null,
  maxCommuteMinutes: null,
  hasNoCommuteLimit: true,
};

const SETUP_EDIT_NEXT_ROUTES = new Set<string>([ROUTES.customSettings]);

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

/**
 * @function createAlphaColor
 *
 * @param {string} hexColor - alpha를 적용할 HEX 컬러팔레트 토큰입니다.
 * @param {number} alpha - 적용할 투명도 값입니다.
 * @returns {string} - CSS rgb alpha 색상 문자열입니다.
 * @example createAlphaColor(COLORS.common.black, 0.6)
 * @note dim overlay처럼 투명도가 필요한 색상을 팔레트 토큰 기준으로 생성합니다.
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
 * @function createSetupEditColorStyle
 *
 * @returns {SetupEditColorStyle} - setup edit 페이지가 사용하는 컬러팔레트 CSS variable입니다.
 * @example createSetupEditColorStyle()
 * @note 색상값은 src/lib/colors.ts의 COLORS 상수를 기준으로 관리합니다.
 * @author 목소연
 */
function createSetupEditColorStyle(): SetupEditColorStyle {
  return {
    "--setup-edit-bg": COLORS.common.white,
    "--setup-edit-text": COLORS.common.black,
    "--setup-edit-muted": COLORS.gray[500],
    "--setup-edit-primary": COLORS.pri[700],
    "--setup-edit-row-bg": COLORS.gray[50],
    "--setup-edit-row-hover": COLORS.gray[100],
    "--setup-edit-sheet-bg": COLORS.common.white,
    "--setup-edit-dim": createAlphaColor(COLORS.common.black, 0.6),
  };
}

interface SetupEditFlowProps {
  isRecommendationFlow?: boolean;
}

/**
 * @component SetupEditFlow
 *
 * @returns {JSX.Element} - /setup에서 입력한 탐색 조건을 조회하고 수정하는 페이지 UI입니다.
 * @example <SetupEditFlow />
 * @note 세션 ID 기반 조회 후 항목별 바텀시트 수정과 PATCH 저장 흐름을 제공합니다.
 * @author 목소연
 */
export default function SetupEditFlow({
  isRecommendationFlow = false,
}: SetupEditFlowProps) {
  const router = useRouter();
  const setupEditColorStyle = createSetupEditColorStyle();
  const [values, setValues] = useState<SetupEditValues>(DEFAULT_VALUES);
  const [activeStepKey, setActiveStepKey] = useState<SetupEditStepKey | null>(
    null,
  );
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [stationKeyword, setStationKeyword] = useState("");
  const [sheetState, setSheetState] = useState<
    "collapsed" | "default" | "long"
  >("default");
  const [stationResults, setStationResults] = useState<StationSearchResult[]>(
    [],
  );
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const hydratedStationKeywordRef = useRef<string | null>(null);
  const activeStep = useMemo(
    () => SETUP_EDIT_STEPS.find((step) => step.key === activeStepKey) ?? null,
    [activeStepKey],
  );
  const bottomSheetStyle: BottomSheetSetupEditStyle = {
    "--bottom-sheet-bg": "var(--setup-edit-sheet-bg)",
  };

  useEffect(() => {
    let isMounted = true;

    const loadSetup = async () => {
      const storedSession = getStoredSession();
      const resolvedSession = storedSession ?? (await createGuestSession());

      if (!storedSession) {
        setStoredSession(resolvedSession);
      }

      const setup = await getOnboardingSetup(resolvedSession.sessionId);
      const initialStationKeyword =
        setup.target_station?.station_name.replace(/역$/, "") ?? "";
      let setupValues = createSetupEditValues(setup);
      let initialStationResults: StationSearchResult[] | null = null;

      if (
        setupValues.targetStation &&
        setupValues.targetStation.lines.length === 0 &&
        initialStationKeyword
      ) {
        try {
          const response = await searchStations({
            keyword: initialStationKeyword,
          });
          const matchedStation = response.stations.find(
            (station) =>
              station.station_id === setupValues.targetStation?.station_id ||
              station.station_name === setupValues.targetStation?.station_name,
          );

          initialStationResults = response.stations;

          if (matchedStation) {
            setupValues = {
              ...setupValues,
              targetStation: matchedStation,
            };
          }
        } catch {
          // 저장된 역 정보는 유지하고 검색 입력 시 다시 호선 정보를 요청합니다.
        }
      }

      if (!isMounted) {
        return;
      }

      setSessionId(resolvedSession.sessionId);
      setValues(setupValues);
      if (initialStationResults) {
        setStationResults(initialStationResults);
        hydratedStationKeywordRef.current = initialStationKeyword;
      }
      setStationKeyword(initialStationKeyword);
      setIsLoading(false);
    };

    loadSetup().catch(() => {
      if (!isMounted) {
        return;
      }

      setIsLoading(false);
    });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (hydratedStationKeywordRef.current === stationKeyword) {
      hydratedStationKeywordRef.current = null;
      return;
    }

    let isMounted = true;

    searchStations({ keyword: stationKeyword }).then((response) => {
      if (isMounted) {
        setStationResults(response.stations);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [stationKeyword]);

  const handleSave = async () => {
    if (!sessionId) {
      return;
    }

    setIsSaving(true);
    await updateOnboardingSetup(
      sessionId,
      createOnboardingUpdateRequest(values),
    );
    router.push(resolveSetupEditNextRoute(getSetupEditNextParam()));
  };

  const applyNoMatter = (stepKey: SetupEditStepKey) => {
    setValues((currentValues) =>
      setNoMatterValue(currentValues, stepKey),
    );

    if (stepKey === "targetStation") {
      setStationKeyword("");
      setStationResults([]);
    }
  };

  const handleNoMatter = () => {
    if (!activeStepKey) {
      return;
    }

    applyNoMatter(activeStepKey);
    setActiveStepKey(null);
    setSheetState("default");
  };

  const handleEditStepClick = (stepKey: SetupEditStepKey) => {
    setActiveStepKey(stepKey);
    setSheetState("default");
  };

  const handleBottomSheetClose = () => {
    setActiveStepKey(null);
    setSheetState("default");
  };

  return (
    <main
      className="min-h-dvh bg-[var(--setup-edit-bg)] text-[var(--setup-edit-text)]"
      style={setupEditColorStyle}
    >
      <section className="relative flex h-dvh w-full flex-col overflow-hidden desktop:hidden">
        <AppHeader
          className="px-3 desktop:px-3"
          onBackClick={() => router.back()}
          variant="none"
        />

        <div className="flex min-h-0 flex-1 flex-col px-5 pb-24 pt-3 desktop:px-6">
          {isLoading ? (
            <p className="mt-12 text-center typo-body1-r-15 text-[var(--setup-edit-muted)]">
              설정 정보를 불러오는 중입니다.
            </p>
          ) : (
            <>
              <div className="grid gap-2">
                <h1 className="typo-head2-sb-20 text-[var(--setup-edit-primary)]">
                  나의 노른자 동네 조건 수정
                </h1>
                <p className="typo-caption1-r-11 text-[var(--setup-edit-muted)]">
                  수정하고 싶은 항목을 터치해서 조건을 바꿀 수 있어요.
                </p>
              </div>

              <div className="mt-8 grid gap-4">
                {SUMMARY_STEP_KEYS.map((stepKey) => {
                  const step = getSetupEditStep(stepKey);

                  return (
                    <SetupEditSummaryRow
                      key={step.key}
                      label={step.label}
                      onClick={() => handleEditStepClick(step.key)}
                      value={formatSummaryValue(step.key, values)}
                    >
                      {step.key === "targetStation" && values.targetStation && (
                        <span className="flex -space-x-0.5">
                          {values.targetStation.lines
                            .slice(0, 2)
                            .map((line) => (
                              <StationTag
                                className="border-[1.5px] border-[var(--setup-edit-row-bg)]"
                                key={`${values.targetStation?.station_id}-${line}`}
                                line={line}
                              />
                            ))}
                        </span>
                      )}
                    </SetupEditSummaryRow>
                  );
                })}
              </div>
            </>
          )}
        </div>

        <div className="absolute inset-x-0 bottom-0 z-10 bg-[linear-gradient(180deg,rgb(255_255_255/0),var(--setup-edit-bg)_24px)] px-5 pb-6 pt-8 desktop:px-6">
          <Button
            className="w-full"
            isDisabled={isLoading || isSaving}
            leftIcon={null}
            onClick={handleSave}
            rightIcon={null}
            size="l"
            state={isSaving ? "progress" : "default"}
            variant="pri"
          >
            저장
          </Button>
        </div>

        {activeStep && (
          <>
            <button
              aria-label="수정 바텀시트 닫기"
              className="absolute inset-0 z-20 bg-[var(--setup-edit-dim)]"
              onClick={handleBottomSheetClose}
              type="button"
            />
            <BottomSheet
              canExpandToLong={
                activeStepKey === "targetStation" && stationResults.length > 3
              }
              className="z-30 max-w-none desktop:max-w-[430px]"
              onSheetStateChange={setSheetState}
              presentation="contained"
              sheetState={sheetState}
              style={bottomSheetStyle}
              variant="onboarding"
            >
              <SetupEditStepPanel
                activeStepKey={activeStep.key}
                onClose={handleBottomSheetClose}
                onNoMatter={handleNoMatter}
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
                values={values}
              />
            </BottomSheet>
          </>
        )}
      </section>
      <DesktopSetupEditFlow
        isRecommendationFlow={isRecommendationFlow}
        isLoading={isLoading}
        isSaving={isSaving}
        onNoMatter={applyNoMatter}
        onSave={handleSave}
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

interface DesktopSetupEditFlowProps {
  isRecommendationFlow: boolean;
  isLoading: boolean;
  isSaving: boolean;
  stationKeyword: string;
  stationResults: StationSearchResult[];
  values: SetupEditValues;
  onNoMatter: (stepKey: SetupEditStepKey) => void;
  onSave: () => void;
  onStationKeywordChange: (keyword: string) => void;
  onStationSelect: (station: StationSearchResult) => void;
  onValuesChange: Dispatch<SetStateAction<SetupEditValues>>;
}

/**
 * @component DesktopSetupEditFlow
 *
 * @param {DesktopSetupEditFlowProps} props - 데스크탑 조건 수정 입력값과 이벤트 핸들러입니다.
 * @returns {JSX.Element} - MenuBar가 포함된 데스크탑 setup edit 화면입니다.
 * @example <DesktopSetupEditFlow values={values} onSave={saveSetup} />
 * @note Figma 데스크탑 UI처럼 좌측 사이드바와 전체 질문 리스트, 우측 요약 패널을 함께 보여줍니다.
 * @author 목소연
 */
function DesktopSetupEditFlow({
  isRecommendationFlow,
  isLoading,
  isSaving,
  onNoMatter,
  onSave,
  onStationKeywordChange,
  onStationSelect,
  onValuesChange,
  stationKeyword,
  stationResults,
  values,
}: DesktopSetupEditFlowProps) {
  return (
    <section className="hidden min-h-dvh w-full bg-[var(--setup-edit-bg)] desktop:flex">
      <MenuBar
        activeItem={isRecommendationFlow ? "recommend" : undefined}
        className="sticky top-0 self-start"
      />
      <div className="flex min-w-0 flex-1 justify-center px-4">
        {isLoading ? (
          <p className="self-center typo-body1-r-15 text-[var(--setup-edit-muted)]">
            설정 정보를 불러오는 중입니다.
          </p>
        ) : (
          <div className="flex w-full max-w-[940px] items-start justify-between gap-[100px]">
            <div className="flex min-w-0 flex-1 flex-col gap-[100px] py-10 pb-20">
              <DesktopSetupEditNumericSection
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
                step={SETUP_EDIT_STEPS[0]}
                suffix="만 원"
                value={values.depositBudget ?? 0}
              />
              <DesktopSetupEditNumericSection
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
                step={SETUP_EDIT_STEPS[1]}
                suffix="만 원"
                value={values.monthlyBudget ?? 0}
              />
              <DesktopSetupEditNumericSection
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
                step={SETUP_EDIT_STEPS[2]}
                suffix="개월"
                value={values.residencePeriod ?? 0}
              />
              <DesktopSetupEditStationSection
                keyword={stationKeyword}
                onKeywordChange={onStationKeywordChange}
                onNoMatter={() => onNoMatter("targetStation")}
                onStationSelect={onStationSelect}
                results={stationResults}
                selectedStation={values.targetStation}
                step={SETUP_EDIT_STEPS[3]}
              />
              <DesktopSetupEditNumericSection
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
                step={SETUP_EDIT_STEPS[4]}
                suffix="분"
                value={
                  values.hasNoCommuteLimit ? 0 : (values.maxCommuteMinutes ?? 0)
                }
              />
            </div>
            <DesktopSetupEditSummaryPanel
              isSaving={isSaving}
              onSave={onSave}
              values={values}
            />
          </div>
        )}
      </div>
    </section>
  );
}

interface DesktopSetupEditNumericSectionProps {
  presets: NumericStepPreset[];
  step: SetupEditStepConfig;
  suffix: string;
  value: number;
  onNoMatter: () => void;
  onPresetClick: (amount: number) => void;
  onValueChange: (value: number) => void;
}

/**
 * @component DesktopSetupEditNumericSection
 *
 * @param {DesktopSetupEditNumericSectionProps} props - 데스크탑 숫자 조건 수정 속성입니다.
 * @returns {JSX.Element} - 데스크탑 숫자 조건 수정 섹션입니다.
 * @example <DesktopSetupEditNumericSection step={step} value={80} suffix="만 원" />
 * @note 모바일 수정 값과 같은 상태를 사용하되 데스크탑에서는 전체 질문을 펼쳐 보여줍니다.
 * @author 목소연
 */
function DesktopSetupEditNumericSection({
  onNoMatter,
  onPresetClick,
  onValueChange,
  presets,
  step,
  suffix,
  value,
}: DesktopSetupEditNumericSectionProps) {
  return (
    <section className="flex flex-col gap-6">
      <DesktopSetupEditQuestionHeader step={step} />
      <div className="flex flex-col gap-3">
        <DesktopSetupEditPresetRow
          onNoMatter={onNoMatter}
          onPresetClick={onPresetClick}
          presets={presets}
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

interface DesktopSetupEditStationSectionProps {
  keyword: string;
  results: StationSearchResult[];
  selectedStation: StationSearchResult | null;
  step: SetupEditStepConfig;
  onKeywordChange: (keyword: string) => void;
  onNoMatter: () => void;
  onStationSelect: (station: StationSearchResult) => void;
}

/**
 * @component DesktopSetupEditStationSection
 *
 * @param {DesktopSetupEditStationSectionProps} props - 데스크탑 역 검색 수정 속성입니다.
 * @returns {JSX.Element} - 데스크탑 기준 역 수정 섹션입니다.
 * @example <DesktopSetupEditStationSection keyword="잠실" results={stations} />
 * @note 결과가 많을 때는 더보기 버튼으로 5개씩 추가 표시합니다.
 * @author 목소연
 */
function DesktopSetupEditStationSection({
  keyword,
  onKeywordChange,
  onNoMatter,
  onStationSelect,
  results,
  selectedStation,
  step,
}: DesktopSetupEditStationSectionProps) {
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
      <DesktopSetupEditQuestionHeader step={step} />
      <div className="flex flex-col gap-3" onBlur={handleResultsBlur}>
        <div>
          <DesktopSetupEditNoMatterButton onClick={onNoMatter} />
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
          <div className="flex flex-col items-center justify-center gap-2 rounded-lg bg-[var(--setup-edit-bg)] px-2 py-2 shadow-[0_4px_16px_rgb(0_0_0/0.08)]">
            <div className="flex w-full flex-col items-start">
              {visibleResults.map((station) => (
                <button
                  className="flex h-11 w-full items-center justify-between gap-3 rounded-md px-2 text-left transition-colors hover:bg-[var(--setup-edit-row-bg)]"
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
                          className="border-[1.5px] border-[var(--setup-edit-bg)]"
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

interface DesktopSetupEditQuestionHeaderProps {
  step: SetupEditStepConfig;
}

/**
 * @component DesktopSetupEditQuestionHeader
 *
 * @param {DesktopSetupEditQuestionHeaderProps} props - 질문 섹션 정보입니다.
 * @returns {JSX.Element} - 데스크탑 질문 제목과 설명입니다.
 * @example <DesktopSetupEditQuestionHeader step={SETUP_EDIT_STEPS[0]} />
 * @note 데스크탑 Figma 기준 head1_m_24와 body1_r_15를 적용합니다.
 * @author 목소연
 */
function DesktopSetupEditQuestionHeader({
  step,
}: DesktopSetupEditQuestionHeaderProps) {
  return (
    <div className="flex flex-col gap-2">
      <h1 className="typo-head1-m-24">{step.title}</h1>
      <p className="typo-body1-r-15 text-[var(--setup-edit-muted)]">
        {step.description}
      </p>
    </div>
  );
}

interface DesktopSetupEditPresetRowProps {
  presets: NumericStepPreset[];
  onNoMatter: () => void;
  onPresetClick: (amount: number) => void;
}

/**
 * @component DesktopSetupEditPresetRow
 *
 * @param {DesktopSetupEditPresetRowProps} props - 상관없음 버튼과 프리셋 목록입니다.
 * @returns {JSX.Element} - 데스크탑 조건 수정 프리셋 행입니다.
 * @example <DesktopSetupEditPresetRow presets={DEPOSIT_PRESETS} />
 * @note Figma처럼 상관없음과 프리셋 사이에 구분선을 둡니다.
 * @author 목소연
 */
function DesktopSetupEditPresetRow({
  onNoMatter,
  onPresetClick,
  presets,
}: DesktopSetupEditPresetRowProps) {
  return (
    <div className="flex h-11 items-center gap-4">
      <DesktopSetupEditNoMatterButton onClick={onNoMatter} />
      <span className="h-6 w-px bg-[var(--setup-edit-row-bg)]" />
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

interface DesktopSetupEditNoMatterButtonProps {
  onClick: () => void;
}

/**
 * @component DesktopSetupEditNoMatterButton
 *
 * @param {DesktopSetupEditNoMatterButtonProps} props - 상관없음 클릭 핸들러입니다.
 * @returns {JSX.Element} - 데스크탑 조건 수정용 상관없음 버튼입니다.
 * @example <DesktopSetupEditNoMatterButton onClick={handleNoMatter} />
 * @note 공통 TagButton에 없는 border 상태를 데스크탑 편집 UI에 맞춰 표현합니다.
 * @author 목소연
 */
function DesktopSetupEditNoMatterButton({
  onClick,
}: DesktopSetupEditNoMatterButtonProps) {
  return (
    <button
      className="flex h-8 items-center justify-center rounded-[44px] border border-[var(--setup-edit-muted)] bg-[var(--setup-edit-bg)] px-3 py-1.5 text-[var(--setup-edit-muted)] transition-colors hover:bg-[var(--setup-edit-row-bg)] active:bg-[var(--setup-edit-row-hover)] typo-body1-r-15"
      onClick={onClick}
      type="button"
    >
      상관없음
    </button>
  );
}

interface DesktopSetupEditSummaryPanelProps {
  isSaving: boolean;
  values: SetupEditValues;
  onSave: () => void;
}

/**
 * @component DesktopSetupEditSummaryPanel
 *
 * @param {DesktopSetupEditSummaryPanelProps} props - 저장 상태, 입력값과 저장 이벤트입니다.
 * @returns {JSX.Element} - 데스크탑 우측 조건 요약 패널입니다.
 * @example <DesktopSetupEditSummaryPanel values={values} onSave={save} />
 * @note Figma처럼 우측에 현재 조건 요약과 완료 버튼을 고정합니다.
 * @author 목소연
 */
function DesktopSetupEditSummaryPanel({
  isSaving,
  onSave,
  values,
}: DesktopSetupEditSummaryPanelProps) {
  return (
    <aside className="sticky top-10 flex w-[236px] shrink-0 flex-col gap-[60px] py-10">
      <div className="grid gap-0">
        {SUMMARY_STEP_KEYS.slice()
          .reverse()
          .map((stepKey) => (
            <DesktopSetupEditSummaryRow
              key={stepKey}
              label={getSetupEditStep(stepKey).label}
              value={formatSummaryValue(stepKey, values)}
            >
              {stepKey === "targetStation" && values.targetStation && (
                <span className="flex -space-x-0.5">
                  {values.targetStation.lines.map((line) => (
                    <StationTag
                      className="border-[1.5px] border-[var(--setup-edit-row-bg)]"
                      key={`${values.targetStation?.station_id}-${line}`}
                      line={line}
                    />
                  ))}
                </span>
              )}
            </DesktopSetupEditSummaryRow>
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

interface DesktopSetupEditSummaryRowProps {
  label: string;
  value: string;
  children?: ReactNode;
}

/**
 * @component DesktopSetupEditSummaryRow
 *
 * @param {DesktopSetupEditSummaryRowProps} props - 데스크탑 요약 라벨, 값, 선택적 노선 태그입니다.
 * @returns {JSX.Element} - 데스크탑 우측 조건 요약 행입니다.
 * @example <DesktopSetupEditSummaryRow label="보증금 예산" value="5,000만 원" />
 * @note Figma 데스크탑 요약 기준으로 라벨과 값 모두 body1_r_15를 사용합니다.
 * @author 목소연
 */
function DesktopSetupEditSummaryRow({
  children,
  label,
  value,
}: DesktopSetupEditSummaryRowProps) {
  return (
    <div className="flex h-11 w-full items-center justify-between gap-4">
      <span className="shrink-0 typo-body1-r-15 text-[var(--setup-edit-text)]">
        {label}
      </span>
      <span className="flex h-8 min-w-0 items-center justify-center gap-1 rounded bg-[var(--setup-edit-row-bg)] px-2 py-1 text-[var(--setup-edit-text)] typo-body1-r-15">
        {children}
        <span className="truncate">{value}</span>
      </span>
    </div>
  );
}

interface SetupEditSummaryRowProps {
  label: string;
  value: string;
  children?: ReactNode;
  onClick: () => void;
}

/**
 * @component SetupEditSummaryRow
 *
 * @param {SetupEditSummaryRowProps} props - 조건 라벨, 값, 선택 액션입니다.
 * @returns {JSX.Element} - setup edit의 수정 가능한 조건 행입니다.
 * @example <SetupEditSummaryRow label="보증금 예산" value="5,000만 원" />
 * @note 행 전체를 버튼으로 만들어 터치 영역을 넓게 확보합니다.
 * @author 목소연
 */
function SetupEditSummaryRow({
  children,
  label,
  onClick,
  value,
}: SetupEditSummaryRowProps) {
  return (
    <button
      className="flex min-h-10 w-full items-center justify-between gap-4 rounded-lg px-2 py-1 text-left transition-colors hover:bg-[var(--setup-edit-row-hover)]"
      onClick={onClick}
      type="button"
    >
      <span className="shrink-0 typo-body3-r-13 text-[var(--setup-edit-muted)]">
        {label}
      </span>
      <span className="flex min-w-0 items-center gap-1 rounded bg-[var(--setup-edit-row-bg)] px-2 py-1 typo-caption1-r-11 text-[var(--setup-edit-text)]">
        {children}
        <span className="truncate">{value}</span>
      </span>
    </button>
  );
}

interface SetupEditStepPanelProps {
  activeStepKey: SetupEditStepKey;
  step: SetupEditStepConfig;
  values: SetupEditValues;
  stationKeyword: string;
  stationResults: StationSearchResult[];
  onClose: () => void;
  onNoMatter: () => void;
  onStationKeywordChange: (keyword: string) => void;
  onStationSelect: (station: StationSearchResult) => void;
  onValuesChange: Dispatch<SetStateAction<SetupEditValues>>;
}

/**
 * @component SetupEditStepPanel
 *
 * @param {SetupEditStepPanelProps} props - 수정 중인 조건과 입력 이벤트입니다.
 * @returns {JSX.Element} - BottomSheet 내부에서 사용하는 조건 수정 폼입니다.
 * @example <SetupEditStepPanel step={step} values={values} onClose={close} />
 * @note /setup의 step 입력 UI와 동일한 조작 방식을 유지합니다.
 * @author 목소연
 */
function SetupEditStepPanel({
  activeStepKey,
  onClose,
  onNoMatter,
  onStationKeywordChange,
  onStationSelect,
  onValuesChange,
  stationKeyword,
  stationResults,
  step,
  values,
}: SetupEditStepPanelProps) {
  const numericStep = getNumericStep(activeStepKey, values);

  return (
    <div className="mx-auto grid w-full max-w-none gap-4">
      <div className="grid gap-2">
        <h2 className="typo-body1-m-15">{step.title}</h2>
        <p className="typo-body3-r-13 text-[var(--setup-edit-muted)]">
          {step.description}
        </p>
      </div>

      {numericStep && (
        <NumericSetupEditInput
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
          suffix={numericStep.suffix}
          value={numericStep.value}
        />
      )}

      {activeStepKey === "targetStation" && (
        <StationSetupEditInput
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
          onClick={onClose}
          rightIcon={null}
          size="l"
          variant="pri"
        >
          수정
        </Button>
      </div>
    </div>
  );
}

interface NumericSetupEditInputProps {
  presets: NumericStepPreset[];
  suffix: string;
  value: number;
  onPresetClick: (amount: number) => void;
  onValueChange: (value: number) => void;
}

/**
 * @component NumericSetupEditInput
 *
 * @param {NumericSetupEditInputProps} props - 숫자 값, 단위, 프리셋 액션입니다.
 * @returns {JSX.Element} - 예산/기간/시간을 수정하는 숫자 입력 UI입니다.
 * @example <NumericSetupEditInput value={80} suffix="만 원" presets={MONTHLY_PRESETS} />
 * @note 공통 Input의 suffix prop으로 삭제할 수 없는 단위를 표현합니다.
 * @author 목소연
 */
function NumericSetupEditInput({
  onPresetClick,
  onValueChange,
  presets,
  suffix,
  value,
}: NumericSetupEditInputProps) {
  return (
    <div className="grid gap-3 pb-2">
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
  );
}

interface StationSetupEditInputProps {
  keyword: string;
  results: StationSearchResult[];
  selectedStation: StationSearchResult | null;
  onKeywordChange: (keyword: string) => void;
  onStationSelect: (station: StationSearchResult) => void;
}

/**
 * @component StationSetupEditInput
 *
 * @param {StationSetupEditInputProps} props - 역 검색어, 선택값과 검색 결과입니다.
 * @returns {JSX.Element} - 기준 지하철역 수정용 검색 UI입니다.
 * @example <StationSetupEditInput keyword="잠실" results={stations} />
 * @note 결과가 많을 때는 목록 영역만 스크롤되도록 제한합니다.
 * @author 목소연
 */
function StationSetupEditInput({
  keyword,
  onKeywordChange,
  onStationSelect,
  results,
  selectedStation,
}: StationSetupEditInputProps) {
  return (
    <div className="grid gap-3 pb-2">
      <Input
        className="max-w-none"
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
            className="flex h-9 items-center justify-between gap-3 rounded-md px-1 text-left transition-colors hover:bg-[var(--setup-edit-row-bg)]"
            key={station.station_id}
            onClick={() => onStationSelect(station)}
            type="button"
          >
            <span className="flex min-w-0 items-center gap-2">
              <span className="flex -space-x-0.5">
                {station.lines.map((line) => (
                  <StationTag
                    className="border-[1.5px] border-[var(--setup-edit-sheet-bg)]"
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
              <span className="shrink-0 typo-body3-r-13 text-[var(--setup-edit-muted)]">
                {station.distance_km.toFixed(1)} km
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * @function getSetupEditStep
 *
 * @param {SetupEditStepKey} key - 조회할 조건 key입니다.
 * @returns {SetupEditStepConfig} - 조건 설정 정보입니다.
 * @example getSetupEditStep("monthlyBudget")
 * @note 정적인 step 목록에서 항상 존재하는 값만 조회합니다.
 * @author 목소연
 */
function getSetupEditStep(key: SetupEditStepKey): SetupEditStepConfig {
  return SETUP_EDIT_STEPS.find((step) => step.key === key)!;
}

/**
 * @function createSetupEditValues
 *
 * @param {OnboardingDetailResponse} setup - API에서 조회한 온보딩 상세 정보입니다.
 * @returns {SetupEditValues} - 화면 상태에 맞춘 camelCase 값입니다.
 * @example createSetupEditValues(response)
 * @note API 응답은 snake_case, 컴포넌트 상태는 camelCase로 관리합니다.
 * @author 목소연
 */
function createSetupEditValues(
  setup: OnboardingDetailResponse,
): SetupEditValues {
  const targetStation = setup.target_station
    ? {
        ...setup.target_station,
        lines: Array.isArray(setup.target_station.lines)
          ? setup.target_station.lines
          : [],
      }
    : null;

  return {
    depositBudget: setup.deposit_budget ?? null,
    monthlyBudget: setup.monthly_budget ?? null,
    residencePeriod: setup.residence_period_months ?? null,
    targetStation,
    maxCommuteMinutes: setup.max_commute_minutes ?? null,
    hasNoCommuteLimit: setup.max_commute_minutes === null,
  };
}

/**
 * @function getSetupEditNextParam
 *
 * @returns {string | null} - 현재 URL의 next query 값입니다.
 * @example getSetupEditNextParam()
 * @note 저장 버튼 클릭 시점에만 읽어 Next.js prerender Suspense 요구를 피합니다.
 * @author 목소연
 */
function getSetupEditNextParam(): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  return new URLSearchParams(window.location.search).get("next");
}

/**
 * @function resolveSetupEditNextRoute
 *
 * @param {string | null} nextRoute - query string으로 전달된 저장 후 이동 경로입니다.
 * @returns {string} - 허용된 내부 경로 또는 기본 홈 경로입니다.
 * @example resolveSetupEditNextRoute("/custom/settings")
 * @note 추천 진입 플로우에서만 셋업 수정 후 가중치 설정 페이지로 이어지게 합니다.
 * @author 목소연
 */
function resolveSetupEditNextRoute(nextRoute: string | null): string {
  return nextRoute && SETUP_EDIT_NEXT_ROUTES.has(nextRoute)
    ? nextRoute
    : ROUTES.home;
}

/**
 * @function createOnboardingUpdateRequest
 *
 * @param {SetupEditValues} values - 수정 화면에서 관리하는 입력값입니다.
 * @returns {OnboardingUpdateRequest} - PATCH /onboarding 요청 body입니다.
 * @example createOnboardingUpdateRequest(values)
 * @note 상관 없음 값은 null로 보내 서버에 저장된 기존 설정을 명시적으로 초기화합니다.
 * @author 목소연
 */
function createOnboardingUpdateRequest(
  values: SetupEditValues,
): OnboardingUpdateRequest {
  return {
    deposit_budget: getPositiveNumberOrNull(values.depositBudget),
    monthly_budget: getPositiveNumberOrNull(values.monthlyBudget),
    residence_period_months: getPositiveNumberOrNull(values.residencePeriod),
    target_station_id: values.targetStation?.station_id ?? null,
    target_station_name: values.targetStation?.station_name ?? null,
    max_commute_minutes: values.hasNoCommuteLimit
      ? null
      : getPositiveNumberOrNull(values.maxCommuteMinutes),
  };
}

/**
 * @function getPositiveNumberOrNull
 *
 * @param {number | null} value - 셋업 수정 숫자 입력값입니다.
 * @returns {number | null} - 1 이상 값은 그대로, 상관 없음 값은 null로 반환합니다.
 * @example getPositiveNumberOrNull(0)
 * @note PATCH에서 null은 서버에 저장된 기존 값을 초기화하는 의미입니다.
 * @author 목소연
 */
function getPositiveNumberOrNull(value: number | null): number | null {
  return typeof value === "number" && value > 0 ? value : null;
}

/**
 * @function getNumericStep
 *
 * @param {SetupEditStepKey} key - 현재 수정 중인 조건 key입니다.
 * @param {SetupEditValues} values - 현재 입력 상태입니다.
 * @returns {{ value: number; suffix: string; presets: NumericStepPreset[] } | null} - 숫자 입력 설정입니다.
 * @example getNumericStep("depositBudget", values)
 * @note 역 검색 step은 숫자 입력이 아니므로 null을 반환합니다.
 * @author 목소연
 */
function getNumericStep(
  key: SetupEditStepKey,
  values: SetupEditValues,
): { value: number; suffix: string; presets: NumericStepPreset[] } | null {
  if (key === "depositBudget") {
    return {
      value: values.depositBudget ?? 0,
      suffix: "만 원",
      presets: DEPOSIT_PRESETS,
    };
  }

  if (key === "monthlyBudget") {
    return {
      value: values.monthlyBudget ?? 0,
      suffix: "만 원",
      presets: MONTHLY_PRESETS,
    };
  }

  if (key === "residencePeriod") {
    return {
      value: values.residencePeriod ?? 0,
      suffix: "개월",
      presets: RESIDENCE_PRESETS,
    };
  }

  if (key === "maxCommuteMinutes") {
    return {
      value: values.maxCommuteMinutes ?? 0,
      suffix: "분",
      presets: COMMUTE_PRESETS,
    };
  }

  return null;
}

/**
 * @function setNumericValue
 *
 * @param {SetupEditValues} values - 현재 입력 상태입니다.
 * @param {SetupEditStepKey} key - 수정할 숫자 조건 key입니다.
 * @param {number} value - 적용할 숫자 값입니다.
 * @returns {SetupEditValues} - 숫자 조건이 반영된 다음 상태입니다.
 * @example setNumericValue(values, "monthlyBudget", 80)
 * @note 음수 입력은 0으로 보정하고 이동 시간 입력 시 상관없음 상태를 해제합니다.
 * @author 목소연
 */
function setNumericValue(
  values: SetupEditValues,
  key: SetupEditStepKey,
  value: number,
): SetupEditValues {
  const normalizedValue = Math.max(value, 0);

  if (key === "depositBudget") {
    return { ...values, depositBudget: normalizedValue };
  }

  if (key === "monthlyBudget") {
    return { ...values, monthlyBudget: normalizedValue };
  }

  if (key === "residencePeriod") {
    return { ...values, residencePeriod: normalizedValue };
  }

  if (key === "maxCommuteMinutes") {
    return {
      ...values,
      maxCommuteMinutes: normalizedValue,
      hasNoCommuteLimit: false,
    };
  }

  return values;
}

/**
 * @function setNoMatterValue
 *
 * @param {SetupEditValues} values - 현재 입력 상태입니다.
 * @param {SetupEditStepKey} key - 상관없음을 적용할 조건 key입니다.
 * @returns {SetupEditValues} - 상관없음 값이 반영된 다음 상태입니다.
 * @example setNoMatterValue(values, "targetStation")
 * @note 숫자 조건은 null, 기준 역은 선택 해제, 이동 시간은 null로 저장합니다.
 * @author 목소연
 */
function setNoMatterValue(
  values: SetupEditValues,
  key: SetupEditStepKey,
): SetupEditValues {
  if (key === "targetStation") {
    return { ...values, targetStation: null };
  }

  if (key === "maxCommuteMinutes") {
    return {
      ...values,
      maxCommuteMinutes: null,
      hasNoCommuteLimit: true,
    };
  }

  if (key === "depositBudget") {
    return { ...values, depositBudget: null };
  }

  if (key === "monthlyBudget") {
    return { ...values, monthlyBudget: null };
  }

  if (key === "residencePeriod") {
    return { ...values, residencePeriod: null };
  }

  return values;
}

/**
 * @function parseNumberInput
 *
 * @param {string} value - 사용자가 입력한 숫자 문자열입니다.
 * @returns {number} - 콤마와 비숫자 문자를 제거한 숫자 값입니다.
 * @example parseNumberInput("5,000")
 * @note 숫자 입력 필드에서 단위 suffix와 별개로 값만 관리합니다.
 * @author 목소연
 */
function parseNumberInput(value: string): number {
  const normalizedValue = value.replace(/[^\d]/g, "");

  return normalizedValue ? Number(normalizedValue) : 0;
}

/**
 * @function formatSummaryValue
 *
 * @param {SetupEditStepKey} key - 표시할 조건 key입니다.
 * @param {SetupEditValues} values - 현재 입력 상태입니다.
 * @returns {string} - 화면에 표시할 조건 값입니다.
 * @example formatSummaryValue("depositBudget", values)
 * @note 값이 없거나 상관없음인 경우 동일하게 상관없음으로 표시합니다.
 * @author 목소연
 */
function formatSummaryValue(
  key: SetupEditStepKey,
  values: SetupEditValues,
): string {
  if (key === "depositBudget") {
    return values.depositBudget === null
      ? "상관 없음"
      : `${values.depositBudget.toLocaleString("ko-KR")}만 원`;
  }

  if (key === "monthlyBudget") {
    return values.monthlyBudget === null
      ? "상관 없음"
      : `${values.monthlyBudget.toLocaleString("ko-KR")}만 원`;
  }

  if (key === "residencePeriod") {
    return values.residencePeriod === null
      ? "상관 없음"
      : `${values.residencePeriod.toLocaleString("ko-KR")}개월`;
  }

  if (key === "targetStation") {
    return values.targetStation?.station_name ?? "상관 없음";
  }

  if (values.hasNoCommuteLimit || values.maxCommuteMinutes === null) {
    return "상관 없음";
  }

  return `${values.maxCommuteMinutes.toLocaleString("ko-KR")}분`;
}
