import type { ContractType } from "@/src/types/housing";

interface HousingDataCaptionProps {
  regionName: string;
  cityAverage: number | null;
  neighborhoodAverage: number | null;
  contractType: ContractType;
  className?: string;
}

export default function HousingDataCaption({
  regionName,
  cityAverage,
  neighborhoodAverage,
  contractType,
  className = "",
}: HousingDataCaptionProps) {
  if (Number.isFinite(neighborhoodAverage) || !Number.isFinite(cityAverage)) {
    return null;
  }

  return (
    <p className={`w-fit max-w-full text-center text-gray-400 typo-body3-r-13 ${className}`}>
      {regionName}의 정보가 충분하지 않아, 서울시 평균{" "}
      {contractType === "jeonse" ? "전세" : "월세"}만 보여드려요.
    </p>
  );
}
