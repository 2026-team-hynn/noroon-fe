"use client";

import {
  useState,
  type ButtonHTMLAttributes,
  type ComponentType,
  type HTMLAttributes,
  type SVGProps,
} from "react";

import IcCompare from "@/src/assets/icon/ic_compare.svg";
import IcEdit from "@/src/assets/icon/ic_edit.svg";
import IcHome from "@/src/assets/icon/ic_home.svg";
import IcRanking from "@/src/assets/icon/ic_ranking.svg";
import IcRecommendFill from "@/src/assets/icon/ic_recommend_fill.svg";
import IcRecommendStroke from "@/src/assets/icon/ic_recommend_stroke.svg";
import LogoSymbol from "@/src/assets/logo/ic_logo_symbol.svg";

export type MenuItem = "home" | "recommend" | "compare" | "ranking";
export type MenuTheme = "light" | "dark";

interface MenuBarProps extends Omit<HTMLAttributes<HTMLElement>, "onChange"> {
  activeItem?: MenuItem;
  defaultActiveItem?: MenuItem;
  theme?: MenuTheme;
  onItemChange?: (item: MenuItem) => void;
  onProfileClick?: () => void;
}

const MENU_ITEMS: MenuItem[] = ["home", "recommend", "compare", "ranking"];

const MENU_LABEL: Record<MenuItem, string> = {
  home: "홈",
  recommend: "추천",
  compare: "비교",
  ranking: "랭킹",
};

const MENU_ICON: Record<
  Exclude<MenuItem, "recommend">,
  ComponentType<SVGProps<SVGSVGElement>>
> = {
  home: IcHome,
  compare: IcCompare,
  ranking: IcRanking,
};

const MENU_ICON_STROKE_WIDTH = 2;

/**
 * @component MenuBar
 *
 * @param {MenuBarProps} props - 현재 메뉴, 테마와 메뉴별 클릭 동작입니다.
 * @returns {JSX.Element} - 데스크톱 화면 좌측에 사용하는 세로 내비게이션입니다.
 * @example <MenuBar defaultActiveItem="home" theme="light" />
 * @note activeItem을 전달하면 외부에서 선택 상태를 제어할 수 있습니다.
 * @author 송은지
 */
export default function MenuBar({
  activeItem,
  "aria-label": ariaLabel = "주요 메뉴",
  className = "",
  defaultActiveItem = "home",
  onItemChange,
  onProfileClick,
  theme = "light",
  ...props
}: MenuBarProps) {
  const isDark = theme === "dark";
  const [internalActiveItem, setInternalActiveItem] =
    useState<MenuItem>(defaultActiveItem);
  const currentActiveItem = activeItem ?? internalActiveItem;

  const handleItemClick = (item: MenuItem) => {
    if (activeItem === undefined) setInternalActiveItem(item);
    onItemChange?.(item);
  };

  return (
    <nav
      {...props}
      aria-label={ariaLabel}
      className={`flex h-full w-[84px] shrink-0 flex-col items-center gap-8 px-2 py-5 ${
        isDark ? "bg-gray-700" : "bg-gray-100"
      } ${className}`}
    >
      <LogoSymbol aria-label="노른 홈" className="size-8 shrink-0" role="img" />

      <div className="flex min-h-0 flex-1 flex-col items-center">
        {MENU_ITEMS.map((item) => (
          <MenuBarItem
            item={item}
            key={item}
            onClick={() => handleItemClick(item)}
            selected={currentActiveItem === item}
            theme={theme}
          />
        ))}
      </div>

      <button
        aria-label="내 정보"
        className={`flex size-12 shrink-0 items-center justify-center rounded-full ${
          isDark
            ? "bg-gray-800 text-gray-300 hover:bg-gray-900 active:bg-black"
            : "bg-white text-gray-500 hover:bg-gray-200 active:bg-gray-300"
        }`}
        onClick={onProfileClick}
        type="button"
      >
        <IcEdit
          aria-hidden="true"
          className="size-6"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={MENU_ICON_STROKE_WIDTH}
        />
      </button>
    </nav>
  );
}

interface MenuBarItemProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "children"
> {
  item: MenuItem;
  selected?: boolean;
  theme?: MenuTheme;
}

function MenuBarItem({
  className = "",
  item,
  selected = false,
  theme = "light",
  type = "button",
  ...props
}: MenuBarItemProps) {
  const Icon =
    item === "recommend"
      ? selected
        ? IcRecommendFill
        : IcRecommendStroke
      : MENU_ICON[item];
  const selectedColor = theme === "dark" ? "text-pri-500" : "text-pri-600";
  const defaultColor = theme === "dark" ? "text-gray-500" : "text-gray-400";
  const stateBackground =
    theme === "dark"
      ? "bg-gray-700 hover:bg-gray-600 active:bg-gray-800"
      : "bg-gray-100 hover:bg-gray-200 active:bg-gray-300";

  return (
    <button
      aria-current={selected ? "page" : undefined}
      className={`flex w-[68px] flex-col items-center gap-0.5 rounded-[3px] px-3 py-2 ${stateBackground} ${
        selected ? selectedColor : defaultColor
      } ${className}`}
      type={type}
      {...props}
    >
      <Icon
        aria-hidden="true"
        className="size-6"
        fill={
          selected && ["home", "recommend", "ranking"].includes(item)
            ? "currentColor"
            : "none"
        }
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={MENU_ICON_STROKE_WIDTH}
      />
      <span className="typo-body2-m-13 text-center whitespace-nowrap">
        {MENU_LABEL[item]}
      </span>
    </button>
  );
}
