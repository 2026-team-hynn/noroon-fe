"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import OverlayScrollbar from "./OverlayScrollbar";

const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

/** Document overlay shares the same hover/drag behavior as internal overlays. */
export default function DocumentScrollbar({
  theme,
}: {
  theme: "light" | "dark";
}) {
  const mounted = useSyncExternalStore(
    subscribe,
    clientSnapshot,
    serverSnapshot,
  );
  useLayoutEffect(() => {
    if (!mounted) return;
    const root = document.documentElement;
    const previous = root.getAttribute("data-document-scrollbar");
    root.setAttribute("data-document-scrollbar", "overlay");
    return () => {
      if (previous === null) root.removeAttribute("data-document-scrollbar");
      else root.setAttribute("data-document-scrollbar", previous);
    };
  }, [mounted]);

  if (!mounted) return null;
  return createPortal(
    <>
      <OverlayScrollbar theme={theme} />
      <OverlayScrollbar theme={theme} orientation="horizontal" />
    </>,
    document.body,
  );
}
