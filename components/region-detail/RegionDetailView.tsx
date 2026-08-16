"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { useRouter } from "next/navigation";

import Button from "@/components/common/Button";
import CompareBar, {
  type CompareBarItem,
} from "@/components/common/CompareBar";
import DetailCard from "@/components/common/DetailCard";
import EggScore from "@/components/common/EggScore";
import InfoButton from "@/components/common/InfoButton";
import MenuBar from "@/components/common/MenuBar";
import PopupModal from "@/components/common/PopupModal";
import RegionCard from "@/components/common/RegionCard";
import TabBar from "@/components/common/TabBar";
import TagButton from "@/components/common/TagButton";
import IcBack from "@/src/assets/icon/ic_back.svg";
import IcNext from "@/src/assets/icon/ic_next.svg";

type DetailTab = "rent" | "score" | "similar";

interface SimilarRegion {
  id: string;
  rank: number;
  regionName: string;
  districtName: string;
  averageRent: string;
  travelTime: string;
}

type ScoreCategory = "교통" | "생활편의" | "안전" | "소음" | "인구특성";

interface ScoreMetric {
  label: string;
  value: string;
  tone: "high" | "low";
  hasInfo?: boolean;
}

interface ScoreCategoryData {
  title: string;
  score?: number;
  bars: readonly [number, number, number];
  metrics: readonly ScoreMetric[];
  summary: string;
}

const MAP_IMAGE_URL =
  "https://www.figma.com/api/mcp/asset/0c200644-7834-4dee-95c7-92108f22e1b0.png";

const TABS = [
  { label: "평균 월세", value: "rent" },
  { label: "세부 점수", value: "score" },
  { label: "유사 지역", value: "similar" },
] as const;

const SIMILAR_REGIONS: SimilarRegion[] = [
  {
    id: "1",
    rank: 1,
    regionName: "수유동",
    districtName: "강북구",
    averageRent: "56만 원",
    travelTime: "1시간 40분",
  },
  {
    id: "2",
    rank: 2,
    regionName: "수유동",
    districtName: "강북구",
    averageRent: "56만 원",
    travelTime: "1시간 40분",
  },
  {
    id: "3",
    rank: 3,
    regionName: "수유동",
    districtName: "강북구",
    averageRent: "56만 원",
    travelTime: "1시간 40분",
  },
];

const CATEGORY_SCORES = {
  traffic: 43,
  convenience: 58,
  safety: 58,
  noise: 82,
} as const;

const SCORE_CATEGORIES: Record<
  Exclude<ScoreCategory, "인구특성">,
  ScoreCategoryData
> = {
  교통: {
    title: "교통",
    score: 54,
    bars: [48, 60, 100],
    metrics: [{ label: "이용 가능 호선 수", value: "하위 26%", tone: "low" }],
    summary:
      "도보 접근성과 노선 다양성은 서울 평균 수준이나 버스 연계 의존도가 높아요.",
  },
  생활편의: {
    title: "생활 편의",
    score: 92,
    bars: [100, 72, 82],
    metrics: [
      { label: "병원 · 의원 수", value: "상위 26%", tone: "high" },
      { label: "마트 · 슈퍼 수", value: "하위 19%", tone: "low" },
      { label: "카페 · 음식점 수", value: "상위 26%", tone: "high" },
      {
        label: "생활 서비스 다양성 지수",
        value: "하위 19%",
        tone: "low",
        hasInfo: true,
      },
    ],
    summary:
      "의료·식료품 인프라는 서울 평균 이상이고, 카페·여가 업종 밀도는 다소 낮아 주거 중심 상권 성격이 강해요.",
  },
  안전: {
    title: "안전",
    score: 92,
    bars: [100, 52, 20],
    metrics: [
      {
        label: "5대 범죄 신고",
        value: "상위 26%",
        tone: "high",
        hasInfo: true,
      },
      { label: "CCTV 밀도", value: "하위 19%", tone: "low", hasInfo: true },
      { label: "안전 비상벨", value: "하위 19%", tone: "low", hasInfo: true },
    ],
    summary:
      "범죄 신고 건수가 유사 생활권 대비 높으나, CCTV 밀도·파출소 접근성은 서울 평균을 상회해요. 야간 환경 개선 여지 있어요.",
  },
  소음: {
    title: "소음",
    score: 92,
    bars: [100, 88, 22],
    metrics: [
      {
        label: "심야 소음 민원 건수",
        value: "상위 26%",
        tone: "high",
        hasInfo: true,
      },
      {
        label: "심야 민원 비율",
        value: "하위 19%",
        tone: "low",
        hasInfo: true,
      },
      {
        label: "공사 교통 소음 민원 비율",
        value: "하위 19%",
        tone: "low",
        hasInfo: true,
      },
    ],
    summary:
      "심야 민원 비율이 서울 평균 대비 낮아 야간 생활 소음은 양호하나, 교통 소음 민원은 상위권으로 간선도로 인접 구간 체감 소음에 주의해야 해요.",
  },
};

