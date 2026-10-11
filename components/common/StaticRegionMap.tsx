"use client";

import { useState } from "react";

import { COLORS } from "@/src/lib/colors";
import { ROUTES } from "@/src/lib/routes";
import type {
  MapBoundary,
  RegionCoordinate,
  RegionDetailResponse,
} from "@/src/types/region";

export interface StaticRegionMapRegion {
  region_code: string;
  region_name: string;
  center_lat?: number;
  center_lng?: number;
}

interface StaticRegionMapProps {
  boundary: MapBoundary | null;
  showRegionLabel?: boolean;
  className?: string;
  region: StaticRegionMapRegion | RegionDetailResponse;
}

interface StaticRegionMapVisualProps extends StaticRegionMapProps {
  labelClassName?: string;
}

interface ProjectedPoint {
  x: number;
  y: number;
}

interface PolygonViewBox {
  height: number;
  minX: number;
  minY: number;
  width: number;
}

const STATIC_MAP_WIDTH = 680;
const STATIC_MAP_HEIGHT = 512;
const STATIC_MAP_LEVEL = 15;
const POLYGON_PADDING = 16;

/**
 * @component StaticRegionMap
 *
 * @param {StaticRegionMapProps} props - 지역 정보와 법정동 경계입니다.
 * @returns {JSX.Element} - 정적 네이버 지도 위에 선택 지역 polygon을 표시하는 링크형 지도입니다.
 * @example <StaticRegionMap boundary={boundary} region={regionDetail} />
 * @note 클릭 시 /home으로 이동해 해당 지역을 선택 상태로 표시합니다.
 * @author 목소연
 */
export default function StaticRegionMap({
  boundary,
  className = "",
  region,
  showRegionLabel = true,
}: StaticRegionMapProps) {
  const homeHref = `${ROUTES.home}?region=${region.region_code}&focus=region`;

  return (
    <a
      aria-label={`${region.region_name} 지도에서 보기`}
      className={`group block h-full w-full ${className}`}
      href={homeHref}
    >
      <StaticRegionMapVisual
        boundary={boundary}
        region={region}
        showRegionLabel={showRegionLabel}
      />
    </a>
  );
}

/**
 * @component StaticRegionMapVisual
 *
 * @param {StaticRegionMapVisualProps} props - 지도 이미지와 polygon만 렌더링할 지역 정보입니다.
 * @returns {JSX.Element} - 링크나 버튼 없이 재사용 가능한 정적 지도 비주얼입니다.
 * @example <StaticRegionMapVisual boundary={boundary} region={region} showRegionLabel={showRegionLabel} />
 * @note 카드나 상세 페이지에서 동일한 지도 썸네일 표현을 공유합니다.
 * @author 목소연
 */
export function StaticRegionMapVisual({
  boundary,
  className = "",
  labelClassName = "",
  region,
  showRegionLabel = true,
}: StaticRegionMapVisualProps) {
  const [hasMapImageError, setHasMapImageError] = useState(false);
  const staticMapUrl = createNaverStaticMapUrl(region, boundary);
  const mapImageUrl = hasMapImageError ? null : staticMapUrl;
  const polygonPaths = boundary
    ? createPolygonPaths(boundary, STATIC_MAP_WIDTH, STATIC_MAP_HEIGHT)
    : [];

  return (
    <div
      className={`relative h-full w-full overflow-hidden rounded-lg bg-gray-700 ${className}`}
    >
      <div className="absolute inset-0 transition-transform duration-300 group-hover:scale-[1.02] motion-reduce:transition-none">
        {mapImageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            alt=""
            className="h-full w-full object-cover"
            onError={() => setHasMapImageError(true)}
            src={mapImageUrl}
          />
        ) : (
          <div className="h-full w-full bg-gray-100 bg-[linear-gradient(90deg,rgb(220_220_220/0.65)_1px,transparent_1px),linear-gradient(rgb(220_220_220/0.65)_1px,transparent_1px)] bg-[size:32px_32px]" />
        )}

        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
          preserveAspectRatio="none"
          viewBox={`0 0 ${STATIC_MAP_WIDTH} ${STATIC_MAP_HEIGHT}`}
        >
          {polygonPaths.map((path, index) => (
            <polygon
              fill={COLORS.pri[500]}
              fillOpacity={0.25}
              key={`${region.region_code}-${index}`}
              points={path}
              stroke={COLORS.pri[700]}
              strokeLinejoin="round"
              strokeWidth={3}
            />
          ))}
        </svg>
      </div>

      {showRegionLabel && (
        <span
          className={`absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 rounded-full bg-gray-800 px-3 py-1 text-white shadow-[0_4px_12px_rgb(0_0_0/16%)] typo-body3-r-13 ${labelClassName}`}
        >
          {region.region_name}
        </span>
      )}
    </div>
  );
}

/**
 * @function createNaverStaticMapUrl
 *
 * @param {StaticRegionMapRegion} region - 지도 중심으로 사용할 지역 정보입니다.
 * @param {MapBoundary | null} boundary - 중심 좌표 fallback으로 사용할 경계 정보입니다.
 * @returns {string | null} - 네이버 Static Map 이미지 URL입니다.
 * @example createNaverStaticMapUrl(region, boundary)
 * @note NEXT_PUBLIC_NAVER_MAP_CLIENT_ID가 없거나 중심 좌표가 없으면 fallback 배경을 표시합니다.
 * @author 목소연
 */
