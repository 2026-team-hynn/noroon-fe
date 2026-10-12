"use client";

import { useEffect, useState } from "react";
import { searchStations } from "@/src/lib/onboarding";
import type { StationSearchResult } from "@/src/types/onboarding";

/** Only expose results that belong to the current query, including during loading. */
export default function useStationSearch(keyword: string) {
  const [response, setResponse] = useState<{
    keyword: string;
    stations: StationSearchResult[];
  } | null>(null);

  useEffect(() => {
    let active = true;
    searchStations({ keyword }).then(
      ({ stations }) => {
        if (active) setResponse({ keyword, stations });
      },
      () => {
        if (active) setResponse({ keyword, stations: [] });
      },
    );
    return () => {
      active = false;
    };
  }, [keyword]);

  return response?.keyword === keyword ? response.stations : [];
}
