import stationCoordinates from "@/src/lib/station-coordinates.json";

interface StationCoordinate {
  name: string;
  lat: number;
  lng: number;
}

interface DirectionPlace {
  name: string;
  lat: number;
  lng: number;
}

interface DirectionDestination {
  stationId?: string | null;
  stationName: string;
}

const stations: Record<string, StationCoordinate> = stationCoordinates;
const stationsByName = new Map<string, StationCoordinate>();

for (const [, station] of Object.entries(stations).sort(([a], [b]) =>
  a.localeCompare(b),
)) {
  if (!stationsByName.has(station.name)) {
    stationsByName.set(station.name, station);
  }
}

/** Finds the station coordinates used by the backend's station seed data. */
export function getStationCoordinate({
  stationId,
  stationName,
}: DirectionDestination) {
  const byId = stationId ? stations[stationId] : undefined;
  const station =
    byId?.name === stationName ? byId : stationsByName.get(stationName);

  return station
    ? { name: stationName, lat: station.lat, lng: station.lng }
    : null;
}

function toNaverPoint({ name, lat, lng }: DirectionPlace): string {
  const radians = Math.PI / 180;
  const radius = 6378137;
  const x = radius * lng * radians;
  const y = radius * Math.log(Math.tan(Math.PI / 4 + (lat * radians) / 2));

  return `${x},${y},${encodeURIComponent(name)},,ADDRESS_POI`;
}

/** Creates public-transit directions from a legal-dong center to a station. */
export function createMapDirectionLinks(
  origin: DirectionPlace,
  destination: DirectionPlace,
) {
  const kakaoPlace = ({ name, lat, lng }: DirectionPlace) =>
    `${encodeURIComponent(name)},${lat},${lng}`;

  return {
    naver: `https://map.naver.com/p/directions/${toNaverPoint(origin)}/${toNaverPoint(destination)}/-/transit`,
    kakao: `https://map.kakao.com/link/by/traffic/${kakaoPlace(origin)}/${kakaoPlace(destination)}`,
  };
}
