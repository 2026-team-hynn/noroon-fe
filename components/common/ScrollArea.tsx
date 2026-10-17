"use client";

import { useLayoutEffect, useRef, type HTMLAttributes, type Ref } from "react";
import Scrollbar from "./Scrollbar";
import OverlayScrollbar from "./OverlayScrollbar";
import {
  SCROLLBAR,
  getScrollbarMetrics,
  type ScrollbarVariant,
} from "./scrollbarMetrics";

interface ScrollAreaProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>;
  orientation?: "vertical" | "horizontal";
  viewportClassName?: string;
  contentClassName?: string;
  theme?: "light" | "dark";
  variant?: ScrollbarVariant;
  showScrollbar?: boolean;
}

/** Reserved indicator or interactive overlay; native wheel/touch scrolling is retained. */
export default function ScrollArea({
  children,
  className = "",
  contentClassName = "",
  viewportClassName = "",
  orientation = "vertical",
  theme = "light",
  variant = "reserved",
  showScrollbar = true,
  ref,
  onScroll,
  ...props
}: ScrollAreaProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const horizontal = orientation === "horizontal";

  useLayoutEffect(() => {
    if (variant !== "reserved") return;
    const container = containerRef.current;
    const viewport = viewportRef.current;
    const content = contentRef.current;
    const thumb = thumbRef.current;
    if (!container || !viewport || !content || !thumb) return;

    thumb.style.opacity = "1";

    const update = () => {
      const size = horizontal ? viewport.clientWidth : viewport.clientHeight;
      const total = horizontal ? viewport.scrollWidth : viewport.scrollHeight;
      const offset = horizontal ? viewport.scrollLeft : viewport.scrollTop;
      const { overflowing, length, position } = getScrollbarMetrics(
        size,
        total,
        offset,
      );
      viewport.dataset.scrollable = String(overflowing);
      thumb.hidden = !overflowing || !showScrollbar;
      if (overflowing) thumb.style.opacity = "1";
      if (!overflowing || !showScrollbar) {
        thumb.style.opacity = "0";
        return;
      }

      thumb.style.width = horizontal
        ? `${length}px`
        : `${SCROLLBAR.thickness}px`;
      thumb.style.height = horizontal
        ? `${SCROLLBAR.thickness}px`
        : `${length}px`;
      thumb.style.top = horizontal ? "auto" : `${viewport.offsetTop}px`;
      thumb.style.left = horizontal ? `${viewport.offsetLeft}px` : "auto";
      thumb.style.right = horizontal
        ? "auto"
        : `${container.clientWidth - viewport.offsetLeft - viewport.clientWidth}px`;
      thumb.style.bottom = horizontal
        ? `${container.clientHeight - viewport.offsetTop - viewport.clientHeight}px`
        : "auto";
      thumb.style.transform = horizontal
        ? `translateX(${position}px)`
        : `translateY(${position}px)`;
    };

    const observer = new ResizeObserver(update);
    observer.observe(viewport);
    observer.observe(content);
    // List items may grow after fonts, images, or asynchronous data arrive.
    const mutations = new MutationObserver(update);
    mutations.observe(content, {
      childList: true,
      subtree: true,
      characterData: true,
    });
    viewport.addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      observer.disconnect();
      mutations.disconnect();
      viewport.removeEventListener("scroll", update);
    };
  }, [horizontal, showScrollbar, variant]);

  return (
    <div
      ref={containerRef}
      data-custom-scroll-area="true"
      className={`relative flex min-h-0 min-w-0 flex-col ${className}`}
    >
      <div
        {...props}
        className={`scrollbar-hidden min-h-0 min-w-0 flex-auto ${horizontal ? "overflow-x-auto overflow-y-hidden" : "overflow-y-auto"} ${viewportClassName}`}
        onScroll={onScroll}
        ref={(node) => {
          viewportRef.current = node;
          if (typeof ref === "function") return ref(node);
          if (ref) ref.current = node;
        }}
      >
        <div
          className={contentClassName}
          ref={contentRef}
          style={
            variant === "reserved" && showScrollbar
              ? {
                  paddingRight: horizontal ? undefined : SCROLLBAR.gutter,
                  paddingBottom: horizontal ? SCROLLBAR.gutter : undefined,
                }
              : undefined
          }
        >
          {children}
        </div>
      </div>
      {variant === "overlay" && showScrollbar && (
        <OverlayScrollbar
          targetRef={viewportRef}
          contentRef={contentRef}
          orientation={orientation}
          theme={theme}
        />
      )}
      {variant === "reserved" && (
        <Scrollbar ref={thumbRef} theme={theme} variant="reserved" />
      )}
    </div>
  );
}
