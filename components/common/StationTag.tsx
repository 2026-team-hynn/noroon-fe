import type { ComponentPropsWithoutRef, ComponentType, SVGProps } from "react";

import Line1 from "@/src/assets/station/line_1.svg";
import Line2 from "@/src/assets/station/line_2.svg";
import Line3 from "@/src/assets/station/line_3.svg";
import Line4 from "@/src/assets/station/line_4.svg";
import Line5 from "@/src/assets/station/line_5.svg";
import Line6 from "@/src/assets/station/line_6.svg";
import Line7 from "@/src/assets/station/line_7.svg";
import Line8 from "@/src/assets/station/line_8.svg";
import Line9 from "@/src/assets/station/line_9.svg";
import LineGJ from "@/src/assets/station/line_gj.svg";
import LineSB1 from "@/src/assets/station/line_sb1.svg";
import LineSB2 from "@/src/assets/station/line_sb2.svg";
import LineGC from "@/src/assets/station/line_gc.svg";
import LineGH from "@/src/assets/station/line_gh.svg";
import LineUS from "@/src/assets/station/line_us.svg";
import LineSL from "@/src/assets/station/line_sl.svg";
import LineGTX from "@/src/assets/station/line_gtx.svg";
import LineSH from "@/src/assets/station/line_sh.svg";
import LineGP from "@/src/assets/station/line_gp.svg";
import LineIC1 from "@/src/assets/station/line_ic1.svg";
import LineUJ from "@/src/assets/station/line_uj.svg";
import LineIC2 from "@/src/assets/station/line_ic2.svg";
import LineYE from "@/src/assets/station/line_ye.svg";
import LineGG from "@/src/assets/station/line_gg.svg";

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
  | "gg"
  | "gn"
  | "bn";

interface StationTagProps extends Omit<
  ComponentPropsWithoutRef<"span">,
  "children"
> {
  line: StationLine | string;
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
  gn: { backgroundClassName: "bg-[#0054a6]", label: "경원" },
  bn: { backgroundClassName: "bg-[#d4003b]", label: "별내" },
};

// Original Figma exports: preserve their intrinsic width/height and outlined lettering.
const STATION_LINE_ICONS: Partial<Record<StationLine, ComponentType<SVGProps<SVGSVGElement>>>> = {
  "1": Line1,
  "2": Line2,
  "3": Line3,
  "4": Line4,
  "5": Line5,
  "6": Line6,
  "7": Line7,
  "8": Line8,
  "9": Line9,
  "gj": LineGJ,
  "sb1": LineSB1,
  "sb2": LineSB2,
  "gc": LineGC,
  "gh": LineGH,
  "us": LineUS,
  "sl": LineSL,
  "gtx": LineGTX,
  "sh": LineSH,
  "gp": LineGP,
  "ic1": LineIC1,
  "uj": LineUJ,
  "ic2": LineIC2,
  "ye": LineYE,
  "gg": LineGG,
};

const DEFAULT_STATION_LINE_CONFIG: StationLineConfig = {
  backgroundClassName: "bg-gray-400",
  label: "",
};

const STATION_LINE_ALIAS: Record<string, StationLine> = {
  "1호선": "1",
  "2호선": "2",
  "3호선": "3",
  "4호선": "4",
  "5호선": "5",
  "6호선": "6",
  "7호선": "7",
  "7호선(인천)": "7",
  "8호선": "8",
  "9호선": "9",
  "9호선(연장)": "9",
  "GTX-A": "gtx",
  GTXA: "gtx",
  경강: "gg",
  경강선: "gg",
  경부선: "1",
  경원선: "gn",
  경의중앙: "gj",
  경의중앙선: "gj",
  경인선: "1",
  경춘: "gc",
  경춘선: "gc",
  공항철도: "gh",
  공항철도1호선: "gh",
  과천선: "4",
  김포: "gp",
  김포골드라인: "gp",
  별내선: "bn",
  분당선: "sb1",
  서해: "sh",
  서해선: "sh",
  "수도권 광역급행철도": "gtx",
  수도권광역급행철도: "gtx",
  수인선: "sb1",
  수인분당: "sb1",
  수인분당선: "sb1",
  신림: "sl",
  신림선: "sl",
  신분당: "sb2",
  신분당선: "sb2",
  "신분당선(연장)": "sb2",
  "신분당선(연장2)": "sb2",
  안산선: "4",
  에버라인선: "ye",
  용인에버: "ye",
  용인에버라인: "ye",
  우이신설: "us",
  우이신설선: "us",
  의정부: "uj",
  의정부선: "uj",
  의정부경전철: "uj",
  "인천 1": "ic1",
  인천1: "ic1",
  인천1호선: "ic1",
  "인천 2": "ic2",
  인천2: "ic2",
  인천2호선: "ic2",
  일산선: "3",
  장항선: "1",
  중앙선: "gj",
  진접선: "4",
};

/**
 * @component StationTag
 *
 * @param {StationTagProps} props - 노선과 선택적인 표시 문구입니다.
 * @returns {JSX.Element} - 피그마 원본 SVG로 지하철 노선을 표시하며 미지원 노선은 텍스트 태그로 표시합니다.
 * @example <StationTag line="2" />
 * @note SVG 배경 도형에 바깥 1.5px 테두리를 그립니다. 색상은 --station-tag-surface를 따릅니다.
 * @author 목소연
 */
export default function StationTag({
  className = "",
  label,
  line,
  ...props
}: StationTagProps) {
  const normalizedLine = normalizeStationLine(line);
  const config = normalizedLine
    ? STATION_LINE_CONFIG[normalizedLine]
    : {
        ...DEFAULT_STATION_LINE_CONFIG,
        label: line,
      };
  const Icon = normalizedLine ? STATION_LINE_ICONS[normalizedLine] : undefined;

  if (Icon && (!label || label === config.label)) {
    return (
      <span
        role="img"
        aria-label={config.label}
        {...props}
        className={`relative inline-flex h-5 shrink-0 items-center ${className}`}
      >
        {/* Paint a centered 3px stroke first, then cover its inner half with
            the original fill. The visible 1.5px outline follows the exact
            same SVG curve rather than a separately rounded HTML box. */}
        <Icon
          aria-hidden="true"
          focusable="false"
          className="block h-5 shrink-0 overflow-visible [&_rect]:[paint-order:stroke_fill] [&_rect]:[stroke-width:3px] [&_rect]:[stroke:var(--station-tag-surface,var(--color-white))]"
        />
      </span>
    );
  }

  const isNumberLine = normalizedLine ? /^[1-9]$/.test(normalizedLine) : false;

  return (
    <span
      {...props}
      className={`typo-caption1-r-11 relative inline-flex h-5 min-w-5 shrink-0 ring-[1.5px] ring-[var(--station-tag-surface,var(--color-white))] transition-shadow items-center justify-center rounded-[10px] text-white whitespace-nowrap ${
        isNumberLine ? "px-1" : "px-1.5"
      } ${config.backgroundClassName} ${className}`}
    >
      {label ?? config.label}
    </span>
  );
}

function normalizeStationLine(line: string): StationLine | null {
  if (isStationLine(line)) {
    return line;
  }

  const compactLine = line.replaceAll(" ", "");

  if (isStationLine(compactLine)) {
    return compactLine;
  }

  return STATION_LINE_ALIAS[line] ?? STATION_LINE_ALIAS[compactLine] ?? null;
}

function isStationLine(line: string): line is StationLine {
  return Object.prototype.hasOwnProperty.call(STATION_LINE_CONFIG, line);
}
