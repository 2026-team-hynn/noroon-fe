"use client";

import {
  useLayoutEffect,
  useRef,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";

import { createPortal } from "react-dom";

import IcToastSuccess from "@/src/assets/icon/ic_toast_success.svg";

import styles from "./Toast.module.css";

// 180ms entrance, 3s fully visible, then 140ms exit.
export const TOAST_DURATION_MS = 3320;

interface ToastProps extends ComponentPropsWithoutRef<"div"> {
  message: string;
  icon?: ReactNode;
  viewportBottom?: number;
  viewportCenterX?: number;
}

export default function Toast({
  message,
  icon,
  className = "",
  viewportBottom,
  viewportCenterX,
  ...props
}: ToastProps) {
  const anchorRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    let frame = 0;
    const updatePosition = () => {
      const anchor = anchorRef.current;
      const layer = layerRef.current;
      const content = contentRef.current;
      if (!anchor || !layer || !content) return;
      anchor.style.width = `${content.offsetWidth}px`;
      if (viewportBottom !== undefined) {
        layer.style.left = `${(viewportCenterX ?? window.innerWidth / 2) - content.offsetWidth / 2}px`;
        layer.style.top = `${window.innerHeight - viewportBottom - content.offsetHeight}px`;
      } else {
        const rect = anchor.getBoundingClientRect();
        layer.style.left = `${rect.left}px`;
        layer.style.top = `${rect.top}px`;
      }
      frame = requestAnimationFrame(updatePosition);
    };
    updatePosition();
    return () => cancelAnimationFrame(frame);
  }, [viewportBottom, viewportCenterX]);

  return (
    <>
      <div
        aria-hidden="true"
        ref={anchorRef}
        className={`pointer-events-none h-11 w-max ${viewportBottom !== undefined ? "fixed invisible" : ""} ${className}`}
      />
      {typeof document !== "undefined" &&
        createPortal(
          // Equal layers share DOM order: the most recently mounted toast paints last.
          <div ref={layerRef} className="pointer-events-none fixed z-[60]">
            <div
              {...props}
              ref={contentRef}
              role="status"
              className={`flex h-11 w-max items-center justify-center gap-1 rounded-xl bg-white px-5 text-gray-700 shadow-[0_0_10px_rgb(0_0_0/10%)] typo-body1-m-15 ${styles.toast}`}
            >
              {icon ?? (
                <IcToastSuccess aria-hidden="true" className="shrink-0" />
              )}
              <span className="whitespace-nowrap">{message}</span>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
