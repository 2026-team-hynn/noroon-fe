"use client";

import {
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type MouseEvent,
} from "react";

import { COLORS } from "@/src/lib/colors";

export interface TabBarItem {
  label: string;
  value: string;
  isDisabled?: boolean;
}

type TabBarTheme = "dark" | "light";
type TabBarVisualState = "default" | "hover";

interface TabBarProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  items?: readonly TabBarItem[];
  activeValue?: string;
  defaultActiveValue?: string;
  theme?: TabBarTheme;
  visualState?: TabBarVisualState;
  itemClassName?: string;
  onValueChange?: (value: string) => void;
}

interface TabBarColorTokens {
  backgroundColor: string;
  selectedBackgroundColor: string;
  hoverBackgroundColor: string;
  selectedTextColor: string;
  textColor: string;
  selectedBorderColor: string;
  borderColor: string;
}

type TabBarColorStyle = CSSProperties & Record<`--tab-bar-${string}`, string>;

const DEFAULT_TAB_BAR_ITEMS = [
  {
    label: "세부 점수",
    value: "score",
  },
  {
    label: "세부 점수",
    value: "detail",
  },
  {
    label: "세부 점수",
    value: "summary",
  },
] as const;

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
 * @function getTabBarColorTokens
 *
 * @param {TabBarTheme} theme - 탭바의 밝기 테마입니다.
 * @returns {TabBarColorTokens} - tab_bar 컴포넌트에서 사용하는 컬러팔레트 토큰입니다.
 * @example getTabBarColorTokens("dark")
 * @note 색상값은 src/lib/colors.ts의 COLORS 상수를 기준으로 관리합니다.
 * @author 목소연
 */
function getTabBarColorTokens(theme: TabBarTheme): TabBarColorTokens {
  if (theme === "light") {
    return {
      backgroundColor: COLORS.common.white,
      selectedBackgroundColor: COLORS.common.white,
      hoverBackgroundColor: COLORS.gray[50],
      selectedTextColor: COLORS.pri[600],
      textColor: COLORS.gray[300],
      selectedBorderColor: COLORS.pri[600],
      borderColor: COLORS.gray[300],
    };
  }

  return {
    backgroundColor: COLORS.gray[800],
    selectedBackgroundColor: COLORS.gray[800],
    hoverBackgroundColor: COLORS.gray[700],
    selectedTextColor: COLORS.common.white,
    textColor: COLORS.gray[400],
    selectedBorderColor: COLORS.common.white,
    borderColor: COLORS.gray[400],
  };
}

/**
 * @function createTabBarColorStyle
 *
 * @param {TabBarColorTokens} tokens - tab_bar 컬러팔레트 토큰 묶음입니다.
 * @returns {TabBarColorStyle} - CSS variable로 변환한 tab_bar 색상 스타일입니다.
 * @example createTabBarColorStyle(getTabBarColorTokens("light"))
 * @note Tailwind arbitrary class가 참조할 CSS variable을 생성합니다.
 * @author 목소연
 */
function createTabBarColorStyle(tokens: TabBarColorTokens): TabBarColorStyle {
  return {
    "--tab-bar-bg": tokens.backgroundColor,
    "--tab-bar-selected-bg": tokens.selectedBackgroundColor,
    "--tab-bar-hover-bg": tokens.hoverBackgroundColor,
    "--tab-bar-selected-text": tokens.selectedTextColor,
    "--tab-bar-text": tokens.textColor,
    "--tab-bar-selected-border": tokens.selectedBorderColor,
    "--tab-bar-border": tokens.borderColor,
  };
}

/**
 * @component TabBar
 *
 * @param {TabBarProps} props - 탭 목록, 선택 값, 테마와 선택 변경 동작입니다.
 * @returns {JSX.Element} - Figma tab_bar와 tab_bar_item을 구현한 공통 탭바입니다.
 * @example <TabBar items={tabs} activeValue={tab} onValueChange={setTab} />
 * @note activeValue를 전달하면 외부에서 선택 상태를 제어할 수 있습니다.
 * @author 목소연
 */
export default function TabBar({
  activeValue,
  "aria-label": ariaLabel = "탭 메뉴",
  className,
  defaultActiveValue,
  itemClassName,
  items = DEFAULT_TAB_BAR_ITEMS,
  onValueChange,
  style,
  theme = "dark",
  visualState = "default",
  ...props
}: TabBarProps) {
  const [internalActiveValue, setInternalActiveValue] = useState(
    defaultActiveValue ?? items[0]?.value ?? "",
  );
  const currentActiveValue = activeValue ?? internalActiveValue;
  const tabBarColorStyle = createTabBarColorStyle(getTabBarColorTokens(theme));

  const handleItemClick = (
    value: string,
    isDisabled: boolean | undefined,
    event: MouseEvent<HTMLButtonElement>,
  ) => {
    if (isDisabled) {
      event.preventDefault();
      return;
    }

    if (activeValue === undefined) {
      setInternalActiveValue(value);
    }

    onValueChange?.(value);
  };

  return (
    <div
      {...props}
      aria-label={ariaLabel}
      className={joinClassNames("flex items-center", className)}
      role="tablist"
      style={{ ...tabBarColorStyle, ...style }}
    >
      {items.map(({ isDisabled, label, value }) => {
        const isSelected = value === currentActiveValue;
        const isHoverPreview = visualState === "hover" && !isSelected;

        return (
          <button
            aria-selected={isSelected}
            className={joinClassNames(
              "flex h-10 w-[108px] shrink-0 items-center justify-center border-0 border-b border-solid px-[25px] py-2.5 text-center whitespace-nowrap transition-colors duration-150",
              isSelected
                ? "border-b-2 border-[var(--tab-bar-selected-border)] bg-[var(--tab-bar-selected-bg)] text-[var(--tab-bar-selected-text)] typo-body1-m-15"
                : "border-[var(--tab-bar-border)] bg-[var(--tab-bar-bg)] text-[var(--tab-bar-text)] hover:bg-[var(--tab-bar-hover-bg)] active:bg-[var(--tab-bar-hover-bg)] typo-body1-r-15",
              isHoverPreview && "bg-[var(--tab-bar-hover-bg)]",
              isDisabled && "cursor-not-allowed opacity-50",
              itemClassName,
            )}
            disabled={isDisabled}
            key={value}
            onClick={(event) => handleItemClick(value, isDisabled, event)}
            role="tab"
            type="button"
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
