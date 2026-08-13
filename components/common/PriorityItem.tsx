"use client";

import type { CSSProperties, HTMLAttributes } from "react";

import IcReplace from "@/src/assets/icon/ic_replace.svg";
import { COLORS } from "@/src/lib/colors";

type PriorityItemState = "default" | "hover" | "press";

interface PriorityItemProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "children"
> {
  label: string;
  state?: PriorityItemState;
  dragHandleLabel?: string;
}

interface PriorityItemColorTokens {
  backgroundColor: string;
  hoverBackgroundColor: string;
  pressBackgroundColor: string;
  textColor: string;
  iconColor: string;
  hoverIconColor: string;
  pressIconColor: string;
}

type PriorityItemColorStyle = CSSProperties &
  Record<`--priority-item-${string}`, string>;

const ICON_STROKE_WIDTH = 2;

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
 * @function getPriorityItemColorTokens
 *
 * @returns {PriorityItemColorTokens} - priority_item 컴포넌트에서 사용하는 컬러팔레트 토큰입니다.
 * @example getPriorityItemColorTokens()
 * @note 색상값은 src/lib/colors.ts의 COLORS 상수를 기준으로 관리합니다.
 * @author 목소연
 */
function getPriorityItemColorTokens(): PriorityItemColorTokens {
  return {
    backgroundColor: COLORS.gray[100],
    hoverBackgroundColor: COLORS.gray[200],
    pressBackgroundColor: COLORS.pri[50],
    textColor: COLORS.common.black,
    iconColor: COLORS.gray[400],
    hoverIconColor: COLORS.gray[500],
    pressIconColor: COLORS.gray[800],
  };
}

/**
 * @function createPriorityItemColorStyle
 *
 * @param {PriorityItemColorTokens} tokens - priority_item 컬러팔레트 토큰 묶음입니다.
 * @returns {PriorityItemColorStyle} - CSS variable로 변환한 priority_item 색상 스타일입니다.
 * @example createPriorityItemColorStyle(getPriorityItemColorTokens())
 * @note Tailwind arbitrary class가 참조할 CSS variable을 생성합니다.
 * @author 목소연
 */
function createPriorityItemColorStyle(
  tokens: PriorityItemColorTokens,
): PriorityItemColorStyle {
  return {
    "--priority-item-bg": tokens.backgroundColor,
    "--priority-item-hover-bg": tokens.hoverBackgroundColor,
    "--priority-item-press-bg": tokens.pressBackgroundColor,
    "--priority-item-text": tokens.textColor,
    "--priority-item-icon": tokens.iconColor,
    "--priority-item-hover-icon": tokens.hoverIconColor,
    "--priority-item-press-icon": tokens.pressIconColor,
  };
}

/**
 * @component PriorityItem
 *
 * @param {PriorityItemProps} props - 우선순위 항목명, 표시 상태와 div 속성입니다.
 * @returns {JSX.Element} - 사용자 가중치 설정 목록에서 사용하는 드래그 가능한 우선순위 항목입니다.
 * @example <PriorityItem label="교통" draggable />
 * @note 목록 재정렬 로직은 사용하는 페이지나 playground에서 관리합니다.
 * @author 목소연
 */
export default function PriorityItem({
  className,
  dragHandleLabel,
  label,
  state = "default",
  style,
  ...props
}: PriorityItemProps) {
  const priorityItemColorStyle = createPriorityItemColorStyle(
    getPriorityItemColorTokens(),
  );

  return (
    <div
      {...props}
      className={joinClassNames(
        "flex h-11 w-[276px] shrink-0 touch-none cursor-grab select-none items-center justify-between rounded-lg p-2 transition-colors duration-150 active:cursor-grabbing",
        state === "press"
          ? "bg-[var(--priority-item-press-bg)] text-[var(--priority-item-text)]"
          : state === "hover"
            ? "bg-[var(--priority-item-hover-bg)] text-[var(--priority-item-text)]"
            : "bg-[var(--priority-item-bg)] text-[var(--priority-item-text)] hover:bg-[var(--priority-item-hover-bg)] active:bg-[var(--priority-item-press-bg)]",
        className,
      )}
      style={{ ...priorityItemColorStyle, ...style }}
    >
      <span aria-hidden="true" className="size-6 shrink-0 opacity-20" />
      <span className="min-w-0 truncate text-center typo-body1-m-15">
        {label}
      </span>
      <span
        aria-label={dragHandleLabel}
        className={joinClassNames(
          "flex size-6 shrink-0 items-center justify-center",
          state === "press"
            ? "text-[var(--priority-item-press-icon)]"
            : state === "hover"
              ? "text-[var(--priority-item-hover-icon)]"
              : "text-[var(--priority-item-icon)]",
        )}
        role={dragHandleLabel ? "img" : undefined}
      >
        <IcReplace
          aria-hidden="true"
          className="size-6"
          height={24}
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={ICON_STROKE_WIDTH}
          width={24}
        />
      </span>
    </div>
  );
}