function createNaverStaticMapUrl(
  region: StaticRegionMapRegion,
  boundary: MapBoundary | null,
): string | null {
  const clientId = process.env.NEXT_PUBLIC_NAVER_MAP_CLIENT_ID;
  const centerLat = region.center_lat ?? boundary?.center_lat;
  const centerLng = region.center_lng ?? boundary?.center_lng;

  if (!clientId || centerLat === undefined || centerLng === undefined) {
    return null;
  }

  const params = new URLSearchParams({
    "X-NCP-APIGW-API-KEY-ID": clientId,
    center: `${centerLng},${centerLat}`,
    h: String(STATIC_MAP_HEIGHT),
    level: String(STATIC_MAP_LEVEL),
    scale: "2",
    w: String(STATIC_MAP_WIDTH),
  });

  return `https://maps.apigw.ntruss.com/map-static/v2/raster-cors?${params.toString()}`;
}

/**
 * @function createPolygonPaths
 *
 * @param {MapBoundary} boundary - GeoJSON 경계 응답입니다.
 * @param {number} width - SVG viewBox 너비입니다.
 * @param {number} height - SVG viewBox 높이입니다.
 * @returns {string[]} - polygon points 문자열 목록입니다.
 * @example createPolygonPaths(boundary, 680, 512)
 * @note Polygon과 MultiPolygon을 모두 SVG polygon 목록으로 변환합니다.
 * @author 목소연
 */
function createPolygonPaths(
  boundary: MapBoundary,
  width: number,
  height: number,
): string[] {
  const rings = getBoundaryRings(boundary);
  const projectedRings = rings.map((ring) => ring.map(projectCoordinate));
  const viewBox = createPolygonViewBox(projectedRings);

  if (!viewBox) {
    return [];
  }

  return projectedRings.map((ring) =>
    ring
      .map((point) => normalizePoint(point, viewBox, width, height))
      .map(({ x, y }) => `${x.toFixed(1)},${y.toFixed(1)}`)
      .join(" "),
  );
}

/**
 * @function getBoundaryRings
 *
 * @param {MapBoundary} boundary - GeoJSON 경계 응답입니다.
 * @returns {RegionCoordinate[][]} - 표시할 외곽 ring 목록입니다.
 * @example getBoundaryRings(boundary)
 * @note 현재 상세 썸네일에서는 각 polygon의 외곽 ring만 표시합니다.
 * @author 목소연
 */
function getBoundaryRings(boundary: MapBoundary): RegionCoordinate[][] {
  if (boundary.geometry.type === "Polygon") {
    return boundary.geometry.coordinates.slice(0, 1);
  }

  return boundary.geometry.coordinates.flatMap((polygon) =>
    polygon.slice(0, 1),
  );
}

/**
 * @function projectCoordinate
 *
 * @param {RegionCoordinate} coordinate - GeoJSON lng/lat 좌표입니다.
 * @returns {ProjectedPoint} - Web Mercator 기반 평면 좌표입니다.
 * @example projectCoordinate([127.1, 37.5])
 * @author 목소연
 */
function projectCoordinate([lng, lat]: RegionCoordinate): ProjectedPoint {
  const sinLat = Math.sin((lat * Math.PI) / 180);

  return {
    x: (lng + 180) / 360,
    y: 0.5 - Math.log((1 + sinLat) / (1 - sinLat)) / (4 * Math.PI),
  };
}

/**
 * @function createPolygonViewBox
 *
 * @param {ProjectedPoint[][]} rings - 투영된 경계 ring 목록입니다.
 * @returns {PolygonViewBox | null} - normalize 기준 영역입니다.
 * @example createPolygonViewBox(rings)
 * @author 목소연
 */
function createPolygonViewBox(
  rings: ProjectedPoint[][],
): PolygonViewBox | null {
  const points = rings.flat();

  if (points.length === 0) {
    return null;
  }

  const xs = points.map((point) => point.x);
  const ys = points.map((point) => point.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);

  return {
    height: Math.max(Number.EPSILON, maxY - minY),
    minX,
    minY,
    width: Math.max(Number.EPSILON, maxX - minX),
  };
}

/**
 * @function normalizePoint
 *
 * @param {ProjectedPoint} point - 투영된 좌표입니다.
 * @param {PolygonViewBox} viewBox - polygon 경계 영역입니다.
 * @param {number} width - SVG viewBox 너비입니다.
 * @param {number} height - SVG viewBox 높이입니다.
 * @returns {ProjectedPoint} - SVG 좌표계로 변환된 좌표입니다.
 * @example normalizePoint(point, viewBox, 680, 512)
 * @author 목소연
 */
function normalizePoint(
  point: ProjectedPoint,
  viewBox: PolygonViewBox,
  width: number,
  height: number,
): ProjectedPoint {
  const drawableWidth = width - POLYGON_PADDING * 2;
  const drawableHeight = height - POLYGON_PADDING * 2;
  const scale = Math.min(
    drawableWidth / viewBox.width,
    drawableHeight / viewBox.height,
  );
  const renderedWidth = viewBox.width * scale;
  const renderedHeight = viewBox.height * scale;
  const offsetX = (width - renderedWidth) / 2;
  const offsetY = (height - renderedHeight) / 2;

  return {
    x: offsetX + (point.x - viewBox.minX) * scale,
    y: offsetY + (point.y - viewBox.minY) * scale,
  };
}
