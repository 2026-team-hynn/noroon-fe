"use client";

import ScrollArea from "@/components/common/ScrollArea";
import StationTag from "@/components/common/StationTag";
import type { StationSearchResult } from "@/src/types/onboarding";

interface StationSearchResultsProps {
  results: StationSearchResult[];
  variant?: "mobile" | "desktop";
  selectedStationId?: string;
  onStationSelect: (station: StationSearchResult) => void;
}

/** Shared station list with 44px rows and a reserved 4px scroll indicator. */
export default function StationSearchResults({
  results,
  variant = "mobile",
  selectedStationId,
  onStationSelect,
}: StationSearchResultsProps) {
  return (
    <ScrollArea
      variant="reserved"
      contentClassName="flex flex-col"
      viewportClassName={
        variant === "desktop"
          ? "max-h-[220px]"
          : "-ml-[1.5px] max-h-[132px] pl-[1.5px] transition-[max-height] duration-300 group-data-[sheet-state=long]/bottom-sheet:max-h-[min(352px,calc(100dvh-280px))]"
      }
    >
      {results.map((station) => (
        <button
          aria-pressed={station.station_id === selectedStationId}
          className={`flex h-11 shrink-0 items-center text-left text-black transition-colors ${
            variant === "desktop"
              ? "rounded px-3 [--station-tag-surface:var(--color-white)] hover:bg-gray-50 hover:[--station-tag-surface:var(--color-gray-50)] active:bg-gray-100 active:[--station-tag-surface:var(--color-gray-100)]"
              : "rounded-md [--station-tag-surface:var(--bottom-sheet-bg)] hover:bg-gray-100 hover:[--station-tag-surface:var(--color-gray-100)]"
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
                <StationTag key={`${station.station_id}-${line}`} line={line} />
              ))}
            </span>
            <span className="truncate typo-body1-r-15">
              {station.station_name}
            </span>
          </span>
        </button>
      ))}
    </ScrollArea>
  );
}
