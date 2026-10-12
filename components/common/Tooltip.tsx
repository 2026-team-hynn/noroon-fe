"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
} from "react";

import IcEgg from "@/src/assets/icon/ic_egg.svg";
import IcTooltipTail from "@/src/assets/icon/ic_tooltip_tail.svg";

import InfoButton from "./InfoButton";

type TooltipVariant = "dark" | "light" | "dark-left";
type TooltipArrowAlign = "start" | "center" | "end";
type TooltipDisplay = "triggered" | "inline";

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
  display?: TooltipDisplay;
  /** Fill the available width when rendered inline. */
  fullWidth?: boolean;
  textAlign?: "left" | "center";
}

interface TooltipBubbleProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "children"
> {
  content: string;
  variant?: TooltipVariant;
  arrowClassName?: string;
  bodyClassName?: string;
  showArrow?: boolean;
  positionedArrow?: boolean;
  fullWidth?: boolean;
  className?: string;
  textClassName?: string;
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
 * @component TooltipBubble
 *
 * @param {TooltipBubbleProps} props - 툴팁 본문과 꼬리 표시 옵션입니다.
 * @returns {JSX.Element} - 트리거와 분리해 사용할 수 있는 공통 툴팁 말풍선입니다.
 * @example <TooltipBubble content="카테고리 설명" />
 * @note Tooltip과 상시 노출 안내 영역이 동일한 시각 스타일을 공유할 때 사용합니다.
 * @author 송은지
 */
export function TooltipBubble({
  arrowClassName,
  bodyClassName = "p-3",
  className = "",
  content,
  positionedArrow = false,
  fullWidth = false,
  showArrow = true,
  textClassName = "typo-body3-r-13",
  variant = "dark",
  ...props
}: TooltipBubbleProps) {
  const isLight = variant === "light";
  const isLeft = variant === "dark-left";

  return (
    <div
      {...props}
      className={`${
        positionedArrow
          ? "relative pt-[14px]"
          : isLeft
            ? `flex ${fullWidth ? "w-full" : "w-max"} max-w-full items-center`
            : `flex ${fullWidth ? "w-full" : "w-max"} max-w-full flex-col items-center`
      } ${className}`}
    >
      {showArrow && (
        <span
          aria-hidden="true"
          className={
            arrowClassName ??
            (positionedArrow
              ? "absolute top-0 left-[var(--tooltip-arrow-left)] flex h-[15px] w-[87px] items-end justify-center"
              : isLeft
                ? "-mr-px flex shrink-0 items-center"
                : "flex h-[15px] w-[87px] shrink-0 items-end justify-center")
          }
        >
          {/* Overlap the body by 1px to prevent SVG and subpixel seams. */}
          <IcTooltipTail
            aria-hidden="true"
            focusable="false"
            className={`block h-[13px] w-[15px] shrink-0 ${isLeft ? "translate-x-px -rotate-90" : "translate-y-px"} ${isLight ? "text-gray-200" : "text-gray-700"}`}
          />
        </span>
      )}
      <div
        className={`flex w-full min-w-0 items-center gap-1 rounded-lg ${bodyClassName} ${
          isLight ? "bg-gray-200 text-black" : "bg-gray-700 text-white"
        }`}
      >
        {isLeft && (
          <IcEgg
            aria-hidden="true"
            focusable="false"
            className="size-6 shrink-0"
          />
        )}
        <span
          data-tooltip-text
          className={`min-w-0 whitespace-pre-line [word-break:keep-all] [overflow-wrap:normal] ${textClassName}`}
        >
          {content}
        </span>
      </div>
    </div>
  );
}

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
  display = "triggered",
  fullWidth = false,
  onOpenChange,
  open,
  textAlign = "left",
  triggerLabel = "정보 보기",
  variant = "dark",
}: TooltipProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const [topPosition, setTopPosition] = useState<TopTooltipPosition | null>(
    null,
  );
  const [leftPosition, setLeftPosition] = useState<number | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);
  const tooltipId = useId();
  const isControlled = open !== undefined;
  const isOpen = open ?? internalOpen;
  const isLight = variant === "light";
  const isLeft = variant === "dark-left";
  const isInline = display === "inline";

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
    if (!isOpen || isInline) {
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
  }, [isInline, isOpen, setOpen]);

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
    if (!isOpen || isInline) {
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
  }, [isInline, isLeft, isOpen]);

  useLayoutEffect(() => {
    const bubble = bubbleRef.current;
    const text = bubble?.querySelector("[data-tooltip-text]");
    if (!bubble || !text || !topPosition || isInline || isLeft) return;

    bubble.style.removeProperty("width");
    bubble.style.removeProperty("min-width");
    bubble.style.removeProperty("--tooltip-arrow-left");
    if (window.matchMedia("(min-width: 64rem)").matches) return;

    // First wrap at the available maximum, then hug the longest rendered line.
    bubble.style.minWidth = "0px";
    bubble.style.width = `${topPosition.maxWidth}px`;
    const range = document.createRange();
    range.selectNodeContents(text);
    const lineWidth = Math.max(
      0,
      ...Array.from(range.getClientRects(), (rect) => rect.width),
    );
    const width = Math.min(topPosition.maxWidth, Math.ceil(lineWidth) + 24);
    bubble.style.width = `${width}px`;
    // Keep the tail inside the bubble even when the text is very short.
    const tailCenter = Math.max(
      8,
      Math.min(topPosition.arrowTrackLeft + ARROW_TRACK_HALF_WIDTH, width - 8),
    );
    bubble.style.setProperty(
      "--tooltip-arrow-left",
      `${tailCenter - ARROW_TRACK_HALF_WIDTH}px`,
    );
  }, [content, isInline, isLeft, topPosition]);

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

  if (isInline) {
    if (!isOpen) return null;

    return (
      <TooltipBubble
        aria-live="polite"
        fullWidth={fullWidth}
        className={className}
        content={content}
        role="tooltip"
        textClassName={`typo-body3-r-13 ${textAlign === "center" ? "w-full text-center" : ""}`}
        variant={isLight ? "light" : "dark"}
      />
    );
  }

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
                : "top-[var(--tooltip-top)] left-[var(--tooltip-left)] w-max min-w-[var(--tooltip-min-width)] max-w-[var(--tooltip-max-width)]"
            }`}
            id={tooltipId}
            ref={bubbleRef}
            role="tooltip"
          >
            {isLeft ? (
              <span
                aria-hidden="true"
                className={`absolute left-0 flex size-[15px] items-end ${LEFT_ARROW_POSITION_CLASS[arrowAlign]}`}
              >
                <IcTooltipTail
                  aria-hidden="true"
                  focusable="false"
                  className="block h-[13px] w-[15px] shrink-0 translate-x-px -rotate-90 text-gray-700"
                />
              </span>
            ) : (
              <TooltipBubble
                className="w-full"
                content={content}
                positionedArrow
                variant={isLight ? "light" : "dark"}
              />
            )}

            {isLeft && (
              <TooltipBubble
                className="w-max max-w-[calc(100vw-32px)]"
                content={content}
                showArrow={false}
                variant="dark-left"
              />
            )}
          </div>
        )}
    </div>
  );
}
