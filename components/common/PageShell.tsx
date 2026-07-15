import AppHeader from "@/components/common/AppHeader";

interface PageShellProps {
  eyebrow: string;
  title: string;
  description: string;
  children?: React.ReactNode;
}

/**
 * @component PageShell
 *
 * @param {PageShellProps} props - 페이지 헤더와 본문 콘텐츠입니다.
 * @returns {JSX.Element} - 라우트 확인용 기본 페이지 레이아웃입니다.
 * @note 실제 UI 구현 전까지 각 라우트의 책임을 명확하게 표시합니다.
 * @author noroon-fe
 */
export default function PageShell({
  eyebrow,
  title,
  description,
  children,
}: PageShellProps) {
  return (
    <main className="min-h-screen bg-gray-50 text-gray-900">
      <AppHeader />
      <section className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-5 py-10">
        <div className="flex flex-col gap-3">
          <p className="typo-caption1-m-11 text-pri-700">{eyebrow}</p>
          <h1 className="typo-head1-sb-24">{title}</h1>
          <p className="typo-body1-r-15 text-gray-600">{description}</p>
        </div>
        {children}
      </section>
    </main>
  );
}
