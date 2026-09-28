"use client";

import type { ComponentPropsWithoutRef } from "react";

import IcBack from "@/src/assets/icon/ic_back.svg";

type BackButtonProps = Omit<ComponentPropsWithoutRef<"button">, "children">;

/** Shared mobile back button: 36 × 44 touch area, Figma 24px / 2px icon. */
export default function BackButton({
  "aria-label": ariaLabel = "뒤로가기",
  className = "",
  type = "button",
  ...props
}: BackButtonProps) {
  return (
    <button
      {...props}
      aria-label={ariaLabel}
      className={`flex h-11 w-9 shrink-0 items-center justify-center transition-colors ${className}`}
      type={type}
    >
      <IcBack
        aria-hidden="true"
        focusable="false"
        className="shrink-0 [&_path]:stroke-current"
      />
    </button>
  );
}
