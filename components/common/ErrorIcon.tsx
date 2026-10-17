import type { ComponentPropsWithoutRef } from "react";

import QuestionIcon from "@/src/assets/icon/ic_empty_question.svg";
import LightXIcon from "@/src/assets/icon/ic_empty_x_light.svg";
import DarkXIcon from "@/src/assets/icon/ic_housing_empty.svg";

type ErrorIconVariant = "question" | "x-light" | "x-dark";

interface ErrorIconProps extends Omit<ComponentPropsWithoutRef<"span">, "children"> {
  variant?: ErrorIconVariant;
}

const ICONS = {
  question: QuestionIcon,
  "x-light": LightXIcon,
  "x-dark": DarkXIcon,
};

/** Figma ic_error: a 72×90px SVG centered in a 100×100px frame. */
export default function ErrorIcon({
  variant = "question",
  className = "",
  ...props
}: ErrorIconProps) {
  const Icon = ICONS[variant];

  return (
    <span
      aria-hidden="true"
      {...props}
      className={`flex size-[100px] shrink-0 items-center justify-center ${className}`}
    >
      <Icon aria-hidden="true" focusable="false" className="block shrink-0" />
    </span>
  );
}
