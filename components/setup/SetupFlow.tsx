"use client";

import DocumentScrollbar from "@/components/common/DocumentScrollbar";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type Dispatch,
  type SetStateAction,
} from "react";
import { useRouter } from "next/navigation";

import AppHeader from "@/components/common/AppHeader";
import BottomSheet from "@/components/common/BottomSheet";
import Button from "@/components/common/Button";
import SetupNoMatterButton from "@/components/setup/SetupNoMatterButton";
import SetupSummaryTag from "@/components/setup/SetupSummaryTag";
import StationSearchField from "@/components/setup/StationSearchField";
import useStationSearch from "@/components/setup/useStationSearch";
import ContractTypeSelector from "@/components/setup/ContractTypeSelector";
import NumericAmountInput from "@/components/setup/NumericAmountInput";
import { getCommuteStepCopy } from "@/components/setup/commuteStepCopy";
import StationTag from "@/components/common/StationTag";
import TagButton from "@/components/common/TagButton";
import { TooltipBubble } from "@/components/common/Tooltip";
import IcChipDivider from "@/src/assets/icon/ic_chip_divider.svg";
import { saveOnboardingSetup } from "@/src/lib/onboarding";
import { COLORS } from "@/src/lib/colors";
import { markFirstHomeTooltipReady } from "@/src/lib/first-home-tooltip";
import { formatHousingBudget } from "@/src/lib/housing";
import { ROUTES } from "@/src/lib/routes";
import { getStoredSession } from "@/src/lib/session";
import type {
  OnboardingSaveRequest,
  StationSearchResult,
} from "@/src/types/onboarding";
import type { ContractType } from "@/src/types/housing";

type SetupStepKey =
  "contractType" | "housingBudget" | "targetStation" | "maxCommuteMinutes";

interface SetupStepConfig {
  key: SetupStepKey;
  label: string;
  title: string;
  description: string;
}

interface SetupValues {
  contractType: ContractType | null;
  housingBudget: number | null;
  targetStation: StationSearchResult | null;
  maxCommuteMinutes: number | null;
  hasNoCommuteLimit: boolean;
  noBudgetPreference: boolean;
  noStationPreference: boolean;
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
}

interface BottomSheetSetupStyle extends CSSProperties {
  "--bottom-sheet-bg": string;
}

const SETUP_STEPS: SetupStepConfig[] = [
  {
    key: "contractType",
    label: "주거 형태",
    title: "어떤 주거 형태를 원하시나요?",
    description:
      "전세는 목돈을 맡기고, 월세는 매달 임대료를 지불하는 방식이에요.",
  },
  {
    key: "housingBudget",
    label: "주거비 예산",
    title: "주거비 예산은 얼마인가요?",
    description: "선택한 주거 형태에 맞춰 예산을 입력해주세요.",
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
    ...getCommuteStepCopy(null),
  },
];

const INITIAL_VALUES: SetupValues = {
  contractType: null,
  noBudgetPreference: false,
  housingBudget: null,
  noStationPreference: false,
  targetStation: null,
  maxCommuteMinutes: 30,
  hasNoCommuteLimit: false,
};

const DEFAULT_HOUSING_BUDGET: Record<ContractType, number> = {
  jeonse: 1,
  monthly: 50,
};

const JEONSE_PRESETS: NumericStepPreset[] = [
  { label: "+ 1,000만", amount: 0.1 },
  { label: "+ 5,000만", amount: 0.5 },
  { label: "+ 1억", amount: 1 },
  { label: "+ 3억", amount: 3 },
];

const MONTHLY_PRESETS: NumericStepPreset[] = [
  { label: "+ 1만", amount: 1 },
  { label: "+ 5만", amount: 5 },
  { label: "+ 10만", amount: 10 },
  { label: "+ 50만", amount: 50 },
];

const COMMUTE_PRESETS: NumericStepPreset[] = [
  { label: "+ 10분", amount: 10 },
  { label: "+ 30분", amount: 30 },
  { label: "+ 60분", amount: 60 },
];

const STEP_INDEX_BY_KEY = SETUP_STEPS.reduce<Record<SetupStepKey, number>>(
  (accumulator, step, index) => ({
    ...accumulator,
    [step.key]: index,
  }),
  {
    contractType: 0,
    housingBudget: 0,
    targetStation: 0,
    maxCommuteMinutes: 0,
  },
);

