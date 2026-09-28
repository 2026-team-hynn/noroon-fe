"use client";

import { useEffect, useState, type MouseEventHandler } from "react";

import Image from "next/image";

import { getMapRegionBoundary } from "@/src/lib/regions";
import type { MapBoundary } from "@/src/types/region";

import {
  StaticRegionMapVisual,
  type StaticRegionMapRegion,
} from "./StaticRegionMap";

interface RegionCardMapPreviewProps {
  className?: string;
  imageAlt?: string;
  imageClassName?: string;
  imageSrc?: string;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  region?: StaticRegionMapRegion;
  showRegionLabel?: boolean;
}

/**
 * @component RegionCardMapPreview
 *
 * @param {RegionCardMapPreviewProps} props - 지역 카드의 지도 썸네일 표시 정보입니다.
 * @returns {JSX.Element} - 정적 지도와 polygon 또는 기존 이미지 썸네일을 표시하는 버튼입니다.
 * @example <RegionCardMapPreview region={{ region_code: "1174010700", region_name: "암사동" }} />
 * @note regionCode가 있으면 지도 경계 조회 구조를 통해 polygon을 표시합니다.
 * @author 목소연
 */
export default function RegionCardMapPreview({
  className = "",
  imageAlt = "지역 지도",
  imageClassName = "h-full w-full object-cover",
  imageSrc,
  onClick,
  region,
  showRegionLabel = true,
}: RegionCardMapPreviewProps) {
  const [boundary, setBoundary] = useState<MapBoundary | null>(null);

  useEffect(() => {
    let isMounted = true;

    if (!region?.region_code) {
      return;
    }

    getMapRegionBoundary({
      include_score: true,
      region_code: region.region_code,
    })
      .then((nextBoundary) => {
        if (isMounted) {
          setBoundary(nextBoundary);
        }
      })
      .catch(() => {
        if (isMounted) {
          setBoundary(null);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [region?.region_code]);

  return (
    <button
      aria-label={`${region?.region_name ?? imageAlt} 지도 보기`}
      className={`group relative cursor-pointer overflow-hidden rounded-lg bg-gray-200 transition-[filter] duration-150 hover:brightness-95 active:brightness-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pri-500 ${className}`}
      onClick={onClick}
      type="button"
    >
      {region ? (
        <StaticRegionMapVisual
          boundary={boundary}
          showRegionLabel={showRegionLabel}
          labelClassName="typo-caption1-m-11"
          region={region}
        />
      ) : (
        imageSrc && (
          <Image
            alt={imageAlt}
            className={imageClassName}
            height={859}
            src={imageSrc}
            width={394}
          />
        )
      )}
    </button>
  );
}
