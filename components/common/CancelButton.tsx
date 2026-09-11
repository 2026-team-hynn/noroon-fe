"use client";

import type { ComponentPropsWithoutRef } from "react";

import IcX from "@/src/assets/icon/ic_x.svg";

interface CancelButtonProps extends Omit<
  ComponentPropsWithoutRef<"button">,
  "children"
> {
  "aria-label"?: string;
}

/**
 * @component CancelButton
 *
 * @param {CancelButtonProps} props - 닫기 버튼에 전달할 속성입니다.
 * @returns {JSX.Element} - 모달과 패널을 닫을 때 사용하는 아이콘 버튼입니다.
 * @example <CancelButton onClick={handleClose} />
 * @note 44px 터치 영역 안에 20px 원형 닫기 아이콘을 표시합니다.
 * @author 송은지
 */
export default function CancelButton({
  "aria-label": ariaLabel = "닫기",
  className = "",
  type = "button",
  ...props
}: CancelButtonProps) {
  return (
    <button
      aria-label={ariaLabel}
      className={`group flex size-11 items-center justify-center p-px ${className}`}
      type={type}
      {...props}
    >
      <span className="flex size-5 items-center justify-center rounded-[10px] bg-gray-300 group-hover:bg-gray-400 group-active:bg-gray-500">
        <IcX
          aria-hidden="true"
          className="size-3 stroke-white"
          focusable="false"
        />
      </span>
    </button>
  );
}
