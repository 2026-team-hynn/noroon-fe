"use client";

import type { CSSProperties } from "react";

import IcX from "@/src/assets/icon/ic_x.svg";
import { COLORS } from "@/src/lib/colors";

interface MobileHomeSideMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onCustomClick: () => void;
  onCompareClick: () => void;
  onRankingsClick: () => void;
  onSetupEditClick: () => void;
  onCacheClearClick: () => void;
}

interface MenuSection {
  title: string;
  items: MenuItem[];
}

interface MenuItem {
  label: string;
  onClick: () => void;
}

type MobileHomeSideMenuStyle = CSSProperties &
  Record<`--mobile-home-menu-${string}`, string>;

const CLOSE_ICON_STROKE_WIDTH = 1.2;

/**
 * @function createMobileHomeSideMenuStyle
 *
 * @returns {MobileHomeSideMenuStyle} - 모바일 홈 사이드 메뉴가 사용하는 컬러팔레트 CSS variable입니다.
 * @example createMobileHomeSideMenuStyle()
 * @note dim, 텍스트, 닫기 버튼 색상을 디자인 토큰 기준으로 관리합니다.
 * @author 목소연
 */
function createMobileHomeSideMenuStyle(): MobileHomeSideMenuStyle {
  return {
    "--mobile-home-menu-accent": COLORS.pri[600],
    "--mobile-home-menu-bg": COLORS.common.white,
    "--mobile-home-menu-close-bg": COLORS.gray[300],
    "--mobile-home-menu-close-icon": COLORS.common.white,
    "--mobile-home-menu-dim": "rgb(0 0 0 / 0.6)",
    "--mobile-home-menu-hover": COLORS.gray[50],
    "--mobile-home-menu-text": COLORS.common.black,
  };
}

/**
 * @component MobileHomeSideMenu
 *
 * @param {MobileHomeSideMenuProps} props - 메뉴 노출 상태와 각 메뉴 액션입니다.
 * @returns {JSX.Element | null} - 모바일 홈 햄버거 메뉴 클릭 시 표시되는 사이드 메뉴입니다.
 * @example <MobileHomeSideMenu isOpen={isOpen} onClose={closeMenu} />
 * @note 모바일 홈에서만 사용하며, 화면 우측 80px은 dim 영역으로 남깁니다.
 * @author 목소연
 */
export default function MobileHomeSideMenu({
  isOpen,
  onCacheClearClick,
  onClose,
  onCompareClick,
  onCustomClick,
  onRankingsClick,
  onSetupEditClick,
}: MobileHomeSideMenuProps) {
  const menuSections: MenuSection[] = [
    {
      title: "탐색",
      items: [
        { label: "맞춤 동네 찾기", onClick: onCustomClick },
        { label: "지역 비교", onClick: onCompareClick },
        { label: "전체 랭킹", onClick: onRankingsClick },
      ],
    },
    {
      title: "MY",
      items: [
        { label: "내 정보 수정", onClick: onSetupEditClick },
        { label: "캐시 삭제", onClick: onCacheClearClick },
      ],
    },
  ];

  if (!isOpen) {
    return null;
  }

  return (
    <div
      aria-modal="true"
      className="absolute inset-0 z-[90] bg-[var(--mobile-home-menu-dim)]"
      role="dialog"
      style={createMobileHomeSideMenuStyle()}
    >
      <aside className="h-full w-[calc(100%-80px)] max-w-80 bg-[var(--mobile-home-menu-bg)] pt-3.5 pr-2 pb-14 pl-6">
        <div className="flex h-full flex-col items-end gap-px">
          <button
            aria-label="사이드 메뉴 닫기"
            className="flex size-11 shrink-0 items-center justify-center"
            onClick={onClose}
            type="button"
          >
            <span className="flex size-5 items-center justify-center rounded-[10px] bg-[var(--mobile-home-menu-close-bg)] text-[var(--mobile-home-menu-close-icon)]">
              <IcX
                aria-hidden="true"
                className="size-3"
                height={12}
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={CLOSE_ICON_STROKE_WIDTH}
                width={12}
              />
            </span>
          </button>

          <nav aria-label="모바일 홈 메뉴" className="flex w-full flex-col gap-10">
            {menuSections.map((section) => (
              <div className="flex flex-col gap-3" key={section.title}>
                <strong className="text-[var(--mobile-home-menu-accent)] typo-body1-r-15">
                  {section.title}
                </strong>
                <div className="flex flex-col gap-1">
                  {section.items.map((item) => (
                    <button
                      className="flex h-11 items-center rounded-md text-left text-[var(--mobile-home-menu-text)] transition-colors hover:bg-[var(--mobile-home-menu-hover)] typo-body1-r-15"
                      key={item.label}
                      onClick={item.onClick}
                      type="button"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </nav>
        </div>
      </aside>

      <button
        aria-label="사이드 메뉴 닫기"
        className="absolute inset-y-0 right-0 w-20"
        onClick={onClose}
        type="button"
      />
    </div>
  );
}
