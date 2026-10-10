import type { ContractType } from "@/src/types/housing";

interface ContractTypeSelectorProps {
  value: ContractType | null;
  onChange: (contractType: ContractType) => void;
  className?: string;
}

/**
 * 전세·월세 계약 유형을 선택하는 공통 버튼 그룹입니다.
 */
export default function ContractTypeSelector({
  className = "",
  onChange,
  value,
}: ContractTypeSelectorProps) {
  return (
    <div className={`grid gap-3 desktop:grid-cols-2 ${className}`}>
      {(["jeonse", "monthly"] as const).map((contractType) => {
        const isSelected = value === contractType;

        return (
          <button
            aria-pressed={isSelected}
            className={`flex h-[52px] items-center justify-center rounded-lg border-[1.5px] typo-body1-r-15 transition-colors ${
              isSelected
                ? "border-pri-300 bg-white"
                : "border-gray-200 bg-white hover:bg-gray-100"
            }`}
            key={contractType}
            onClick={() => onChange(contractType)}
            type="button"
          >
            {contractType === "jeonse" ? "전세" : "월세"}
          </button>
        );
      })}
    </div>
  );
}
