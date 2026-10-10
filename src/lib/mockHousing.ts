import { getStoredOnboardingDetail } from "@/src/lib/onboarding";
import type {
  ContractType,
  HousingCost,
  HousingCostByHousingType,
} from "@/src/types/housing";

/** 세션의 계약 유형을 우선해 개발용 응답의 계약 유형을 결정합니다. */
export function resolveSessionContractType(
  sessionId?: string,
  requestedType?: ContractType,
): ContractType {
  return (sessionId && getStoredOnboardingDetail(sessionId)?.contract_type) ||
    requestedType ||
    "monthly";
}

/** API가 없는 환경에서만 월세 fixture와 구분되는 전세 예시값을 만듭니다. */
export function createMockHousingCost(
  monthlyValue: number | null,
  contractType: ContractType,
): HousingCost {
  return {
    contract_type: contractType,
    value: monthlyValue === null
      ? null
      : contractType === "jeonse"
        ? Math.round((monthlyValue / 20) * 100) / 100
        : monthlyValue,
    unit: contractType === "jeonse" ? "억원" : "만원/월",
  };
}

/** 개발용 주거 유형별 값만 계약 유형에 맞는 예시 단위로 바꿉니다. */
export function createMockHousingCostItems(
  items: HousingCostByHousingType[],
  contractType: ContractType,
): HousingCostByHousingType[] {
  if (contractType === "monthly") return items;

  return items.map((item) => ({
    ...item,
    average_value: createMockHousingCost(item.average_value, contractType).value,
    seoul_average_value: createMockHousingCost(item.seoul_average_value, contractType).value,
  }));
}
