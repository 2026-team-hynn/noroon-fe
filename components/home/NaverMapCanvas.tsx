"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { COLORS } from "@/src/lib/colors";
import type {
  NaverMap,
  NaverMapLatLng,
  NaverMapListener,
  NaverMapMarker,
  NaverMapsNamespace,
  NaverMapPolygon,
} from "@/src/types/naver-map";
import type { MapRegionFeature, RegionGeometry } from "@/src/types/region";

interface MapCenter {
  lat: number;
  lng: number;
}

interface NaverMapCanvasProps {
  center: MapCenter;
  centerUpdateKey?: number;
  currentLocation?: MapCenter | null;
  regions: MapRegionFeature[];
  selectedRegionCode?: string;
  zoom?: number;
  onViewportChange?: (viewport: { center: MapCenter; zoom: number }) => void;
  onRegionSelect: (region: MapRegionFeature) => void;
}

const NAVER_MAP_SCRIPT_ID = "naver-map-sdk";
const NAVER_MAP_CALLBACK_NAME = "noroonNaverMapReady";
const DEFAULT_ZOOM = 14;
const SELECTED_FILL_OPACITY = 0.32;
const DEFAULT_FILL_OPACITY = 0;
const DEFAULT_STROKE_OPACITY = 0;
const SELECTED_STROKE_WEIGHT = 2;
const DEFAULT_STROKE_WEIGHT = 0;
const NAVER_MAP_READY_TIMEOUT_MS = 7000;
const NAVER_MAP_READY_INTERVAL_MS = 50;
const REGION_LABEL_MARKER_Z_INDEX = 10;
const SELECTED_REGION_LABEL_MARKER_Z_INDEX = 20;
const CURRENT_LOCATION_MARKER_Z_INDEX = 30;

let naverMapScriptPromise: Promise<void> | null = null;

/**
 * @function getNaverMaps
 *
 * @returns {NaverMapsNamespace | null} - 사용 가능한 네이버 지도 SDK namespace입니다.
 * @example const maps = getNaverMaps()
 * @note window.naver가 있어도 maps namespace가 아직 준비되지 않은 경우를 방어합니다.
 * @author 목소연
 */
function getNaverMaps(): NaverMapsNamespace | null {
  const naverGlobal = window.naver as
    | {
        maps?: NaverMapsNamespace | null;
      }
    | undefined;
  const maps = naverGlobal?.maps;

  if (
    !maps?.LatLng ||
    !maps.Point ||
    !maps.Map ||
    !maps.Marker ||
    !maps.Polygon ||
    !maps.Event
  ) {
    return null;
  }

  return maps;
}

/**
 * @component NaverMapCanvas
 *
 * @param {NaverMapCanvasProps} props - 지도 중심 좌표, 경계 목록과 선택 핸들러입니다.
 * @returns {JSX.Element} - 네이버 지도 SDK 기반 지도 canvas입니다.
 * @example <NaverMapCanvas center={center} regions={regions} onRegionSelect={setRegion} />
 * @note NEXT_PUBLIC_NAVER_MAP_CLIENT_ID가 없거나 SDK 로드 전에도 fallback 배경이 노출됩니다.
 * @author 목소연
 */
