"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";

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

interface StaticMapView {
  centerLat: number;
  centerLng: number;
  level: number;
}

interface ViewportSize {
  height: number;
  width: number;
}

interface ProjectedBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

const STATIC_MAP_WIDTH = 680;
const STATIC_MAP_HEIGHT = 512;
const STATIC_MAP_LEVEL = 15;
// Static Map uses a 512px projected world at level 0 in displayed CSS pixels.
const STATIC_MAP_WORLD_SIZE_AT_LEVEL_ZERO = 512;
const POLYGON_PADDING = 24;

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
  const containerRef = useRef<HTMLDivElement>(null);
  const [viewportSize, setViewportSize] = useState<ViewportSize>({
    height: STATIC_MAP_HEIGHT,
    width: STATIC_MAP_WIDTH,
  });
  const [failedMapUrl, setFailedMapUrl] = useState<string | null>(null);
  const projectedRings = useMemo(
    () =>
      boundary
        ? getBoundaryRings(boundary).map((ring) => ring.map(projectCoordinate))
        : [],
    [boundary],
  );
  const mapView = useMemo(
    () => createStaticMapView(region, boundary, projectedRings, viewportSize),
    [region, boundary, projectedRings, viewportSize],
  );
  const staticMapUrl = createNaverStaticMapUrl(mapView);
  const mapImageUrl = staticMapUrl === failedMapUrl ? null : staticMapUrl;
  const polygonPaths = mapView
    ? createPolygonPaths(projectedRings, mapView)
    : [];

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const updateSize = () => {
      const { width, height } = container.getBoundingClientRect();
      if (width <= 0 || height <= 0) return;
      setViewportSize((current) =>
        current.width === width && current.height === height
          ? current
          : { width, height },
      );
    };

    const observer = new ResizeObserver(updateSize);
    observer.observe(container);
    updateSize();
    return () => observer.disconnect();
  }, []);

  return (
    <div
      className={`relative h-full w-full overflow-hidden rounded-lg bg-gray-700 ${className}`}
      ref={containerRef}
    >
      <div className="absolute inset-0 transition-transform duration-300 group-hover:scale-[1.02] motion-reduce:transition-none">
        {mapImageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            alt=""
            className="h-full w-full object-cover"
            onError={() => setFailedMapUrl(staticMapUrl)}
            src={mapImageUrl}
          />
        ) : (
          <div className="h-full w-full bg-gray-100 bg-[linear-gradient(90deg,rgb(220_220_220/0.65)_1px,transparent_1px),linear-gradient(rgb(220_220_220/0.65)_1px,transparent_1px)] bg-[size:32px_32px]" />
        )}

        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
          preserveAspectRatio="xMidYMid slice"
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
 * @param {StaticMapView | null} mapView - 이미지와 경계가 공유할 중심 좌표 및 줌입니다.
 * @returns {string | null} - 네이버 Static Map 이미지 URL입니다.
 * @example createNaverStaticMapUrl(mapView)
 * @note NEXT_PUBLIC_NAVER_MAP_CLIENT_ID가 없거나 중심 좌표가 없으면 fallback 배경을 표시합니다.
 * @author 목소연
 */
function createNaverStaticMapUrl(mapView: StaticMapView | null): string | null {
  const clientId = process.env.NEXT_PUBLIC_NAVER_MAP_CLIENT_ID;

  if (!clientId || !mapView) {
    return null;
  }

  const params = new URLSearchParams({
    "X-NCP-APIGW-API-KEY-ID": clientId,
    center: `${mapView.centerLng},${mapView.centerLat}`,
    h: String(STATIC_MAP_HEIGHT),
    level: String(mapView.level),
    scale: "2",
    w: String(STATIC_MAP_WIDTH),
  });

  return `https://maps.apigw.ntruss.com/map-static/v2/raster-cors?${params.toString()}`;
}

/**
 * @function createPolygonPaths
 *
 * @param {ProjectedPoint[][]} rings - 지도 투영 좌표로 변환한 경계입니다.
 * @param {StaticMapView} mapView - 정적 이미지와 동일한 중심 및 줌입니다.
 * @returns {string[]} - polygon points 문자열 목록입니다.
 * @example createPolygonPaths(rings, mapView)
 * @note Polygon과 MultiPolygon을 모두 SVG polygon 목록으로 변환합니다.
 * @author 목소연
 */
