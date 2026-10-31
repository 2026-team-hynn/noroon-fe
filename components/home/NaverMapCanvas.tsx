"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type MutableRefObject,
  type SetStateAction,
} from "react";

import { COLORS } from "@/src/lib/colors";
import { getMapSigunguBoundaries } from "@/src/lib/regions";
import type { YouthHousingPin } from "@/src/lib/youthHousing";
import type {
  NaverMap,
  NaverMapFitBoundsOptions,
  NaverMapLatLng,
  NaverMapLatLngBoundsLiteral,
  NaverMapListener,
  NaverMapMarker,
  NaverMapsNamespace,
  NaverMapPolygon,
} from "@/src/types/naver-map";
import type {
  MapRegionFeature,
  MapSigunguBoundaryFeature,
  RegionCoordinate,
  RegionGeometry,
} from "@/src/types/region";

interface MapCenter {
  lat: number;
  lng: number;
}

interface NaverMapCanvasProps {
  center: MapCenter;
  centerUpdateKey?: number;
  centerInsetLeft?: number;
  currentLocation?: MapCenter | null;
  initialCenter?: MapCenter;
  initialPanOffsetX?: number;
  focusedRegion?: MapRegionFeature | null;
  focusBoundsOptions?: NaverMapFitBoundsOptions;
  housingPins?: readonly YouthHousingPin[];
  regions: MapRegionFeature[];
  selectedHousingPinId?: string;
  selectedRegionCode?: string;
  zoom?: number;
  onViewportChange?: (viewport: { center: MapCenter; zoom: number }) => void;
  onHousingPinSelect?: (pin: YouthHousingPin) => void;
  onRegionSelect: (region: MapRegionFeature) => void;
  onBackgroundClick?: () => void;
}

const EMPTY_HOUSING_PINS: readonly YouthHousingPin[] = [];

const NAVER_MAP_SCRIPT_ID = "naver-map-sdk";
const NAVER_MAP_CALLBACK_NAME = "noroonNaverMapReady";
const DEFAULT_ZOOM = 10;
const SELECTED_FILL_OPACITY = 0.3;
const HOVER_FILL_OPACITY = 0.32;
const DEFAULT_FILL_OPACITY = 0;
const DEFAULT_STROKE_OPACITY = 0;
const SELECTED_STROKE_WEIGHT = 2;
const DEFAULT_STROKE_WEIGHT = 0;
const NAVER_MAP_READY_TIMEOUT_MS = 7000;
const NAVER_MAP_READY_INTERVAL_MS = 50;
const REGION_LABEL_MARKER_Z_INDEX = 10;
const SELECTED_REGION_LABEL_MARKER_Z_INDEX = 20;
const CURRENT_LOCATION_MARKER_Z_INDEX = 30;
const HOUSING_PIN_MARKER_Z_INDEX = 25;
const SELECTED_HOUSING_PIN_MARKER_Z_INDEX = 28;
const SIGUNGU_BOUNDARY_Z_INDEX = 1;
const SIGUNGU_LABEL_MARKER_Z_INDEX = 5;
const REGION_BOUNDARY_Z_INDEX = 2;
const REGION_LABEL_MIN_ZOOM = 15;
const REGION_FOCUS_DURATION_MS = 650;
const REGION_FOCUS_INNER_PADDING = 12;
const LABEL_CENTER_GRID_SIZE = 16;
const MAP_CENTER_EPSILON = 0.00005;
const REGION_RENDER_BOUNDS_PADDING_RATIO = 0.35;
const MAX_RENDERED_REGION_OVERLAYS = 120;

let naverMapScriptPromise: Promise<void> | null = null;
const geometryLabelCenterCache = new WeakMap<RegionGeometry, MapCenter>();

interface RegionLabelMarker {
  isHovered: boolean;
  isSelected: boolean;
  marker: NaverMapMarker;
  polygon: NaverMapPolygon;
}