function scrollToAnchor(anchor: HTMLElement | null): void {
  window.requestAnimationFrame(() => {
    anchor?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
      block: "start",
    });
  });
}

/**
 * @component RegionDetailView
 * @returns {JSX.Element} 지역 상세 정보와 비교 기능을 제공하는 반응형 화면입니다.
 * @author 송은지
 */
export default function RegionDetailView() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<DetailTab>("rent");
  const [openModal, setOpenModal] = useState<"map" | "estate" | null>(null);
  const [footerHeight, setFooterHeight] = useState(0);
  const footerRef = useRef<HTMLElement>(null);
  const previousFooterHeightRef = useRef(0);
  const tabBarRef = useRef<HTMLDivElement>(null);
  const hasMountedTabRef = useRef(false);
  const [compareItems, setCompareItems] = useState<CompareBarItem[]>([
    { id: "apgujeong", label: "압구정" },
  ]);

  const addCurrentRegion = () => {
    setCompareItems((items) =>
      items.some(({ id }) => id === "suyu") || items.length >= 3
        ? items
        : [...items, { id: "suyu", label: "수유동" }],
    );
  };

  const handleTabChange = (value: string) => {
    if (value === activeTab) {
      window.requestAnimationFrame(() => {
        tabBarRef.current?.scrollIntoView({
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
            .matches
            ? "auto"
            : "smooth",
          block: "start",
        });
      });

      return;
    }

    setActiveTab(value as DetailTab);
  };

  useEffect(() => {
    const footer = footerRef.current;
    if (!footer) return;

    const updateFooterHeight = () => {
      const nextFooterHeight = footer.offsetHeight;
      setFooterHeight(nextFooterHeight);
    };
    const resizeObserver = new ResizeObserver(updateFooterHeight);

    updateFooterHeight();
    resizeObserver.observe(footer);

    return () => resizeObserver.disconnect();
  }, []);

  useLayoutEffect(() => {
    const previousFooterHeight = previousFooterHeightRef.current;
    previousFooterHeightRef.current = footerHeight;

    if (
      previousFooterHeight === 0 ||
      footerHeight === previousFooterHeight ||
      window.innerWidth >= 1024
    ) {
      return;
    }

    const animationFrame = window.requestAnimationFrame(() => {
      window.scrollTo({
        behavior: "smooth",
        top: document.documentElement.scrollHeight,
      });
    });

    return () => window.cancelAnimationFrame(animationFrame);
  }, [footerHeight]);

  useLayoutEffect(() => {
    if (!hasMountedTabRef.current) {
      hasMountedTabRef.current = true;
      return;
    }

    const tabAnchor = tabBarRef.current;
    if (!tabAnchor) return;

    const animationFrame = window.requestAnimationFrame(() => {
      tabAnchor.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
        block: "start",
      });
    });

    return () => window.cancelAnimationFrame(animationFrame);
  }, [activeTab]);

  return (
    <main className="flex min-h-dvh bg-gray-800 text-white">
      <MenuBar
        className="sticky top-0 hidden h-dvh self-start desktop:flex"
        theme="dark"
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="sticky top-0 z-40 flex h-12 w-full items-center bg-gray-800 px-1 desktop:hidden">
          <button
            aria-label="뒤로가기"
            className="flex h-11 w-9 shrink-0 items-center justify-center text-white transition-colors hover:text-gray-200 active:text-gray-300"
            onClick={() => router.back()}
            type="button"
          >
            <IcBack
              aria-hidden="true"
              className="size-6"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.2}
            />
          </button>
        </div>
        <header className="sticky top-12 z-30 mx-auto flex w-full max-w-[940px] items-center justify-between bg-gray-800 px-2 pb-4 pt-0 desktop:top-0 desktop:py-4">
          <div className="flex items-baseline gap-2">
            <h1 className="typo-display3-m-28 desktop:typo-display1-sb-36">
              수유동
            </h1>
            <span className="typo-head3-r-18 desktop:typo-head3-m-18">
              강북구
            </span>
          </div>
          <EggScore score={82} size="large" topPercent={28} />
        </header>
        <section className="mx-auto flex w-full max-w-[940px] flex-1 flex-col px-4 pb-6 pt-2 [overflow-anchor:none] desktop:px-4 desktop:pt-0">
          <div className="mt-5 grid gap-4 desktop:mt-[50px] desktop:grid-cols-[minmax(0,488px)_404px]">
            <div className="relative aspect-[328/246] overflow-hidden rounded-lg desktop:h-[252px] desktop:aspect-auto">
              {/* Figma 원본 지도 이미지. 영구 CDN/API 연결 시 교체합니다. */}
              <img
                alt="수유동과 인근 지하철역 지도"
                className="h-full w-full object-cover"
                src={MAP_IMAGE_URL}
              />
            </div>
            <div className="hidden gap-5 desktop:grid">
              <DetailCard
                label="근처 지하철 역"
                lines={["2", "8"]}
                showNextButton={false}
                stationName="잠실역"
              />
              <DetailCard
                label="강남역까지"
                lines={[]}
                onNextClick={() => setOpenModal("map")}
                showNextButton
                stationName="1시간 5분"
              />
            </div>
            <MobileRegionSummary onMapClick={() => setOpenModal("map")} />
          </div>

          <div className="-mx-4 mt-8 border-t-[12px] border-gray-700 px-4 pt-8 desktop:mx-0 desktop:mt-[50px] desktop:border-0 desktop:px-0 desktop:pt-0">
            <div
              aria-hidden="true"
              className="h-0 scroll-mt-[121px] desktop:scroll-mt-[89px]"
              ref={tabBarRef}
            />
            <div className="sticky top-[121px] z-20 w-full bg-gray-800 desktop:top-[89px]">
              <TabBar
                activeValue={activeTab}
                className="w-full"
                itemClassName="w-auto min-w-0 flex-1"
                items={TABS}
                onValueChange={handleTabChange}
                theme="dark"
              />
            </div>
            <div
              className="min-h-[calc(100dvh_-_185px_-_var(--footer-height))] desktop:min-h-[calc(100dvh_-_153px_-_var(--footer-height))]"
              style={
                {
                  "--footer-height": `${footerHeight}px`,
                } as CSSProperties
              }
            >
              {activeTab === "rent" && (
                <RentPanel onEstateClick={() => setOpenModal("estate")} />
              )}
              {activeTab === "score" && <ScorePanel />}
              {activeTab === "similar" && <SimilarPanel />}
            </div>
          </div>
        </section>

        <div
          aria-hidden="true"
          className="shrink-0 [overflow-anchor:none]"
          style={{ height: footerHeight }}
        />

        <footer
          className="fixed inset-x-0 bottom-0 z-30 bg-gray-800 px-4 pb-6 pt-2 [overflow-anchor:none] desktop:left-[84px] desktop:bg-gray-800/95 desktop:pb-5 desktop:pt-3 desktop:backdrop-blur"
          ref={footerRef}
        >
          <div className="mx-auto grid w-full max-w-[572px] gap-2">
            <CompareBar
              className="max-w-none rounded-lg px-2 py-1 shadow-[2px_4px_2px_rgb(0_0_0/10%)] desktop:hidden"
              items={compareItems}
              onRemoveItem={(id) =>
                setCompareItems((items) =>
                  items.filter((item) => item.id !== id),
                )
              }
            />
            <CompareBar
              className="hidden max-w-none rounded-lg px-2 py-1 shadow-[2px_4px_2px_rgb(0_0_0/10%)] desktop:flex"
              items={compareItems.slice(0, 1)}
              onRemoveItem={(id) =>
                setCompareItems((items) =>
                  items.filter((item) => item.id !== id),
                )
              }
            />
            <div className="grid gap-2 desktop:grid-cols-[120px_1fr]">
              <Button
                className="hidden w-full desktop:inline-flex"
                leftIcon={null}
                onClick={() => router.back()}
                rightIcon={null}
                size="l"
                variant="outline"
              >
                이전
              </Button>
              <Button
                className="w-full"
                leftIcon={null}
                onClick={addCurrentRegion}
                rightIcon={null}
                size="l"
                variant="pri"
              >
                비교함에 담기
              </Button>
            </div>
          </div>
        </footer>
      </div>
      <PopupModal
        departureStation="수유동"
        destinationStation="강남역"
        duration="1시간 5분"
        onClose={() => setOpenModal(null)}
        open={openModal === "map"}
        regionName="수유동"
        services={[
          { href: "https://map.naver.com", service: "naver" },
          { href: "https://map.kakao.com", service: "kakao" },
        ]}
        variant="map"
      />
      <PopupModal
        deposit="1,000만원"
        onClose={() => setOpenModal(null)}
        open={openModal === "estate"}
        period="6개월"
        services={[
          { href: "https://new.land.naver.com", service: "npay" },
          { href: "https://www.zigbang.com", service: "zigbang" },
        ]}
        variant="estate"
      />
    </main>
  );
}