/** 계약 유형에 맞춰 주거비 질문 문구와 요약 라벨을 구성합니다. */
function getSetupStepConfig(
  step: SetupStepConfig,
  contractType: ContractType | null,
  targetStationName?: string,
): SetupStepConfig {
  if (step.key === "maxCommuteMinutes") {
    return { ...step, ...getCommuteStepCopy(targetStationName) };
  }

  if (step.key !== "housingBudget") {
    return step;
  }

  if (contractType === "jeonse") {
    return {
      ...step,
      label: "전세 예산",
      title: "전세 보증금은 얼마까지 준비할 수 있나요?",
      description: "목돈이 부족하다면 전세자금대출을 활용해볼 수 있어요.",
    };
  }

  return {
    ...step,
    label: "월세 예산",
    title: "매달 월세로 얼마까지 지출하실 수 있나요?",
    description: "관리비는 일반적으로 4~10만원 정도 추가돼요.",
  };
}

/** 입력값과 명시적인 상관없음 선택을 구분해 단계 완료 여부를 확인합니다. */
function isSetupStepComplete(
  stepKey: SetupStepKey,
  values: SetupValues,
): boolean {
  if (stepKey === "contractType") {
    return values.contractType !== null;
  }

  if (stepKey === "housingBudget") {
    return (
      values.contractType !== null &&
      (values.noBudgetPreference ||
        (values.housingBudget !== null && values.housingBudget > 0))
    );
  }

  if (stepKey === "targetStation") {
    return values.noStationPreference || values.targetStation !== null;
  }

  return (
    values.hasNoCommuteLimit ||
    (values.maxCommuteMinutes !== null && values.maxCommuteMinutes > 0)
  );
}

