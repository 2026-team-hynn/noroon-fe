export type ContractType = "jeonse" | "monthly";

export type HousingCostUnit = "억원" | "만원/월";

export interface HousingCost {
  contract_type: ContractType;
  value: number | null;
  unit: HousingCostUnit;
}

export interface HousingCostByHousingType {
  housing_type: "villa" | "officetel" | "apartment" | string;
  average_value: number | null;
  seoul_average_value: number | null;
}