function createPolygonPaths(
  rings: ProjectedPoint[][],
  mapView: StaticMapView,
): string[] {
  const center = projectCoordinate([mapView.centerLng, mapView.centerLat]);

  return rings.map((ring) =>
    ring
      .map((point) => {
        const { x, y } = normalizePoint(point, center, mapView.level);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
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
 * @function createStaticMapView
 * @param {StaticRegionMapRegion} region - 경계가 없을 때 사용할 지역 중심입니다.
 * @param {MapBoundary | null} boundary - 경계 중심 좌표의 대체값입니다.
 * @param {ProjectedPoint[][]} rings - 투영된 경계 좌표입니다.
 * @param {ViewportSize} viewport - CSS 레이아웃에서 측정한 지도 크기입니다.
 * @returns {StaticMapView | null} - 이미지와 SVG가 공유할 중심 좌표 및 줌입니다.
 * @example createStaticMapView(region, boundary, rings, viewport)
 */
function createStaticMapView(
  region: StaticRegionMapRegion,
  boundary: MapBoundary | null,
  rings: ProjectedPoint[][],
  viewport: ViewportSize,
): StaticMapView | null {
  const bounds = createPolygonViewBox(rings);
  if (bounds) {
    const centerX = (bounds.minX + bounds.maxX) / 2;
    const centerY = (bounds.minY + bounds.maxY) / 2;
    const coverScale = Math.max(
      viewport.width / STATIC_MAP_WIDTH,
      viewport.height / STATIC_MAP_HEIGHT,
    );
    const visibleWidth = viewport.width / coverScale;
    const visibleHeight = viewport.height / coverScale;
    const maxWorldSize = Math.min(
      (visibleWidth - POLYGON_PADDING * 2) /
        Math.max(bounds.maxX - bounds.minX, Number.EPSILON),
      (visibleHeight - POLYGON_PADDING * 2) /
        Math.max(bounds.maxY - bounds.minY, Number.EPSILON),
    );
    const level = Math.max(
      0,
      Math.min(
        20,
        Math.floor(
          Math.log2(maxWorldSize / STATIC_MAP_WORLD_SIZE_AT_LEVEL_ZERO),
        ),
      ),
    );

    return {
      centerLat:
        (Math.atan(Math.sinh(Math.PI * (1 - 2 * centerY))) * 180) / Math.PI,
      centerLng: centerX * 360 - 180,
      level,
    };
  }

  const centerLat = region.center_lat ?? boundary?.center_lat;
  const centerLng = region.center_lng ?? boundary?.center_lng;
  return centerLat !== undefined && centerLng !== undefined
    ? { centerLat, centerLng, level: STATIC_MAP_LEVEL }
    : null;
}

/**
 * @function createPolygonViewBox
 *
 * @param {ProjectedPoint[][]} rings - 투영된 경계 ring 목록입니다.
 * @returns {ProjectedBounds | null} - 경계를 포함하는 투영 좌표 범위입니다.
 * @example createPolygonViewBox(rings)
 * @author 목소연
 */
function createPolygonViewBox(
  rings: ProjectedPoint[][],
): ProjectedBounds | null {
  let bounds: ProjectedBounds | null = null;
  for (const ring of rings) {
    for (const point of ring) {
      if (!Number.isFinite(point.x) || !Number.isFinite(point.y)) continue;
      bounds = bounds
        ? {
            minX: Math.min(bounds.minX, point.x),
            maxX: Math.max(bounds.maxX, point.x),
            minY: Math.min(bounds.minY, point.y),
            maxY: Math.max(bounds.maxY, point.y),
          }
        : { minX: point.x, maxX: point.x, minY: point.y, maxY: point.y };
    }
  }
  return bounds;
}

/**
 * @function normalizePoint
 *
 * @param {ProjectedPoint} point - 투영된 경계 좌표입니다.
 * @param {ProjectedPoint} center - 지도 중심의 투영 좌표입니다.
 * @param {number} level - 정적 지도 이미지의 줌 레벨입니다.
 * @returns {ProjectedPoint} - 정적 이미지와 일치하는 SVG 픽셀 좌표입니다.
 * @example normalizePoint(point, center, 15)
 * @author 목소연
 */
function normalizePoint(
  point: ProjectedPoint,
  center: ProjectedPoint,
  level: number,
): ProjectedPoint {
  const worldSize = STATIC_MAP_WORLD_SIZE_AT_LEVEL_ZERO * 2 ** level;
  return {
    x: STATIC_MAP_WIDTH / 2 + (point.x - center.x) * worldSize,
    y: STATIC_MAP_HEIGHT / 2 + (point.y - center.y) * worldSize,
  };
}
