"use client";

import {
  useId,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type ReactNode,
} from "react";

import { DESKTOP_SIDE_PANEL_WIDTH } from "@/src/lib/map-layout";

import IcNext from "@/src/assets/icon/ic_next.svg";

interface SidePanelProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  children: ReactNode;
  open: boolean;
  onOpenChange?: (open: boolean) => void;
  contentClassName?: string;
  surfaceClassName?: string;
  toggleClassName?: string;
}

/**
 * @component SidePanel
 *
 * @param {SidePanelProps} props - 패널 콘텐츠, 열림 상태와 전환 동작입니다.
 * @returns {JSX.Element} - MenuBar와 페이지 콘텐츠 사이에서 열고 닫는 패널입니다.
 * @example
 * <SidePanel open={open} onOpenChange={setOpen}>
 *   <PageContent />
 * </SidePanel>
 * @note 페이지마다 내부 콘텐츠가 달라지므로 공통 레이아웃만 담당합니다.
 * @author 목소연
 */
export default function SidePanel({
  children,
  className = "",
  contentClassName = "",
  onOpenChange,
  open,
  surfaceClassName = "",
  toggleClassName = "",
  style,
  ...props
}: SidePanelProps) {
  const panelContentId = useId();

  return (
    <aside
      data-map-side-panel
      {...props}
      className={`relative h-full shrink-0 drop-shadow-[2px_0_1px_rgb(0_0_0/10%)] transition-[width] duration-300 ease-out motion-reduce:transition-none ${className}`}
      style={{ width: open ? DESKTOP_SIDE_PANEL_WIDTH : 0, ...style }}
    >
      <div
        aria-hidden={!open}
        className={`h-full overflow-hidden bg-white ${
          open ? "" : "pointer-events-none"
        } ${surfaceClassName}`}
        id={panelContentId}
        inert={!open}
      >
        <div
          className={`flex h-full flex-col transition-transform duration-300 ease-out motion-reduce:transition-none ${
            open ? "translate-x-0" : "-translate-x-full"
          } ${contentClassName}`}
          style={{ width: DESKTOP_SIDE_PANEL_WIDTH }}
        >
          {children}
        </div>
      </div>

      {/* Keep the shared shadow continuous along the menu edge when collapsed. */}
      {!open && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-px bg-gray-100"
        />
      )}

      <SidePanelToggle
        aria-controls={panelContentId}
        aria-expanded={open}
        className={`absolute top-1/2 right-0 translate-x-full -translate-y-1/2 ${open ? toggleClassName : ""}`}
        onToggle={() => onOpenChange?.(!open)}
        open={open}
      />
    </aside>
  );
}

interface SidePanelToggleProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "children"
> {
  open: boolean;
  onToggle?: () => void;
}

function SidePanelToggle({
  className = "",
  onToggle,
  open,
  type = "button",
  ...props
}: SidePanelToggleProps) {
  return (
    <button
      {...props}
      aria-label={open ? "사이드 패널 닫기" : "사이드 패널 열기"}
      className={`flex h-20 w-5 items-center justify-center rounded-r-lg text-gray-700 ${
        open
          ? "bg-white hover:bg-gray-100 active:bg-gray-200"
          : "bg-gray-100 hover:bg-gray-200 active:bg-gray-300"
      } ${className}`}
      onClick={onToggle}
      type={type}
    >
      <IcNext
        aria-hidden="true"
        className={`size-4 stroke-current transition-transform ${
          open ? "rotate-180" : ""
        }`}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.2}
      />
    </button>
  );
}