export default function NaverMapCanvas({
  center,
  centerUpdateKey = 0,
  currentLocation,
  onRegionSelect,
  onViewportChange,
  regions,
  selectedRegionCode,
  zoom = DEFAULT_ZOOM,
}: NaverMapCanvasProps) {
  const mapElementRef = useRef<HTMLDivElement | null>(null);
  const initialCenterRef = useRef(center);
  const zoomRef = useRef(zoom);
  const mapRef = useRef<NaverMap | null>(null);
  const polygonsRef = useRef<NaverMapPolygon[]>([]);
  const regionMarkersRef = useRef<NaverMapMarker[]>([]);
  const currentLocationMarkerRef = useRef<NaverMapMarker | null>(null);
  const listenersRef = useRef<NaverMapListener[]>([]);
  const viewportListenersRef = useRef<NaverMapListener[]>([]);
  const onViewportChangeRef = useRef(onViewportChange);
  const [isMapReady, setIsMapReady] = useState(false);
  const [mapErrorMessage, setMapErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    onViewportChangeRef.current = onViewportChange;
  }, [onViewportChange]);

  useEffect(() => {
    zoomRef.current = zoom;
  }, [zoom]);

  const clearRegionOverlays = useCallback(() => {
    const maps = getNaverMaps();

    if (maps) {
      listenersRef.current.forEach((listener) =>
        maps.Event.removeListener(listener),
      );
    }

    polygonsRef.current.forEach((polygon) => polygon.setMap(null));
    regionMarkersRef.current.forEach((marker) => marker.setMap(null));
    listenersRef.current = [];
    polygonsRef.current = [];
    regionMarkersRef.current = [];
  }, []);

  useEffect(() => {
    let shouldIgnore = false;

    const initializeMap = async () => {
      const clientId = process.env.NEXT_PUBLIC_NAVER_MAP_CLIENT_ID;

      if (!clientId || !mapElementRef.current) {
        setMapErrorMessage("네이버 지도 Client ID가 설정되지 않았습니다.");
        return;
      }

      try {
        await loadNaverMapScript(clientId, () => {
          setMapErrorMessage("네이버 지도 Client ID 인증에 실패했습니다.");
        });
      } catch {
        if (!shouldIgnore) {
          setMapErrorMessage("네이버 지도 SDK 로드에 실패했습니다.");
        }
        return;
      }

      const maps = getNaverMaps();

      if (shouldIgnore || !maps || !mapElementRef.current) {
        if (!shouldIgnore) {
          setMapErrorMessage("네이버 지도 SDK 초기화에 실패했습니다.");
        }
        return;
      }

      const initialCenter = initialCenterRef.current;
      const mapCenter = new maps.LatLng(
        initialCenter.lat,
        initialCenter.lng,
      );
      const map = new maps.Map(mapElementRef.current, {
        center: mapCenter,
        zoom: zoomRef.current,
        minZoom: 12,
        zoomControl: false,
        scaleControl: false,
        logoControl: false,
        mapDataControl: false,
      });
      const idleListener = maps.Event.addListener(map, "idle", () => {
        const currentCenter = map.getCenter();

        onViewportChangeRef.current?.({
          center: {
            lat: currentCenter.lat(),
            lng: currentCenter.lng(),
          },
          zoom: map.getZoom(),
        });
      });

      mapRef.current = map;
      viewportListenersRef.current = [idleListener];
      window.requestAnimationFrame(() => {
        if (shouldIgnore) {
          return;
        }

        map.refresh();
        setIsMapReady(true);
      });
    };

    void initializeMap();

    return () => {
      shouldIgnore = true;
      clearRegionOverlays();
      const maps = getNaverMaps();

      if (maps) {
        viewportListenersRef.current.forEach((listener) =>
          maps.Event.removeListener(listener),
        );
      }

      viewportListenersRef.current = [];
      currentLocationMarkerRef.current?.setMap(null);
      currentLocationMarkerRef.current = null;
    };
  }, [clearRegionOverlays]);

  useEffect(() => {
    const maps = getNaverMaps();

    if (!isMapReady || !maps || !mapRef.current) {
      return;
    }

    clearRegionOverlays();

    regions.forEach((region) => {
      if (!mapRef.current) {
        return;
      }

      const isSelected = region.region_code === selectedRegionCode;
      const polygon = new maps.Polygon({
        clickable: true,
        fillColor: COLORS.pri[300],
        fillOpacity: isSelected ? SELECTED_FILL_OPACITY : DEFAULT_FILL_OPACITY,
        map: mapRef.current,
        paths: createNaverPolygonPaths(region.geometry, maps),
        strokeColor: COLORS.pri[900],
        strokeOpacity: isSelected ? 1 : DEFAULT_STROKE_OPACITY,
        strokeWeight: isSelected ? SELECTED_STROKE_WEIGHT : DEFAULT_STROKE_WEIGHT,
      });
      const listener = maps.Event.addListener(
        polygon,
        "click",
        () => onRegionSelect(region),
      );
      const regionMarker = new maps.Marker({
        icon: {
          anchor: new maps.Point(0, 0),
          content: createRegionLabelMarkerContent(region, isSelected),
        },
        map: mapRef.current,
        position: new maps.LatLng(region.center_lat, region.center_lng),
        zIndex: isSelected
          ? SELECTED_REGION_LABEL_MARKER_Z_INDEX
          : REGION_LABEL_MARKER_Z_INDEX,
      });
      const markerListener = maps.Event.addListener(
        regionMarker,
        "click",
        () => onRegionSelect(region),
      );

      polygonsRef.current.push(polygon);
      regionMarkersRef.current.push(regionMarker);
      listenersRef.current.push(listener);
      listenersRef.current.push(markerListener);
    });

    return clearRegionOverlays;
  }, [
    clearRegionOverlays,
    isMapReady,
    onRegionSelect,
    regions,
    selectedRegionCode,
  ]);

  useEffect(() => {
    const maps = getNaverMaps();

    if (!isMapReady || !maps || !mapRef.current) {
      return;
    }

    const nextCenter = new maps.LatLng(center.lat, center.lng);

    if (mapRef.current.panTo) {
      mapRef.current.panTo(nextCenter);
      return;
    }

    mapRef.current.setCenter(nextCenter);
  }, [center.lat, center.lng, centerUpdateKey, isMapReady]);

  useEffect(() => {
    if (!isMapReady || !mapRef.current) {
      return;
    }

    if (mapRef.current.getZoom() === zoom) {
      return;
    }

    mapRef.current.setZoom(zoom);
  }, [isMapReady, zoom]);

  useEffect(() => {
    const maps = getNaverMaps();

    if (!isMapReady || !maps || !mapRef.current) {
      return;
    }

    currentLocationMarkerRef.current?.setMap(null);
    currentLocationMarkerRef.current = null;

    if (!currentLocation) {
      return;
    }

    currentLocationMarkerRef.current = new maps.Marker({
      icon: {
        anchor: new maps.Point(20, 20),
        content: createCurrentLocationMarkerContent(),
      },
      map: mapRef.current,
      position: new maps.LatLng(currentLocation.lat, currentLocation.lng),
      zIndex: CURRENT_LOCATION_MARKER_Z_INDEX,
    });
  }, [currentLocation, isMapReady]);

  return (
    <>
      <div className="absolute inset-0 bg-gray-100">
        <div
          aria-label="지역 탐색 지도"
          className="naver-map-canvas h-full w-full"
          ref={mapElementRef}
          role="application"
        />
      </div>
      {(!isMapReady || mapErrorMessage) && (
        <MapFallback message={mapErrorMessage} />
      )}
    </>
  );
}

