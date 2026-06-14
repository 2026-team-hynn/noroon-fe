export interface Neighborhood {
  id: number;

  name: string;
  district: string;

  score: number;
  rankPercent: number;

  rent: number;
  averageRent: number;

  lat: number;
  lng: number;

  subway: string;
  line: string;

  commuteTime: number;

  image: string;

  housingType: string;

  noiseScore: number;
  safetyScore: number;
  convenienceScore: number;
  transportationScore: number;
  populationScore: number;

  description: string;
}

export const mockNeighborhoods: Neighborhood[] = [
  {
    id: 1,

    name: "수유동",
    district: "강북구",

    score: 83,
    rankPercent: 28,

    rent: 48,
    averageRent: 50,

    lat: 37.6389,
    lng: 127.0256,

    subway: "수유역",
    line: "4호선",

    commuteTime: 35,

    housingType: "연립다세대",

    noiseScore: 72,
    safetyScore: 81,
    convenienceScore: 77,
    transportationScore: 84,
    populationScore: 79,

    description:
      "합리적인 월세와 우수한 교통 접근성을 갖춘 강북권 대표 주거지역",

    image:
      "/images/neighborhoods/suyu.jpg",
  },

  {
    id: 2,

    name: "쌍문동",
    district: "도봉구",

    score: 84,
    rankPercent: 24,

    rent: 45,
    averageRent: 49,

    lat: 37.6486,
    lng: 127.0348,

    subway: "쌍문역",
    line: "4호선",

    commuteTime: 37,

    housingType: "연립다세대",

    noiseScore: 75,
    safetyScore: 84,
    convenienceScore: 73,
    transportationScore: 80,
    populationScore: 81,

    description:
      "조용한 주거환경과 안정적인 생활 인프라가 강점인 지역",

    image:
      "/images/neighborhoods/ssangmun.jpg",
  },

  {
    id: 3,

    name: "미아동",
    district: "강북구",

    score: 82,
    rankPercent: 30,

    rent: 50,
    averageRent: 53,

    lat: 37.6267,
    lng: 127.0257,

    subway: "미아역",
    line: "4호선",

    commuteTime: 34,

    housingType: "연립다세대",

    noiseScore: 69,
    safetyScore: 80,
    convenienceScore: 83,
    transportationScore: 86,
    populationScore: 75,

    description:
      "생활 편의시설과 교통 접근성이 우수한 강북 생활권",

    image:
      "/images/neighborhoods/mia.jpg",
  },

  {
    id: 4,

    name: "명동",
    district: "중구",

    score: 90,
    rankPercent: 5,

    rent: 80,
    averageRent: 85,

    lat: 37.5636,
    lng: 126.9827,

    subway: "명동역",
    line: "4호선",

    commuteTime: 18,

    housingType: "오피스텔",

    noiseScore: 60,
    safetyScore: 89,
    convenienceScore: 98,
    transportationScore: 95,
    populationScore: 82,

    description:
      "서울 중심 상권과 최고 수준의 생활 편의성을 제공하는 지역",

    image:
      "/images/neighborhoods/myeongdong.jpg",
  },
];