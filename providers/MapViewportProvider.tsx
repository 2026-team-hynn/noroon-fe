"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

export interface MapCenter {
  lat: number;
  lng: number;
}

interface MapViewportProviderProps {
  children: ReactNode;
}

interface MapViewportContextValue {
  center: MapCenter;
  centerUpdateKey: number;
  currentLocation: MapCenter | null;
  isInitialLocationReady: boolean;
  zoom: number;
  initializeCurrentLocation: () => void;
  moveToMapCenter: (center: MapCenter) => void;
  moveToCurrentLocation: () => void;
  updateViewport: (viewport: { center: MapCenter; zoom?: number }) => void;
}

export const DEFAULT_MAP_CENTER: MapCenter = {
  lat: 37.5459,
  lng: 127.1368,
};

export const DEFAULT_MAP_ZOOM = 14;

const MapViewportContext = createContext<MapViewportContextValue | null>(null);
const MAP_CENTER_EPSILON = 0.000001;

/**
 * @function isSameMapCenter
 *
 * @param {MapCenter} previousCenter - 이전 지도 중심 좌표입니다.
 * @param {MapCenter} nextCenter - 다음 지도 중심 좌표입니다.
 * @returns {boolean} - 화면상 동일하게 볼 수 있는 좌표인지 여부입니다.
 * @example isSameMapCenter(previous, next)
 * @note SDK idle 이벤트에서 같은 좌표를 반복 저장하지 않기 위해 사용합니다.
 * @author 목소연
 */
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
 * @component MapViewportProvider
 *
 * @param {MapViewportProviderProps} props - 지도 viewport 상태를 공유할 하위 컴포넌트입니다.
 * @returns {JSX.Element} - 홈/검색/랭킹에서 공유하는 지도 위치 Provider입니다.
 * @example <MapViewportProvider>{children}</MapViewportProvider>
 * @note 라우트 이동 시에도 사용자가 이동한 지도 중심과 줌을 유지하기 위해 사용합니다.
 * @author 목소연
 */
export default function MapViewportProvider({
  children,
}: MapViewportProviderProps) {
  const [center, setCenter] = useState<MapCenter>(DEFAULT_MAP_CENTER);
  const [zoom, setZoom] = useState(DEFAULT_MAP_ZOOM);
  const [centerUpdateKey, setCenterUpdateKey] = useState(0);
  const [currentLocation, setCurrentLocation] = useState<MapCenter | null>(
    null,
  );
  const [isInitialLocationReady, setIsInitialLocationReady] = useState(false);
  const hasInitializedCurrentLocationRef = useRef(false);
  const hasUserChangedViewportRef = useRef(false);

  const updateViewport = useCallback(
    ({
      center: nextCenter,
      zoom: nextZoom,
    }: {
      center: MapCenter;
      zoom?: number;
    }) => {
      setCenter((previousCenter) => {
        if (isSameMapCenter(previousCenter, nextCenter)) {
          return previousCenter;
        }

        hasUserChangedViewportRef.current = true;
        return nextCenter;
      });

      if (typeof nextZoom === "number") {
        setZoom((previousZoom) =>
          previousZoom === nextZoom ? previousZoom : nextZoom,
        );
      }
    },
    [],
  );

  const moveToFallbackCenter = useCallback(() => {
    setCenter(DEFAULT_MAP_CENTER);
    setCurrentLocation(null);
    setIsInitialLocationReady(true);
    setCenterUpdateKey((currentKey) => currentKey + 1);
  }, []);

  const moveToMapCenter = useCallback((nextCenter: MapCenter) => {
    setCenter(nextCenter);
    setIsInitialLocationReady(true);
    setCenterUpdateKey((currentKey) => currentKey + 1);
    hasUserChangedViewportRef.current = true;
  }, []);

  const moveToCurrentLocation = useCallback(() => {
    if (!navigator.geolocation) {
      moveToFallbackCenter();
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const nextCenter = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };

        setCenter(nextCenter);
        setCurrentLocation(nextCenter);
        setIsInitialLocationReady(true);
        setCenterUpdateKey((currentKey) => currentKey + 1);
        hasInitializedCurrentLocationRef.current = true;
      },
      moveToFallbackCenter,
      {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 5000,
      },
    );
  }, [moveToFallbackCenter]);

  const initializeCurrentLocation = useCallback(() => {
    if (hasInitializedCurrentLocationRef.current) {
      return;
    }

    if (!navigator.geolocation) {
      setIsInitialLocationReady(true);
      return;
    }

    hasInitializedCurrentLocationRef.current = true;

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const nextCenter = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };

        if (!hasUserChangedViewportRef.current) {
          setCenter(nextCenter);
          setCenterUpdateKey((currentKey) => currentKey + 1);
        }

        setCurrentLocation(nextCenter);
        setIsInitialLocationReady(true);
      },
      () => {
        setCurrentLocation(null);
        setIsInitialLocationReady(true);
      },
      {
        enableHighAccuracy: true,
        maximumAge: 60000,
        timeout: 5000,
      },
    );
  }, []);

  const value = useMemo<MapViewportContextValue>(
    () => ({
      center,
      centerUpdateKey,
      currentLocation,
      initializeCurrentLocation,
      isInitialLocationReady,
      moveToMapCenter,
      moveToCurrentLocation,
      updateViewport,
      zoom,
    }),
    [
      center,
      centerUpdateKey,
      currentLocation,
      initializeCurrentLocation,
      isInitialLocationReady,
      moveToMapCenter,
      moveToCurrentLocation,
      updateViewport,
      zoom,
    ],
  );

  return (
    <MapViewportContext.Provider value={value}>
      {children}
    </MapViewportContext.Provider>
  );
}

/**
 * @function useMapViewport
 *
 * @returns {MapViewportContextValue} - 공유 지도 viewport 상태와 액션입니다.
 * @example const { center, updateViewport } = useMapViewport()
 * @note MapViewportProvider 하위에서만 호출해야 합니다.
 * @author 목소연
 */
export function useMapViewport(): MapViewportContextValue {
  const context = useContext(MapViewportContext);

  if (!context) {
    throw new Error("useMapViewport must be used within MapViewportProvider.");
  }

  return context;
}