/**
 * @function createNaverPolygonPaths
 *
 * @param {RegionGeometry} geometry - GeoJSON Polygon 또는 MultiPolygon geometry입니다.
 * @returns {NaverMapLatLng[][]} - 네이버 지도 Polygon paths 형식입니다.
 * @example createNaverPolygonPaths(boundary.geometry)
 * @note GeoJSON 좌표는 [lng, lat] 순서이고 네이버 LatLng는 (lat, lng) 순서입니다.
 * @author 목소연
 */
function createNaverPolygonPaths(
  geometry: RegionGeometry,
  maps: NaverMapsNamespace,
): NaverMapLatLng[][] {
  if (geometry.type === "Polygon") {
    return geometry.coordinates.map((linearRing) =>
      linearRing.map(([lng, lat]) => new maps.LatLng(lat, lng)),
    );
  }

  return geometry.coordinates.flatMap((polygon) =>
    polygon.map((linearRing) =>
      linearRing.map(([lng, lat]) => new maps.LatLng(lat, lng)),
    ),
  );
}

/**
 * @function createRegionLabelMarkerContent
 *
 * @param {MapRegionFeature} region - 지도 위에 표시할 지역 정보입니다.
 * @param {boolean} isSelected - 선택된 지역 여부입니다.
 * @returns {string} - 네이버 Marker icon content HTML입니다.
 * @example createRegionLabelMarkerContent(region, true)
 * @note 지도 이동/확대축소와 함께 움직이도록 지역명 태그를 SDK marker로 렌더링합니다.
 * @author 목소연
 */
