"use client";

import type { CSSProperties, HTMLAttributes } from "react";

import Button from "@/components/common/Button";
import IcRight from "@/src/assets/icon/ic_right.svg";
import IcX from "@/src/assets/icon/ic_x.svg";
import { COLORS } from "@/src/lib/colors";

export interface CompareBarItem {
  id: string;
  label: string;
}

interface CompareBarProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "children"
> {
  items: readonly CompareBarItem[];
  maxItems?: number;
  minCompareItems?: number;
  compareLabel?: string;
  isCompareDisabled?: boolean;
  onCompareClick?: () => void;
  onRemoveItem?: (id: string) => void;
}

interface CompareBarColorTokens {
  backgroundColor: string;
  chipBackgroundColor: string;
  chipHoverBackgroundColor: string;
  chipPressBackgroundColor: string;
  chipTextColor: string;
  chipIconColor: string;
}

type CompareBarColorStyle = CSSProperties &
  Record<`--compare-bar-${string}`, string>;

const DEFAULT_MAX_ITEMS = 3;
const DEFAULT_MIN_COMPARE_ITEMS = 2;
const ICON_STROKE_WIDTH = 1.2;

/**
 * @function joinClassNames
 *
 * @param {Array<string | false | null | undefined>} classNames - 병합할 className 목록입니다.
 * @returns {string} - falsy 값을 제거하고 공백으로 병합한 className 문자열입니다.
 * @example joinClassNames("flex", condition && "hidden")
 * @note 외부 유틸 의존성 없이 Tailwind className을 조합하기 위한 내부 헬퍼입니다.
 * @author 목소연
 */
function joinClassNames(
  ...classNames: Array<string | false | null | undefined>
): string {
  return classNames.filter(Boolean).join(" ");
}

/**
 * @function getCompareBarColorTokens
 *
 * @returns {CompareBarColorTokens} - compare_bar 컴포넌트에서 사용하는 컬러팔레트 토큰입니다.
 * @example getCompareBarColorTokens()
 * @note 색상값은 src/lib/colors.ts의 COLORS 상수를 기준으로 관리합니다.
 * @author 목소연
 */
function getCompareBarColorTokens(): CompareBarColorTokens {
  return {
    backgroundColor: COLORS.common.white,
    chipBackgroundColor: COLORS.gray[100],
    chipHoverBackgroundColor: COLORS.gray[200],
    chipPressBackgroundColor: COLORS.gray[300],
    chipTextColor: COLORS.common.black,
    chipIconColor: COLORS.gray[400],
  };
}

/**
 * @function createCompareBarColorStyle
 *
 * @param {CompareBarColorTokens} tokens - compare_bar 컬러팔레트 토큰 묶음입니다.
 * @returns {CompareBarColorStyle} - CSS variable로 변환한 compare_bar 색상 스타일입니다.
 * @example createCompareBarColorStyle(getCompareBarColorTokens())
 * @note Tailwind arbitrary class가 참조할 CSS variable을 생성합니다.
 * @author 목소연
 */
function createCompareBarColorStyle(
  tokens: CompareBarColorTokens,
): CompareBarColorStyle {
  return {
    "--compare-bar-bg": tokens.backgroundColor,
    "--compare-bar-chip-bg": tokens.chipBackgroundColor,
    "--compare-bar-chip-hover-bg": tokens.chipHoverBackgroundColor,
    "--compare-bar-chip-press-bg": tokens.chipPressBackgroundColor,
    "--compare-bar-chip-text": tokens.chipTextColor,
    "--compare-bar-chip-icon": tokens.chipIconColor,
  };
}

/**
 * @component CompareBar
 *
 * @param {CompareBarProps} props - 비교함 지역 목록, 삭제 동작과 비교 CTA 동작입니다.
 * @returns {JSX.Element | null} - 지도 화면에서 비교함에 담은 지역 칩을 표시하는 하단 비교 바입니다.
 * @example <CompareBar items={regions} onRemoveItem={handleRemove} onCompareClick={handleCompare} />
 * @note 비교 지역은 최대 3개까지 표시하며, 실제 추가 로직은 사용하는 페이지에서 관리합니다.
 * @author 목소연
 */
export default function CompareBar({
  className,
  compareLabel = "비교하기",
  isCompareDisabled,
  items,
  maxItems = DEFAULT_MAX_ITEMS,
  minCompareItems = DEFAULT_MIN_COMPARE_ITEMS,
  onCompareClick,
  onRemoveItem,
  style,
  ...props
}: CompareBarProps) {
  const visibleItems = items.slice(0, maxItems);
  const compareBarColorStyle = createCompareBarColorStyle(
    getCompareBarColorTokens(),
  );
  const shouldShowIconCompareButton = visibleItems.length >= maxItems;
  const shouldDisableCompare =
    isCompareDisabled ?? visibleItems.length < minCompareItems;

  if (visibleItems.length === 0) {
    return null;
  }

  const placeholderCount = Math.max(0, maxItems - visibleItems.length);

  return (
    <div
      {...props}
      className={joinClassNames(
        "flex h-[52px] w-full max-w-[328px] items-center justify-between rounded-lg bg-[var(--compare-bar-bg)] px-2 py-1 shadow-[2px_4px_4px_rgb(0_0_0/10%)]",
        className,
      )}
      style={{ ...compareBarColorStyle, ...style }}
    >
      <div className="flex min-w-0 shrink-0 items-center gap-2">
        {visibleItems.map(({ id, label }) => (
          <button
            aria-label={`${label} 비교함에서 삭제`}
            className="group flex h-11 min-w-0 shrink-0 flex-col items-center justify-center"
            key={id}
            onClick={() => onRemoveItem?.(id)}
            type="button"
          >
            <span className="flex h-9 max-w-[73px] items-center justify-center gap-1 rounded bg-[var(--compare-bar-chip-bg)] px-3 py-[7px] text-[var(--compare-bar-chip-text)] transition-colors group-hover:bg-[var(--compare-bar-chip-hover-bg)] group-active:bg-[var(--compare-bar-chip-press-bg)]">
              <span className="min-w-0 truncate typo-body3-r-13">{label}</span>
              <IcX
                aria-hidden="true"
                className="size-3 shrink-0 text-[var(--compare-bar-chip-icon)]"
                height={12}
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={ICON_STROKE_WIDTH}
                width={12}
              />
            </span>
          </button>
        ))}
        {Array.from({ length: placeholderCount }, (_, index) => (
          <div
            aria-hidden="true"
            className="size-9 shrink-0 rounded border border-dashed border-gray-400"
            key={`compare-placeholder-${index}`}
          />
        ))}
      </div>

      {shouldShowIconCompareButton ? (
        <button
          aria-label={compareLabel}
          className="flex size-9 shrink-0 items-center justify-center rounded-[48px] bg-pri-400 text-black transition-colors hover:bg-pri-500 active:bg-pri-600"
          disabled={shouldDisableCompare}
          onClick={onCompareClick}
          type="button"
        >
          <IcRight
            aria-hidden="true"
            className="size-5"
            height={20}
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={ICON_STROKE_WIDTH}
            width={20}
          />
        </button>
      ) : (
        <Button
          className="w-[95px] px-3"
          isDisabled={shouldDisableCompare}
          leftIcon={null}
          onClick={onCompareClick}
          rightIcon={
            <IcRight
              aria-hidden="true"
              className="size-4"
              height={16}
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={ICON_STROKE_WIDTH}
              width={16}
            />
          }
          size="s"
          variant="pri"
        >
          {compareLabel}
        </Button>
      )}
    </div>
  );
}