function MobileRegionSummary({ onMapClick }: { onMapClick: () => void }) {
  return (
    <dl className="grid gap-2 desktop:hidden">
      <div className="flex h-11 items-center justify-between">
        <dt className="typo-body1-r-15">근처 지하철 역</dt>
        <dd className="flex h-8 items-center gap-2 rounded bg-gray-700 px-2 typo-body1-r-15">
          <span className="flex gap-0">
            <span className="rounded-full bg-green-600 px-1.5 typo-caption1-r-11">
              2
            </span>
            <span className="-ml-0.5 rounded-full bg-pink-600 px-1.5 typo-caption1-r-11">
              8
            </span>
          </span>
          잠실역
        </dd>
      </div>
      <div className="flex h-11 items-center justify-between">
        <dt className="typo-body1-r-15">강남역까지</dt>
        <dd>
          <button
            className="flex h-8 items-center gap-1 rounded bg-gray-700 px-2 typo-body1-r-15 hover:bg-gray-600 active:bg-gray-500"
            onClick={onMapClick}
            type="button"
          >
            1시간 5분
            <IcNext aria-hidden="true" className="size-4 stroke-white" />
          </button>
        </dd>
      </div>
    </dl>
  );
}

function RentPanel({ onEstateClick }: { onEstateClick: () => void }) {
  const [selectedHousing, setSelectedHousing] = useState("연립다세대");
  const chipAnchorRef = useRef<HTMLDivElement>(null);
  const housingTypes = ["연립다세대", "오피스텔", "아파트"] as const;

  const handleHousingChange = (label: string) => {
    setSelectedHousing(label);
    scrollToAnchor(chipAnchorRef.current);
  };

  return (
    <div className="relative grid gap-0">
      <div
        aria-hidden="true"
        className="absolute top-0 h-0 scroll-mt-[161px] desktop:scroll-mt-[129px]"
        ref={chipAnchorRef}
      />
      <div className="flex items-center justify-between gap-3 bg-gray-800 py-6 desktop:sticky desktop:top-[129px] desktop:z-10 desktop:isolate desktop:outline-2 desktop:outline-gray-800">
        <div className="flex gap-2 overflow-x-auto">
          {housingTypes.map((label) => (
            <TagButton
              aria-pressed={selectedHousing === label}
              key={label}
              label={label}
              onClick={() => handleHousingChange(label)}
              size="l"
              state={selectedHousing === label ? "on" : "off"}
            />
          ))}
        </div>
        <button
          aria-label="부동산 실거래 정보 보기"
          className="flex size-11 shrink-0 items-center justify-end hover:text-gray-200 active:text-gray-300"
          onClick={onEstateClick}
          type="button"
        >
          <IcNext aria-hidden="true" className="size-5 stroke-current" />
        </button>
      </div>
      <div className="mb-4 flex gap-4 typo-caption1-r-11 desktop:typo-body3-r-13">
        <span className="text-pri-500">● 수유동 평균</span>
        <span className="text-gray-100">● 서울시 평균</span>
      </div>
      <div className="relative h-[207px] overflow-hidden rounded-xl bg-gray-700 p-3">
        <div className="absolute inset-x-3 bottom-8 h-px bg-gray-500" />
        <div className="absolute inset-x-3 bottom-[86px] h-px bg-gray-500" />
        <div className="absolute inset-x-3 bottom-[143px] h-px bg-gray-500" />
        <div className="absolute bottom-8 left-[8%] h-[76px] w-[62%] rounded-[50%_50%_0_0] bg-[radial-gradient(ellipse_at_top,var(--color-pri-500),transparent_68%)]" />
        <div className="absolute bottom-8 left-[68%] h-[104px] border-l-2 border-dashed border-white" />
        <div className="absolute bottom-8 left-[41%] h-[78px] border-l-2 border-pri-600" />
        <span className="absolute bottom-[122px] left-[36%] rounded-lg bg-pri-700 px-3 py-2 typo-body3-r-13">
          41만 원
        </span>
        <span className="absolute bottom-[151px] left-[65%] rounded-lg bg-gray-100 px-3 py-2 text-black typo-body3-r-13">
          67만 원
        </span>
        <span className="absolute bottom-2 left-3 typo-caption1-r-11 text-gray-300">
          상위 100%
        </span>
        <span className="absolute bottom-2 right-3 typo-caption1-r-11 text-gray-300">
          상위 0%
        </span>
      </div>
    </div>
  );
}

