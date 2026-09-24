"use client";

import { useLayoutEffect, useRef } from "react";

import StationTag from "@/components/common/StationTag";
import type { StationSearchResult } from "@/src/types/onboarding";

interface StationSearchResultsProps {
  results: StationSearchResult[];
  variant?: "mobile" | "desktop";
  selectedStationId?: string;
  onStationSelect: (station: StationSearchResult) => void;
}

/** Shared station list with 44px rows and a persistent 4px scroll indicator. */
export default function StationSearchResults({
  results,
  variant = "mobile",
  selectedStationId,
  onStationSelect,
}: StationSearchResultsProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const list = listRef.current;
    const thumb = thumbRef.current;
    if (!viewport || !list || !thumb) return;

    const updateThumb = () => {
      const { clientHeight, scrollHeight, scrollTop } = viewport;
      const range = scrollHeight - clientHeight;
      const hasOverflow = clientHeight > 0 && range > 1;
      viewport.dataset.scrollable = String(hasOverflow);
      thumb.hidden = !hasOverflow;
      if (!hasOverflow) return;

      const height = Math.min(
        clientHeight,
        Math.max(24, (clientHeight * clientHeight) / scrollHeight),
      );
      const progress = Math.max(0, Math.min(1, scrollTop / range));
      thumb.style.height = `${height}px`;
      thumb.style.transform = `translateY(${progress * (clientHeight - height)}px)`;
    };

    const observer = new ResizeObserver(updateThumb);
    observer.observe(viewport);
    observer.observe(list);
    viewport.addEventListener("scroll", updateThumb, { passive: true });
    updateThumb();
    return () => {
      observer.disconnect();
      viewport.removeEventListener("scroll", updateThumb);
    };
  }, []);

  return (
    <div className="relative min-h-0">
      <div
        className={`scrollbar-hidden overflow-y-auto pr-0 data-[scrollable=true]:pr-[14px] ${
          variant === "desktop"
            ? "max-h-[220px]"
            : "-ml-[1.5px] max-h-[132px] pl-[1.5px] transition-[max-height] duration-300 group-data-[sheet-state=long]/bottom-sheet:max-h-[min(352px,calc(100dvh-280px))]"
        }`}
        ref={viewportRef}
      >
        <div className="flex flex-col" ref={listRef}>
          {results.map((station) => (
            <button
              aria-pressed={station.station_id === selectedStationId}
              className={`flex h-11 shrink-0 items-center text-left text-black transition-colors hover:bg-gray-100 hover:[--station-tag-surface:var(--color-gray-100)] ${
                variant === "desktop"
                  ? "rounded-xl px-3 [--station-tag-surface:var(--color-white)]"
                  : "rounded-md [--station-tag-surface:var(--bottom-sheet-bg)]"
              }`}
              key={station.station_id}
              onClick={() => onStationSelect(station)}
              type="button"
            >
              <span
                className={`flex min-w-0 flex-1 items-center gap-2 ${
                  selectedStationId && station.station_id !== selectedStationId
                    ? "opacity-20"
                    : "opacity-100"
                }`}
              >
                <span className="flex shrink-0 -space-x-[2px]">
                  {station.lines.map((line) => (
                    <StationTag
                      key={`${station.station_id}-${line}`}
                      line={line}
                    />
                  ))}
                </span>
                <span className="truncate typo-body1-r-15">
                  {station.station_name}
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>
      {/* Figma places the stroke center 12px after the list's right edge. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 w-[4px] rounded-full bg-gray-200"
        hidden
        ref={thumbRef}
      />
    </div>
  );
}
