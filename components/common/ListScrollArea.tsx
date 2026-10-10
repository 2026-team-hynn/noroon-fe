"use client";

import { useLayoutEffect, useRef, type HTMLAttributes, type Ref } from "react";

interface ListScrollAreaProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>;
  orientation?: "vertical" | "horizontal";
  viewportClassName?: string;
  contentClassName?: string;
  reserveScrollbarSpace?: boolean;
  showScrollbar?: boolean;
}

const SCROLLBAR_THICKNESS = 4;
const SCROLLBAR_GAP = 10;
const MIN_THUMB_LENGTH = 24;
const SCROLLBAR_SPACE = `${SCROLLBAR_THICKNESS + SCROLLBAR_GAP}px`;

/** Persistent 4px indicator; reserves a 10px content gap only on overflow. */
export default function ListScrollArea({
  children,
  className = "",
  contentClassName = "",
  viewportClassName = "",
  orientation = "vertical",
  reserveScrollbarSpace = true,
  showScrollbar = true,
  ref,
  onScroll,
  ...props
}: ListScrollAreaProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const horizontal = orientation === "horizontal";

  useLayoutEffect(() => {
    const container = containerRef.current;
    const viewport = viewportRef.current;
    const content = contentRef.current;
    const thumb = thumbRef.current;
    if (!container || !viewport || !content || !thumb) return;

    const update = () => {
      const size = horizontal ? viewport.clientWidth : viewport.clientHeight;
      const total = horizontal ? viewport.scrollWidth : viewport.scrollHeight;
      const offset = horizontal ? viewport.scrollLeft : viewport.scrollTop;
      const range = total - size;
      const overflowing = size > 0 && range > 1;
      viewport.dataset.scrollable = String(overflowing);
      content.style.paddingRight =
        !horizontal && overflowing && reserveScrollbarSpace ? SCROLLBAR_SPACE : "";
      content.style.paddingBottom =
        horizontal && overflowing && reserveScrollbarSpace ? SCROLLBAR_SPACE : "";
      thumb.hidden = !overflowing || !showScrollbar;
      if (!overflowing) return;

      const length = Math.min(
        size,
        Math.max(MIN_THUMB_LENGTH, (size * size) / total),
      );
      const position =
        Math.max(0, Math.min(1, offset / range)) * (size - length);
      thumb.style.width = horizontal
        ? `${length}px`
        : `${SCROLLBAR_THICKNESS}px`;
      thumb.style.height = horizontal
        ? `${SCROLLBAR_THICKNESS}px`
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
  }, [horizontal, reserveScrollbarSpace, showScrollbar]);

  return (
    <div
      ref={containerRef}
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
        <div className={contentClassName} ref={contentRef}>
          {children}
        </div>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute rounded-full bg-gray-200"
        hidden
        ref={thumbRef}
      />
    </div>
  );
}
