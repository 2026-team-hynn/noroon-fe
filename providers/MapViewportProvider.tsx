"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { MapPinOff } from "lucide-react";
import Toast, { TOAST_DURATION_MS } from "@/components/common/Toast";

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
  lat: 37.5665,
  lng: 126.978,
};

export const DEFAULT_MAP_ZOOM = 10;

const MapViewportContext = createContext<MapViewportContextValue | null>(null);
const MAP_CENTER_EPSILON = 0.00005;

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
  const [isInitialLocationReady, setIsInitialLocationReady] = useState(true);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [locationErrorKey, setLocationErrorKey] = useState(0);
  const hasInitializedCurrentLocationRef = useRef(false);
  const currentLocationRef = useRef<MapCenter | null>(null);
  const locationRequestIdRef = useRef(0);

  useEffect(() => {
    if (!locationError) {
      return;
    }

    const timer = window.setTimeout(
      () => setLocationError(null),
      TOAST_DURATION_MS,
    );
    return () => window.clearTimeout(timer);
  }, [locationError, locationErrorKey]);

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

  const moveToMapCenter = useCallback((nextCenter: MapCenter) => {
    setCenter(nextCenter);
    setIsInitialLocationReady(true);
    setCenterUpdateKey((currentKey) => currentKey + 1);
  }, []);

  const moveToCurrentLocation = useCallback(() => {
    setLocationError(null);
    hasInitializedCurrentLocationRef.current = true;
    const requestId = ++locationRequestIdRef.current;

    if (currentLocationRef.current) {
      setCenter(currentLocationRef.current);
      setCenterUpdateKey((currentKey) => currentKey + 1);
    }

    if (!navigator.geolocation) {
      setLocationError("이 브라우저에서는 현재 위치를 확인할 수 없어요.");
      setLocationErrorKey((key) => key + 1);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (requestId !== locationRequestIdRef.current) {
          return;
        }

        const nextCenter = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };

        currentLocationRef.current = nextCenter;
        setCurrentLocation(nextCenter);
        setCenter(nextCenter);
        setCenterUpdateKey((currentKey) => currentKey + 1);
      },
      (error) => {
        if (requestId !== locationRequestIdRef.current) {
          return;
        }

        setLocationError(
          error.code === 1
            ? "브라우저에서 위치 권한을 허용해 주세요."
            : "현재 위치를 확인하지 못했어요. 다시 시도해 주세요.",
        );
        setLocationErrorKey((key) => key + 1);
      },
      {
        enableHighAccuracy: false,
        maximumAge: 60000,
        timeout: 12000,
      },
    );
  }, []);

  const initializeCurrentLocation = useCallback(() => {
    if (hasInitializedCurrentLocationRef.current) {
      return;
    }

    if (!navigator.geolocation) {
      setIsInitialLocationReady(true);
      return;
    }

    hasInitializedCurrentLocationRef.current = true;
    const requestId = ++locationRequestIdRef.current;

    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (requestId !== locationRequestIdRef.current) {
          return;
        }

        const nextCenter = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };

        currentLocationRef.current = nextCenter;
        setCurrentLocation(nextCenter);
      },
      () => {},
      {
        enableHighAccuracy: false,
        maximumAge: 60000,
        timeout: 12000,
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
      {locationError && (
        <Toast
          key={locationErrorKey}
          icon={<MapPinOff aria-hidden="true" className="size-5" />}
          message={locationError}
          viewportBottom={20}
        />
      )}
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
