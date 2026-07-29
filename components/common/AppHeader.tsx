"use client";

import { useId, type ChangeEventHandler } from "react";

import IcBack from "@/src/assets/icon/ic_back.svg";
import IcEgg from "@/src/assets/icon/ic_egg.svg";
import IcMenu from "@/src/assets/icon/ic_menu_5x4.svg";
import IcX from "@/src/assets/icon/ic_x.svg";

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
  none: "items-center bg-white px-1",
  skip: "items-center justify-end bg-white px-4",
  home: "items-center justify-center gap-2 px-4 py-1",
  search: "items-center bg-white px-1 py-0.5",
};

/**
 * @function joinClassNames
 *
 * @param {Array<string | false | null | undefined>} classNames - 병합할 className 목록입니다.
 * @returns {string} - falsy 값을 제거하고 공백으로 병합한 className 문자열입니다.
 * @example joinClassNames("flex", condition && "hidden")
 * @note 외부 유틸 의존성 없이 Tailwind className을 조합하기 위한 내부 헬퍼입니다.
 * @author noroon-fe
 */
function joinClassNames(
  ...classNames: Array<string | false | null | undefined>
): string {
  return classNames.filter(Boolean).join(" ");
}

/**
 * @component AppHeader
 *
 * @param {AppHeaderProps} props - gnb variant와 액션 핸들러, 검색 표시 값입니다.
 * @returns {JSX.Element} - Figma 디자인 시스템 gnb 컴포넌트를 구현한 공통 앱 헤더입니다.
 * @example <AppHeader variant="home" searchPlaceholder="지역 명, 지하철 역" />
 * @note none이 기본 variant이며, skip은 우측 CTA가 있는 gnb로 사용합니다.
 * @author noroon-fe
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

  return (
    <header
      className={joinClassNames(
        "flex h-12 w-full shrink-0",
        HEADER_VARIANT_CLASS[variant],
        className,
      )}
    >
      {variant === "none" && renderBackButton(onBackClick)}

      {variant === "skip" && (
        <button
          className="flex h-11 items-center justify-center text-gray-400 transition-colors hover:text-gray-500 active:text-gray-600 typo-body1-r-15"
          onClick={onCtaClick}
          type="button"
        >
          {ctaLabel}
        </button>
      )}

      {variant === "home" && (
        <>
          <button
            className="flex h-10 min-w-0 flex-1 items-center rounded-lg bg-white text-gray-400 shadow-[2px_4px_4px_rgba(0,0,0,0.1)] transition-colors hover:bg-gray-50 active:bg-gray-100"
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
            className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secon-800 transition-colors hover:bg-secon-900 active:bg-secon-900"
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
          <div className="flex h-10 min-w-0 flex-1 items-center justify-between rounded-lg bg-gray-50">
            <label className="sr-only" htmlFor={searchInputId}>
              검색어
            </label>
            <input
              id={searchInputId}
              className="min-w-0 flex-1 bg-transparent px-3 text-black outline-none placeholder:text-gray-400 typo-body1-r-15"
              onChange={onSearchChange}
              placeholder={searchPlaceholder}
              readOnly={!onSearchChange}
              value={searchValue}
            />
            {hasSearchValue && (
              <button
                aria-label="검색어 지우기"
                className="flex size-11 shrink-0 items-center justify-center text-gray-300 transition-colors hover:text-gray-400 active:text-gray-500"
                onClick={onSearchClear}
                type="button"
              >
                <span className="flex size-5 items-center justify-center rounded-[10px] bg-gray-300 text-white">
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
 * @author noroon-fe
 */
function renderBackButton(onClick?: () => void) {
  return (
    <button
      aria-label="뒤로가기"
      className="flex h-11 w-9 shrink-0 items-center justify-center text-black transition-colors hover:text-gray-500 active:text-gray-600"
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
