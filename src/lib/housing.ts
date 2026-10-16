import type { ContractType, HousingCost } from "@/src/types/housing";

export const RENT_HOUSING_TYPES = ["연립다세대", "오피스텔", "아파트"] as const;
export type RentHousingType = (typeof RENT_HOUSING_TYPES)[number];

/** 동네 평균값이 있는 주거 유형을 먼저 두고 각 그룹의 기본 순서는 유지합니다. */
export function orderRentHousingTypesByData(
  getNeighborhoodAverage: (housingType: RentHousingType) => number | null,
): RentHousingType[] {
  const available: RentHousingType[] = [];
  const unavailable: RentHousingType[] = [];

  for (const housingType of RENT_HOUSING_TYPES) {
    const average = getNeighborhoodAverage(housingType);
    (average !== null && Number.isFinite(average)
      ? available
      : unavailable
    ).push(housingType);
  }

  return [...available, ...unavailable];
}

const COST_FORMATTER = new Intl.NumberFormat("ko-KR", {
  maximumFractionDigits: 2,
});

/**
 * 계약 유형에 맞는 평균 거주비 제목을 반환합니다.
 */
export function getHousingCostLabel(contractType: ContractType): string {
  return contractType === "jeonse" ? "평균 전세" : "평균 월세";
}

/**
 * 계약 유형에 맞는 온보딩 예산 제목을 반환합니다.
 */
export function getHousingBudgetLabel(contractType: ContractType): string {
  return contractType === "jeonse" ? "전세 예산" : "월세 예산";
}

/**
 * API 거주비 값을 화면 표기 단위로 변환합니다.
 */
export function formatHousingCost(
  housingCost: HousingCost | null | undefined,
  fallback = "정보 없음",
): string {
  if (housingCost?.value === null || housingCost?.value === undefined) {
    return fallback;
  }

  const value = COST_FORMATTER.format(housingCost.value);

  return housingCost.contract_type === "jeonse"
    ? `${value}억 원`
    : `${value}만 원`;
}

/**
 * 온보딩 예산 값을 계약 유형별 단위로 변환합니다.
 */
export function formatHousingBudget(
  contractType: ContractType,
  value: number | null | undefined,
  fallback = "상관 없음",
): string {
  if (value === null || value === undefined) {
    return fallback;
  }

  const formattedValue = COST_FORMATTER.format(value);

  return contractType === "jeonse"
    ? `${formattedValue}억 원`
    : `${formattedValue}만 원`;
}
