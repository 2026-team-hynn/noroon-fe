import { notFound } from "next/navigation";

import AppHeader from "@/components/common/AppHeader";
import Button from "@/components/common/Button";
import IcCheck from "@/src/assets/icon/ic_check.svg";
import IcDownload from "@/src/assets/icon/ic_download.svg";
import IcNext from "@/src/assets/icon/ic_next.svg";
import IcSearch from "@/src/assets/icon/ic_search.svg";

const BUTTON_STATES = [
  "default",
  "hover",
  "press",
  "disabled",
  "progress",
  "icon",
] as const;

/**
 * @component DevPage
 *
 * @returns {JSX.Element} - 개발 단계에서 공통 컴포넌트 사용 예시를 확인하는 페이지입니다.
 * @note 프로덕션 환경에서는 404로 처리합니다.
 * @author 목소연
 */
export default function DevPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return (
    <main className="min-h-screen bg-gray-50 px-6 py-8 text-gray-900">
      <section className="mx-auto flex w-full max-w-5xl flex-col gap-10">
        <div className="flex flex-col gap-2">
          <p className="typo-caption1-m-11 text-pri-700">DEV ONLY</p>
          <h1 className="typo-head1-sb-24">공통 컴포넌트 테스트 페이지</h1>
          <p className="typo-body1-r-15 text-gray-600">
            개발 단계에서만 공통 컴포넌트의 상태별 사용 예시를 공유하기 위한
            페이지입니다.
          </p>
        </div>

        <ComponentSection
          description="Figma btn 컴포넌트에서 구현 대상으로 지정한 조합과 상태입니다."
          title="Button states"
        >
          <div className="grid gap-6">
            <ButtonStateRow title="pri / l">
              {BUTTON_STATES.map((state) => (
                <Button key={state} size="l" state={state} variant="pri">
                  {state}
                </Button>
              ))}
            </ButtonStateRow>

            <ButtonStateRow title="pri / s">
              {BUTTON_STATES.map((state) => (
                <Button key={state} size="s" state={state} variant="pri">
                  {state}
                </Button>
              ))}
            </ButtonStateRow>

            <ButtonStateRow title="outline / l">
              {BUTTON_STATES.map((state) => (
                <Button key={state} size="l" state={state} variant="outline">
                  {state}
                </Button>
              ))}
            </ButtonStateRow>

            <ButtonStateRow title="outline / s">
              {BUTTON_STATES.map((state) => (
                <Button key={state} size="s" state={state} variant="outline">
                  {state}
                </Button>
              ))}
            </ButtonStateRow>

            <ButtonStateRow title="dark / m">
              {BUTTON_STATES.map((state) => (
                <Button key={state} size="m" state={state} variant="dark">
                  {state}
                </Button>
              ))}
            </ButtonStateRow>
          </div>
        </ComponentSection>

        <ComponentSection
          description="텍스트 기준 아이콘 없음, 한쪽 아이콘, 양쪽 아이콘, 다른 아이콘 파일 사용 예시입니다."
          title="Button icon composition"
        >
          <div className="flex flex-wrap items-center gap-4">
            <Button leftIcon={null} rightIcon={null} size="l" variant="pri">
              아이콘 없음
            </Button>
            <Button
              leftIcon={<ButtonIcon icon="download" />}
              rightIcon={null}
              size="l"
              variant="pri"
            >
              왼쪽만
            </Button>
            <Button
              leftIcon={null}
              rightIcon={<ButtonIcon icon="next" />}
              size="l"
              variant="outline"
            >
              오른쪽만
            </Button>
            <Button
              leftIcon={<ButtonIcon icon="search" />}
              rightIcon={<ButtonIcon icon="check" />}
              size="m"
              variant="dark"
            >
              다른 아이콘
            </Button>
          </div>
        </ComponentSection>

        <ComponentSection
          description="Figma gnb 컴포넌트의 none, skip, home, search property 예시입니다."
          title="AppHeader variants"
        >
          <div className="grid gap-4">
            <AppHeaderPreview title="none / default">
              <AppHeader />
            </AppHeaderPreview>
            <AppHeaderPreview title="skip / cta">
              <AppHeader variant="skip" />
            </AppHeaderPreview>
            <AppHeaderPreview title="home">
              <AppHeader variant="home" />
            </AppHeaderPreview>
            <AppHeaderPreview title="search">
              <AppHeader searchValue="명일역" variant="search" />
            </AppHeaderPreview>
          </div>
        </ComponentSection>

        <ComponentSection
          description="AppHeader variant별 기본 사용 예시입니다."
          title="AppHeader usage snippets"
        >
          <pre className="overflow-x-auto rounded-lg bg-gray-900 p-5 text-white typo-body3-r-13">
            {`<AppHeader />

<AppHeader
  variant="skip"
  ctaLabel="건너뛰기"
  onCtaClick={handleSkip}
/>

<AppHeader
  variant="home"
  searchPlaceholder="지역 명, 지하철 역"
  onHomeSearchClick={handleSearchOpen}
  onEggClick={handleHome}
/>

<AppHeader
  variant="search"
  searchValue={searchKeyword}
  searchPlaceholder="지역 명, 지하철 역"
  onBackClick={handleBack}
  onSearchChange={handleSearchChange}
  onSearchClear={handleSearchClear}
/>`}
          </pre>
        </ComponentSection>

        <ComponentSection
          description="실제 코드에서 바로 참고할 수 있는 사용 예시입니다."
          title="Usage snippets"
        >
          <pre className="overflow-x-auto rounded-lg bg-gray-900 p-5 text-white typo-body3-r-13">
            {`<Button variant="pri" size="l" leftIcon={null} rightIcon={null}>
  다음
</Button>

<Button
  variant="outline"
  size="l"
  leftIcon={null}
  rightIcon={<IcNext width={16} height={16} stroke="currentColor" strokeWidth={1.5} />}
>
  상세 보기
</Button>

<Button variant="pri" size="l" state="progress" />`}
          </pre>
        </ComponentSection>
      </section>
    </main>
  );
}

