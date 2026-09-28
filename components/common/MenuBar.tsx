"use client";

import {
  useState,
  useEffect,
  useLayoutEffect,
  useRef,
  type ButtonHTMLAttributes,
  type ComponentType,
  type HTMLAttributes,
  type SVGProps,
} from "react";

import { usePathname, useRouter } from "next/navigation";

import ModalTab from "@/components/common/ModalTab";
import Toast from "@/components/common/Toast";
import IcCompare from "@/src/assets/icon/ic_compare.svg";
import IcEdit from "@/src/assets/icon/ic_edit.svg";
import IcHome from "@/src/assets/icon/ic_home.svg";
import IcRanking from "@/src/assets/icon/ic_ranking.svg";
import IcRecommendFill from "@/src/assets/icon/ic_recommend_fill.svg";
import IcRecommendStroke from "@/src/assets/icon/ic_recommend_stroke.svg";
import LogoSymbol from "@/src/assets/logo/ic_logo_symbol.svg";
import { ROUTES } from "@/src/lib/routes";
import { clearStoredSession } from "@/src/lib/session";

export type MenuItem = "home" | "recommend" | "compare" | "ranking";
export type MenuTheme = "light" | "dark";

interface MenuBarProps extends Omit<HTMLAttributes<HTMLElement>, "onChange"> {
  activeItem?: MenuItem;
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

const MENU_ROUTE: Record<MenuItem, string> = {
  home: ROUTES.home,
  recommend: createSetupEditNextRoute(ROUTES.customSettings),
  compare: ROUTES.compare,
  ranking: ROUTES.rankings,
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
const CACHE_CLEAR_REDIRECT_DELAY_MS = 2000;

/**
 * @function getActiveMenuItem
 *
 * @param {string} pathname - 현재 브라우저 경로입니다.
 * @returns {MenuItem | null} - 현재 경로에 대응하는 활성 메뉴입니다.
 * @example getActiveMenuItem("/custom/settings")
 * @note 메뉴 아이콘 활성화는 실제 페이지 위치를 기준으로만 처리합니다.
 * @author 목소연
 */
function getActiveMenuItem(pathname: string): MenuItem | null {
  if (pathname === ROUTES.home || pathname === ROUTES.search) {
    return "home";
  }

  if (pathname.startsWith("/custom")) {
    return "recommend";
  }

  if (pathname === ROUTES.compare) {
    return "compare";
  }

  if (pathname.startsWith(ROUTES.rankings)) {
    return "ranking";
  }

  return null;
}

/**
 * @function createSetupEditNextRoute
 *
 * @param {string} nextRoute - 셋업 수정 완료 후 이동할 내부 경로입니다.
 * @returns {string} - next query가 포함된 셋업 수정 페이지 경로입니다.
 * @example createSetupEditNextRoute("/custom/settings")
 * @note 추천 진입 시 사용자 조건을 먼저 확인한 뒤 가중치 설정으로 이동시키기 위해 사용합니다.
 * @author 목소연
 */
function createSetupEditNextRoute(nextRoute: string): string {
  return `${ROUTES.setupEdit}?next=${encodeURIComponent(nextRoute)}`;
}

/**
 * @component MenuBar
 *
 * @param {MenuBarProps} props - 현재 메뉴, 테마와 메뉴별 클릭 동작입니다.
 * @returns {JSX.Element} - 데스크톱 화면 좌측에 사용하는 세로 내비게이션입니다.
 * @example <MenuBar theme="light" />
 * @note activeItem이 없으면 현재 pathname을 기준으로 선택 상태와 라우팅을 처리합니다.
 * @author 목소연
 */
export default function MenuBar(props: MenuBarProps) {
  const pathname = usePathname();
  const router = useRouter();
  return (
    <MenuBarContent
      {...props}
      pathname={pathname}
      navigate={(href) => router.push(href)}
      replace={(href) => router.replace(href)}
    />
  );
}

/** Root error boundaries cannot depend on the application router. */
export function StandaloneMenuBar(props: MenuBarProps) {
  return (
    <MenuBarContent
      {...props}
      pathname=""
      navigate={(href) => window.location.assign(href)}
      replace={(href) => window.location.replace(href)}
    />
  );
}

function MenuBarContent({
  pathname,
  navigate,
  replace,
  activeItem,
  "aria-label": ariaLabel = "주요 메뉴",
  className = "",
  onItemChange,
  onProfileClick,
  theme = "light",
  ...props
}: MenuBarProps & {
  pathname: string;
  navigate: (href: string) => void;
  replace: (href: string) => void;
}) {
  const isDark = theme === "dark";
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isCacheToastVisible, setIsCacheToastVisible] = useState(false);
  const [cacheToastKey, setCacheToastKey] = useState(0);
  const cacheToastAnchorRef = useRef<HTMLDivElement>(null);
  const cacheToastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (cacheToastTimer.current !== null)
        clearTimeout(cacheToastTimer.current);
    },
    [],
  );
  useLayoutEffect(() => {
    if (!isCacheToastVisible) return;
    let frame = 0;
    const updateToastPosition = () => {
      const anchor = cacheToastAnchorRef.current;
      if (!anchor) return;
      const map = Array.from(
        document.querySelectorAll<HTMLElement>("[data-toast-map-area]"),
      ).find((element) =>
        element.checkVisibility({
          checkOpacity: true,
          checkVisibilityCSS: true,
        }),
      );
      if (map) {
        const rect = map.getBoundingClientRect();
        const panel = map
          .querySelector<HTMLElement>("[data-map-side-panel]")
          ?.getBoundingClientRect();
        const left = panel
          ? Math.min(rect.right, Math.max(rect.left, panel.right))
          : rect.left;
        anchor.style.left = `${(left + rect.right) / 2}px`;
      } else {
        anchor.style.left = "50%";
      }
      // Follow the visible map area during side-panel transitions and resizing.
      frame = requestAnimationFrame(updateToastPosition);
    };
    updateToastPosition();
    return () => cancelAnimationFrame(frame);
  }, [isCacheToastVisible]);
  const currentActiveItem = activeItem ?? getActiveMenuItem(pathname);

  const handleItemClick = (item: MenuItem) => {
    onItemChange?.(item);
    setIsProfileMenuOpen(false);
    navigate(MENU_ROUTE[item]);
  };

  const handleProfileClick = () => {
    setIsProfileMenuOpen((currentValue) => !currentValue);
    onProfileClick?.();
  };

  const handleSetupEditClick = () => {
    setIsProfileMenuOpen(false);
    navigate(ROUTES.setupEdit);
  };

  const handleCacheClearClick = () => {
    clearStoredSession(false);
    setIsProfileMenuOpen(false);
    setCacheToastKey((key) => key + 1);
    setIsCacheToastVisible(true);
    if (cacheToastTimer.current !== null) clearTimeout(cacheToastTimer.current);
    cacheToastTimer.current = setTimeout(() => {
      setIsCacheToastVisible(false);
      replace(ROUTES.splash);
    }, CACHE_CLEAR_REDIRECT_DELAY_MS);
  };

  return (
    <nav
      {...props}
      aria-label={ariaLabel}
      className={`relative z-[100] flex min-h-dvh w-[84px] shrink-0 flex-col items-center gap-8 px-2 py-5 ${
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

      <div className="relative shrink-0">
        <button
          aria-expanded={isProfileMenuOpen}
          aria-label="내 정보"
          className={`flex size-12 items-center justify-center rounded-full ${
            isDark
              ? "bg-gray-800 text-gray-300 hover:bg-gray-900 active:bg-black"
              : "bg-white text-gray-500 hover:bg-gray-200 active:bg-gray-300"
          }`}
          onClick={handleProfileClick}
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

        {isProfileMenuOpen && (
          <div
            className="absolute bottom-0 left-[60px] z-[110] flex flex-col gap-1 rounded-xl bg-white p-2 shadow-[0_8px_24px_rgb(0_0_0/0.12)]"
            role="tablist"
          >
            <ModalTab label="내 정보 수정하기" onClick={handleSetupEditClick} />
            <ModalTab label="캐시 삭제하기" onClick={handleCacheClearClick} />
          </div>
        )}
      </div>
      {isCacheToastVisible && (
        <div
          ref={cacheToastAnchorRef}
          className="pointer-events-none fixed bottom-20 left-1/2 z-40 -translate-x-1/2"
        >
          <Toast key={cacheToastKey} message="캐시가 삭제되었어요" />
        </div>
      )}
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
