"use client";

import type { ComponentPropsWithoutRef } from "react";

interface ModalTabProps extends Omit<
  ComponentPropsWithoutRef<"button">,
  "aria-selected" | "children"
> {
  label: string;
  selected?: boolean;
}

/**
 * @component ModalTab
 *
 * @param {ModalTabProps} props - 탭의 라벨과 선택 상태입니다.
 * @returns {JSX.Element} - 모달 내부 콘텐츠를 전환하는 텍스트 탭입니다.
 * @example <ModalTab label="내 정보 수정하기" selected />
 * @note 여러 ModalTab을 감싸는 부모 요소에서 tablist 역할을 설정합니다.
 * @author 송은지
 */
export default function ModalTab({
  className = "",
  label,
  selected = false,
  type = "button",
  ...props
}: ModalTabProps) {
  return (
    <button
      {...props}
      aria-selected={selected}
      className={`typo-body1-m-15 flex w-full items-center justify-start rounded-lg px-3 py-2 text-left whitespace-nowrap text-gray-700 ${
        selected
          ? "bg-gray-200"
          : "bg-white hover:bg-gray-100 active:bg-gray-200 focus-visible:bg-gray-200"
      } ${className}`}
      role="tab"
      type={type}
    >
      {label}
    </button>
  );
}
