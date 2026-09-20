"use client";

import type { ComponentPropsWithoutRef } from "react";

import IcCrosshair from "@/src/assets/icon/ic_crosshair.svg";
import IcCrosshairDesktop from "@/src/assets/icon/ic_crosshair_desktop.svg";
import IcUp from "@/src/assets/icon/ic_up.svg";

type FloatingActionButtonVariant = "up" | "location";

interface FloatingActionButtonProps extends Omit<
  ComponentPropsWithoutRef<"button">,
  "children"
> {
  variant?: FloatingActionButtonVariant;
  size?: "s" | "l";
  "aria-label"?: string;
}

const VARIANT_STYLES: Record<FloatingActionButtonVariant, string> = {
  up: "bg-gray-500 hover:bg-gray-400 active:bg-gray-300",
  location: "bg-white hover:bg-gray-50 active:bg-gray-100",
};

const VARIANT_LABELS: Record<FloatingActionButtonVariant, string> = {
  up: "맨 위로 이동",
  location: "현재 위치로 이동",
};

/**
 * @component FloatingActionButton
 *
 * @param {FloatingActionButtonProps} props - 플로팅 액션 버튼에 전달할 속성입니다.
 * @returns {JSX.Element} - 화면 위에 떠 있는 위치 이동용 아이콘 버튼입니다.
 * @example <FloatingActionButton variant="location" onClick={handleMove} />
 * @note 위로 이동과 현재 위치 이동 두 가지 형태를 제공합니다.
 * @author 송은지
 */
export default function FloatingActionButton({
  "aria-label": ariaLabel,
  className = "",
  size = "s",
  type = "button",
  variant = "up",
  ...props
}: FloatingActionButtonProps) {
  const Icon =
    variant === "up" ? IcUp : size === "l" ? IcCrosshairDesktop : IcCrosshair;
  const iconColor = variant === "up" ? "stroke-white" : "stroke-black";

  return (
    <button
      aria-label={ariaLabel ?? VARIANT_LABELS[variant]}
      className={`flex shrink-0 items-center justify-center ${size === "l" ? "size-[52px]" : "size-11"} ${className}`}
      type={type}
      {...props}
    >
      <span
        className={`flex ${size === "l" ? "size-12" : "size-10"} items-center justify-center rounded-full shadow-[2px_4px_4px_rgb(0_0_0/10%)] ${VARIANT_STYLES[variant]}`}
      >
        <Icon
          aria-hidden="true"
          className={`${size === "l" && variant === "location" ? "size-[26px]" : "size-6"} ${iconColor}`}
          focusable="false"
        />
      </span>
    </button>
  );
}
