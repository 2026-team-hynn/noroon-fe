"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import CompareBar, {
  type CompareBarItem,
} from "@/components/common/CompareBar";
import { DESKTOP_SIDE_PANEL_WIDTH } from "@/src/lib/map-layout";
import FloatingActionButton from "@/components/common/FloatingActionButton";

interface DesktopMapControlsProps {
  compareItems: readonly CompareBarItem[];
  isSidePanelOpen: boolean;
  onCompareClick: () => void;
  onRemoveCompareItem: (id: string) => void;
  onCurrentLocationClick: () => void;
  compareNotice?: ReactNode;
}

/** Shared desktop map controls; the host map uses data-toast-map-area. */
export default function DesktopMapControls({
  compareItems,
  isSidePanelOpen,
  onCompareClick,
  onRemoveCompareItem,
  onCurrentLocationClick,
  compareNotice,
}: DesktopMapControlsProps) {
  const compareBarRef = useRef<HTMLDivElement>(null);
  const locationFabRef = useRef<HTMLDivElement>(null);
  const [isLocationFabRaised, setIsLocationFabRaised] = useState(false);
  const hasCompareItems = compareItems.length > 0;

  useLayoutEffect(() => {
    const compareBarContainer = compareBarRef.current;
    const compareBar = compareBarContainer?.querySelector<HTMLElement>(
      "[data-map-compare-bar]",
    );
    const fab = locationFabRef.current?.querySelector("button");
    const container = compareBarContainer?.closest<HTMLElement>(
      "[data-toast-map-area]",
    );
    const sidePanel = container?.querySelector<HTMLElement>(
      "[data-map-side-panel]",
    );
    if (!compareBar || !fab || !container) {
      setIsLocationFabRaised(false);
      return;
    }

    const updatePosition = () => {
      // Use layout widths from the visible controls, independent of their
      // current alignment and viewport scaling.
      const mapWidth = container.clientWidth - (sidePanel?.offsetWidth ?? 0);
      const centeredGap =
        (mapWidth - compareBar.offsetWidth) / 2 - 20 - fab.offsetWidth;
      setIsLocationFabRaised(hasCompareItems && centeredGap <= 10);
    };
    const observer = new ResizeObserver(updatePosition);
    observer.observe(container);
    observer.observe(compareBar);
    observer.observe(fab);
    if (sidePanel) observer.observe(sidePanel);
    window.addEventListener("resize", updatePosition);
    updatePosition();

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updatePosition);
    };
  }, [hasCompareItems, isSidePanelOpen]);

  return (
    <>
      <div
        ref={locationFabRef}
        className={`absolute right-5 z-30 ${isLocationFabRaised ? "bottom-20" : "bottom-5"}`}
      >
        <FloatingActionButton
          onClick={onCurrentLocationClick}
          size="l"
          variant="location"
        />
      </div>

      <div
        ref={compareBarRef}
        className={`absolute bottom-5 z-30 w-max max-w-[calc(100%-40px)] ${
          isLocationFabRaised
            ? "right-5"
            : "-translate-x-1/2 transition-[left] duration-300 ease-out"
        }`}
        style={{
          left: isLocationFabRaised
            ? undefined
            : `calc(50% + ${isSidePanelOpen ? DESKTOP_SIDE_PANEL_WIDTH / 2 : 0}px)`,
        }}
      >
        {compareNotice}
        <CompareBar
          data-map-compare-bar
          className="max-w-none"
          items={compareItems}
          onCompareClick={onCompareClick}
          onRemoveItem={onRemoveCompareItem}
        />
      </div>
    </>
  );
}
