import type { Ref } from "react";
import type { ScrollbarVariant } from "./scrollbarMetrics";

interface ScrollbarProps {
  ref?: Ref<HTMLDivElement>;
  variant: ScrollbarVariant;
  theme: "light" | "dark";
  document?: boolean;
}

/** Shared visual indicator. The scroll viewport retains native input behavior. */
export default function Scrollbar({
  ref,
  variant,
  theme,
  document = false,
}: ScrollbarProps) {
  return (
    <div
      aria-hidden="true"
      hidden
      ref={ref}
      data-scrollbar={variant}
      className={`pointer-events-none rounded-full ${document ? "fixed z-[9999]" : "absolute z-10"} ${theme === "dark" ? "bg-gray-600" : "bg-gray-200"} ${variant === "overlay" ? "opacity-0 transition-opacity duration-200 motion-reduce:transition-none" : ""}`}
    />
  );
}
