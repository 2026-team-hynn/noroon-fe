"use client";

import type { ComponentPropsWithoutRef } from "react";

import IcArrow from "@/src/assets/icon/ic_arrow.svg";

interface CompareResultChipProps extends Omit<
  ComponentPropsWithoutRef<"button">,
  "children"
> {
  label: string;
  empty?: boolean;
}

/**
 * @component CompareResultChip
 *
 * @param {CompareResultChipProps} props - 비교 지역명과 빈 슬롯 여부입니다.
 * @returns {JSX.Element} - 비교 결과 화면에서 지역을 표시하는 칩입니다.
 * @example <CompareResultChip label="명동" />
 * @note hover와 press는 CSS 상태로, 빈 슬롯은 empty로 표현합니다.
 * @author 송은지
 */
export default function CompareResultChip({
  "aria-label": ariaLabel,
  className = "",
  disabled,
  empty = false,
  label,
  type = "button",
  ...props
}: CompareResultChipProps) {
  return (
    <button
      {...props}
      aria-label={ariaLabel ?? (empty ? `${label} 빈 슬롯` : label)}
      className={`typo-head3-r-18 flex h-11 w-[104px] items-center justify-center gap-1 rounded-3xl ${
        empty
          ? "border border-dashed border-white bg-transparent"
          : "bg-white text-black hover:bg-gray-50 active:bg-gray-100"
      } ${className}`}
      disabled={disabled ?? empty}
      type={type}
    >
      {!empty && (
        <>
          <span>{label}</span>
          <span className="flex size-3 shrink-0 items-center justify-center">
            <IcArrow
              aria-hidden="true"
              className="size-3 stroke-gray-500"
              focusable="false"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.2}
            />
          </span>
        </>
      )}
    </button>
  );
}
