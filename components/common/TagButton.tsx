"use client";

import type { ComponentPropsWithoutRef, ReactNode } from "react";

type TagButtonSize = "s" | "l" | "xl_v1" | "xl_v2";
type TagButtonState = "on" | "off" | "hover" | "press";

interface TagButtonProps extends Omit<
  ComponentPropsWithoutRef<"button">,
  "children"
> {
  label: string;
  selected?: boolean;
  leftIcon?: ReactNode;
  size?: TagButtonSize;
  state?: TagButtonState;
  appearance?: "default" | "filled";
}

const SIZE_CLASS: Record<TagButtonSize, string> = {
  s: "h-7 px-2 py-1",
  l: "h-8 px-3 py-2",
  xl_v1: "px-3 py-1.5",
  xl_v2: "px-3 py-1.5",
};

const COLOR_CLASS: Record<
  TagButtonSize,
  Partial<Record<TagButtonState, string>>
> = {
  s: {
    on: "bg-gray-500 text-white hover:bg-gray-600 active:bg-gray-700",
    off: "bg-gray-100 text-black hover:bg-gray-200 active:bg-gray-300",
    hover: "bg-gray-600 text-white",
    press: "bg-gray-700 text-white",
  },
  l: {
    on: "bg-white text-black",
    off: "bg-gray-600 text-white hover:bg-gray-700 active:bg-gray-800",
    hover: "bg-gray-700 text-white",
    press: "bg-gray-800 text-white",
  },
  xl_v1: {
    on: "bg-gray-500 text-white hover:bg-gray-600 active:bg-gray-700",
    hover: "bg-gray-600 text-white",
    press: "bg-gray-700 text-white",
  },
  xl_v2: {
    on: "bg-white text-gray-500 hover:bg-gray-100 active:bg-gray-200",
    hover: "bg-gray-100 text-gray-500",
    press: "bg-gray-200 text-gray-500",
  },
};

const FILLED_COLOR_CLASS: Record<TagButtonState, string> = {
  on: "bg-gray-600 text-white hover:bg-gray-700 active:bg-gray-800",
  off: "bg-gray-100 text-black hover:bg-gray-200 active:bg-gray-300",
  hover: "bg-gray-700 text-white",
  press: "bg-gray-800 text-white",
};

function getColorClass(size: TagButtonSize, state: TagButtonState): string {
  return COLOR_CLASS[size][state] ?? COLOR_CLASS[size].on!;
}

/**
 * @component TagButton
 *
 * @param {TagButtonProps} props - 태그명, 크기와 표시 상태입니다.
 * @returns {JSX.Element} - 조건과 카테고리를 선택할 때 사용하는 태그 버튼입니다.
 * @example <TagButton label="연립다세대" size="l" state="on" />
 * @note Figma에 정의되지 않은 size/state 조합은 해당 크기의 on으로 표시합니다.
 * @author 목소연
 */
export default function TagButton({
  className = "",
  label,
  size = "l",
  state = "on",
  appearance = "default",
  selected = false,
  leftIcon,
  type = "button",
  ...props
}: TagButtonProps) {
  const borderClass = size === "xl_v2"
    ? selected ? "border-[1.5px]" : "border"
    : "";
  const colorClass = selected
    ? "border-pri-300 bg-white text-black hover:bg-gray-100 active:bg-gray-200"
    : `${size === "xl_v2" ? "border-gray-500" : ""} ${appearance === "filled" ? FILLED_COLOR_CLASS[state] : getColorClass(size, state)}`;

  return (
    <button
      {...props}
      className={`flex h-11 items-center justify-center ${className}`}
      type={type}
    >
      <span
        className={`typo-body1-r-15 flex items-center justify-center rounded-[44px] whitespace-nowrap ${SIZE_CLASS[size]} ${borderClass} ${colorClass}`}
      >
        {leftIcon}
        {label}
      </span>
    </button>
  );
}
