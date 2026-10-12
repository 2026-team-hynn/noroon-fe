"use client";

import { useState } from "react";
import Input from "@/components/common/Input";
import StationSearchResults from "./StationSearchResults";
import type { StationSearchResult } from "@/src/types/onboarding";

interface StationSearchFieldProps {
  keyword: string;
  results: StationSearchResult[];
  selectedStation: StationSearchResult | null;
  onKeywordChange: (keyword: string) => void;
  onStationSelect: (station: StationSearchResult) => void;
  variant?: "mobile" | "desktop";
}

export default function StationSearchField({
  keyword,
  results,
  selectedStation,
  onKeywordChange,
  onStationSelect,
  variant = "mobile",
}: StationSearchFieldProps) {
  const [isOpen, setIsOpen] = useState(!selectedStation);
  const selectStation = (station: StationSearchResult) => {
    onStationSelect(station);
    setIsOpen(false);
  };
  const changeKeyword = (value: string) => {
    onKeywordChange(value);
    setIsOpen(true);
  };
  const showResults = isOpen && results.length > 0;

  return (
    <div
      className={`grid ${variant === "desktop" ? "gap-6" : "gap-4"} ${showResults ? "" : "pb-2"}`}
    >
      <Input
        className="max-w-none"
        onChange={(event) => changeKeyword(event.target.value)}
        onClear={() => changeKeyword("")}
        onFocus={() => setIsOpen(true)}
        onClick={() => setIsOpen(true)}
        onKeyDown={(event) => {
          if (event.key === "Escape") setIsOpen(false);
          if (event.key !== "Enter" || variant !== "desktop") return;
          if (event.nativeEvent.isComposing || event.keyCode === 229) return;
          event.preventDefault();
          if (isOpen && results.length === 1) selectStation(results[0]);
        }}
        placeholder="수유"
        state={keyword || selectedStation ? "focus" : "default"}
        suffix="역"
        value={
          selectedStation
            ? selectedStation.station_name.replace(/역$/, "")
            : keyword
        }
      />
      {showResults && (
        <StationSearchResults
          key={keyword}
          variant={variant}
          results={results}
          selectedStationId={selectedStation?.station_id}
          onStationSelect={selectStation}
        />
      )}
    </div>
  );
}
