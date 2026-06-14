"use client";

import { Neighborhood } from "@/constants/mockNeighborhoods";

interface Props {
  neighborhood: Neighborhood;
}

export default function createMarkerContent(
  neighborhood: Neighborhood
) {
  return `
    <div
      id="marker-${neighborhood.id}"
      style="
        background:white;
        border-radius:16px;
        padding:10px 14px;
        box-shadow:0 4px 12px rgba(0,0,0,.15);
        cursor:pointer;
      "
    >
      <div>${neighborhood.name}</div>
      <div
        style="
          font-size:18px;
          font-weight:700;
          color:#4f46e5;
        "
      >
        ${neighborhood.score}점
      </div>
    </div>
  `;
}