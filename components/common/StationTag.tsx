import type { ComponentPropsWithoutRef } from "react";

export type StationLine =
  | "1"
  | "2"
  | "3"
  | "4"
  | "5"
  | "6"
  | "7"
  | "8"
  | "9"
  | "gj"
  | "sb1"
  | "sb2"
  | "gc"
  | "gh"
  | "us"
  | "sl"
  | "gtx"
  | "sh"
  | "gp"
  | "ic1"
  | "uj"
  | "ic2"
  | "ye"
  | "gg";

interface StationTagProps extends Omit<
  ComponentPropsWithoutRef<"span">,
  "children"
> {
  line: StationLine;
  label?: string;
}

interface StationLineConfig {
  backgroundClassName: string;
  label: string;
}

const STATION_LINE_CONFIG: Record<StationLine, StationLineConfig> = {
  "1": { backgroundClassName: "bg-[#014b81]", label: "1" },
  "2": { backgroundClassName: "bg-[#02a13f]", label: "2" },
  "3": { backgroundClassName: "bg-[#ed6d10]", label: "3" },
  "4": { backgroundClassName: "bg-[#009bcc]", label: "4" },
  "5": { backgroundClassName: "bg-[#76459f]", label: "5" },
  "6": { backgroundClassName: "bg-[#7b4833]", label: "6" },
  "7": { backgroundClassName: "bg-[#696e2e]", label: "7" },
  "8": { backgroundClassName: "bg-[#d72272]", label: "8" },
  "9": { backgroundClassName: "bg-[#a49e88]", label: "9" },
  gj: { backgroundClassName: "bg-[#6cc3b6]", label: "경의중앙" },
  sb1: { backgroundClassName: "bg-[#eca203]", label: "수인분당" },
  sb2: { backgroundClassName: "bg-[#b91e30]", label: "신분당" },
  gc: { backgroundClassName: "bg-[#007a60]", label: "경춘" },
  gh: { backgroundClassName: "bg-[#006090]", label: "공항철도" },
  us: { backgroundClassName: "bg-[#b9cb05]", label: "우이신설" },
  sl: { backgroundClassName: "bg-[#6875b9]", label: "신림" },
  gtx: { backgroundClassName: "bg-[#905888]", label: "GTX-A" },
  sh: { backgroundClassName: "bg-[#23ac40]", label: "서해" },
  gp: { backgroundClassName: "bg-[#ae8707]", label: "김포" },
  ic1: { backgroundClassName: "bg-[#84b0df]", label: "인천 1" },
  uj: { backgroundClassName: "bg-[#dd7009]", label: "의정부" },
  ic2: { backgroundClassName: "bg-[#f5a663]", label: "인천 2" },
  ye: { backgroundClassName: "bg-[#70b42b]", label: "용인에버" },
  gg: { backgroundClassName: "bg-[#1d2a54]", label: "경강" },
};

/**
 * @component StationTag
 *
 * @param {StationTagProps} props - 노선과 선택적인 표시 문구입니다.
 * @returns {JSX.Element} - 지하철 노선을 나타내는 텍스트 태그입니다.
 * @example <StationTag line="2" />
 * @note 노선명은 caption1_r_11 텍스트로 표시합니다.
 * @author 송은지
 */
export default function StationTag({
  className = "",
  label,
  line,
  ...props
}: StationTagProps) {
  const config = STATION_LINE_CONFIG[line];
  const isNumberLine = /^[1-9]$/.test(line);

  return (
    <span
      {...props}
      className={`typo-caption1-r-11 inline-flex h-5 min-w-5 items-center justify-center rounded-[10px] text-white whitespace-nowrap ${
        isNumberLine ? "px-1" : "px-1.5"
      } ${config.backgroundClassName} ${className}`}
    >
      {label ?? config.label}
    </span>
  );
}
