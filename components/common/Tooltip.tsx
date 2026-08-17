"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";

import IcEgg from "@/src/assets/icon/ic_egg.svg";
import IcTooltipTail from "@/src/assets/icon/ic_tooltip_tail.svg";

import InfoButton from "./InfoButton";

type TooltipVariant = "dark" | "light" | "dark-left";
type TooltipArrowAlign = "start" | "center" | "end";

interface TooltipProps {
  content: string;
  variant?: TooltipVariant;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  autoHideDuration?: number | null;
  arrowAlign?: TooltipArrowAlign;
  triggerLabel?: string;
  className?: string;
}

const LEFT_ARROW_POSITION_CLASS: Record<TooltipArrowAlign, string> = {
  start: "top-3",
  center: "top-1/2 -translate-y-1/2",
  end: "bottom-3",
};

const LEFT_TOOLTIP_POSITION_CLASS: Record<TooltipArrowAlign, string> = {
  start: "top-0",
  center: "top-1/2 -translate-y-1/2",
  end: "bottom-0",
};

interface TopTooltipPosition {
  arrowTrackLeft: number;
  left: number;
  maxWidth: number;
  minWidth: number;
  top: number;
}

interface TooltipPositionStyle extends CSSProperties {
  "--tooltip-arrow-left"?: string;
  "--tooltip-left"?: string;
  "--tooltip-max-width"?: string;
  "--tooltip-min-width"?: string;
  "--tooltip-top"?: string;
}

const PAGE_FRAME_MARGIN = 16;
const ARROW_TRACK_WIDTH = 87;
const ARROW_TRACK_HALF_WIDTH = ARROW_TRACK_WIDTH / 2;
const ICON_TO_ARROW_TIP_GAP = 4;
const ARROW_SVG_TOP_INSET = 2;
const ROTATED_ARROW_TIP_INSET = 1;
const NEIGHBORHOOD_TAG_GAP = 8;
const TOOLTIP_VIEWPORT_GAP = 8;

/**
 * @component Tooltip
 *
 * @param {TooltipProps} props - 안내 문구, 스타일과 노출 제어 속성입니다.
 * @returns {JSX.Element} - InfoButton과 안내 말풍선을 조합한 툴팁입니다.
 * @example <Tooltip content="툴팁 내용입니다" variant="dark" />
 * @note 기본적으로 열린 뒤 5초 후 닫히며, 바깥 클릭과 Escape로도 닫힙니다.
 * @author 송은지
 */
