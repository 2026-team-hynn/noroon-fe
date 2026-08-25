"use client";

import type { CSSProperties, InputHTMLAttributes } from "react";

import IcMenu from "@/src/assets/icon/ic_menu_5x4.svg";
import IcSearch from "@/src/assets/icon/ic_search.svg";
import IcX from "@/src/assets/icon/ic_x.svg";
import { COLORS } from "@/src/lib/colors";

type SearchState = "short" | "default" | "focus" | "fill";
type SearchSurface = "white" | "gray" | "gray-100";

interface SearchProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "children" | "size"
> {
  state?: SearchState;
  surface?: SearchSurface;
  onClear?: () => void;
  onMenuClick?: () => void;
  onSearchClick?: () => void;
  clearButtonLabel?: string;
  inputClassName?: string;
  searchButtonLabel?: string;
  showVisualCaret?: boolean;
}

interface SearchColorTokens {
  whiteBackgroundColor: string;
  grayBackgroundColor: string;
  gray100BackgroundColor: string;
  textColor: string;
  placeholderColor: string;
  iconColor: string;
  caretColor: string;
  clearBackgroundColor: string;
  clearIconColor: string;
}

type SearchColorStyle = CSSProperties & Record<`--search-${string}`, string>;

const MENU_ICON_STROKE_WIDTH = 1.5;
const SEARCH_ICON_STROKE_WIDTH = 1.5;
const CLEAR_ICON_STROKE_WIDTH = 1.2;
const SEARCH_STATE_CLASS: Record<SearchState, string> = {
  short: "justify-start",
  default: "justify-between",
  focus: "justify-between",
  fill: "justify-between",
};

const SEARCH_SURFACE_CLASS: Record<SearchSurface, string> = {
  white: "bg-[var(--search-bg-white)] hover:bg-[var(--search-bg-gray)]",
  gray: "bg-[var(--search-bg-gray)]",
  "gray-100": "bg-[var(--search-bg-gray-100)]",
};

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
 * @function getSearchColorTokens
 *
 * @returns {SearchColorTokens} - search_bar 컴포넌트에서 사용하는 컬러팔레트 토큰입니다.
 * @example getSearchColorTokens()
 * @note 색상값은 src/lib/colors.ts의 COLORS 상수를 기준으로 관리합니다.
 * @author 목소연
 */
function getSearchColorTokens(): SearchColorTokens {
  return {
    whiteBackgroundColor: COLORS.common.white,
    grayBackgroundColor: COLORS.gray[50],
    gray100BackgroundColor: COLORS.gray[100],
    textColor: COLORS.common.black,
    placeholderColor: COLORS.gray[500],
    iconColor: COLORS.gray[400],
    caretColor: COLORS.pri[500],
    clearBackgroundColor: COLORS.gray[300],
    clearIconColor: COLORS.common.white,
  };
}

/**
 * @function createSearchColorStyle
 *
 * @param {SearchColorTokens} tokens - search_bar 컬러팔레트 토큰 묶음입니다.
 * @returns {SearchColorStyle} - CSS variable로 변환한 search_bar 색상 스타일입니다.
 * @example createSearchColorStyle(getSearchColorTokens())
 * @note Tailwind arbitrary class가 참조할 CSS variable을 생성합니다.
 * @author 목소연
 */
function createSearchColorStyle(tokens: SearchColorTokens): SearchColorStyle {
  return {
    "--search-bg-white": tokens.whiteBackgroundColor,
    "--search-bg-gray": tokens.grayBackgroundColor,
    "--search-bg-gray-100": tokens.gray100BackgroundColor,
    "--search-text": tokens.textColor,
    "--search-placeholder": tokens.placeholderColor,
    "--search-icon": tokens.iconColor,
    "--search-caret": tokens.caretColor,
    "--search-clear-bg": tokens.clearBackgroundColor,
    "--search-clear-icon": tokens.clearIconColor,
  };
}

/**
 * @component Search
 *
 * @param {SearchProps} props - search_bar 상태, 배경, clear 동작과 기본 input 속성입니다.
 * @returns {JSX.Element} - Figma search_bar 컴포넌트의 short, default, focus, fill 상태를 구현한 공통 검색창입니다.
 * @example <Search state="focus" value={keyword} onChange={handleChange} onClear={handleClear} />
 * @note short 상태는 좌측 메뉴 아이콘을 포함하며, focus 상태에서만 clear 버튼을 노출합니다.
 * @author 목소연
 */
