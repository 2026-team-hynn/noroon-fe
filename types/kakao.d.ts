declare global {
  interface Window {
    kakao: {
      maps: {
        load: (
          callback: () => void
        ) => void;

        Map: new (
          container: HTMLElement,
          options: {
            center: unknown;
            level: number;
          }
        ) => unknown;

        LatLng: new (
          lat: number,
          lng: number
        ) => unknown;

        Marker: new (options: {
          map: unknown;
          position: unknown;
        }) => unknown;

        CustomOverlay: new (options: {
          map?: unknown;
          position: unknown;
          content: string | HTMLElement;
        }) => unknown;
      };
    };
  }
}

interface CustomOverlay {
  setMap(map: KakaoMap | null): void;
}