export default function Tooltip({
  arrowAlign = "center",
  autoHideDuration = 5000,
  className = "",
  content,
  defaultOpen = false,
  onOpenChange,
  open,
  triggerLabel = "정보 보기",
  variant = "dark",
}: TooltipProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const [topPosition, setTopPosition] = useState<TopTooltipPosition | null>(
    null,
  );
  const [leftPosition, setLeftPosition] = useState<number | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const tooltipId = useId();
  const isControlled = open !== undefined;
  const isOpen = open ?? internalOpen;
  const isLight = variant === "light";
  const isLeft = variant === "dark-left";

  const setOpen = useCallback(
    (nextOpen: boolean) => {
      if (!isControlled) {
        setInternalOpen(nextOpen);
      }

      onOpenChange?.(nextOpen);
    },
    [isControlled, onOpenChange],
  );

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, setOpen]);

  useEffect(() => {
    if (!isOpen || autoHideDuration === null) {
      return;
    }

    const timer = window.setTimeout(() => {
      setOpen(false);
    }, autoHideDuration);

    return () => window.clearTimeout(timer);
  }, [autoHideDuration, isOpen, setOpen]);

  useLayoutEffect(() => {
    if (!isOpen) {
      return;
    }

    // 기준 아이콘과 주변 콘텐츠의 실제 위치를 사용해 말풍선이 겹치거나 잘리지 않게 합니다.
    const updatePosition = () => {
      const root = rootRef.current;
      const infoIcon = root?.querySelector("button svg");

      if (!root || !infoIcon) {
        return;
      }

      const rootRect = root.getBoundingClientRect();
      const iconRect = infoIcon.getBoundingClientRect();

      if (isLeft) {
        setLeftPosition(
          iconRect.right -
            rootRect.left +
            ICON_TO_ARROW_TIP_GAP -
            ROTATED_ARROW_TIP_INSET,
        );
        return;
      }

      const textFrame = root.parentElement;
      const neighborhoodTag = textFrame?.nextElementSibling;
      const textFrameRect = textFrame?.getBoundingClientRect();
      const neighborhoodTagRect = neighborhoodTag?.getBoundingClientRect();
      const comparisonTags = Array.from(
        textFrame?.closest("dl")?.querySelectorAll("dd") ?? [],
      );
      const leftmostTagPosition = comparisonTags.reduce(
        (leftmost, tag) => Math.min(leftmost, tag.getBoundingClientRect().left),
        Number.POSITIVE_INFINITY,
      );
      const textFrameLeft = textFrameRect?.left ?? PAGE_FRAME_MARGIN;
      const left = textFrameLeft - rootRect.left;
      const iconCenterX = iconRect.left + iconRect.width / 2;
      const tagBoundary = Number.isFinite(leftmostTagPosition)
        ? leftmostTagPosition - NEIGHBORHOOD_TAG_GAP
        : neighborhoodTagRect
          ? neighborhoodTagRect.left - NEIGHBORHOOD_TAG_GAP
          : Number.POSITIVE_INFINITY;
      const viewportBoundary = window.innerWidth - TOOLTIP_VIEWPORT_GAP;
      const rightBoundary = Math.min(tagBoundary, viewportBoundary);
      const maxWidth = Math.max(
        ARROW_TRACK_WIDTH,
        rightBoundary - textFrameLeft,
      );
      const rawArrowTrackLeft = Math.max(
        iconCenterX - textFrameLeft - ARROW_TRACK_HALF_WIDTH,
        0,
      );
      const arrowTrackLeft = Math.min(
        rawArrowTrackLeft,
        maxWidth - ARROW_TRACK_WIDTH,
      );

      setTopPosition({
        arrowTrackLeft,
        left,
        maxWidth,
        minWidth: arrowTrackLeft + ARROW_TRACK_WIDTH,
        top:
          iconRect.bottom -
          rootRect.top +
          ICON_TO_ARROW_TIP_GAP -
          ARROW_SVG_TOP_INSET,
      });
    };

    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [isLeft, isOpen]);

  const backgroundClass = isLight ? "bg-gray-200" : "bg-gray-700";
  const textClass = isLight ? "text-black" : "text-white";
  const tooltipPositionStyle: TooltipPositionStyle = isLeft
    ? {
        "--tooltip-left": `${leftPosition ?? 0}px`,
      }
    : {
        "--tooltip-arrow-left": `${topPosition?.arrowTrackLeft ?? 0}px`,
        "--tooltip-left": `${topPosition?.left ?? 0}px`,
        "--tooltip-max-width": `${topPosition?.maxWidth ?? 0}px`,
        "--tooltip-min-width": `${topPosition?.minWidth ?? 0}px`,
        "--tooltip-top": `${topPosition?.top ?? 0}px`,
      };

  return (
    <div
      className={`relative inline-flex ${className}`}
      ref={rootRef}
      style={tooltipPositionStyle}
    >
      <InfoButton
        aria-describedby={isOpen ? tooltipId : undefined}
        aria-expanded={isOpen}
        aria-label={triggerLabel}
        onClick={() => setOpen(!isOpen)}
      />

      {isOpen &&
        ((isLeft && leftPosition !== null) || (!isLeft && topPosition)) && (
          <div
            className={`absolute z-20 ${
              isLeft
                ? `left-[var(--tooltip-left)] pl-[14px] ${LEFT_TOOLTIP_POSITION_CLASS[arrowAlign]}`
                : "top-[var(--tooltip-top)] left-[var(--tooltip-left)] w-max min-w-[var(--tooltip-min-width)] max-w-[var(--tooltip-max-width)] pt-[14px]"
            }`}
            id={tooltipId}
            role="tooltip"
          >
            {isLeft ? (
              <span
                aria-hidden="true"
                className={`absolute left-0 flex size-[15px] items-end ${LEFT_ARROW_POSITION_CLASS[arrowAlign]}`}
              >
                <IcTooltipTail
                  className="h-[13px] w-[15px] translate-x-px -rotate-90 text-gray-700"
                  focusable="false"
                />
              </span>
            ) : (
              <span
                aria-hidden="true"
                className="absolute top-0 left-[var(--tooltip-arrow-left)] flex h-[15px] w-[87px] items-end justify-center"
              >
                <IcTooltipTail
                  className={`h-[13px] w-[15px] ${
                    isLight ? "text-gray-200" : "text-gray-700"
                  }`}
                  focusable="false"
                />
              </span>
            )}

            <div
              className={`flex items-center rounded-lg p-3 ${backgroundClass} ${textClass} ${
                isLeft ? "w-max max-w-[calc(100vw-32px)]" : "w-full min-w-0"
              } ${isLeft ? "gap-1" : ""}`}
            >
              {isLeft && (
                <IcEgg
                  aria-hidden="true"
                  className="size-6 shrink-0"
                  focusable="false"
                />
              )}
              <span className="min-w-0 typo-body3-r-13 whitespace-pre-line [word-break:keep-all] [overflow-wrap:normal]">
                {content}
              </span>
            </div>
          </div>
        )}
    </div>
  );
}
