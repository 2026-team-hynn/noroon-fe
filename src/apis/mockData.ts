/**
 * @file mockData.ts
 * @description 비교 및 추천 기능의 Mock 데이터
 * @author 송은지
 */

import type {
  ComparisonCategory,
  ComparisonMetric,
  ComparisonRegion,
} from "@/src/types/comparison";
import type { RecommendationRegion } from "@/src/types/recommendation";
import type { RecommendationSummary } from "@/src/types/recommendation";

export const MOCK_RECOMMENDATION_SUMMARY: RecommendationSummary = {
  title: "나만의 노른자 동네",
  description: "사용자의 생활 조건과 우선순위를 반영한 추천 결과입니다.",
  highlights: ["조용한 주거 환경", "생활 인프라 균형", "합리적인 주거비"],
  persona: {
    name: "바다거북",
    tagline: "파도가 잔잔한 해변을 찾는",
    description:
      "마음 놓고 머물 수 있는 평온함을 가장 중요하게 생각해요. 소란스럽지 않고 긴장을 내려놓을 수 있는 동네에서 편안함을 느껴요.",
    descriptionSentences: [
      "마음 놓고 머물 수 있는 평온함을 가장 중요하게 생각해요.",
      "소란스럽지 않고 긴장을 내려놓을 수 있는 동네에서 편안함을 느껴요.",
    ],
    mobileDescriptionLines: [
      "마음 놓고 머물 수 있는 평온함을 가장 중요하게 생각해요.",
      "소란스럽지 않고 긴장을 내려놓을 수 있는 동네에서",
      "편안함을 느껴요.",
    ],
    imageAlt: "바다거북 캐릭터",
  },
};

/**
 * Mock 비교 지표
 */
export const MOCK_COMPARISON_METRICS: ComparisonMetric[] = [
  {
    key: "score",
    label: "노른 점수",
    suffix: "점",
    preferredValue: "higher",
    bestRegionId: "suyu",
  },
  {
    key: "travelTime",
    label: "강남역까지 소요 시간",
    suffix: "분",
    preferredValue: "lower",
    bestRegionId: "itaewon",
  },
  {
    key: "averageRent",
    label: "평균 월세",
    suffix: "만원",
    preferredValue: "lower",
    bestRegionId: "myeongdong",
  },
];

/**
 * Mock 비교 지역
 */
export const MOCK_COMPARISON_REGIONS: ComparisonRegion[] = [
  {
    id: "myeongdong",
    name: "명동",
    score: 82,
    travelTime: 52,
    averageRent: 100,
  },
  {
    id: "suyu",
    name: "수유동",
    score: 82,
    travelTime: 91,
    averageRent: 100,
  },
  {
    id: "itaewon",
    name: "이태원동",
    score: 82,
    travelTime: 23,
    averageRent: 100,
  },
];

/**
 * Mock 비교 카테고리
 */
export const MOCK_COMPARISON_CATEGORIES: ComparisonCategory[] = [
  {
    key: "traffic",
    label: "교통",
    winnerRegionId: "suyu",
    description:
      "출퇴근 시간 밀집도와 버스 정류장 개수를 기반으로 대중교통이 얼마나 편리한지를 나타내요.",
  },
  {
    key: "convenience",
    label: "생활 편의",
    winnerRegionId: "myeongdong",
    description:
      "편의시설과 생활 인프라의 접근성을 바탕으로 일상생활이 얼마나 편리한지를 나타내요.",
  },
  {
    key: "safety",
    label: "안전",
    winnerRegionId: "itaewon",
    description:
      "치안 시설과 신고 데이터를 바탕으로 지역의 생활 안전 수준을 나타내요.",
  },
  {
    key: "noise",
    label: "소음",
    winnerRegionId: "itaewon",
    description:
      "생활·교통 소음 관련 데이터를 바탕으로 주거 환경의 정숙도를 나타내요.",
  },
];

/**
 * Mock 비교 요약
 */