function createRegionLabelMarkerContent(
  region: MapRegionFeature,
  isSelected: boolean,
): string {
  const backgroundColor = isSelected ? COLORS.pri[900] : COLORS.gray[700];
  const label = escapeHtml(region.region_name);

  return `
    <button
      aria-label="${label} 지역 선택"
      style="
        display: flex;
        height: 44px;
        align-items: center;
        justify-content: center;
        border: 0;
        border-radius: 22px;
        background: ${backgroundColor};
        color: ${COLORS.common.white};
        padding: 0 12px;
        font-family: var(--font-pretendard-local), var(--font-pretendard), sans-serif;
        font-size: 15px;
        font-weight: 600;
        line-height: 140%;
        letter-spacing: -0.45px;
        white-space: nowrap;
        box-shadow: none;
        cursor: pointer;
        transform: translate(-50%, -50%);
      "
      type="button"
    >
      ${label}
    </button>
  `;
}

/**
 * @function createCurrentLocationMarkerContent
 *
 * @returns {string} - 현재 위치 marker icon content HTML입니다.
 * @example createCurrentLocationMarkerContent()
 * @note 현재 위치 역시 지도 좌표에 고정되는 SDK marker로 렌더링합니다.
 * @author 목소연
 */
function createCurrentLocationMarkerContent(): string {
  return `
    <div
      aria-label="현재 위치"
      role="img"
      style="
        display: flex;
        width: 40px;
        height: 40px;
        align-items: center;
        justify-content: center;
        border-radius: 9999px;
        background: rgb(255 112 0 / 20%);
      "
    >
      <span
        style="
          width: 12px;
          height: 12px;
          border-radius: 9999px;
          background: ${COLORS.pri[900]};
          box-shadow: 0 0 0 4px ${COLORS.common.white};
        "
      ></span>
    </div>
  `;
}

/**
 * @function escapeHtml
 *
 * @param {string} value - HTML 문자열에 삽입할 텍스트입니다.
 * @returns {string} - HTML 특수 문자를 escape한 텍스트입니다.
 * @example escapeHtml("암사동")
 * @note SDK marker content 문자열에 지역명을 안전하게 삽입하기 위한 방어 로직입니다.
 * @author 목소연
 */
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

interface MapFallbackProps {
  message?: string | null;
}

/**
 * @component MapFallback
 *
 * @param {MapFallbackProps} props - 지도 fallback 안내 문구입니다.
 * @returns {JSX.Element} - 네이버 지도 SDK 로드 전 표시하는 임시 지도 배경입니다.
 * @example <MapFallback message="지도 SDK 로드에 실패했습니다." />
 * @note 지도 권한이나 네트워크 문제를 화면에서 바로 확인할 수 있게 합니다.
 * @author 목소연
 */
function MapFallback({ message }: MapFallbackProps) {
  return (
    <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(220_220_220/0.7)_1px,transparent_1px),linear-gradient(rgb(220_220_220/0.7)_1px,transparent_1px)] bg-[size:40px_40px]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_24%_16%,rgb(255_206_55/0.24),transparent_20%),radial-gradient(circle_at_82%_18%,rgb(127_174_119/0.18),transparent_18%),radial-gradient(circle_at_54%_72%,rgb(88_147_216/0.15),transparent_22%)]" />
      {message && (
        <div className="absolute left-1/2 top-1/2 max-w-[280px] -translate-x-1/2 -translate-y-1/2 rounded-lg bg-white px-4 py-3 text-center text-gray-700 shadow-[0_4px_12px_rgb(0_0_0/12%)] typo-body3-r-13">
          {message}
        </div>
      )}
    </div>
  );
}

