"use client";

import { useEffect, useRef } from "react";
import { loadKakaoMap } from "@/lib/kakao";
import createMarkerContent from "./NeighborhoodMarker";
import { mockNeighborhoods } from "@/constants/mockNeighborhoods";
import { useMapStore } from "@/store/map.store";

export default function KakaoMap() {
  const mapRef =
    useRef<HTMLDivElement>(null);

  useEffect(() => {
    const initializeMap =
      async () => {
        await loadKakaoMap();

        if (!mapRef.current) return;

        const center =
          new window.kakao.maps.LatLng(
            37.6267,
            127.0257
          );

        const map =
          new window.kakao.maps.Map(
            mapRef.current,
            {
              center,
              level: 7,
            }
          );

        mockNeighborhoods.forEach(
          (neighborhood) => {
            const position =
              new window.kakao.maps.LatLng(
                neighborhood.lat,
                neighborhood.lng
              );

            const overlay =
              new window.kakao.maps.CustomOverlay({
                position,
                content:
                  createMarkerContent(
                    neighborhood
                  ),
                yAnchor: 1,
              });

            overlay.setMap(map);

            setTimeout(() => {
              const element =
                document.getElementById(
                  `marker-${neighborhood.id}`
                );

              element?.addEventListener(
                "click",
                () => {
                  useMapStore
                    .getState()
                    .openBottomSheet(
                      neighborhood
                    );
                }
              );
            }, 100);
          }
        );
      };

    initializeMap();
  }, []);

  return (
    <div
      ref={mapRef}
      className="w-full h-screen"
    />
  );
}