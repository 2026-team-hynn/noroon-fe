import Link from "next/link";

import type { RouteDetail } from "@/src/types/navigation";

interface RouteCardProps {
  route: RouteDetail;
}

/**
 * @component RouteCard
 *
 * @param {RouteCardProps} props - 이동할 라우트 정보입니다.
 * @returns {JSX.Element} - 라우트 목록에서 사용하는 링크 카드입니다.
 * @note 초기 개발 단계에서 화면 간 이동을 빠르게 검증하기 위해 사용합니다.
 * @author 목소연
 */
export default function RouteCard({ route }: RouteCardProps) {
  return (
    <Link
      className="rounded-lg border border-neutral-200 bg-white p-4 transition hover:border-amber-400 hover:shadow-sm"
      href={route.href}
    >
      <strong className="block text-base font-semibold">{route.title}</strong>
      <span className="mt-2 block text-sm leading-6 text-neutral-600">
        {route.description}
      </span>
    </Link>
  );
}
