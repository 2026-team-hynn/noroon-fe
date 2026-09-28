import PageUnavailableView from "@/components/common/PageUnavailableView";
import { ROUTES } from "@/src/lib/routes";

/**
 * @component NotFound
 *
 * @returns {JSX.Element} - 존재하지 않는 주소에서 표시하는 404 안내 화면입니다.
 * @example <NotFound />
 * @note 세션이 있는 사용자는 재시도 시 홈으로 이동하며, 세션이 없으면 상위 가드가 시작 페이지 이동을 처리합니다.
 * @author 목소연
 */
export default function NotFound() {
  return <PageUnavailableView retryRoute={ROUTES.home} theme="light" />;
}
