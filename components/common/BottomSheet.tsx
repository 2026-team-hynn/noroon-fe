"use client";

import type {
  ComponentPropsWithoutRef,
  CSSProperties,
  PointerEvent,
  ReactNode,
} from "react";
import { useLayoutEffect, useRef, useState } from "react";

import Button from "@/components/common/Button";
import IcDownload from "@/src/assets/icon/ic_download.svg";
import IcRight from "@/src/assets/icon/ic_right.svg";
import { COLORS } from "@/src/lib/colors";

import EggScore from "./EggScore";

type BottomSheetVariant = "map" | "onboarding";
type BottomSheetState = "collapsed" | "default" | "long";
type BottomSheetPresentation = "fixed" | "inline" | "contained";

interface BottomSheetRegionData {
  regionName: string;
  districtName: string;
  averageRent: string;
  destinationLabel: string;
  travelTime: string;
  eggScore?: number;
  categoryScores?: {
    traffic: number;
    convenience: number;
    safety: number;
    noise: number;
  };
}

interface BottomSheetProps extends Omit<
  ComponentPropsWithoutRef<"section">,
  "children"
> {
  variant?: BottomSheetVariant;
  sheetState?: BottomSheetState;
  defaultSheetState?: BottomSheetState;
  isOpen?: boolean;
  presentation?: BottomSheetPresentation;
  title?: string;
  description?: string;
  region?: BottomSheetRegionData;
  children?: ReactNode;
  footer?: ReactNode;
  onClose?: () => void;
  onSheetStateChange?: (state: BottomSheetState) => void;
  onCompareAddClick?: () => void;
  onDetailClick?: () => void;
  onMapClick?: () => void;
  compareButtonLabel?: string;
  canExpandToLong?: boolean;
}

interface BottomSheetColorTokens {
  backgroundColor: string;
  handleColor: string;
  textColor: string;
  mutedTextColor: string;
  subtleTextColor: string;
  borderColor: string;
  cardBackgroundColor: string;
  metricBackgroundColor: string;
  primaryButtonBackgroundColor: string;
  primaryButtonHoverBackgroundColor: string;
  primaryButtonPressBackgroundColor: string;
  shadowColor: string;
}

type BottomSheetColorStyle = CSSProperties &
  Record<`--bottom-sheet-${string}`, string>;
type BottomSheetRuntimeStyle = BottomSheetColorStyle & {
  "--bottom-sheet-drag-transform"?: string;
};

const DRAG_THRESHOLD = 30;
const ICON_STROKE_WIDTH = 1.2;
const COLLAPSED_VISIBLE_HEIGHT = 32;
const ONBOARDING_DEFAULT_HEIGHT = 411;
const ONBOARDING_LONG_HEIGHT = 619;

const SHEET_STATE_CLASS: Record<BottomSheetState, string> = {
  collapsed: "translate-y-[calc(100%-32px)]",
  default: "translate-y-0",
  long: "translate-y-0",
};

const SHEET_HEIGHT_CLASS: Record<
  BottomSheetVariant,
  Record<BottomSheetState, string>
> = {
  map: {
    collapsed: "h-[264px]",
    default: "h-[264px]",
    long: "h-[264px]",
  },
  onboarding: {
    collapsed: "h-[180px]",
    default: "h-auto max-h-[min(411px,calc(100dvh-24px))]",
    long: "h-auto max-h-[min(619px,calc(100dvh-24px))]",
  },
};

const SHEET_PRESENTATION_CLASS: Record<BottomSheetPresentation, string> = {
  fixed: "fixed inset-x-0 bottom-0 z-40 mx-auto",
  inline: "relative",
  contained: "absolute inset-x-0 bottom-0 z-40 mx-auto",
};

/**
 * @function getDragTransform
 *
 * @param {BottomSheetState} currentState - 현재 바텀시트 상태입니다.
 * @param {number} deltaY - 드래그 중인 세로 이동 거리입니다.
 * @returns {string} - 드래그 중 적용할 transform 값입니다.
 * @example getDragTransform("collapsed", -80)
 * @note collapsed 상태의 기본 위치를 유지한 채 드래그 이동량을 더합니다.
 * @author 목소연
 */