export default function Search({
  className,
  clearButtonLabel = "검색어 지우기",
  disabled = false,
  inputClassName,
  onChange,
  onClear,
  onMenuClick,
  onSearchClick,
  placeholder = "지역 명, 지하철 역",
  readOnly,
  searchButtonLabel = "검색하기",
  showVisualCaret,
  state = "default",
  style,
  surface = "gray",
  type = "text",
  value,
  ...inputProps
}: SearchProps) {
  const searchColorStyle = createSearchColorStyle(getSearchColorTokens());
  const shouldShowMenuIcon = state === "short";
  const shouldShowClearButton = !disabled && state === "focus";
  const shouldShowSearchIcon = !shouldShowClearButton && state !== "short";
  const resolvedReadOnly = readOnly ?? !onChange;
  const resolvedValue = value;
  const inputValueText = String(resolvedValue ?? "");
  const inputSize = Math.max(Array.from(inputValueText).length, 1);
  const shouldShowVisualCaret =
    showVisualCaret ?? (state === "focus" && resolvedReadOnly);

  const handleClear = () => {
    onClear?.();
  };

  if (state === "short" && onSearchClick) {
    return (
      <div
        className={joinClassNames(
          "flex h-10 w-full max-w-[304px] items-center rounded-lg text-[var(--search-placeholder)] transition-colors",
          SEARCH_STATE_CLASS[state],
          SEARCH_SURFACE_CLASS[surface],
          disabled && "cursor-not-allowed opacity-60",
          className,
        )}
        style={{ ...searchColorStyle, ...style }}
      >
        <button
          aria-label="메뉴 열기"
          className="flex h-10 w-11 shrink-0 items-center justify-center text-[var(--search-icon)]"
          disabled={disabled}
          onClick={onMenuClick ?? onSearchClick}
          type="button"
        >
          <IcMenu
            aria-hidden="true"
            className="h-3 w-4"
            height={12}
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={MENU_ICON_STROKE_WIDTH}
            width={16}
          />
        </button>
        <button
          aria-label={searchButtonLabel}
          className="flex min-w-0 flex-1 items-center self-stretch text-left"
          disabled={disabled}
          onClick={onSearchClick}
          type="button"
        >
          <span className="min-w-0 truncate text-left typo-body1-r-15">
            {placeholder}
          </span>
        </button>
      </div>
    );
  }

  return (
    <div
      className={joinClassNames(
        "flex h-10 w-full max-w-[304px] items-center rounded-lg transition-colors",
        SEARCH_STATE_CLASS[state],
        SEARCH_SURFACE_CLASS[surface],
        disabled && "cursor-not-allowed opacity-60",
        className,
      )}
      style={{ ...searchColorStyle, ...style }}
    >
      {shouldShowMenuIcon && (
        <span className="flex h-10 w-11 shrink-0 items-center justify-center text-[var(--search-icon)]">
          <IcMenu
            aria-hidden="true"
            className="h-3 w-4"
            height={12}
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={MENU_ICON_STROKE_WIDTH}
            width={16}
          />
        </span>
      )}

      <div
        className={joinClassNames(
          "flex min-w-0 flex-1 items-center",
          shouldShowMenuIcon ? "px-0" : "px-3",
        )}
      >
        <input
          {...inputProps}
          className={joinClassNames(
            "min-w-0 flex-1 bg-transparent text-[var(--search-text)] outline-none caret-[var(--search-caret)] placeholder:text-[var(--search-placeholder)] typo-body1-r-15",
            shouldShowVisualCaret && "w-auto flex-none",
            state === "default" || state === "short"
              ? "text-[var(--search-placeholder)]"
              : undefined,
            disabled && "cursor-not-allowed",
            inputClassName,
          )}
          disabled={disabled}
          onChange={onChange}
          placeholder={placeholder}
          readOnly={resolvedReadOnly}
          size={shouldShowVisualCaret ? inputSize : undefined}
          type={type}
          value={resolvedValue}
        />
        {shouldShowVisualCaret && resolvedValue && (
          <span
            aria-hidden="true"
            className="ml-px shrink-0 text-[var(--search-caret)] typo-body1-r-15"
          >
            |
          </span>
        )}
      </div>

      {shouldShowSearchIcon && (
        <span className="flex h-10 w-11 shrink-0 items-center justify-center text-[var(--search-icon)]">
          <IcSearch
            aria-hidden="true"
            className="size-5"
            height={20}
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={SEARCH_ICON_STROKE_WIDTH}
            width={20}
          />
        </span>
      )}

      {shouldShowClearButton && (
        <button
          aria-label={clearButtonLabel}
          className="flex size-11 shrink-0 items-center justify-center"
          onClick={handleClear}
          onPointerDown={(event) => event.preventDefault()}
          type="button"
        >
          <span className="flex size-5 items-center justify-center rounded-[10px] bg-[var(--search-clear-bg)] text-[var(--search-clear-icon)] transition-opacity hover:opacity-80 active:opacity-70">
            <IcX
              aria-hidden="true"
              className="size-3"
              height={12}
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={CLEAR_ICON_STROKE_WIDTH}
              width={12}
            />
          </span>
        </button>
      )}
    </div>
  );
}