function ScorePanel() {
  const [selectedCategory, setSelectedCategory] =
    useState<ScoreCategory>("안전");
  const chipAnchorRef = useRef<HTMLDivElement>(null);
  const categories: readonly ScoreCategory[] = [
    "교통",
    "생활편의",
    "안전",
    "소음",
    "인구특성",
  ];
  const selectedData =
    selectedCategory === "인구특성" ? null : SCORE_CATEGORIES[selectedCategory];

  const handleCategoryChange = (category: ScoreCategory) => {
    setSelectedCategory(category);
    scrollToAnchor(chipAnchorRef.current);
  };

  return (
    <div className="relative grid gap-0">
      <div
        aria-hidden="true"
        className="absolute top-0 h-0 scroll-mt-[161px] desktop:scroll-mt-[129px]"
        ref={chipAnchorRef}
      />
      <div className="flex gap-2 overflow-x-auto bg-gray-800 py-6 desktop:sticky desktop:top-[129px] desktop:z-10 desktop:isolate desktop:outline-2 desktop:outline-gray-800">
        {categories.map((label) => (
          <TagButton
            aria-pressed={selectedCategory === label}
            key={label}
            label={label}
            onClick={() => handleCategoryChange(label)}
            size="l"
            state={selectedCategory === label ? "on" : "off"}
          />
        ))}
      </div>
      {selectedData ? (
        <>
          <h2 className="mb-7 typo-head1-m-24">
            <span className="text-pri-600">{selectedData.title}</span>{" "}
            {selectedData.score}점
          </h2>
          <div className="mb-7 grid gap-10 desktop:grid-cols-[488px_1fr]">
            <div className="grid gap-3 rounded-xl bg-gray-700 p-5">
              {[
                { label: "수유동", score: 70, color: "bg-pri-500" },
                { label: "강북구", score: 82, color: "bg-gray-100" },
                { label: "서울시", score: 79, color: "bg-gray-100" },
              ].map((item, index) => (
                <div
                  className="grid grid-cols-[42px_1fr] items-center gap-4"
                  key={item.label}
                >
                  <span className="text-center typo-body3-r-13">
                    {item.label}
                    <br />
                    {item.score}
                  </span>
                  <span
                    className={`h-4 rounded-full ${item.color}`}
                    style={{ width: `${selectedData.bars[index]}%` }}
                  />
                </div>
              ))}
            </div>
            <div className="grid content-center gap-2">
              {selectedData.metrics.map((metric) => (
                <div
                  className="flex h-11 items-center justify-between"
                  key={metric.label}
                >
                  <span className="flex items-center typo-body1-r-15">
                    {metric.label}
                    {metric.hasInfo && (
                      <InfoButton aria-label={`${metric.label} 설명`} />
                    )}
                  </span>
                  <span
                    className={`rounded px-2 py-1.5 typo-body3-r-13 ${metric.tone === "high" ? "bg-sky-800" : "bg-red-900"}`}
                  >
                    {metric.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <p className="typo-body3-r-13">▶ {selectedData.summary}</p>
        </>
      ) : (
        <PopulationPanel />
      )}
    </div>
  );
}

function PopulationPanel() {
  const ages = [
    ["10대 이하", "12%"],
    ["20 · 30대", "8%"],
    ["40 · 50대", "14%"],
    ["60 · 70대", "42%"],
    ["80대 이상", "7%"],
  ] as const;
  const metrics = [
    ["10대 이하 비율", "상위 26%", "high"],
    ["20 · 30대 비율", "하위 19%", "low"],
    ["40 · 50대 비율", "하위 89%", "low"],
    ["60 · 70대 비율", "상위 89%", "high"],
    ["80대 이상 비율", "상위 89%", "high"],
  ] as const;
  return (
    <div className="grid gap-5">
      <h2 className="typo-head1-m-24 text-pri-600">인구 특성</h2>
      <div className="grid gap-3">
        <div className="grid grid-cols-5 overflow-hidden rounded-xl bg-gray-600">
          {ages.map(([label, value], index) => (
            <div
              className={`grid h-10 place-content-center text-center typo-caption1-r-11 ${index === 3 ? "bg-gray-400" : ""}`}
              key={label}
            >
              {label}
              <br />
              {value}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-[18fr_82fr] overflow-hidden rounded-xl bg-gray-600">
          <span className="grid h-10 place-content-center text-center typo-caption1-r-11">
            외국인
            <br />
            18%
          </span>
          <span className="grid h-10 place-content-center bg-gray-500 text-center typo-caption1-r-11">
            내국인
            <br />
            82%
          </span>
        </div>
      </div>
      <div className="grid gap-2">
        {metrics.map(([label, value, tone]) => (
          <div className="flex h-11 items-center justify-between" key={label}>
            <span className="typo-body1-r-15">{label}</span>
            <span
              className={`rounded px-2 py-1.5 typo-body3-r-13 ${tone === "high" ? "bg-sky-800" : "bg-red-900"}`}
            >
              {value}
            </span>
          </div>
        ))}
      </div>
      <p className="typo-body3-r-13">
        ▶ 중장년 가족 세대 비율이 높고 고령 인구도 상위권이에요. 조용하고 정주
        성격이 강한 주거지로, 활발한 상권보다 생활 안정성에 유리해요.
      </p>
    </div>
  );
}

function SimilarPanel() {
  const [selectedCriterion, setSelectedCriterion] = useState("노른 점수");
  const [activeRegionIndex, setActiveRegionIndex] = useState(0);
  const carouselRef = useRef<HTMLDivElement>(null);
  const chipAnchorRef = useRef<HTMLDivElement>(null);
  const criteria = ["노른 점수", "주거비", "교통"] as const;

  const handleCriterionChange = (criterion: string) => {
    setSelectedCriterion(criterion);
    scrollToAnchor(chipAnchorRef.current);
  };

  const handleCarouselScroll = () => {
    const carousel = carouselRef.current;
    if (!carousel) return;

    const slides = Array.from(carousel.children) as HTMLElement[];
    const nearestIndex = slides.reduce(
      (closestIndex, slide, index) =>
        Math.abs(slide.offsetLeft - carousel.scrollLeft) <
        Math.abs(slides[closestIndex].offsetLeft - carousel.scrollLeft)
          ? index
          : closestIndex,
      0,
    );

    setActiveRegionIndex(nearestIndex);
  };

  const moveToRegion = (index: number) => {
    const slide = carouselRef.current?.children[index] as
      HTMLElement | undefined;
    slide?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });
  };

  return (
    <div className="relative grid gap-0">
      <div
        aria-hidden="true"
        className="absolute top-0 h-0 scroll-mt-[161px] desktop:scroll-mt-[129px]"
        ref={chipAnchorRef}
      />
      <div className="flex gap-2 overflow-x-auto bg-gray-800 py-6 desktop:sticky desktop:top-[129px] desktop:z-10 desktop:isolate desktop:outline-2 desktop:outline-gray-800">
        {criteria.map((label) => (
          <TagButton
            aria-pressed={selectedCriterion === label}
            key={label}
            label={label}
            onClick={() => handleCriterionChange(label)}
            size="l"
            state={selectedCriterion === label ? "on" : "off"}
          />
        ))}
      </div>
      <p className="mb-6 typo-body1-r-15 desktop:typo-head2-m-20">
        수유동의 점수 83점과 최대 3점까지만 차이나는 동네예요.
      </p>
      <div
        aria-label="유사 지역 카드"
        className="flex w-full snap-x snap-mandatory gap-4 overflow-x-auto [scrollbar-width:none] desktop:hidden [&::-webkit-scrollbar]:hidden"
        onScroll={handleCarouselScroll}
        ref={carouselRef}
      >
        {SIMILAR_REGIONS.map((region) => (
          <div className="w-full shrink-0 snap-center" key={region.id}>
            <RegionCard
              averageRent={region.averageRent}
              categoryScores={CATEGORY_SCORES}
              className="w-full max-w-none"
              destinationLabel="수유역까지"
              districtName={region.districtName}
              eggScore={82}
              layout="mobile"
              rank={region.rank}
              regionName={region.regionName}
              travelTime={region.travelTime}
              variant="map"
            />
          </div>
        ))}
      </div>
      <div className="hidden gap-10 desktop:grid">
        {SIMILAR_REGIONS.map((region) => (
          <RegionCard
            averageRent={region.averageRent}
            categoryScores={CATEGORY_SCORES}
            destinationLabel="수유역까지"
            districtName={region.districtName}
            eggScore={82}
            key={region.id}
            layout="desktop"
            rank={region.rank}
            regionName={region.regionName}
            travelTime={region.travelTime}
            variant="map"
          />
        ))}
      </div>
      <div
        aria-label={`유사 지역 ${activeRegionIndex + 1} / ${SIMILAR_REGIONS.length}`}
        className="mt-6 flex justify-center gap-2 desktop:hidden"
      >
        {SIMILAR_REGIONS.map((region, index) => (
          <button
            aria-label={`${index + 1}번째 유사 지역 보기`}
            aria-current={activeRegionIndex === index ? "true" : undefined}
            className={`size-2 rounded-full ${activeRegionIndex === index ? "bg-white" : "bg-gray-500"}`}
            key={region.id}
            onClick={() => moveToRegion(index)}
            type="button"
          />
        ))}
      </div>
    </div>
  );
}