interface AppHeaderPreviewProps {
  title: string;
  children: React.ReactNode;
}

/**
 * @component AppHeaderPreview
 *
 * @param {AppHeaderPreviewProps} props - gnb 예시 제목과 미리보기 콘텐츠입니다.
 * @returns {JSX.Element} - 모바일 폭 기준으로 AppHeader를 보여주는 개발용 프레임입니다.
 * @example <AppHeaderPreview title="home">...</AppHeaderPreview>
 * @note dev 페이지 내부에서만 사용하는 보조 컴포넌트입니다.
 * @author 목소연
 */
function AppHeaderPreview({ title, children }: AppHeaderPreviewProps) {
  return (
    <div className="grid gap-2">
      <h3 className="typo-body1-b-15">{title}</h3>
      <div className="w-full max-w-[360px] overflow-hidden bg-gray-200">
        {children}
      </div>
    </div>
  );
}

interface ComponentSectionProps {
  title: string;
  description: string;
  children: React.ReactNode;
}

/**
 * @component ComponentSection
 *
 * @param {ComponentSectionProps} props - 섹션 제목, 설명, 예시 콘텐츠입니다.
 * @returns {JSX.Element} - 컴포넌트 예시를 그룹화하는 개발용 섹션입니다.
 * @example <ComponentSection title="Button" description="버튼 예시">...</ComponentSection>
 * @note dev 페이지 내부에서만 사용하는 보조 컴포넌트입니다.
 * @author 목소연
 */
function ComponentSection({
  title,
  description,
  children,
}: ComponentSectionProps) {
  return (
    <section className="flex flex-col gap-4 rounded-lg border border-gray-200 bg-white p-5">
      <div className="flex flex-col gap-1">
        <h2 className="typo-head2-sb-20">{title}</h2>
        <p className="typo-body3-r-13 text-gray-600">{description}</p>
      </div>
      {children}
    </section>
  );
}

interface ButtonStateRowProps {
  title: string;
  children: React.ReactNode;
}

/**
 * @component ButtonStateRow
 *
 * @param {ButtonStateRowProps} props - 버튼 조합 제목과 상태별 예시입니다.
 * @returns {JSX.Element} - 버튼 상태 예시를 한 줄로 묶어 보여주는 행입니다.
 * @example <ButtonStateRow title="pri / l">...</ButtonStateRow>
 * @note dev 페이지 내부에서만 사용하는 보조 컴포넌트입니다.
 * @author 목소연
 */
function ButtonStateRow({ title, children }: ButtonStateRowProps) {
  return (
    <div className="grid gap-3 border-t border-gray-100 pt-4 first:border-t-0 first:pt-0">
      <h3 className="typo-body1-b-15">{title}</h3>
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </div>
  );
}

type ButtonIconName = "check" | "download" | "next" | "search";

interface ButtonIconProps {
  icon: ButtonIconName;
}

/**
 * @component ButtonIcon
 *
 * @param {ButtonIconProps} props - 표시할 아이콘 이름입니다.
 * @returns {JSX.Element} - Button에 전달할 타입 A SVG 아이콘입니다.
 * @example <ButtonIcon icon="download" />
 * @note 타입 A SVG 규칙에 따라 width, height, stroke, strokeWidth를 명시합니다.
 * @author 목소연
 */
function ButtonIcon({ icon }: ButtonIconProps) {
  const iconProps = {
    "aria-hidden": true,
    className: "size-4",
    height: 16,
    stroke: "currentColor",
    strokeWidth: 1.5,
    width: 16,
  };

  if (icon === "check") {
    return <IcCheck {...iconProps} />;
  }

  if (icon === "next") {
    return <IcNext {...iconProps} />;
  }

  if (icon === "search") {
    return <IcSearch {...iconProps} />;
  }

  return <IcDownload {...iconProps} />;
}
