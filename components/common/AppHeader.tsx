"use client";

import { useId, type ChangeEventHandler, type CSSProperties } from "react";

import IcBack from "@/src/assets/icon/ic_back.svg";
import IcEgg from "@/src/assets/icon/ic_egg.svg";
import IcMenu from "@/src/assets/icon/ic_menu_5x4.svg";
import IcX from "@/src/assets/icon/ic_x.svg";
import { COLORS } from "@/src/lib/colors";

type AppHeaderVariant = "none" | "skip" | "home" | "search";

interface AppHeaderProps {
  variant?: AppHeaderVariant;
  ctaLabel?: string;
  searchValue?: string;
  searchPlaceholder?: string;
  className?: string;
  onBackClick?: () => void;
  onCtaClick?: () => void;
  onHomeSearchClick?: () => void;
  onEggClick?: () => void;
  onSearchChange?: ChangeEventHandler<HTMLInputElement>;
  onSearchClear?: () => void;
}

const ICON_STROKE_WIDTH = 2;

const HEADER_VARIANT_CLASS: Record<AppHeaderVariant, string> = {
  none: "items-center px-1",
  skip: "items-center justify-end px-4",
  home: "items-center justify-center gap-2 px-4 py-1",
  search: "items-center px-1 py-0.5",
};

type AppHeaderColorStyle = CSSProperties &
  Record<`--app-header-${string}`, string>;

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
 * @function createAlphaColor
 *
 * @param {string} hexColor - alpha를 적용할 HEX 컬러팔레트 토큰입니다.
 * @param {number} alpha - 적용할 투명도 값입니다.
 * @returns {string} - CSS rgb alpha 색상 문자열입니다.
 * @example createAlphaColor(COLORS.common.black, 0.1)
 * @note shadow처럼 alpha가 필요한 색상을 팔레트 토큰 기준으로 생성합니다.
 * @author 목소연
 */
function createAlphaColor(hexColor: string, alpha: number): string {
  const normalizedHexColor = hexColor.replace("#", "");
  const red = Number.parseInt(normalizedHexColor.slice(0, 2), 16);
  const green = Number.parseInt(normalizedHexColor.slice(2, 4), 16);
  const blue = Number.parseInt(normalizedHexColor.slice(4, 6), 16);

  return `rgb(${red} ${green} ${blue} / ${alpha})`;
}

/**
 * @function createAppHeaderColorStyle
 *
 * @returns {AppHeaderColorStyle} - gnb가 사용하는 컬러팔레트 CSS variable입니다.
 * @example createAppHeaderColorStyle()
 * @note Tailwind arbitrary class가 참조할 CSS variable을 생성합니다.
 * @author 목소연
 */
function createAppHeaderColorStyle(): AppHeaderColorStyle {
  return {
    "--app-header-bg": COLORS.common.white,
    "--app-header-text": COLORS.common.black,
    "--app-header-muted": COLORS.gray[400],
    "--app-header-muted-hover": COLORS.gray[500],
    "--app-header-muted-active": COLORS.gray[600],
    "--app-header-caret": COLORS.pri[500],
    "--app-header-search-bg": COLORS.gray[50],
    "--app-header-search-press": COLORS.gray[100],
    "--app-header-clear-bg": COLORS.gray[300],
    "--app-header-clear-hover": COLORS.gray[400],
    "--app-header-clear-active": COLORS.gray[500],
    "--app-header-egg-bg": COLORS.secon[800],
    "--app-header-egg-active": COLORS.secon[900],
    "--app-header-shadow": createAlphaColor(COLORS.common.black, 0.1),
  };
}

/**
 * @component AppHeader
 *
 * @param {AppHeaderProps} props - gnb variant와 액션 핸들러, 검색 표시 값입니다.
 * @returns {JSX.Element} - Figma 디자인 시스템 gnb 컴포넌트를 구현한 공통 앱 헤더입니다.
 * @example <AppHeader variant="home" searchPlaceholder="지역 명, 지하철 역" />
 * @note none이 기본 variant이며, skip은 우측 CTA가 있는 gnb로 사용합니다.
 * @author 목소연
 */