export const MOCK_COMPARISON_SUMMARY = [
  "세 지역 모두 교통 접근성이 매우 뛰어나요.",
  "다만, 명동은 상업지구 밀집으로 생활편의가 높지만 주거비 부담이 큰 반면, 수유동은 주거비 대비 인프라 밸런스가 좋아 가성비를 중시하는 직장인에게 더 추천해요.",
];

/**
 * Mock 랭킹 지역
 */
export const MOCK_RANKING_REGIONS: RecommendationRegion[] = [
  {
    id: "amsa",
    rank: 1,
    regionName: "암사동",
    districtName: "강동구",
    categoryScores: { traffic: 43, convenience: 58, safety: 58, noise: 82 },
    averageRent: "56만 원",
    destinationLabel: "수유역까지",
    travelTime: "1시간 40분",
    eggScore: 82,
    mapImageSrc: "/images/custom-result-map.png",
    mapImageAlt: "암사동 추천 영역 지도",
  },
  {
    id: "suyu",
    rank: 2,
    regionName: "수유동",
    districtName: "강북구",
    categoryScores: { traffic: 75, convenience: 65, safety: 72, noise: 68 },
    averageRent: "48만 원",
    destinationLabel: "수유역까지",
    travelTime: "0시간 0분",
    eggScore: 82,
    mapImageSrc: "/images/custom-result-map.png",
    mapImageAlt: "수유동 추천 영역 지도",
  },
  {
    id: "hwayang",
    rank: 3,
    regionName: "화양동",
    districtName: "광진구",
    categoryScores: { traffic: 68, convenience: 61, safety: 65, noise: 75 },
    averageRent: "52만 원",
    destinationLabel: "강남역까지",
    travelTime: "45분",
    eggScore: 82,
    mapImageSrc: "/images/custom-result-map.png",
    mapImageAlt: "화양동 추천 영역 지도",
  },
  {
    id: "sangdo",
    rank: 4,
    regionName: "상도동",
    districtName: "동작구",
    categoryScores: { traffic: 72, convenience: 59, safety: 61, noise: 70 },
    averageRent: "50만 원",
    destinationLabel: "강남역까지",
    travelTime: "30분",
    eggScore: 76,
  },
  {
    id: "mangwon",
    rank: 5,
    regionName: "망원동",
    districtName: "마포구",
    categoryScores: { traffic: 65, convenience: 68, safety: 58, noise: 64 },
    averageRent: "58만 원",
    destinationLabel: "강남역까지",
    travelTime: "35분",
    eggScore: 74,
  },
  {
    id: "seongsu",
    rank: 6,
    regionName: "성수동",
    districtName: "성동구",
    categoryScores: { traffic: 69, convenience: 72, safety: 68, noise: 71 },
    averageRent: "54만 원",
    destinationLabel: "강남역까지",
    travelTime: "38분",
    eggScore: 78,
  },
  {
    id: "yeonnam",
    rank: 7,
    regionName: "연남동",
    districtName: "마포구",
    categoryScores: { traffic: 67, convenience: 75, safety: 62, noise: 66 },
    averageRent: "60만 원",
    destinationLabel: "강남역까지",
    travelTime: "32분",
    eggScore: 77,
  },
  {
    id: "bangbae",
    rank: 8,
    regionName: "방배동",
    districtName: "서초구",
    categoryScores: { traffic: 71, convenience: 66, safety: 74, noise: 73 },
    averageRent: "62만 원",
    destinationLabel: "강남역까지",
    travelTime: "20분",
    eggScore: 81,
  },
  {
    id: "jamsil",
    rank: 9,
    regionName: "잠실동",
    districtName: "송파구",
    categoryScores: { traffic: 74, convenience: 69, safety: 71, noise: 76 },
    averageRent: "65만 원",
    destinationLabel: "강남역까지",
    travelTime: "25분",
    eggScore: 80,
  },
  {
    id: "guro",
    rank: 10,
    regionName: "구로동",
    districtName: "구로구",
    categoryScores: { traffic: 60, convenience: 54, safety: 56, noise: 62 },
    averageRent: "45만 원",
    destinationLabel: "강남역까지",
    travelTime: "42분",
    eggScore: 69,
  },
];
