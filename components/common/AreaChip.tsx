"use client";

import type { ComponentPropsWithoutRef } from "react";

interface AreaChipProps extends Omit<
  ComponentPropsWithoutRef<"button">,
  "aria-pressed" | "children"
> {
  label: string;
  selected?: boolean;
}

/**
 * @component AreaChip
 *
 * @param {AreaChipProps} props - 지역명과 선택 상태입니다.
 * @returns {JSX.Element} - 지도와 지역 목록에서 사용하는 선택형 지역 칩입니다.
 * @example <AreaChip label="암사동" selected />
 * @note hover와 press는 CSS 상태로, 선택 여부는 selected로 표현합니다.
 * @author 송은지
 */
export default function AreaChip({
  className = "",
  label,
  selected = false,
  type = "button",
  ...props
}: AreaChipProps) {
  return (
    <button
      {...props}
      aria-pressed={selected}
      className={`group flex h-11 items-center justify-center ${className}`}
      type={type}
    >
      <span
        className={`typo-body3-m-13 flex h-8 items-center justify-center rounded-[20px] px-3 py-2 whitespace-nowrap text-white ${
          selected
            ? "bg-pri-800"
            : "bg-gray-600 group-hover:bg-gray-700 group-active:bg-gray-800"
        }`}
      >
        {label}
      </span>
    </button>
  );
}
