"use client";

import Image from 'next/image'
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  House,
  ThumbsUp,
  GitCompareArrows,
  ChartColumn,
  Ellipsis,
} from "lucide-react";

const menus = [
  {
    label: "홈",
    href: "/",
    icon: House,
  },
  {
    label: "추천",
    href: "/recommendation",
    icon: ThumbsUp,
  },
  {
    label: "비교",
    href: "/compare",
    icon: GitCompareArrows,
  },
  {
    label: "랭킹",
    href: "/ranking",
    icon: ChartColumn,
  },
  {
    label: "더보기",
    href: "/more",
    icon: Ellipsis,
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside
      className="
        w-[72px]
        h-screen
        bg-#E9E9E9
        flex
        flex-col
        items-center
      "
    >
      {/* 로고 */}
      <div className="pt-4 pb-6">
        <Image width={32} height={32} src="/assets/logo.png" alt="logo" />
      </div>

      {/* 메뉴 */}
      <nav className="flex flex-col gap-6">
        {menus.map((menu) => {
          const Icon = menu.icon;

          const active =
            pathname === menu.href;

          return (
            <Link
              key={menu.href}
              href={menu.href}
              className="
                flex
                flex-col
                items-center
                gap-1
              "
            >
              <Icon
                size={20}
                className={
                  active
                    ? "text-black"
                    : "text-neutral-400"
                }
              />

              <span
                className={`
                  text-[11px]
                  font-medium
                  ${
                    active
                      ? "text-black"
                      : "text-neutral-400"
                  }
                `}
              >
                {menu.label}
              </span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}