function getDragTransform(
  currentState: BottomSheetState,
  deltaY: number,
): string {
  if (currentState === "collapsed") {
    return `translateY(calc(100% - 32px + ${deltaY}px))`;
  }

  return `translateY(${deltaY}px)`;
}

/**
 * @function getOnboardingDragHeight
 *
 * @param {BottomSheetState} currentState - 현재 온보딩 바텀시트 상태입니다.
 * @param {number} startHeight - 드래그 시작 시점의 바텀시트 높이입니다.
 * @param {boolean} canExpand - long 상태로 확장할 수 있는지 여부입니다.
 * @param {number} deltaY - 드래그 중인 세로 이동 거리입니다.
 * @returns {string} - 드래그 중 적용할 온보딩 바텀시트 높이입니다.
 * @example getOnboardingDragHeight("default", 240, true, -120)
 * @note 바텀시트 하단은 고정한 채 손잡이 이동량만큼 높이를 늘리거나 줄입니다.
 * @author 목소연
 */
function getOnboardingDragHeight(
  currentState: BottomSheetState,
  startHeight: number,
  canExpand: boolean,
  deltaY: number,
): string {
  const baseHeight =
    currentState === "collapsed"
      ? COLLAPSED_VISIBLE_HEIGHT
      : currentState === "long"
        ? ONBOARDING_LONG_HEIGHT
        : Math.min(startHeight, ONBOARDING_DEFAULT_HEIGHT);
  const maxHeight = canExpand
    ? ONBOARDING_LONG_HEIGHT
    : currentState === "collapsed"
      ? ONBOARDING_DEFAULT_HEIGHT
      : Math.max(startHeight, COLLAPSED_VISIBLE_HEIGHT);
  const nextHeight = Math.min(
    Math.max(baseHeight - deltaY, COLLAPSED_VISIBLE_HEIGHT),
    maxHeight,
  );

  return `min(${nextHeight}px, calc(100dvh - 24px))`;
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
 * @function createAlphaColor
 *
 * @param {string} hexColor - alpha를 적용할 HEX 컬러팔레트 토큰입니다.
 * @param {number} alpha - 적용할 투명도 값입니다.
 * @returns {string} - CSS rgb alpha 색상 문자열입니다.
 * @example createAlphaColor(COLORS.common.black, 0.12)
 * @note shadow처럼 alpha가 필요한 색상을 팔레트 토큰 기준으로 생성합니다.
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
 * @function getBottomSheetColorTokens
 *
 * @returns {BottomSheetColorTokens} - BottomSheet에서 사용하는 컬러팔레트 토큰입니다.
 * @example getBottomSheetColorTokens()
 * @note 색상값은 src/lib/colors.ts의 COLORS 상수를 기준으로 관리합니다.
 * @author 목소연
 */
function getBottomSheetColorTokens(): BottomSheetColorTokens {
  return {
    backgroundColor: COLORS.common.white,
    handleColor: COLORS.gray[200],
    textColor: COLORS.common.black,
    mutedTextColor: COLORS.gray[500],
    subtleTextColor: COLORS.gray[400],
    borderColor: COLORS.gray[200],
    cardBackgroundColor: COLORS.gray[50],
    metricBackgroundColor: COLORS.gray[100],
    primaryButtonBackgroundColor: COLORS.pri[400],
    primaryButtonHoverBackgroundColor: COLORS.pri[500],
    primaryButtonPressBackgroundColor: COLORS.pri[600],
    shadowColor: createAlphaColor(COLORS.common.black, 0.1),
  };
}

/**
 * @function createBottomSheetColorStyle
 *
 * @param {BottomSheetColorTokens} tokens - BottomSheet 컬러팔레트 토큰 묶음입니다.
 * @returns {BottomSheetColorStyle} - CSS variable로 변환한 BottomSheet 색상 스타일입니다.
 * @example createBottomSheetColorStyle(getBottomSheetColorTokens())
 * @note Tailwind arbitrary class가 참조할 CSS variable을 생성합니다.
 * @author 목소연
 */
function createBottomSheetColorStyle(
  tokens: BottomSheetColorTokens,
): BottomSheetColorStyle {
  return {
    "--bottom-sheet-bg": tokens.backgroundColor,
    "--bottom-sheet-handle": tokens.handleColor,
    "--bottom-sheet-text": tokens.textColor,
    "--bottom-sheet-muted": tokens.mutedTextColor,
    "--bottom-sheet-subtle": tokens.subtleTextColor,
    "--bottom-sheet-border": tokens.borderColor,
    "--bottom-sheet-card-bg": tokens.cardBackgroundColor,
    "--bottom-sheet-metric-bg": tokens.metricBackgroundColor,
    "--bottom-sheet-primary-button-bg": tokens.primaryButtonBackgroundColor,
    "--bottom-sheet-primary-button-hover-bg":
      tokens.primaryButtonHoverBackgroundColor,
    "--bottom-sheet-primary-button-press-bg":
      tokens.primaryButtonPressBackgroundColor,
    "--bottom-sheet-shadow": tokens.shadowColor,
  };
}

/**
 * @function getNextDragState
 *
 * @param {BottomSheetVariant} variant - 바텀시트 용도입니다.
 * @param {BottomSheetState} currentState - 현재 바텀시트 상태입니다.
 * @param {number} deltaY - 드래그 시작점 대비 종료점의 세로 이동 거리입니다.
 * @returns {BottomSheetState | "close" | null} - 다음 상태, 닫힘 또는 변경 없음입니다.
 * @example getNextDragState("onboarding", "default", -80)
 * @note map 버전은 위로 확장되지 않고 아래 드래그 시 닫힘만 처리합니다.
 * @author 목소연
 */
function getNextDragState(
  variant: BottomSheetVariant,
  currentState: BottomSheetState,
  deltaY: number,
): BottomSheetState | "close" | null {
  if (Math.abs(deltaY) < DRAG_THRESHOLD) {
    return null;
  }

  if (variant === "map") {
    return deltaY > 0 ? "close" : null;
  }

  if (deltaY < 0) {
    return currentState === "collapsed" ? "default" : "long";
  }

  if (currentState === "long") {
    return "default";
  }

  return "collapsed";
}

/**
 * @component BottomSheet
 *
 * @param {BottomSheetProps} props - 바텀시트 variant, 상태, 지역 데이터, 슬롯, 제스처 콜백입니다.
 * @returns {JSX.Element | null} - 모바일 화면 하단에서 올라오는 공통 바텀시트입니다.
 * @example <BottomSheet variant="map" region={region} onClose={handleClose} />
 * @note map은 아래 드래그로 닫히고, onboarding은 collapsed/default/long 상태 전환을 지원합니다.
 * @author 목소연
 */
export default function BottomSheet({
  children,
  className,
  defaultSheetState,
  description,
  footer,
  isOpen = true,
  onClose,
  onCompareAddClick,
  onDetailClick,
  onMapClick,
  onSheetStateChange,
  presentation = "fixed",
  region,
  sheetState,
  style,
  title,
  variant = "onboarding",
  compareButtonLabel,
  canExpandToLong,
  ...props
}: BottomSheetProps) {
  const initialState =
    defaultSheetState ?? (variant === "map" ? "default" : "default");
  const sheetRef = useRef<HTMLElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [internalState, setInternalState] =
    useState<BottomSheetState>(initialState);
  const [dragStartY, setDragStartY] = useState<number | null>(null);
  const [dragDeltaY, setDragDeltaY] = useState(0);
  const [dragStartHeight, setDragStartHeight] = useState(
    ONBOARDING_DEFAULT_HEIGHT,
  );
  const [measuredCanExpandToLong, setMeasuredCanExpandToLong] = useState(false);
  const currentState = sheetState ?? internalState;
  const resolvedCanExpandToLong = canExpandToLong ?? measuredCanExpandToLong;
  const resolvedCurrentState =
    variant === "onboarding" &&
    currentState === "long" &&
    !resolvedCanExpandToLong
      ? "default"
      : currentState;
  const bottomSheetColorStyle = createBottomSheetColorStyle(
    getBottomSheetColorTokens(),
  );
  const isDragging = dragStartY !== null;
  const shouldResizeOnDrag = isDragging && variant === "onboarding";
  const dragStyle: BottomSheetRuntimeStyle = {
    ...bottomSheetColorStyle,
    "--bottom-sheet-drag-transform": getDragTransform(
      resolvedCurrentState,
      dragDeltaY,
    ),
    height: shouldResizeOnDrag
      ? getOnboardingDragHeight(
          resolvedCurrentState,
          dragStartHeight,
          resolvedCanExpandToLong,
          dragDeltaY,
        )
      : undefined,
    ...style,
  };

  useLayoutEffect(() => {
    if (variant !== "onboarding" || resolvedCurrentState !== "default") {
      return;
    }

    const contentElement = contentRef.current;

    if (!contentElement) {
      return;
    }

    const nextCanExpand =
      contentElement.scrollHeight > contentElement.clientHeight + 1;

    setMeasuredCanExpandToLong(nextCanExpand);
  }, [children, footer, title, description, resolvedCurrentState, variant]);

  if (!isOpen) {
    return null;
  }

  const setCurrentState = (nextState: BottomSheetState) => {
    if (sheetState === undefined) {
      setInternalState(nextState);
    }

    onSheetStateChange?.(nextState);
  };

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragStartHeight(
      sheetRef.current?.getBoundingClientRect().height ??
        ONBOARDING_DEFAULT_HEIGHT,
    );
    setDragStartY(event.clientY);
    setDragDeltaY(0);
  };

  const handlePointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    if (dragStartY === null) {
      return;
    }

    const nextDragDeltaY = event.clientY - dragStartY;

    if (variant === "map") {
      setDragDeltaY(Math.max(nextDragDeltaY, 0));
      return;
    }

    setDragDeltaY(nextDragDeltaY);
  };

  const handlePointerUp = (event: PointerEvent<HTMLButtonElement>) => {
    if (dragStartY === null) {
      return;
    }

    const nextState = getNextDragState(
      variant,
      resolvedCurrentState,
      event.clientY - dragStartY,
    );
    setDragStartY(null);
    setDragDeltaY(0);

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    if (nextState === "close") {
      onClose?.();
      return;
    }

    if (
      nextState === "long" &&
      variant === "onboarding" &&
      !resolvedCanExpandToLong
    ) {
      return;
    }

    if (nextState) {
      setCurrentState(nextState);
    }
  };

  const handlePointerCancel = () => {
    setDragStartY(null);
    setDragDeltaY(0);
  };

  return (
    <section
      {...props}
      ref={sheetRef}
      className={joinClassNames(
        "group/bottom-sheet flex w-full flex-col overflow-hidden bg-[var(--bottom-sheet-bg)] text-[var(--bottom-sheet-text)] transition-[height,transform] duration-300 ease-out",
        variant === "map"
          ? "max-w-[360px] rounded-t-[20px] shadow-[-2px_0_20px_var(--bottom-sheet-shadow)]"
          : "max-w-[430px] rounded-t-[16px] shadow-[0_-4px_16px_var(--bottom-sheet-shadow)]",
        SHEET_PRESENTATION_CLASS[presentation],
        SHEET_HEIGHT_CLASS[variant][resolvedCurrentState],
        isDragging && variant === "map"
          ? "[transform:var(--bottom-sheet-drag-transform)] transition-none"
          : SHEET_STATE_CLASS[resolvedCurrentState],
        shouldResizeOnDrag && "translate-y-0 transition-none",
        className,
      )}
      data-sheet-state={resolvedCurrentState}
      style={dragStyle}
    >
      <button
        aria-label="바텀시트 높이 조절"
        className={joinClassNames(
          "flex shrink-0 touch-none items-center justify-center",
          variant === "map" ? "h-4" : "h-8",
        )}
        onPointerCancel={handlePointerCancel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        type="button"
      >
        <span
          className={joinClassNames(
            "h-1 rounded-[2px] bg-[var(--bottom-sheet-handle)]",
            variant === "map" ? "w-10" : "w-8",
          )}
        />
      </button>

      <div
        className={joinClassNames(
          "flex min-h-0 flex-1 flex-col",
          variant === "map" ? "gap-0 px-4 pb-6 pt-5" : "gap-4 px-5 pb-5",
        )}
      >
        {title && (
          <div className="grid gap-1">
            <h2 className="typo-body1-b-15 text-[var(--bottom-sheet-text)]">
              {title}
            </h2>
            {description && (
              <p className="typo-caption1-r-11 text-[var(--bottom-sheet-muted)]">
                {description}
              </p>
            )}
          </div>
        )}

        <div
          ref={contentRef}
          className={joinClassNames(
            "min-h-0 flex-1",
            variant === "map" ? "overflow-visible" : "overflow-y-auto",
          )}
        >
          {children ??
            (variant === "map" ? (
              <MapBottomSheetContent
                compareButtonLabel={compareButtonLabel}
                onCompareAddClick={onCompareAddClick}
                onDetailClick={onDetailClick}
                onMapClick={onMapClick}
                region={region}
              />
            ) : null)}
        </div>

        {footer && <div className="shrink-0">{footer}</div>}
      </div>
    </section>
  );
}