/**
 * @function loadNaverMapScript
 *
 * @param {string} clientId - 네이버 지도 Dynamic Map Client ID입니다.
 * @param {() => void} onAuthFailure - 네이버 지도 Client ID 인증 실패 핸들러입니다.
 * @returns {Promise<void>} - SDK 로드 완료 Promise입니다.
 * @example await loadNaverMapScript(process.env.NEXT_PUBLIC_NAVER_MAP_CLIENT_ID)
 * @note 동일 script를 중복 삽입하지 않도록 module-level Promise로 관리합니다.
 * @author 목소연
 */
function loadNaverMapScript(
  clientId: string,
  onAuthFailure: () => void,
): Promise<void> {
  if (getNaverMaps()) {
    return Promise.resolve();
  }

  if (naverMapScriptPromise) {
    return naverMapScriptPromise;
  }

  naverMapScriptPromise = new Promise((resolve, reject) => {
    const existingScript = document.getElementById(
      NAVER_MAP_SCRIPT_ID,
    ) as HTMLScriptElement | null;

    const rejectAndReset = (error: Error) => {
      naverMapScriptPromise = null;
      reject(error);
    };

    const resolveWhenReady = () => {
      waitForNaverMapsReady()
        .then(resolve)
        .catch((error: unknown) => {
          rejectAndReset(
            error instanceof Error
              ? error
              : new Error("네이버 지도 SDK 초기화에 실패했습니다."),
          );
        });
    };

    window.navermap_authFailure = () => {
      onAuthFailure();
      rejectAndReset(new Error("네이버 지도 Client ID 인증에 실패했습니다."));
    };
    window[NAVER_MAP_CALLBACK_NAME] = () => {
      resolveWhenReady();
    };

    if (existingScript) {
      if (getNaverMaps()) {
        resolve();
        return;
      }

      existingScript.addEventListener("load", resolveWhenReady, { once: true });
      existingScript.addEventListener(
        "error",
        () => rejectAndReset(new Error("네이버 지도 SDK 로드에 실패했습니다.")),
        { once: true },
      );
      resolveWhenReady();
      return;
    }

    const script = document.createElement("script");

    script.id = NAVER_MAP_SCRIPT_ID;
    script.src = `https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=${clientId}&callback=${NAVER_MAP_CALLBACK_NAME}`;
    script.async = true;
    script.onload = resolveWhenReady;
    script.onerror = () =>
      rejectAndReset(new Error("네이버 지도 SDK 로드에 실패했습니다."));

    document.head.appendChild(script);
  });

  return naverMapScriptPromise;
}

/**
 * @function waitForNaverMapsReady
 *
 * @returns {Promise<void>} - 네이버 지도 SDK namespace가 준비될 때 resolve되는 Promise입니다.
 * @example await waitForNaverMapsReady()
 * @note script load와 callback 타이밍 차이를 흡수하기 위해 짧게 polling합니다.
 * @author 목소연
 */
function waitForNaverMapsReady(): Promise<void> {
  return new Promise((resolve, reject) => {
    const startedAt = Date.now();

    const checkReady = () => {
      if (getNaverMaps()) {
        resolve();
        return;
      }

      if (Date.now() - startedAt > NAVER_MAP_READY_TIMEOUT_MS) {
        reject(new Error("네이버 지도 SDK 초기화에 실패했습니다."));
        return;
      }

      window.setTimeout(checkReady, NAVER_MAP_READY_INTERVAL_MS);
    };

    checkReady();
  });
}