/** 모든 필수 단계가 입력 또는 상관없음으로 결정되었는지 확인합니다. */
function isSetupComplete(values: SetupValues): boolean {
  return SETUP_STEPS.every(({ key }) => isSetupStepComplete(key, values));
}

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
    useState<SetupStepKey>("contractType");
  const [maxReachedIndex, setMaxReachedIndex] = useState(0);
  const [values, setValues] = useState<SetupValues>(INITIAL_VALUES);
  const [stationKeyword, setStationKeyword] = useState("");
  const stationResults = useStationSearch(stationKeyword);
  const [isComplete, setIsComplete] = useState(false);
  const [isEditingAfterComplete, setIsEditingAfterComplete] = useState(false);
  const [hasOpenedEditSheet, setHasOpenedEditSheet] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDirectInputTooltipVisible, setIsDirectInputTooltipVisible] =
    useState(true);
  const [
    isDesktopDirectInputTooltipVisible,
    setIsDesktopDirectInputTooltipVisible,
  ] = useState(false);
  const desktopDirectInputTooltipTimeoutRef = useRef<number | null>(null);
  const setupColorStyle = useMemo(() => createSetupColorStyle(), []);
  const bottomSheetSetupStyle: BottomSheetSetupStyle = {
    "--bottom-sheet-bg": "var(--setup-sheet-bg)",
  };
  const activeStep = getSetupStepConfig(
    SETUP_STEPS[STEP_INDEX_BY_KEY[activeStepKey]],
    values.contractType,
    values.targetStation?.station_name,
  );
  const activeStepIndex = STEP_INDEX_BY_KEY[activeStepKey];

  useEffect(() => {
    return () => {
      if (desktopDirectInputTooltipTimeoutRef.current !== null) {
        window.clearTimeout(desktopDirectInputTooltipTimeoutRef.current);
      }
    };
  }, []);

  const showDesktopDirectInputTooltip = () => {
    if (desktopDirectInputTooltipTimeoutRef.current !== null) {
      window.clearTimeout(desktopDirectInputTooltipTimeoutRef.current);
    }

    setIsDesktopDirectInputTooltipVisible(true);
    desktopDirectInputTooltipTimeoutRef.current = window.setTimeout(() => {
      setIsDesktopDirectInputTooltipVisible(false);
      desktopDirectInputTooltipTimeoutRef.current = null;
    }, 3000);
  };

  const goToStep = (stepKey: SetupStepKey) => {
    if (isComplete) {
      setHasOpenedEditSheet(true);
      setIsEditingAfterComplete(true);
    }

    setActiveStepKey(stepKey);
  };

  const goToNextStep = () => {
    const nextIndex = Math.min(
      Math.max(activeStepIndex + 1, maxReachedIndex),
      SETUP_STEPS.length - 1,
    );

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
    }

    handleNoMatter(stepKey, setValues, onDone);
  };

  const saveSetup = async () => {
    if (!isSetupComplete(values)) {
      return;
    }

    const storedSession = getStoredSession();
    const request = createOnboardingSaveRequest(
      storedSession?.sessionId ?? "demo-session",
      values,
    );

    setIsSaving(true);

    try {
      await saveOnboardingSetup(request);
      markFirstHomeTooltipReady(request.session_id);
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
      <DocumentScrollbar theme="light" />
      <div className="relative h-dvh w-full overflow-hidden bg-[var(--setup-bg)] desktop:hidden">
        <AppHeader
          className="relative z-10"
          showBackButton={false}
          variant="none"
        />
        <section className="relative z-10 flex flex-col gap-5">
          <SetupProgressBar
            isComplete={isComplete}
            maxReachedIndex={maxReachedIndex}
          />
          <SetupSummary
            activeStepKey={activeStepKey}
            isComplete={isComplete}
            maxReachedIndex={maxReachedIndex}
            onSummaryClick={goToStep}
            showEditTooltip={!hasOpenedEditSheet}
            values={values}
          />
        </section>

        {isEditingAfterComplete && (
          <button
            aria-label="수정 바텀시트 닫기"
            className="absolute inset-0 z-20 bg-[var(--setup-dim)]"
            onClick={() => setIsEditingAfterComplete(false)}
            type="button"
          />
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
              onStationKeywordChange={(keyword) => {
                setStationKeyword(keyword);
                setValues((currentValues) => ({
                  ...currentValues,
                  noStationPreference: false,
                  targetStation: null,
                }));
              }}
              onStationSelect={(station) => {
                setStationKeyword(station.station_name.replace(/역$/, ""));
                setValues((currentValues) => ({
                  ...currentValues,
                  noStationPreference: false,
                  targetStation: station,
                }));
              }}
              onValuesChange={setValues}
              onDirectInputInteract={() =>
                setIsDirectInputTooltipVisible(false)
              }
              shouldShowDirectInputTooltip={
                activeStepKey === "housingBudget" && isDirectInputTooltipVisible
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
            isValid={isSetupComplete(values)}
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
              onStationKeywordChange={(keyword) => {
                setStationKeyword(keyword);
                setValues((currentValues) => ({
                  ...currentValues,
                  noStationPreference: false,
                  targetStation: null,
                }));
              }}
              onStationSelect={(station) => {
                setStationKeyword(station.station_name.replace(/역$/, ""));
                setValues((currentValues) => ({
                  ...currentValues,
                  noStationPreference: false,
                  targetStation: station,
                }));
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
        isDirectInputTooltipVisible={isDesktopDirectInputTooltipVisible}
        onDirectInputInteract={() =>
          setIsDesktopDirectInputTooltipVisible(false)
        }
        onNoMatter={(stepKey) => applyNoMatter(stepKey, noop)}
        onSave={saveSetup}
        onStationKeywordChange={(keyword) => {
          setStationKeyword(keyword);
          setValues((currentValues) => ({
            ...currentValues,
            noStationPreference: false,
            targetStation: null,
          }));
        }}
        onStationSelect={(station) => {
          setStationKeyword(station.station_name.replace(/역$/, ""));
          setValues((currentValues) => ({
            ...currentValues,
            noStationPreference: false,
            targetStation: station,
          }));
        }}
        onContractTypeChange={showDesktopDirectInputTooltip}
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
  isDirectInputTooltipVisible: boolean;
  stationKeyword: string;
  stationResults: StationSearchResult[];
  values: SetupValues;
  onContractTypeChange: () => void;
  onDirectInputInteract: () => void;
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
  isDirectInputTooltipVisible,
  onContractTypeChange,
  onDirectInputInteract,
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
          <DesktopContractTypeSection
            onChange={(contractType) => {
              onValuesChange((currentValues) => ({
                ...currentValues,
                contractType,
                noBudgetPreference: false,
                housingBudget: DEFAULT_HOUSING_BUDGET[contractType],
              }));
              onContractTypeChange();
            }}
            value={values.contractType}
          />
          <DesktopNumericSection
            noMatterSelected={values.noBudgetPreference}
            isDisabled={values.contractType === null}
            isDirectInputTooltipVisible={isDirectInputTooltipVisible}
            onDirectInputInteract={onDirectInputInteract}
            onNoMatter={() => onNoMatter("housingBudget")}
            onPresetClick={(amount) => {
              onDirectInputInteract();
              onValuesChange((currentValues) =>
                setNumericValue(
                  currentValues,
                  "housingBudget",
                  (currentValues.housingBudget ?? 0) + amount,
                ),
              );
            }}
            onValueChange={(value) => {
              onDirectInputInteract();
              onValuesChange((currentValues) =>
                setNumericValue(currentValues, "housingBudget", value),
              );
            }}
            presets={
              values.contractType === "jeonse"
                ? JEONSE_PRESETS
                : MONTHLY_PRESETS
            }
            step={getSetupStepConfig(SETUP_STEPS[1], values.contractType)}
            suffix={values.contractType === "jeonse" ? "억 원" : "만 원"}
            value={values.housingBudget ?? 0}
          />
          <DesktopStationSection
            noMatterSelected={values.noStationPreference}
            keyword={stationKeyword}
            onKeywordChange={onStationKeywordChange}
            onNoMatter={() => onNoMatter("targetStation")}
            onStationSelect={onStationSelect}
            results={stationResults}
            selectedStation={values.targetStation}
            step={SETUP_STEPS[2]}
          />
          <DesktopNumericSection
            noMatterSelected={values.hasNoCommuteLimit}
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
            step={getSetupStepConfig(
              SETUP_STEPS[3],
              values.contractType,
              values.targetStation?.station_name,
            )}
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
  noMatterSelected: boolean;
  presets: NumericStepPreset[];
  step: SetupStepConfig;
  suffix: string;
  value: number;
  isDisabled?: boolean;
  isDirectInputTooltipVisible?: boolean;
  onDirectInputInteract?: () => void;
  onNoMatter?: () => void;
  onPresetClick: (amount: number) => void;
  onValueChange: (value: number) => void;
}

/** 데스크탑 주거 형태 질문과 선택 버튼을 표시합니다. */
function DesktopContractTypeSection({
  onChange,
  value,
}: {
  value: ContractType | null;
  onChange: (contractType: ContractType) => void;
}) {
  return (
    <section
      className="scroll-mt-10"
      id="setup-question-contractType"
      tabIndex={-1}
    >
      <DesktopQuestionHeader step={SETUP_STEPS[0]} />
      <ContractTypeSelector
        className="mt-6"
        onChange={onChange}
        value={value}
      />
    </section>
  );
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
  noMatterSelected,
  isDisabled = false,
  isDirectInputTooltipVisible = false,
  onDirectInputInteract,
  onNoMatter,
  onPresetClick,
  onValueChange,
  presets,
  step,
  suffix,
  value,
}: DesktopNumericSectionProps) {
  return (
    <section
      className="flex scroll-mt-10 flex-col gap-6"
      id={`setup-question-${step.key}`}
      tabIndex={-1}
    >
      <DesktopQuestionHeader step={step} />
      <div className="flex flex-col gap-3">
        <DesktopPresetRow
          noMatterSelected={noMatterSelected}
          isDisabled={isDisabled}
          onNoMatter={onNoMatter}
          presets={presets}
          onPresetClick={onPresetClick}
        />
        <div
          className="relative w-full"
          onPointerDownCapture={onDirectInputInteract}
          onClickCapture={onDirectInputInteract}
        >
          <NumericAmountInput
            className="max-w-none"
            disabled={isDisabled}
            onFocus={onDirectInputInteract}
            onValueChange={onValueChange}
            suffix={suffix}
            value={value}
          />
          {isDirectInputTooltipVisible && <SetupDirectInputTooltip />}
        </div>
      </div>
    </section>
  );
}

interface DesktopStationSectionProps {
  noMatterSelected: boolean;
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
 * @note 최대 5행 높이에서 전체 결과를 스크롤하며 선택합니다.
 * @author 목소연
 */
function DesktopStationSection({
  noMatterSelected,
  keyword,
  onKeywordChange,
  onNoMatter,
  onStationSelect,
  results,
  selectedStation,
  step,
}: DesktopStationSectionProps) {
  return (
    <section
      className="flex scroll-mt-10 flex-col gap-6"
      id={`setup-question-${step.key}`}
      tabIndex={-1}
    >
      <DesktopQuestionHeader step={step} />
      <div className="flex flex-col gap-2">
        <div className="flex h-11 items-center">
          <SetupNoMatterButton
            selected={noMatterSelected}
            onClick={onNoMatter}
          />
        </div>
        <StationSearchField
          variant="desktop"
          keyword={keyword}
          results={results}
          selectedStation={selectedStation}
          onKeywordChange={onKeywordChange}
          onStationSelect={onStationSelect}
        />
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
      <h1 className="typo-head2-m-20">{step.title}</h1>
      <p className="typo-body1-r-15 text-[var(--setup-muted)]">
        {step.description}
      </p>
    </div>
  );
}

interface DesktopPresetRowProps {
  noMatterSelected: boolean;
  presets: NumericStepPreset[];
  isDisabled?: boolean;
  onNoMatter?: () => void;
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
  noMatterSelected,
  isDisabled = false,
  onNoMatter,
  onPresetClick,
  presets,
}: DesktopPresetRowProps) {
  return (
    <div className="flex h-11 items-center gap-4">
      {onNoMatter && (
        <>
          <SetupNoMatterButton
            disabled={isDisabled}
            selected={noMatterSelected}
            onClick={onNoMatter}
          />
          <span
            aria-hidden="true"
            className="relative w-0 shrink-0 self-stretch"
          >
            <IcChipDivider className="absolute top-0 -left-[0.5px] h-full w-px" />
          </span>
        </>
      )}
      <div className="flex gap-2">
        {presets.map((preset) => (
          <TagButton
            className="disabled:cursor-not-allowed disabled:opacity-50"
            disabled={isDisabled}
            key={preset.label}
            label={preset.label}
            onClick={() => onPresetClick(preset.amount)}
            size="xl_v1"
            state="on"
          />
        ))}
      </div>
    </div>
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
    <aside className="sticky top-10 flex w-[236px] shrink-0 flex-col gap-[60px] pb-10">
      <div className="flex flex-col">
        {SETUP_STEPS.map((rawStep) => {
          const step = getSetupStepConfig(rawStep, values.contractType);

          return (
            <div
              data-setup-summary-row
              className="flex h-11 min-w-0 items-center justify-between gap-2 typo-body1-r-15"
              key={step.key}
            >
              <span data-setup-summary-label className="shrink-0">
                {step.label}
              </span>
              <button
                aria-label={`${step.label} 질문으로 이동`}
                className="flex h-11 min-w-0 items-center rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pri-500"
                onClick={() => {
                  const question = document.getElementById(
                    `setup-question-${step.key}`,
                  );
                  question?.focus({ preventScroll: true });
                  question?.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                  });
                }}
                type="button"
              >
                <SummaryValue
                  desktop
                  isActive={false}
                  step={step}
                  values={values}
                />
              </button>
            </div>
          );
        })}
      </div>
      <Button
        className="w-full"
        isDisabled={isSaving || !isSetupComplete(values)}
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
  isComplete: boolean;
  maxReachedIndex: number;
}

/**
 * @component SetupProgressBar
 *
 * @param {SetupProgressBarProps} props - 완료 여부와 최대 도달 step 인덱스입니다.
 * @returns {JSX.Element} - 입력 진행 상태를 보여주는 progress bar입니다.
 * @example <SetupProgressBar isComplete={false} maxReachedIndex={2} />
 * @note 수정으로 이전 step을 열어도 progress는 마지막 도달 단계에서 줄어들지 않습니다.
 * @author 목소연
 */
function SetupProgressBar({
  isComplete,
  maxReachedIndex,
}: SetupProgressBarProps) {
  const progressWidth = isComplete
    ? "100%"
    : `${(maxReachedIndex / SETUP_STEPS.length) * 100}%`;

  return (
    <div className="px-4">
      <div className="h-2 w-full overflow-hidden rounded bg-[var(--setup-progress-track)]">
        <div
          className="h-full rounded bg-[var(--setup-progress-fill)] transition-[width] duration-300"
          style={{ width: progressWidth, minWidth: 8 }}
        />
      </div>
    </div>
  );
}

interface SetupSummaryProps {
  showEditTooltip: boolean;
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
  showEditTooltip,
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
      {visibleSteps.map((rawStep) => {
        const step = getSetupStepConfig(rawStep, values.contractType);

        return (
          <button
            className="flex h-11 w-full min-w-0 items-center justify-between gap-2 px-4 text-left typo-body1-r-15"
            key={step.key}
            onClick={() => onSummaryClick(step.key)}
            type="button"
          >
            <span className="shrink-0">{step.label}</span>
            <SummaryValue
              isActive={activeStepKey === step.key}
              step={step}
              values={values}
            />
          </button>
        );
      })}

      {isComplete && showEditTooltip && (
        <div className="absolute right-4 top-[calc(100%-1px)]">
          <SetupEditCallout content="항목을 터치해서 수정할 수 있어요." />
        </div>
      )}
    </div>
  );
}

interface SummaryValueProps {
  desktop?: boolean;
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
function SummaryValue({
  desktop = false,
  isActive,
  step,
  values,
}: SummaryValueProps) {
  const valueText = formatSummaryValue(step.key, values);

  if (desktop) {
    return (
      <SetupSummaryTag
        value={valueText}
        leading={
          step.key === "targetStation" && values.targetStation ? (
            <span className="flex shrink-0 -space-x-0.5">
              {values.targetStation.lines.map((line) => (
                <StationTag
                  className="[--station-tag-surface:var(--setup-summary-bg)]"
                  key={line}
                  line={line}
                />
              ))}
            </span>
          ) : undefined
        }
      />
    );
  }

  if (step.key === "targetStation" && values.targetStation) {
    return (
      <span
        className={joinClassNames(
          "flex h-8 min-w-0 items-center gap-2 rounded px-2 py-1",
          isActive
            ? "bg-[var(--setup-summary-bg)]"
            : "bg-[var(--setup-summary-bg)]",
        )}
      >
        <span className="flex shrink-0 -space-x-0.5">
          {values.targetStation.lines.map((line) => (
            <StationTag
              className="[--station-tag-surface:var(--setup-summary-bg)]"
              key={`${values.targetStation?.station_id}-${line}`}
              line={line}
            />
          ))}
        </span>
        <span className="min-w-0 truncate">{valueText}</span>
      </span>
    );
  }

  return (
    <span className="flex h-8 min-w-0 items-center justify-center rounded bg-[var(--setup-summary-bg)] px-2 py-1">
      <span className="min-w-0 truncate">{valueText}</span>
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
  onDirectInputInteract?: () => void;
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
  onDirectInputInteract,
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
          isDisabled={
            activeStepKey === "housingBudget" && values.contractType === null
          }
          onDirectInputInteract={onDirectInputInteract}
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

      {activeStepKey === "contractType" && (
        <ContractTypeSelector
          onChange={(contractType) =>
            onValuesChange((currentValues) => ({
              ...currentValues,
              contractType,
              noBudgetPreference: false,
              housingBudget: DEFAULT_HOUSING_BUDGET[contractType],
            }))
          }
          value={values.contractType}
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
        {activeStepKey !== "contractType" && (
          <Button
            className="w-[91px]"
            isDisabled={
              activeStepKey === "housingBudget" && values.contractType === null
            }
            leftIcon={null}
            onClick={onNoMatter}
            rightIcon={null}
            size="l"
            variant="outline"
          >
            상관없음
          </Button>
        )}
        <Button
          className="min-w-0 flex-1"
          isDisabled={!isSetupStepComplete(activeStepKey, values)}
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
  isDisabled?: boolean;
  shouldShowDirectInputTooltip?: boolean;
  onDirectInputInteract?: () => void;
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
  isDisabled = false,
  onDirectInputInteract,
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
            className="disabled:cursor-not-allowed disabled:opacity-50"
            disabled={isDisabled}
            key={preset.label}
            label={preset.label}
            onClick={() => onPresetClick(preset.amount)}
            size="s"
            state="on"
          />
        ))}
      </div>
      <div
        className="relative w-full"
        onPointerDownCapture={onDirectInputInteract}
        onClickCapture={onDirectInputInteract}
      >
        <NumericAmountInput
          disabled={isDisabled}
          onFocus={onDirectInputInteract}
          onValueChange={onValueChange}
          suffix={suffix}
          value={value}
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
 * @note 인풋 조작 시 숨김은 부모 상태에서 제어하고, 이 컴포넌트는 Tooltip 시각 규칙만 담당합니다.
 * @author 목소연
 */
function SetupDirectInputTooltip() {
  return (
    <TooltipBubble
      aria-live="polite"
      className="pointer-events-none absolute top-[calc(100%-9px)] left-1/2 z-50 -translate-x-1/2"
      content="키보드로 직접 입력할 수도 있어요."
      role="tooltip"
      textClassName="typo-body3-r-13 whitespace-nowrap"
    />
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
    <StationSearchField
      keyword={keyword}
      results={results}
      selectedStation={selectedStation}
      onKeywordChange={onKeywordChange}
      onStationSelect={onStationSelect}
    />
  );
}

interface CompleteActionsProps {
  isEditingAfterComplete: boolean;
  isSaving: boolean;
  isValid: boolean;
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
  isValid,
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
        isDisabled={isSaving || !isValid}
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
    <TooltipBubble
      arrowClassName="flex h-[15px] w-[39px] shrink-0 self-end items-end justify-center"
      content={content}
    />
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
  if (stepKey === "housingBudget") {
    return {
      presets:
        values.contractType === "jeonse" ? JEONSE_PRESETS : MONTHLY_PRESETS,
      suffix: values.contractType === "jeonse" ? "억 원" : "만 원",
      value: values.housingBudget ?? 0,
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

  if (stepKey === "housingBudget") {
    return {
      ...values,
      noBudgetPreference: false,
      housingBudget:
        normalizedValue === 0
          ? null
          : values.contractType === "jeonse"
            ? Math.round(normalizedValue * 10) / 10
            : Math.round(normalizedValue),
    };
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
      return {
        ...currentValues,
        targetStation: null,
        noStationPreference: true,
      };
    }

    if (stepKey === "maxCommuteMinutes") {
      return {
        ...currentValues,
        hasNoCommuteLimit: true,
        maxCommuteMinutes: null,
      };
    }

    return stepKey === "housingBudget"
      ? { ...currentValues, housingBudget: null, noBudgetPreference: true }
      : setNumericValue(currentValues, stepKey, 0);
  });
  onDone();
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
  if (stepKey === "contractType") {
    if (values.contractType === "jeonse") return "전세";
    if (values.contractType === "monthly") return "월세";
    return "선택 전";
  }

  if (stepKey === "housingBudget") {
    if (
      !values.contractType ||
      (!values.noBudgetPreference && values.housingBudget === null)
    ) {
      return "선택 전";
    }

    return formatHousingBudget(values.contractType, values.housingBudget);
  }

  if (stepKey === "targetStation") {
    return (
      values.targetStation?.station_name ??
      (values.noStationPreference ? "상관 없음" : "선택 전")
    );
  }

  if (values.hasNoCommuteLimit) {
    return "상관 없음";
  }

  if (values.maxCommuteMinutes === null || values.maxCommuteMinutes <= 0) {
    return "선택 전";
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
  if (!values.contractType) {
    throw new Error("주거 형태를 선택해주세요.");
  }

  return {
    session_id: sessionId,
    contract_type: values.contractType,
    housing_budget: values.housingBudget,
    target_station_id: values.targetStation?.station_id ?? null,
    target_station_name: values.targetStation?.station_name ?? null,
    max_commute_minutes: values.hasNoCommuteLimit
      ? null
      : (getPositiveNumberOrUndefined(values.maxCommuteMinutes) ?? null),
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
function getPositiveNumberOrUndefined(
  value: number | null,
): number | undefined {
  return typeof value === "number" && value > 0 ? value : undefined;
}
