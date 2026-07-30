"use client";

import type { ComponentPropsWithoutRef } from "react";

import IcInfoDark from "@/src/assets/icon/ic_info_dark.svg";

interface InfoButtonProps extends Omit<
  ComponentPropsWithoutRef<"button">,
  "children"
> {
  "aria-label"?: string;
}

/**
 * @component InfoButton
 *
 * @param {InfoButtonProps} props - 정보 버튼에 전달할 속성입니다.
 * @returns {JSX.Element} - 툴팁과 추가 정보를 표시할 때 사용하는 아이콘 버튼입니다.
 * @example <InfoButton onClick={handleOpen} />
 * @note 44px 터치 영역 안에 20px 정보 아이콘을 표시합니다.
 * @author 송은지
 */
export default function InfoButton({
  "aria-label": ariaLabel = "정보 보기",
  className = "",
  type = "button",
  ...props
}: InfoButtonProps) {
  return (
    <button
      aria-label={ariaLabel}
      className={`group flex size-11 items-center justify-center ${className}`}
      type={type}
      {...props}
    >
      <IcInfoDark
        aria-hidden="true"
        className="size-5 group-hover:[&>path:first-child]:fill-gray-500 group-hover:[&>path:not(:first-child)]:stroke-gray-200 group-active:[&>path:first-child]:fill-gray-400 group-active:[&>path:not(:first-child)]:stroke-gray-200"
        focusable="false"
      />
    </button>
  );
}