interface SigunguBoundaryOverlay {
  isHovered: boolean;
  marker: NaverMapMarker;
  polygon: NaverMapPolygon;
}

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
  centerInsetLeft = 0,
  currentLocation,
  focusedRegion,
  focusBoundsOptions,
  housingPins = EMPTY_HOUSING_PINS,
  initialCenter,
  initialPanOffsetX = 0,
  onBackgroundClick,
  onHousingPinSelect,
  onRegionSelect,
  onViewportChange,
  regions: sourceRegions,
  selectedHousingPinId,
  selectedRegionCode,
  zoom = DEFAULT_ZOOM,
}: NaverMapCanvasProps) {
  // 행정동별 응답이 같은 법정동 경계를 공유하므로 지도에서는 한 번만 그립니다.
  const regions = useMemo(() => {
    const seenRegionCodes = new Set<string>();

    return sourceRegions.filter((region) => {
      if (seenRegionCodes.has(region.region_code)) {
        return false;
      }

      seenRegionCodes.add(region.region_code);
      return true;
    });
  }, [sourceRegions]);
  const mapElementRef = useRef<HTMLDivElement | null>(null);
  const initialCenterRef = useRef(
    centerUpdateKey > 0 ? center : (initialCenter ?? center),
  );
  const lastAppliedCenterUpdateKeyRef = useRef(centerUpdateKey);
  const lastFocusedRegionCodeRef = useRef<string | null>(null);
  const isApplyingFocusedRegionRef = useRef(false);
  const zoomRef = useRef(zoom);
  const mapRef = useRef<NaverMap | null>(null);
  const sigunguOverlaysRef = useRef<SigunguBoundaryOverlay[]>([]);
  const polygonsRef = useRef<NaverMapPolygon[]>([]);
  const regionMarkersRef = useRef<RegionLabelMarker[]>([]);
  const currentLocationMarkerRef = useRef<NaverMapMarker | null>(null);
  const housingPinMarkersRef = useRef<NaverMapMarker[]>([]);
  const housingPinListenersRef = useRef<NaverMapListener[]>([]);
  const onHousingPinSelectRef = useRef(onHousingPinSelect);
  const listenersRef = useRef<NaverMapListener[]>([]);
  const sigunguListenersRef = useRef<NaverMapListener[]>([]);
  const viewportListenersRef = useRef<NaverMapListener[]>([]);
  const onBackgroundClickRef = useRef(onBackgroundClick);
  const onViewportChangeRef = useRef(onViewportChange);
  const viewportAnimationFrameRef = useRef<number | null>(null);
  const lastViewportRef = useRef<{ center: MapCenter; zoom: number } | null>(
    null,
  );
  const regionsRef = useRef(regions);
  const selectedRegionCodeRef = useRef(selectedRegionCode);
  const [isMapReady, setIsMapReady] = useState(false);
  const [mapErrorMessage, setMapErrorMessage] = useState<string | null>(null);
  const [renderableRegionCodes, setRenderableRegionCodes] = useState<
    Set<string>
  >(new Set());
  const [sigunguBoundaries, setSigunguBoundaries] = useState<
    MapSigunguBoundaryFeature[]
  >([]);

  useEffect(() => {
    onBackgroundClickRef.current = onBackgroundClick;
  }, [onBackgroundClick]);

  useEffect(() => {
    onViewportChangeRef.current = onViewportChange;
  }, [onViewportChange]);

  useEffect(() => {
    onHousingPinSelectRef.current = onHousingPinSelect;
  }, [onHousingPinSelect]);

  useEffect(() => {
    zoomRef.current = zoom;
  }, [zoom]);

  useEffect(() => {
    regionsRef.current = regions;
  }, [regions]);

  useEffect(() => {
    selectedRegionCodeRef.current = selectedRegionCode;
  }, [selectedRegionCode]);

  const clearRegionOverlays = useCallback(() => {
    const maps = getNaverMaps();

    if (maps) {
      listenersRef.current.forEach((listener) =>
        maps.Event.removeListener(listener),
      );
    }

    regionMarkersRef.current.forEach(({ marker, polygon }) => {
      marker.setMap(null);
      polygon.setMap(null);
    });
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
      const mapCenter = new maps.LatLng(initialCenter.lat, initialCenter.lng);
      const map = new maps.Map(mapElementRef.current, {
        center: mapCenter,
        zoom: zoomRef.current,
        minZoom: 12,
        tileTransition: true,
        tileDuration: 250,
        tileSpare: 1,
        zoomControl: false,
        scaleControl: false,
        logoControl: false,
        mapDataControl: false,
      });
      const idleListener = maps.Event.addListener(map, "idle", () => {
        scheduleViewportChange(
          map,
          viewportAnimationFrameRef,
          lastViewportRef,
          onViewportChangeRef,
        );
        updateRegionLabelMarkerVisibility(map, regionMarkersRef.current);
        updateSigunguBoundaryVisibility(map, sigunguOverlaysRef.current);
        updateHousingPinVisibility(map, housingPinMarkersRef.current);
        updateRenderableRegionCodes(
          map,
          regionsRef.current,
          selectedRegionCodeRef.current,
          setRenderableRegionCodes,
        );
      });

      mapRef.current = map;
      const backgroundClickListener = maps.Event.addListener(
        map,
        "click",
        () => {
          onBackgroundClickRef.current?.();
        },
      );
      viewportListenersRef.current = [idleListener, backgroundClickListener];
      window.requestAnimationFrame(() => {
        if (shouldIgnore) {
          return;
        }

        if (initialPanOffsetX !== 0 && map.panBy) {
          map.panBy(new maps.Point(initialPanOffsetX, 0));
        }

        map.refresh();
        setIsMapReady(true);
        updateRenderableRegionCodes(
          map,
          regionsRef.current,
          selectedRegionCodeRef.current,
          setRenderableRegionCodes,
        );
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

      if (viewportAnimationFrameRef.current !== null) {
        window.cancelAnimationFrame(viewportAnimationFrameRef.current);
        viewportAnimationFrameRef.current = null;
      }

      viewportListenersRef.current = [];
      currentLocationMarkerRef.current?.setMap(null);
      currentLocationMarkerRef.current = null;
      clearSigunguBoundaryOverlays(
        sigunguOverlaysRef,
        sigunguListenersRef,
        maps,
      );
    };
  }, [clearRegionOverlays, initialPanOffsetX]);

  useEffect(() => {
    if (!isMapReady) {
      return;
    }

    let shouldIgnore = false;

    const loadSigunguBoundaries = async () => {
      try {
        const response = await getMapSigunguBoundaries({
          sido_code: "11",
          simplify: true,
        });

        if (!shouldIgnore) {
          setSigunguBoundaries(response.features);
        }
      } catch {
        if (!shouldIgnore) {
          setSigunguBoundaries([]);
        }
      }
    };

    void loadSigunguBoundaries();

    return () => {
      shouldIgnore = true;
    };
  }, [isMapReady]);

  useEffect(() => {
    const maps = getNaverMaps();

    if (!isMapReady || !maps || !mapRef.current) {
      return;
    }

    clearSigunguBoundaryOverlays(sigunguOverlaysRef, sigunguListenersRef, maps);

    sigunguBoundaries.forEach((boundary) => {
      if (!mapRef.current) {
        return;
      }

      const polygon = new maps.Polygon({
        clickable: true,
        fillColor: COLORS.secon[500],
        fillOpacity: DEFAULT_FILL_OPACITY,
        map: mapRef.current,
        paths: createNaverPolygonPaths(boundary.geometry, maps),
        strokeColor: COLORS.secon[500],
        strokeOpacity: DEFAULT_STROKE_OPACITY,
        strokeWeight: DEFAULT_STROKE_WEIGHT,
        zIndex: SIGUNGU_BOUNDARY_Z_INDEX,
      });
      const labelCenter = getGeometryLabelCenter(boundary.geometry, {
        lat: boundary.properties.center_lat,
        lng: boundary.properties.center_lng,
      });
      const marker = new maps.Marker({
        icon: {
          anchor: new maps.Point(0, 0),
          content: createSigunguLabelMarkerContent(boundary),
        },
        map: mapRef.current,
        position: new maps.LatLng(labelCenter.lat, labelCenter.lng),
        zIndex: SIGUNGU_LABEL_MARKER_Z_INDEX,
      });
      const overlay: SigunguBoundaryOverlay = {
        isHovered: false,
        marker,
        polygon,
      };
      const mouseoverListener = maps.Event.addListener(
        marker,
        "mouseover",
        () => {
          overlay.isHovered = true;
          updateSigunguBoundaryOverlayStyle(overlay);
        },
      );
      const mouseoutListener = maps.Event.addListener(
        marker,
        "mouseout",
        () => {
          overlay.isHovered = false;
          updateSigunguBoundaryOverlayStyle(overlay);
        },
      );
      const polygonMouseoverListener = maps.Event.addListener(
        polygon,
        "mouseover",
        () => {
          overlay.isHovered = true;
          updateSigunguBoundaryOverlayStyle(overlay);
        },
      );
      const polygonMouseoutListener = maps.Event.addListener(
        polygon,
        "mouseout",
        () => {
          overlay.isHovered = false;
          updateSigunguBoundaryOverlayStyle(overlay);
        },
      );
      const moveToRegionLabels = () => {
        if (!mapRef.current) {
          return;
        }

        const nextCenter = new maps.LatLng(labelCenter.lat, labelCenter.lng);

        if (mapRef.current.morph) {
          mapRef.current.morph(nextCenter, REGION_LABEL_MIN_ZOOM, {
            duration: 500,
          });
        } else if (mapRef.current.panTo) {
          mapRef.current.panTo(nextCenter);
          mapRef.current.setZoom(REGION_LABEL_MIN_ZOOM, true);
        } else {
          mapRef.current.setCenter(nextCenter);
          mapRef.current.setZoom(REGION_LABEL_MIN_ZOOM, true);
        }
        updateSigunguBoundaryVisibility(
          mapRef.current,
          sigunguOverlaysRef.current,
        );
      };
      const markerClickListener = maps.Event.addListener(
        marker,
        "click",
        moveToRegionLabels,
      );
      const polygonClickListener = maps.Event.addListener(
        polygon,
        "click",
        moveToRegionLabels,
      );

      sigunguOverlaysRef.current.push(overlay);
      sigunguListenersRef.current.push(mouseoverListener);
      sigunguListenersRef.current.push(mouseoutListener);
      sigunguListenersRef.current.push(polygonMouseoverListener);
      sigunguListenersRef.current.push(polygonMouseoutListener);
      sigunguListenersRef.current.push(markerClickListener);
      sigunguListenersRef.current.push(polygonClickListener);
    });

    updateSigunguBoundaryVisibility(mapRef.current, sigunguOverlaysRef.current);

    return () => {
      clearSigunguBoundaryOverlays(
        sigunguOverlaysRef,
        sigunguListenersRef,
        maps,
      );
    };
  }, [isMapReady, sigunguBoundaries]);

  useEffect(() => {
    if (!isMapReady || !mapRef.current) {
      return;
    }

    updateRenderableRegionCodes(
      mapRef.current,
      regions,
      selectedRegionCode,
      setRenderableRegionCodes,
    );
  }, [isMapReady, regions, selectedRegionCode]);

  const selectAndFocusRegion = useCallback(
    (region: MapRegionFeature) => {
      const maps = getNaverMaps();
      const map = mapRef.current;

      onRegionSelect(region);

      if (maps && map) {
        animateMapToRegion(map, maps, region, focusBoundsOptions);
      }
    },
    [focusBoundsOptions, onRegionSelect],
  );

  useEffect(() => {
    const maps = getNaverMaps();

    if (!isMapReady || !maps || !mapRef.current) {
      return;
    }

    clearRegionOverlays();

    const renderableRegions = regions.filter((region) =>
      renderableRegionCodes.has(region.region_code),
    );

    renderableRegions.forEach((region) => {
      if (!mapRef.current) {
        return;
      }

      const isSelected = region.region_code === selectedRegionCode;
      const polygon = new maps.Polygon({
        clickable: true,
        fillColor: isSelected ? COLORS.pri[500] : COLORS.pri[300],
        fillOpacity: isSelected ? SELECTED_FILL_OPACITY : DEFAULT_FILL_OPACITY,
        map: mapRef.current,
        paths: createNaverPolygonPaths(region.geometry, maps),
        strokeColor: COLORS.pri[900],
        strokeOpacity: isSelected ? 1 : DEFAULT_STROKE_OPACITY,
        strokeWeight: isSelected
          ? SELECTED_STROKE_WEIGHT
          : DEFAULT_STROKE_WEIGHT,
        zIndex: REGION_BOUNDARY_Z_INDEX,
      });
      const listener = maps.Event.addListener(polygon, "click", () =>
        selectAndFocusRegion(region),
      );
      const labelCenter = getGeometryLabelCenter(region.geometry, {
        lat: region.center_lat,
        lng: region.center_lng,
      });
      const regionMarker = new maps.Marker({
        icon: {
          anchor: new maps.Point(0, 0),
          content: createRegionLabelMarkerContent(region, isSelected),
        },
        map: mapRef.current,
        position: new maps.LatLng(labelCenter.lat, labelCenter.lng),
        zIndex: isSelected
          ? SELECTED_REGION_LABEL_MARKER_Z_INDEX
          : REGION_LABEL_MARKER_Z_INDEX,
      });
      const markerListener = maps.Event.addListener(regionMarker, "click", () =>
        selectAndFocusRegion(region),
      );
      const regionOverlay: RegionLabelMarker = {
        isHovered: false,
        isSelected,
        marker: regionMarker,
        polygon,
      };
      const markerMouseoverListener = maps.Event.addListener(
        regionMarker,
        "mouseover",
        () => {
          regionOverlay.isHovered = true;
          updateRegionBoundaryOverlayStyle(regionOverlay);
        },
      );
      const markerMouseoutListener = maps.Event.addListener(
        regionMarker,
        "mouseout",
        () => {
          regionOverlay.isHovered = false;
          updateRegionBoundaryOverlayStyle(regionOverlay);
        },
      );

      if (!shouldShowRegionLabel(mapRef.current.getZoom(), isSelected)) {
        regionMarker.setMap(null);
      }

      polygonsRef.current.push(polygon);
      regionMarkersRef.current.push(regionOverlay);
      listenersRef.current.push(listener);
      listenersRef.current.push(markerListener);
      listenersRef.current.push(markerMouseoverListener);
      listenersRef.current.push(markerMouseoutListener);
    });

    updateRegionLabelMarkerVisibility(mapRef.current, regionMarkersRef.current);

    return clearRegionOverlays;
  }, [
    clearRegionOverlays,
    isMapReady,
    selectAndFocusRegion,
    renderableRegionCodes,
    regions,
    selectedRegionCode,
  ]);

  useEffect(() => {
    const maps = getNaverMaps();

    if (!isMapReady || !maps || !mapRef.current) {
      return;
    }

    if (lastAppliedCenterUpdateKeyRef.current === centerUpdateKey) {
      return;
    }

    lastAppliedCenterUpdateKeyRef.current = centerUpdateKey;

    const requestedCenter = new maps.LatLng(center.lat, center.lng);
    const projection = mapRef.current.getProjection();
    const point = projection.fromCoordToPoint(requestedCenter);
    // Shift the map center left so the requested location sits in the visible area.
    const nextCenter = centerInsetLeft > 0
      ? projection.fromPointToCoord(new maps.Point(
          point.x - centerInsetLeft / 2 / projection.factor(mapRef.current.getZoom()),
          point.y,
        ))
      : requestedCenter;

    if (mapRef.current.panTo) {
      mapRef.current.panTo(nextCenter);
      return;
    }

    mapRef.current.setCenter(nextCenter);
  }, [center.lat, center.lng, centerUpdateKey, centerInsetLeft, isMapReady]);

  useEffect(() => {
    const maps = getNaverMaps();

    if (!focusedRegion) {
      lastFocusedRegionCodeRef.current = null;
      return;
    }

    if (
      !isMapReady ||
      !maps ||
      !mapRef.current ||
      lastFocusedRegionCodeRef.current === focusedRegion.region_code
    ) {
      return;
    }

    lastFocusedRegionCodeRef.current = focusedRegion.region_code;
    isApplyingFocusedRegionRef.current = true;
    fitMapToRegion(mapRef.current, maps, focusedRegion, focusBoundsOptions);
  }, [focusBoundsOptions, focusedRegion, isMapReady]);

  useEffect(() => {
    if (!isMapReady || !mapRef.current) {
      return;
    }

    if (isApplyingFocusedRegionRef.current) {
      isApplyingFocusedRegionRef.current = false;
      return;
    }

    if (mapRef.current.getZoom() === zoom) {
      return;
    }

    mapRef.current.setZoom(zoom);
    updateRegionLabelMarkerVisibility(mapRef.current, regionMarkersRef.current);
    updateSigunguBoundaryVisibility(mapRef.current, sigunguOverlaysRef.current);
    updateHousingPinVisibility(mapRef.current, housingPinMarkersRef.current);
  }, [isMapReady, zoom]);

  useEffect(() => {
    const maps = getNaverMaps();

    if (!isMapReady || !maps || !mapRef.current) {
      return;
    }

    const map = mapRef.current;

    housingPins.forEach((pin) => {
      const isSelected = pin.id === selectedHousingPinId;
      const marker = new maps.Marker({
        icon: {
          anchor: new maps.Point(0, 0),
          content: createHousingPinMarkerContent(pin, isSelected),
        },
        map,
        position: new maps.LatLng(pin.lat, pin.lng),
        zIndex: isSelected
          ? SELECTED_HOUSING_PIN_MARKER_Z_INDEX
          : HOUSING_PIN_MARKER_Z_INDEX,
      });
      const clickListener = maps.Event.addListener(marker, "click", () =>
        onHousingPinSelectRef.current?.(pin),
      );

      housingPinMarkersRef.current.push(marker);
      housingPinListenersRef.current.push(clickListener);
    });

    updateHousingPinVisibility(map, housingPinMarkersRef.current);

    return () => {
      housingPinListenersRef.current.forEach((listener) =>
        maps.Event.removeListener(listener),
      );
      housingPinMarkersRef.current.forEach((marker) => marker.setMap(null));
      housingPinListenersRef.current = [];
      housingPinMarkersRef.current = [];
    };
  }, [housingPins, isMapReady, selectedHousingPinId]);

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
 * @function fitMapToRegion
 * @param {NaverMap} map - Active map instance.
 * @param {NaverMapsNamespace} maps - Naver Maps constructors.
 * @param {MapRegionFeature} region - Region to display.
 * @param {NaverMapFitBoundsOptions} options - Visible-area margins and zoom cap.
 * @returns {void}
 * @example fitMapToRegion(map, maps, region, focusBoundsOptions)
 * @note Includes every polygon ring for route-based region focus.
 */
function fitMapToRegion(
  map: NaverMap,
  maps: NaverMapsNamespace,
  region: MapRegionFeature,
  options?: NaverMapFitBoundsOptions,
): void {
  const bounds = getGeometryBounds(region.geometry);

  if (bounds && map.fitBounds) {
    map.fitBounds(bounds, options);
    return;
  }

  const labelCenter = getGeometryLabelCenter(region.geometry, {
    lat: region.center_lat,
    lng: region.center_lng,
  });

  map.setCenter(new maps.LatLng(labelCenter.lat, labelCenter.lng));
  map.setZoom(options?.maxZoom ?? 18, true);
}

/**
 * @function animateMapToRegion
 * @param {NaverMap} map - Active map instance.
 * @param {NaverMapsNamespace} maps - Naver Maps constructors.
 * @param {MapRegionFeature} region - Selected region and its boundary.
 * @param {NaverMapFitBoundsOptions} options - Area reserved for map overlays.
 * @returns {void}
 * @example animateMapToRegion(map, maps, region, focusBoundsOptions)
 * @note Centers the actual label in the visible area and keeps dong labels visible.
 */
function animateMapToRegion(
  map: NaverMap,
  maps: NaverMapsNamespace,
  region: MapRegionFeature,
  options?: NaverMapFitBoundsOptions,
): void {
  const labelCenter = getGeometryLabelCenter(region.geometry, {
    lat: region.center_lat,
    lng: region.center_lng,
  });
  const labelPosition = new maps.LatLng(labelCenter.lat, labelCenter.lng);
  const bounds = getGeometryBounds(region.geometry);
  const projection = map.getProjection();
  const { width, height } = map.getSize();
  const left = options?.left ?? 0;
  const right = options?.right ?? 0;
  const top = options?.top ?? 0;
  const bottom = options?.bottom ?? 0;
  const halfWidth = (width - left - right) / 2 - REGION_FOCUS_INNER_PADDING;
  const halfHeight = (height - top - bottom) / 2 - REGION_FOCUS_INNER_PADDING;

  if (!bounds || halfWidth <= 0 || halfHeight <= 0) {
    if (map.morph) {
      map.morph(labelPosition, REGION_LABEL_MIN_ZOOM, {
        duration: REGION_FOCUS_DURATION_MS,
      });
    } else {
      map.setCenter(labelPosition);
      map.setZoom(REGION_LABEL_MIN_ZOOM, true);
    }

    return;
  }

  const labelPoint = projection.fromCoordToPoint(labelPosition);
  const southWestPoint = projection.fromCoordToPoint(
    new maps.LatLng(bounds.south, bounds.west),
  );
  const northEastPoint = projection.fromCoordToPoint(
    new maps.LatLng(bounds.north, bounds.east),
  );
  const horizontalSpan = Math.max(
    Math.abs(labelPoint.x - southWestPoint.x),
    Math.abs(labelPoint.x - northEastPoint.x),
  );
  const verticalSpan = Math.max(
    Math.abs(labelPoint.y - southWestPoint.y),
    Math.abs(labelPoint.y - northEastPoint.y),
  );
  const maxZoom = Math.max(
    REGION_LABEL_MIN_ZOOM,
    Math.floor(options?.maxZoom ?? 18),
  );
  let targetZoom = REGION_LABEL_MIN_ZOOM;

  for (let zoom = maxZoom; zoom >= REGION_LABEL_MIN_ZOOM; zoom -= 1) {
    const scale = projection.factor(zoom);

    if (
      horizontalSpan * scale <= halfWidth &&
      verticalSpan * scale <= halfHeight
    ) {
      targetZoom = zoom;
      break;
    }
  }

  const scale = projection.factor(targetZoom);
  const visibleCenterX = (left + width - right) / 2;
  const visibleCenterY = (top + height - bottom) / 2;
  const targetCenter = projection.fromPointToCoord(
    new maps.Point(
      labelPoint.x - (visibleCenterX - width / 2) / scale,
      labelPoint.y - (visibleCenterY - height / 2) / scale,
    ),
  );

  if (map.morph) {
    map.morph(targetCenter, targetZoom, {
      duration: REGION_FOCUS_DURATION_MS,
    });
  } else {
    map.setCenter(targetCenter);
    map.setZoom(targetZoom, true);
  }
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
 * @function getGeometryBounds
 *
 * @param {RegionGeometry} geometry - 화면에 맞춰 표시할 지역 경계 geometry입니다.
 * @returns {NaverMapLatLngBoundsLiteral | null} - 전체 Polygon을 감싸는 위경도 경계입니다.
 * @example getGeometryBounds(region.geometry)
 * @note Polygon과 MultiPolygon의 모든 좌표를 포함해 fitBounds에 전달할 범위를 계산합니다.
 * @author 목소연
 */
function getGeometryBounds(
  geometry: RegionGeometry,
): NaverMapLatLngBoundsLiteral | null {
  const polygons =
    geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
  let south = Number.POSITIVE_INFINITY;
  let west = Number.POSITIVE_INFINITY;
  let north = Number.NEGATIVE_INFINITY;
  let east = Number.NEGATIVE_INFINITY;

  polygons.forEach((polygon) => {
    polygon.forEach((ring) => {
      ring.forEach(([lng, lat]) => {
        south = Math.min(south, lat);
        west = Math.min(west, lng);
        north = Math.max(north, lat);
        east = Math.max(east, lng);
      });
    });
  });

  if (![south, west, north, east].every(Number.isFinite)) {
    return null;
  }

  return { south, west, north, east };
}

/**
 * @function getGeometryLabelCenter
 *
 * @param {RegionGeometry} geometry - 라벨을 배치할 지역 경계 geometry입니다.
 * @param {MapCenter} fallback - 유효한 경계를 찾지 못했을 때 사용할 API 중심점입니다.
 * @returns {MapCenter} - 폴리곤 내부에서 경계와 충분히 떨어진 라벨 중심점입니다.
 * @example getGeometryLabelCenter(region.geometry, { lat: 37.57, lng: 126.98 })
 * @note MultiPolygon은 가장 큰 면적의 폴리곤을 사용하고 계산 결과를 geometry 단위로 캐시합니다.
 * @author 목소연
 */
function getGeometryLabelCenter(
  geometry: RegionGeometry,
  fallback: MapCenter,
): MapCenter {
  const cachedCenter = geometryLabelCenterCache.get(geometry);

  if (cachedCenter) {
    return cachedCenter;
  }

  const polygon = getLargestGeometryPolygon(geometry);
  const outerRing = polygon?.[0];

  if (!polygon || !outerRing || outerRing.length < 3) {
    geometryLabelCenterCache.set(geometry, fallback);
    return fallback;
  }

  const bounds = getRingBounds(outerRing);
  const centroid = getRingCentroid(outerRing);
  const candidates: RegionCoordinate[] = [
    [fallback.lng, fallback.lat],
    [(bounds.minLng + bounds.maxLng) / 2, (bounds.minLat + bounds.maxLat) / 2],
  ];

  if (centroid) {
    candidates.push(centroid);
  }

  const cellWidth = (bounds.maxLng - bounds.minLng) / LABEL_CENTER_GRID_SIZE;
  const cellHeight = (bounds.maxLat - bounds.minLat) / LABEL_CENTER_GRID_SIZE;

  for (let row = 0; row < LABEL_CENTER_GRID_SIZE; row += 1) {
    for (let column = 0; column < LABEL_CENTER_GRID_SIZE; column += 1) {
      candidates.push([
        bounds.minLng + (column + 0.5) * cellWidth,
        bounds.minLat + (row + 0.5) * cellHeight,
      ]);
    }
  }

  let bestPoint: RegionCoordinate | null = null;
  let bestDistance = -1;

  const getCandidateDistance = (candidate: RegionCoordinate) => {
    if (!isPointInsidePolygon(candidate, polygon)) {
      return null;
    }

    return getMinimumDistanceToPolygonEdges(candidate, polygon);
  };

  for (const candidate of candidates) {
    const distance = getCandidateDistance(candidate);

    if (distance !== null && distance > bestDistance) {
      bestDistance = distance;
      bestPoint = candidate;
    }
  }

  if (bestPoint) {
    let searchWidth = cellWidth;
    let searchHeight = cellHeight;

    for (let iteration = 0; iteration < 4; iteration += 1) {
      searchWidth /= 2;
      searchHeight /= 2;

      const [bestLng, bestLat] = bestPoint;

      for (let row = -1; row <= 1; row += 1) {
        for (let column = -1; column <= 1; column += 1) {
          const candidate: RegionCoordinate = [
            bestLng + column * searchWidth,
            bestLat + row * searchHeight,
          ];
          const distance = getCandidateDistance(candidate);

          if (distance !== null && distance > bestDistance) {
            bestDistance = distance;
            bestPoint = candidate;
          }
        }
      }
    }
  }

  const center = bestPoint
    ? { lat: bestPoint[1], lng: bestPoint[0] }
    : fallback;

  geometryLabelCenterCache.set(geometry, center);
  return center;
}

/**
 * @function getLargestGeometryPolygon
 *
 * @param {RegionGeometry} geometry - Polygon 또는 MultiPolygon geometry입니다.
 * @returns {RegionCoordinate[][] | null} - 외곽선 면적이 가장 큰 폴리곤입니다.
 * @example getLargestGeometryPolygon(boundary.geometry)
 * @author 목소연
 */
function getLargestGeometryPolygon(
  geometry: RegionGeometry,
): RegionCoordinate[][] | null {
  const polygons =
    geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;

  return (
    polygons.reduce<RegionCoordinate[][] | null>((largest, polygon) => {
      const area = Math.abs(getRingArea(polygon[0] ?? []));
      const largestArea = largest
        ? Math.abs(getRingArea(largest[0] ?? []))
        : -1;

      return area > largestArea ? polygon : largest;
    }, null) ?? null
  );
}

/**
 * @function getRingArea
 *
 * @param {RegionCoordinate[]} ring - 폐합 여부와 무관한 선형 링 좌표입니다.
 * @returns {number} - 부호가 있는 평면 다각형 면적입니다.
 * @example getRingArea(polygon[0])
 * @author 목소연
 */
function getRingArea(ring: RegionCoordinate[]): number {
  return (
    ring.reduce((area, coordinate, index) => {
      const nextCoordinate = ring[(index + 1) % ring.length];

      if (!nextCoordinate) {
        return area;
      }

      return (
        area +
        coordinate[0] * nextCoordinate[1] -
        nextCoordinate[0] * coordinate[1]
      );
    }, 0) / 2
  );
}

/**
 * @function getRingCentroid
 *
 * @param {RegionCoordinate[]} ring - 중심점을 계산할 외곽 링입니다.
 * @returns {RegionCoordinate | null} - 면적 가중 중심점 또는 계산 불가 시 null입니다.
 * @example getRingCentroid(polygon[0])
 * @author 목소연
 */
function getRingCentroid(ring: RegionCoordinate[]): RegionCoordinate | null {
  const signedArea = getRingArea(ring);

  if (Math.abs(signedArea) < Number.EPSILON) {
    return null;
  }

  let lngSum = 0;
  let latSum = 0;

  ring.forEach((coordinate, index) => {
    const nextCoordinate = ring[(index + 1) % ring.length];

    if (!nextCoordinate) {
      return;
    }

    const cross =
      coordinate[0] * nextCoordinate[1] - nextCoordinate[0] * coordinate[1];
    lngSum += (coordinate[0] + nextCoordinate[0]) * cross;
    latSum += (coordinate[1] + nextCoordinate[1]) * cross;
  });

  const scale = 1 / (6 * signedArea);
  return [lngSum * scale, latSum * scale];
}

/**
 * @function getRingBounds
 *
 * @param {RegionCoordinate[]} ring - 범위를 계산할 외곽 링입니다.
 * @returns {{ minLng: number; minLat: number; maxLng: number; maxLat: number }} - 링의 경계 상자입니다.
 * @example getRingBounds(polygon[0])
 * @author 목소연
 */
function getRingBounds(ring: RegionCoordinate[]): {
  minLng: number;
  minLat: number;
  maxLng: number;
  maxLat: number;
} {
  return ring.reduce(
    (bounds, [lng, lat]) => ({
      minLng: Math.min(bounds.minLng, lng),
      minLat: Math.min(bounds.minLat, lat),
      maxLng: Math.max(bounds.maxLng, lng),
      maxLat: Math.max(bounds.maxLat, lat),
    }),
    {
      minLng: Number.POSITIVE_INFINITY,
      minLat: Number.POSITIVE_INFINITY,
      maxLng: Number.NEGATIVE_INFINITY,
      maxLat: Number.NEGATIVE_INFINITY,
    },
  );
}

/**
 * @function isPointInsidePolygon
 *
 * @param {RegionCoordinate} point - 포함 여부를 확인할 좌표입니다.
 * @param {RegionCoordinate[][]} polygon - 첫 링이 외곽선이고 이후 링이 구멍인 폴리곤입니다.
 * @returns {boolean} - 좌표가 폴리곤의 실제 면 내부에 있으면 true입니다.
 * @example isPointInsidePolygon([126.98, 37.57], polygon)
 * @author 목소연
 */
function isPointInsidePolygon(
  point: RegionCoordinate,
  polygon: RegionCoordinate[][],
): boolean {
  const [outerRing, ...holes] = polygon;

  return Boolean(
    outerRing &&
    isPointInsideRing(point, outerRing) &&
    !holes.some((hole) => isPointInsideRing(point, hole)),
  );
}

/**
 * @function isPointInsideRing
 *
 * @param {RegionCoordinate} point - 포함 여부를 확인할 좌표입니다.
 * @param {RegionCoordinate[]} ring - 검사할 선형 링입니다.
 * @returns {boolean} - ray casting 결과 좌표가 링 내부이면 true입니다.
 * @example isPointInsideRing([126.98, 37.57], polygon[0])
 * @author 목소연
 */
function isPointInsideRing(
  [pointLng, pointLat]: RegionCoordinate,
  ring: RegionCoordinate[],
): boolean {
  let isInside = false;

  for (
    let index = 0, previous = ring.length - 1;
    index < ring.length;
    previous = index, index += 1
  ) {
    const [lng, lat] = ring[index];
    const [previousLng, previousLat] = ring[previous];
    const crossesRay =
      lat > pointLat !== previousLat > pointLat &&
      pointLng <
        ((previousLng - lng) * (pointLat - lat)) / (previousLat - lat) + lng;

    if (crossesRay) {
      isInside = !isInside;
    }
  }

  return isInside;
}

/**
 * @function getMinimumDistanceToPolygonEdges
 *
 * @param {RegionCoordinate} point - 경계와의 거리를 측정할 좌표입니다.
 * @param {RegionCoordinate[][]} polygon - 외곽선과 구멍을 포함한 폴리곤입니다.
 * @returns {number} - 가장 가까운 경계 선분까지의 거리 제곱입니다.
 * @example getMinimumDistanceToPolygonEdges(point, polygon)
 * @author 목소연
 */
function getMinimumDistanceToPolygonEdges(
  point: RegionCoordinate,
  polygon: RegionCoordinate[][],
): number {
  return polygon.reduce((minimumDistance, ring) => {
    return ring.reduce((ringMinimum, coordinate, index) => {
      const nextCoordinate = ring[(index + 1) % ring.length];

      if (!nextCoordinate) {
        return ringMinimum;
      }

      return Math.min(
        ringMinimum,
        getSquaredDistanceToSegment(point, coordinate, nextCoordinate),
      );
    }, minimumDistance);
  }, Number.POSITIVE_INFINITY);
}

/**
 * @function getSquaredDistanceToSegment
 *
 * @param {RegionCoordinate} point - 거리 계산 기준 좌표입니다.
 * @param {RegionCoordinate} start - 선분 시작 좌표입니다.
 * @param {RegionCoordinate} end - 선분 끝 좌표입니다.
 * @returns {number} - 좌표에서 선분까지의 평면 거리 제곱입니다.
 * @example getSquaredDistanceToSegment(point, start, end)
 * @author 목소연
 */
function getSquaredDistanceToSegment(
  point: RegionCoordinate,
  start: RegionCoordinate,
  end: RegionCoordinate,
): number {
  const deltaLng = end[0] - start[0];
  const deltaLat = end[1] - start[1];
  const segmentLengthSquared = deltaLng ** 2 + deltaLat ** 2;
  const projection =
    segmentLengthSquared === 0
      ? 0
      : Math.max(
          0,
          Math.min(
            1,
            ((point[0] - start[0]) * deltaLng +
              (point[1] - start[1]) * deltaLat) /
              segmentLengthSquared,
          ),
        );
  const projectedLng = start[0] + projection * deltaLng;
  const projectedLat = start[1] + projection * deltaLat;

  return (point[0] - projectedLng) ** 2 + (point[1] - projectedLat) ** 2;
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
 * @function createSigunguLabelMarkerContent
 *
 * @param {MapSigunguBoundaryFeature} boundary - 지도 위에 표시할 시군구 경계 정보입니다.
 * @returns {string} - 네이버 Marker icon content HTML입니다.
 * @example createSigunguLabelMarkerContent(boundary)
 * @note 낮은 줌에서 법정동 라벨 대신 지역구 라벨을 먼저 보여줍니다.
 * @author 목소연
 */
function createSigunguLabelMarkerContent(
  boundary: MapSigunguBoundaryFeature,
): string {
  const label = escapeHtml(boundary.properties.sigungu_name);

  return `
    <button
      aria-label="${label} 지역구 확대"
      style="
        display: flex;
        height: 44px;
        align-items: center;
        justify-content: center;
        border: 0;
        border-radius: 22px;
        background: ${COLORS.gray[700]};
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
 * @function updateRegionLabelMarkerVisibility
 *
 * @param {NaverMap} map - 현재 네이버 지도 인스턴스입니다.
 * @param {RegionLabelMarker[]} markers - 지도에 생성된 지역 라벨 마커 목록입니다.
 * @returns {void}
 * @example updateRegionLabelMarkerVisibility(map, markers)
 * @note 시군구별 전환 줌에 따라 라벨 겹침을 줄이고, 선택 지역 라벨은 항상 유지합니다.
 * @author 목소연
 */
function updateRegionLabelMarkerVisibility(
  map: NaverMap,
  markers: RegionLabelMarker[],
): void {
  const currentZoom = map.getZoom();

  markers.forEach((markerOverlay) => {
    const { isSelected, marker } = markerOverlay;

    marker.setMap(shouldShowRegionLabel(currentZoom, isSelected) ? map : null);
    updateRegionBoundaryOverlayStyle(markerOverlay);
  });
}

/**
 * @function updateRegionBoundaryOverlayStyle
 *
 * @param {RegionLabelMarker} overlay - 스타일을 갱신할 법정동 라벨/경계 overlay입니다.
 * @returns {void}
 * @example updateRegionBoundaryOverlayStyle(overlay)
 * @note 선택 또는 라벨 hover 상태인 법정동만 stroke/fill을 표시합니다.
 * @author 목소연
 */
function updateRegionBoundaryOverlayStyle(overlay: RegionLabelMarker): void {
  const shouldHighlight = overlay.isSelected || overlay.isHovered;

  overlay.polygon.setOptions({
    fillColor: overlay.isSelected ? COLORS.pri[500] : COLORS.pri[300],
    fillOpacity: overlay.isSelected
      ? SELECTED_FILL_OPACITY
      : overlay.isHovered
        ? HOVER_FILL_OPACITY
        : DEFAULT_FILL_OPACITY,
    strokeOpacity: shouldHighlight ? 1 : DEFAULT_STROKE_OPACITY,
    strokeWeight: shouldHighlight
      ? SELECTED_STROKE_WEIGHT
      : DEFAULT_STROKE_WEIGHT,
  });
}

/**
 * @function updateSigunguBoundaryVisibility
 *
 * @param {NaverMap} map - 현재 네이버 지도 인스턴스입니다.
 * @param {SigunguBoundaryOverlay[]} overlays - 지도에 생성된 시군구 라벨/경계 목록입니다.
 * @returns {void}
 * @example updateSigunguBoundaryVisibility(map, overlays)
 * @note 법정동 라벨이 노출되기 전 줌 레벨에서만 시군구 라벨을 표시합니다.
 * @author 목소연
 */
function updateSigunguBoundaryVisibility(
  map: NaverMap,
  overlays: SigunguBoundaryOverlay[],
): void {
  const currentZoom = map.getZoom();

  overlays.forEach((overlay) => {
    const shouldShow = shouldShowSigunguBoundary(currentZoom);

    overlay.marker.setMap(shouldShow ? map : null);
    overlay.polygon.setMap(shouldShow ? map : null);

    if (!shouldShow) {
      overlay.isHovered = false;
    }

    updateSigunguBoundaryOverlayStyle(overlay);
  });
}

/**
 * @function updateSigunguBoundaryOverlayStyle
 *
 * @param {SigunguBoundaryOverlay} overlay - 스타일을 갱신할 시군구 경계 overlay입니다.
 * @returns {void}
 * @example updateSigunguBoundaryOverlayStyle(overlay)
 * @note hover된 시군구만 호버 경계 스타일로 강조합니다.
 * @author 목소연
 */
function updateSigunguBoundaryOverlayStyle(
  overlay: SigunguBoundaryOverlay,
): void {
  overlay.polygon.setOptions({
    fillOpacity: overlay.isHovered ? HOVER_FILL_OPACITY : DEFAULT_FILL_OPACITY,
    strokeOpacity: overlay.isHovered ? 1 : DEFAULT_STROKE_OPACITY,
    strokeWeight: overlay.isHovered
      ? SELECTED_STROKE_WEIGHT
      : DEFAULT_STROKE_WEIGHT,
  });
}

function updateRenderableRegionCodes(
  map: NaverMap,
  regions: MapRegionFeature[],
  selectedRegionCode: string | undefined,
  setRenderableRegionCodes: Dispatch<SetStateAction<Set<string>>>,
): void {
  const nextRegionCodes = getRenderableRegionCodes(
    map,
    regions,
    selectedRegionCode,
  );

  setRenderableRegionCodes((previousRegionCodes) => {
    if (isSameStringSet(previousRegionCodes, nextRegionCodes)) {
      return previousRegionCodes;
    }

    return nextRegionCodes;
  });
}

function getRenderableRegionCodes(
  map: NaverMap,
  regions: MapRegionFeature[],
  selectedRegionCode: string | undefined,
): Set<string> {
  const selectedRegionCodes = selectedRegionCode
    ? new Set([selectedRegionCode])
    : new Set<string>();

  const currentZoom = map.getZoom();
  const center = map.getCenter();
  const paddedBounds = getPaddedMapBounds(map);
  const visibleRegions = regions
    .filter(
      (region) =>
        currentZoom >= REGION_LABEL_MIN_ZOOM &&
        isRegionCenterInBounds(region, paddedBounds),
    )
    .map((region) => ({
      distance: getSquaredDistance(
        region.center_lat,
        region.center_lng,
        center,
      ),
      region,
    }))
    .sort((previousRegion, nextRegion) => {
      if (previousRegion.region.region_code === selectedRegionCode) {
        return -1;
      }

      if (nextRegion.region.region_code === selectedRegionCode) {
        return 1;
      }

      return previousRegion.distance - nextRegion.distance;
    })
    .slice(0, MAX_RENDERED_REGION_OVERLAYS);

  visibleRegions.forEach(({ region }) => {
    selectedRegionCodes.add(region.region_code);
  });

  return selectedRegionCodes;
}

function getPaddedMapBounds(map: NaverMap) {
  const bounds = map.getBounds();
  const southWest = bounds.getSW();
  const northEast = bounds.getNE();
  const latPadding =
    Math.abs(northEast.lat() - southWest.lat()) *
    REGION_RENDER_BOUNDS_PADDING_RATIO;
  const lngPadding =
    Math.abs(northEast.lng() - southWest.lng()) *
    REGION_RENDER_BOUNDS_PADDING_RATIO;

  return {
    maxLat: northEast.lat() + latPadding,
    maxLng: northEast.lng() + lngPadding,
    minLat: southWest.lat() - latPadding,
    minLng: southWest.lng() - lngPadding,
  };
}

function isRegionCenterInBounds(
  region: MapRegionFeature,
  bounds: ReturnType<typeof getPaddedMapBounds>,
): boolean {
  return (
    region.center_lat >= bounds.minLat &&
    region.center_lat <= bounds.maxLat &&
    region.center_lng >= bounds.minLng &&
    region.center_lng <= bounds.maxLng
  );
}

function getSquaredDistance(
  lat: number,
  lng: number,
  center: NaverMapLatLng,
): number {
  return (lat - center.lat()) ** 2 + (lng - center.lng()) ** 2;
}

function isSameStringSet(
  previousSet: Set<string>,
  nextSet: Set<string>,
): boolean {
  if (previousSet.size !== nextSet.size) {
    return false;
  }

  for (const value of previousSet) {
    if (!nextSet.has(value)) {
      return false;
    }
  }

  return true;
}

function scheduleViewportChange(
  map: NaverMap,
  animationFrameRef: MutableRefObject<number | null>,
  lastViewportRef: MutableRefObject<{ center: MapCenter; zoom: number } | null>,
  onViewportChangeRef: MutableRefObject<
    NaverMapCanvasProps["onViewportChange"] | undefined
  >,
): void {
  if (animationFrameRef.current !== null) {
    window.cancelAnimationFrame(animationFrameRef.current);
  }

  animationFrameRef.current = window.requestAnimationFrame(() => {
    const currentCenter = map.getCenter();
    const nextViewport = {
      center: {
        lat: currentCenter.lat(),
        lng: currentCenter.lng(),
      },
      zoom: map.getZoom(),
    };
    const lastViewport = lastViewportRef.current;

    animationFrameRef.current = null;

    if (
      lastViewport &&
      lastViewport.zoom === nextViewport.zoom &&
      isSameMapCenter(lastViewport.center, nextViewport.center)
    ) {
      return;
    }

    lastViewportRef.current = nextViewport;
    onViewportChangeRef.current?.(nextViewport);
  });
}

function isSameMapCenter(
  previousCenter: MapCenter,
  nextCenter: MapCenter,
): boolean {
  return (
    Math.abs(previousCenter.lat - nextCenter.lat) < MAP_CENTER_EPSILON &&
    Math.abs(previousCenter.lng - nextCenter.lng) < MAP_CENTER_EPSILON
  );
}

/**
 * @function shouldShowRegionLabel
 *
 * @param {number} zoom - 현재 지도 줌 레벨입니다.
 * @param {boolean} isSelected - 선택된 지역 라벨 여부입니다.
 * @returns {boolean} - 라벨 마커 노출 여부입니다.
 * @example shouldShowRegionLabel(15, false)
 * @note 기본 라벨은 공통 전환 줌 이상에서만 보여주고 선택 라벨은 항상 표시합니다.
 * @author 목소연
 */
function shouldShowRegionLabel(zoom: number, isSelected: boolean): boolean {
  return isSelected || zoom >= REGION_LABEL_MIN_ZOOM;
}

/**
 * @function shouldShowSigunguBoundary
 *
 * @param {number} zoom - 현재 지도 줌 레벨입니다.
 * @returns {boolean} - 시군구 경계 노출 여부입니다.
 * @example shouldShowSigunguBoundary(14)
 * @note 법정동 라벨이 표시되는 전환 줌부터 해당 시군구 라벨과 경계를 숨겨 두 라벨이 겹치지 않게 합니다.
 * @author 목소연
 */
function shouldShowSigunguBoundary(zoom: number): boolean {
  return zoom < REGION_LABEL_MIN_ZOOM;
}

/**
 * @function clearSigunguBoundaryOverlays
 *
 * @param {React.MutableRefObject<SigunguBoundaryOverlay[]>} overlaysRef - 시군구 overlay ref입니다.
 * @param {React.MutableRefObject<NaverMapListener[]>} listenersRef - 시군구 이벤트 listener ref입니다.
 * @param {NaverMapsNamespace | null} maps - 네이버 지도 SDK namespace입니다.
 * @returns {void}
 * @example clearSigunguBoundaryOverlays(overlaysRef, listenersRef, maps)
 * @note 시군구 경계와 라벨을 다시 만들기 전 이벤트와 지도 객체를 정리합니다.
 * @author 목소연
 */
function clearSigunguBoundaryOverlays(
  overlaysRef: MutableRefObject<SigunguBoundaryOverlay[]>,
  listenersRef: MutableRefObject<NaverMapListener[]>,
  maps: NaverMapsNamespace | null,
): void {
  if (maps) {
    listenersRef.current.forEach((listener) =>
      maps.Event.removeListener(listener),
    );
  }

  overlaysRef.current.forEach(({ marker, polygon }) => {
    marker.setMap(null);
    polygon.setMap(null);
  });
  overlaysRef.current = [];
  listenersRef.current = [];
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
 * @function createHousingPinMarkerContent
 *
 * @param {YouthHousingPin} pin - 지도에 표시할 청년 주택입니다.
 * @param {boolean} isSelected - 사이드패널에 열린 주택인지 여부입니다.
 * @returns {string} - 네이버 Marker icon content HTML입니다.
 * @example createHousingPinMarkerContent(pin, false)
 * @note default/hover/active 스타일은 globals.css의 .youth-housing-pin에서 관리합니다.
 */
function createHousingPinMarkerContent(
  pin: YouthHousingPin,
  isSelected: boolean,
): string {
  const label = escapeHtml(pin.name);

  return `
    <button
      aria-label="${label} 청년 주택 정보 보기"
      aria-pressed="${isSelected}"
      class="youth-housing-pin"
      data-active="${isSelected}"
      type="button"
    >
      <span class="youth-housing-pin__body">
        <svg aria-hidden="true" class="youth-housing-pin__icon" fill="none" viewBox="0 0 24 24">
          <path d="M3.5 10.5 12 3.5l8.5 7" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"/>
          <path d="M5.5 9v11.5h13V9" stroke="currentColor" stroke-linejoin="round" stroke-width="2"/>
          <path d="M10 20.5v-5.5h4v5.5" stroke="currentColor" stroke-linejoin="round" stroke-width="2"/>
        </svg>
        <span class="youth-housing-pin__name">${label}</span>
      </span>
      <span aria-hidden="true" class="youth-housing-pin__tail"></span>
    </button>
  `;
}

/**
 * @function updateHousingPinVisibility
 *
 * @param {NaverMap} map - 현재 네이버 지도 인스턴스입니다.
 * @param {NaverMapMarker[]} markers - 청년 주택 핀 마커 목록입니다.
 * @returns {void}
 * @example updateHousingPinVisibility(map, markers)
 * @note 법정동 라벨이 노출되는 줌부터 핀을 함께 보여줍니다.
 */
function updateHousingPinVisibility(
  map: NaverMap,
  markers: NaverMapMarker[],
): void {
  const shouldShow = map.getZoom() >= REGION_LABEL_MIN_ZOOM;

  markers.forEach((marker) => marker.setMap(shouldShow ? map : null));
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
