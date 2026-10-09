import type { ContractType, HousingCost } from "@/src/types/housing";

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
