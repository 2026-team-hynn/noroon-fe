"use client";

import { useId, useLayoutEffect, useRef, type RefObject } from "react";
import { SCROLLBAR, getScrollbarMetrics } from "./scrollbarMetrics";

interface OverlayScrollbarProps {
  targetRef?: RefObject<HTMLDivElement | null>;
  contentRef?: RefObject<HTMLDivElement | null>;
  orientation?: "vertical" | "horizontal";
  theme: "light" | "dark";
}

/** One draggable overlay shared by document scrolling and internal viewports. */
export default function OverlayScrollbar({
  targetRef,
  contentRef,
  orientation = "vertical",
  theme,
}: OverlayScrollbarProps) {
  const railRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const id = useId();
  const horizontal = orientation === "horizontal";
  const page = !targetRef;

  useLayoutEffect(() => {
    const target =
      targetRef?.current ??
      (page ? (document.scrollingElement as HTMLElement | null) : null);
    const rail = railRef.current;
    const thumb = thumbRef.current;
    if (!target || !rail || !thumb) return;
    const originalId = target.id;
    if (!originalId) target.setAttribute("id", `scroll-viewport-${id}`);
    rail.setAttribute("aria-controls", target.id);
    let hovered = false;
    let focused = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let drag: {
      pointerId: number;
      coordinate: number;
      offset: number;
      behavior: string;
    } | null = null;

    const measure = () => {
      const size = horizontal ? target.clientWidth : target.clientHeight;
      const total = horizontal ? target.scrollWidth : target.scrollHeight;
      const offset = horizontal ? target.scrollLeft : target.scrollTop;
      return {
        size,
        total,
        offset,
        ...getScrollbarMetrics(size, total, offset),
      };
    };
    const locked = () =>
      [target, ...(page ? [document.body] : [])].some((node) =>
        /hidden|clip/.test(
          horizontal
            ? getComputedStyle(node).overflowX
            : getComputedStyle(node).overflowY,
        ),
      );
    const update = () => {
      const { size, total, offset, overflowing, length, position } = measure();
      rail.hidden = !overflowing || locked();
      if (rail.hidden) rail.dataset.visible = "false";
      if (horizontal) {
        rail.style.width = `${size}px`;
        rail.style.left = page ? "0px" : `${target.offsetLeft}px`;
        rail.style.bottom = page
          ? "0px"
          : `${(target.parentElement?.clientHeight ?? 0) - target.offsetTop - target.clientHeight}px`;
        thumb.style.width = `${length}px`;
        thumb.style.transform = `translateX(${position}px)`;
      } else {
        rail.style.height = `${size}px`;
        rail.style.top = page ? "0px" : `${target.offsetTop}px`;
        rail.style.right = page
          ? "0px"
          : `${(target.parentElement?.clientWidth ?? 0) - target.offsetLeft - target.clientWidth}px`;
        thumb.style.height = `${length}px`;
        thumb.style.transform = `translateY(${position}px)`;
      }
      rail.setAttribute("aria-valuemax", String(Math.max(0, total - size)));
      rail.setAttribute(
        "aria-valuenow",
        String(Math.round(Math.max(0, offset))),
      );
      rail.tabIndex = rail.hidden ? -1 : 0;
    };
    const show = () => {
      clearTimeout(timer);
      if (!rail.hidden) rail.dataset.visible = "true";
    };
    const hideLater = () => {
      clearTimeout(timer);
      if (hovered || focused || drag) return;
      timer = setTimeout(() => {
        rail.dataset.visible = "false";
      }, SCROLLBAR.hideDelay);
    };
    const onScroll = () => {
      update();
      show();
      hideLater();
    };
    const enter = () => {
      hovered = true;
      show();
    };
    const leave = () => {
      hovered = false;
      hideLater();
    };
    const focus = () => {
      focused = true;
      show();
    };
    const blur = () => {
      focused = false;
      hideLater();
    };
    const setOffset = (offset: number) => {
      const { total, size } = measure();
      const value = Math.max(0, Math.min(total - size, offset));
      if (horizontal) target.scrollLeft = value;
      else target.scrollTop = value;
      update();
    };
    const coordinate = (event: PointerEvent) =>
      horizontal ? event.clientX : event.clientY;
    const down = (event: PointerEvent) => {
      if (event.button !== 0 || rail.hidden) return;
      event.preventDefault();
      const metrics = measure();
      drag = {
        pointerId: event.pointerId,
        coordinate: coordinate(event),
        offset: metrics.offset,
        behavior: target.style.scrollBehavior,
      };
      target.style.scrollBehavior = "auto";
      rail.dataset.dragging = "true";
      rail.setPointerCapture(event.pointerId);
      show();
      if (event.target !== thumb) {
        const rect = rail.getBoundingClientRect();
        const position =
          coordinate(event) -
          (horizontal ? rect.left : rect.top) -
          metrics.length / 2;
        setOffset(
          (position / Math.max(1, metrics.size - metrics.length)) *
            (metrics.total - metrics.size),
        );
        drag.offset = measure().offset;
      }
    };
    const move = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.pointerId) return;
      const { size, total, length } = measure();
      setOffset(
        drag.offset +
          ((coordinate(event) - drag.coordinate) / Math.max(1, size - length)) *
            (total - size),
      );
    };
    const finish = (event?: PointerEvent) => {
      if (!drag || (event && event.pointerId !== drag.pointerId)) return;
      const previous = drag;
      drag = null;
      target.style.scrollBehavior = previous.behavior;
      rail.dataset.dragging = "false";
      if (rail.hasPointerCapture(previous.pointerId))
        rail.releasePointerCapture(previous.pointerId);
      hideLater();
    };
    const wheel = (event: WheelEvent) => {
      const { size, offset } = measure();
      const multiplier =
        event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? size : 1;
      const delta = horizontal ? event.deltaX || event.deltaY : event.deltaY;
      if (!delta) return;
      event.preventDefault();
      setOffset(offset + delta * multiplier);
      onScroll();
    };
    const keydown = (event: KeyboardEvent) => {
      const { size, total, offset } = measure();
      const steps: Record<string, number> = {
        [horizontal ? "ArrowLeft" : "ArrowUp"]: offset - 40,
        [horizontal ? "ArrowRight" : "ArrowDown"]: offset + 40,
        PageUp: offset - size,
        PageDown: offset + size,
        Home: 0,
        End: total - size,
      };
      if (!(event.key in steps)) return;
      event.preventDefault();
      setOffset(steps[event.key]);
      onScroll();
    };
    const scrollTarget = page ? document : target;
    scrollTarget.addEventListener("scroll", onScroll, { passive: true });
    rail.addEventListener("pointerenter", enter);
    rail.addEventListener("pointerleave", leave);
    rail.addEventListener("focus", focus);
    rail.addEventListener("blur", blur);
    rail.addEventListener("pointerdown", down);
    rail.addEventListener("pointermove", move);
    rail.addEventListener("pointerup", finish);
    rail.addEventListener("pointercancel", finish);
    rail.addEventListener("lostpointercapture", finish);
    rail.addEventListener("keydown", keydown);
    rail.addEventListener("wheel", wheel, { passive: false });
    const resize = new ResizeObserver(update);
    resize.observe(target);
    const content =
      contentRef?.current ?? (page ? document.body : target.firstElementChild);
    if (content) resize.observe(content);
    const mutations = new MutationObserver(update);
    if (content)
      mutations.observe(content, {
        childList: true,
        subtree: true,
        characterData: true,
      });
    const locks = new MutationObserver(update);
    for (const node of [target, ...(page ? [document.body] : [])]) {
      locks.observe(node, {
        attributes: true,
        attributeFilter: ["style", "class"],
      });
    }
    window.addEventListener("resize", update);
    update();
    return () => {
      finish();
      clearTimeout(timer);
      resize.disconnect();
      mutations.disconnect();
      locks.disconnect();
      scrollTarget.removeEventListener("scroll", onScroll);
      rail.removeEventListener("pointerenter", enter);
      rail.removeEventListener("pointerleave", leave);
      rail.removeEventListener("focus", focus);
      rail.removeEventListener("blur", blur);
      rail.removeEventListener("pointerdown", down);
      rail.removeEventListener("pointermove", move);
      rail.removeEventListener("pointerup", finish);
      rail.removeEventListener("pointercancel", finish);
      rail.removeEventListener("lostpointercapture", finish);
      rail.removeEventListener("keydown", keydown);
      rail.removeEventListener("wheel", wheel);
      window.removeEventListener("resize", update);
      if (!originalId && target.id === `scroll-viewport-${id}`)
        target.removeAttribute("id");
    };
  }, [targetRef, contentRef, horizontal, page, id]);

  return (
    <div
      ref={railRef}
      hidden
      role="scrollbar"
      aria-label={horizontal ? "가로 스크롤" : "세로 스크롤"}
      aria-orientation={orientation}
      aria-controls={`scroll-viewport-${id}`}
      aria-valuemin={0}
      aria-valuemax={0}
      aria-valuenow={0}
      tabIndex={-1}
      data-page={page}
      data-orientation={orientation}
      data-theme={theme}
      className={`overlay-scrollbar ${page ? "fixed z-[9999]" : "absolute z-10"}`}
    >
      <div ref={thumbRef} className="overlay-scrollbar-thumb" />
    </div>
  );
}