interface MapBottomSheetContentProps {
  region?: BottomSheetRegionData;
  compareButtonLabel?: string;
  onCompareAddClick?: () => void;
  onDetailClick?: () => void;
  onMapClick?: () => void;
}

/**
 * @component MapBottomSheetContent
 *
 * @param {MapBottomSheetContentProps} props - 지도 바텀시트에 표시할 지역 데이터와 액션입니다.
 * @returns {JSX.Element} - /home 지역 선택 시 노출되는 지역 일부 정보입니다.
 * @example <MapBottomSheetContent region={region} />
 * @note RegionCard의 정보 구조를 참고하되 바텀시트 높이에 맞춰 요약형으로 표시합니다.
 * @author 목소연
 */
function MapBottomSheetContent({
  compareButtonLabel = "비교함",
  onCompareAddClick,
  onDetailClick,
  onMapClick,
  region,
}: MapBottomSheetContentProps) {
  const resolvedRegion = region ?? {
    averageRent: "56만 원",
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
  };

  return (
    <article className="grid w-full gap-5">
      <div className="flex w-full items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-baseline gap-2">
          <h3 className="truncate typo-head1-m-24">
            {resolvedRegion.regionName}
          </h3>
          <span className="shrink-0 typo-body1-r-15">
            {resolvedRegion.districtName}
          </span>
        </div>
        {resolvedRegion.eggScore !== undefined && (
          <EggScore className="shrink-0" score={resolvedRegion.eggScore} />
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <MapMetric label="평균 월세" value={resolvedRegion.averageRent} />
        <MapMetric
          label={resolvedRegion.destinationLabel}
          value={resolvedRegion.travelTime}
        />
      </div>

      <div className="flex h-12 gap-2">
        <Button
          className="w-[116px]"
          leftIcon={null}
          onClick={onCompareAddClick ?? onMapClick}
          rightIcon={
            <IcDownload
              aria-hidden="true"
              className="size-4"
              height={16}
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={ICON_STROKE_WIDTH}
              width={16}
            />
          }
          size="l"
          variant="outline"
        >
          {compareButtonLabel}
        </Button>
        <Button
          className="min-w-0 flex-1"
          leftIcon={null}
          onClick={onDetailClick}
          rightIcon={
            <IcRight
              aria-hidden="true"
              className="size-4"
              height={16}
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={ICON_STROKE_WIDTH}
              width={16}
            />
          }
          size="l"
          variant="pri"
        >
          상세 분석
        </Button>
      </div>
    </article>
  );
}

interface MapMetricProps {
  label: string;
  value: string;
}

/**
 * @component MapMetric
 *
 * @param {MapMetricProps} props - 지표 라벨과 값입니다.
 * @returns {JSX.Element} - 지도 바텀시트의 요약 지표 박스입니다.
 * @example <MapMetric label="평균 월세" value="56만 원" />
 * @note 좁은 모바일 바텀시트 안에서 두 칸 지표로 사용합니다.
 * @author 목소연
 */
function MapMetric({ label, value }: MapMetricProps) {
  return (
    <div className="flex h-20 min-w-0 flex-col items-center justify-center rounded-lg bg-[var(--bottom-sheet-metric-bg)]">
      <span className="typo-body3-r-13 text-[var(--bottom-sheet-muted)]">
        {label}
      </span>
      <span className="typo-body1-m-15 text-[var(--bottom-sheet-text)]">
        {value}
      </span>
    </div>
  );
}
