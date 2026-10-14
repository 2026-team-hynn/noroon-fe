export interface NaverMapLatLng {
  lat(): number;
  lng(): number;
}

export interface NaverMapBounds {
  getNE(): NaverMapLatLng;
  getSW(): NaverMapLatLng;
}

export interface NaverMapLatLngBoundsLiteral {
  south: number;
  west: number;
  north: number;
  east: number;
}

export interface NaverMapFitBoundsOptions {
  top: number;
  right: number;
  bottom: number;
  left: number;
  maxZoom?: number;
}

export interface NaverMapProjection {
  factor(zoom: number): number;
  fromCoordToPoint(coord: NaverMapLatLng): NaverMapPoint;
  fromPointToCoord(point: NaverMapPoint): NaverMapLatLng;
}

export interface NaverMapSize {
  width: number;
  height: number;
}

export interface NaverMap {
  fitBounds?(
    bounds: NaverMapLatLngBoundsLiteral,
    options?: NaverMapFitBoundsOptions,
  ): void;
  getBounds(): NaverMapBounds;
  getCenter(): NaverMapLatLng;
  getProjection(): NaverMapProjection;
  getSize(): NaverMapSize;
  getZoom(): number;
  morph?(
    latLng: NaverMapLatLng,
    zoom?: number,
    transitionOptions?: {
      duration?: number;
    },
  ): void;
  panBy?(point: NaverMapPoint): void;
  panTo?(latLng: NaverMapLatLng): void;
  refresh(): void;
  setCenter(latLng: NaverMapLatLng): void;
  setZoom(zoom: number, effect?: boolean): void;
}

export interface NaverMapListener {
  remove(): void;
}

export interface NaverMapPolygon {
  setMap(map: NaverMap | null): void;
  setOptions(options: Partial<NaverMapPolygonOptions>): void;
}

export interface NaverMapMarker {
  setMap(map: NaverMap | null): void;
}

export interface NaverMapPoint {
  x: number;
  y: number;
}

export interface NaverMapMarkerOptions {
  map: NaverMap;
  position: NaverMapLatLng;
  icon?: {
    content: string;
    anchor?: NaverMapPoint;
  };
  zIndex?: number;
}

export interface NaverMapPolygonOptions {
  map: NaverMap;
  paths: NaverMapLatLng[][];
  fillColor: string;
  fillOpacity: number;
  strokeColor: string;
  strokeOpacity: number;
  strokeWeight: number;
  clickable: boolean;
  zIndex?: number;
}

export interface NaverMapOptions {
  center: NaverMapLatLng;
  zoom: number;
  minZoom?: number;
  tileDuration?: number;
  tileSpare?: number;
  tileTransition?: boolean;
  zoomControl?: boolean;
  scaleControl?: boolean;
  logoControl?: boolean;
  mapDataControl?: boolean;
}

export interface NaverMapsNamespace {
  LatLng: new (lat: number, lng: number) => NaverMapLatLng;
  Point: new (x: number, y: number) => NaverMapPoint;
  Map: new (element: HTMLElement, options: NaverMapOptions) => NaverMap;
  Marker: new (options: NaverMapMarkerOptions) => NaverMapMarker;
  Polygon: new (options: NaverMapPolygonOptions) => NaverMapPolygon;
  Event: {
    addListener(
      target: NaverMap | NaverMapMarker | NaverMapPolygon,
      eventName: string,
      listener: () => void,
    ): NaverMapListener;
    removeListener(listener: NaverMapListener): void;
  };
}

export interface NaverGlobal {
  maps: NaverMapsNamespace;
}

declare global {
  interface Window {
    naver?: NaverGlobal;
    navermap_authFailure?: () => void;
    noroonNaverMapReady?: () => void;
  }
}
