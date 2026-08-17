import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { ROUTES } from "@/src/lib/routes";

export const metadata: Metadata = {
  title: "지역 비교 | NOROON",
};

/**
 * @component ComparePage
 *
 * @returns {JSX.Element} - 여러 지역의 비교 결과를 확인하는 페이지입니다.
 * @note 비교함에 담은 2~3개 지역의 주요 지표를 나란히 보여줍니다.
 * @author 송은지
 */
export default function ComparePage() {
  redirect(ROUTES.compare);
}