export default function AppHeader({
  variant = "none",
  ctaLabel = "건너뛰기",
  searchValue = "",
  searchPlaceholder = "지역 명, 지하철 역",
  className,
  onBackClick,
  onCtaClick,
  onHomeSearchClick,
  onEggClick,
  onSearchChange,
  onSearchClear,
}: AppHeaderProps) {
  const hasSearchValue = searchValue.length > 0;
  const searchInputId = useId();
  const appHeaderColorStyle = createAppHeaderColorStyle();

  return (
    <header
      className={joinClassNames(
        "flex h-12 w-full shrink-0 bg-[var(--app-header-bg)]",
        HEADER_VARIANT_CLASS[variant],
        className,
      )}
      style={appHeaderColorStyle}
    >
      {variant === "none" && renderBackButton(onBackClick)}

      {variant === "skip" && (
        <button
          className="flex h-11 items-center justify-center text-[var(--app-header-muted)] transition-colors hover:text-[var(--app-header-muted-hover)] active:text-[var(--app-header-muted-active)] typo-body1-r-15"
          onClick={onCtaClick}
          type="button"
        >
          {ctaLabel}
        </button>
      )}

      {variant === "home" && (
        <>
          <button
            className="flex h-10 min-w-0 flex-1 items-center rounded-lg bg-[var(--app-header-bg)] text-[var(--app-header-muted)] shadow-[2px_4px_4px_var(--app-header-shadow)] transition-colors hover:bg-[var(--app-header-search-bg)] active:bg-[var(--app-header-search-press)]"
            onClick={onHomeSearchClick}
            type="button"
          >
            <span className="flex h-10 w-11 shrink-0 items-center justify-center">
              <IcMenu
                aria-hidden="true"
                className="size-5"
                height={20}
                stroke="currentColor"
                strokeWidth={ICON_STROKE_WIDTH}
                width={20}
              />
            </span>
            <span className="truncate typo-body1-r-15">
              {searchPlaceholder}
            </span>
          </button>
          <button
            aria-label="노른 홈"
            className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[var(--app-header-egg-bg)] transition-colors hover:bg-[var(--app-header-egg-active)] active:bg-[var(--app-header-egg-active)]"
            onClick={onEggClick}
            type="button"
          >
            <IcEgg
              aria-hidden="true"
              className="size-6"
              height={24}
              width={24}
            />
          </button>
        </>
      )}

      {variant === "search" && (
        <>
          {renderBackButton(onBackClick)}
          <div className="flex h-10 min-w-0 flex-1 items-center justify-between rounded-lg bg-[var(--app-header-search-bg)]">
            <label className="sr-only" htmlFor={searchInputId}>
              검색어
            </label>
            <input
              id={searchInputId}
              className="min-w-0 flex-1 bg-transparent px-3 text-[var(--app-header-text)] caret-[var(--app-header-caret)] outline-none placeholder:text-[var(--app-header-muted)] typo-body1-r-15"
              onChange={onSearchChange}
              placeholder={searchPlaceholder}
              readOnly={!onSearchChange}
              value={searchValue}
            />
            {hasSearchValue && (
              <button
                aria-label="검색어 지우기"
                className="flex size-11 shrink-0 items-center justify-center text-[var(--app-header-clear-bg)] transition-colors hover:text-[var(--app-header-clear-hover)] active:text-[var(--app-header-clear-active)]"
                onClick={onSearchClear}
                type="button"
              >
                <span className="flex size-5 items-center justify-center rounded-[10px] bg-[var(--app-header-clear-bg)] text-[var(--app-header-bg)]">
                  <IcX
                    aria-hidden="true"
                    className="size-3"
                    height={12}
                    stroke="currentColor"
                    strokeWidth={ICON_STROKE_WIDTH}
                    width={12}
                  />
                </span>
              </button>
            )}
          </div>
        </>
      )}
    </header>
  );
}

/**
 * @function renderBackButton
 *
 * @param {(() => void) | undefined} onClick - 뒤로가기 버튼 클릭 핸들러입니다.
 * @returns {JSX.Element} - gnb 내부에서 사용하는 뒤로가기 아이콘 버튼입니다.
 * @example renderBackButton(handleBack)
 * @note 타입 A SVG 규칙에 따라 width, height, stroke, strokeWidth를 명시합니다.
 * @author 목소연
 */
function renderBackButton(onClick?: () => void) {
  return (
    <button
      aria-label="뒤로가기"
      className="flex h-11 w-9 shrink-0 items-center justify-center text-[var(--app-header-text)] transition-colors hover:text-[var(--app-header-muted-hover)] active:text-[var(--app-header-muted-active)]"
      onClick={onClick}
      type="button"
    >
      <IcBack
        aria-hidden="true"
        className="h-5 w-2.5"
        height={20}
        stroke="currentColor"
        strokeWidth={ICON_STROKE_WIDTH}
        width={10}
      />
    </button>
  );
}
