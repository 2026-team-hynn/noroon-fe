"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";

import Button from "@/components/common/Button";
import MenuBar from "@/components/common/MenuBar";
import RegionCard from "@/components/common/RegionCard";
import TurtleImage from "@/src/assets/character/img_char_seaturtle.png";
import IcBack from "@/src/assets/icon/ic_back.svg";
import IcDownload from "@/src/assets/icon/ic_download.svg";
import IcShare from "@/src/assets/icon/ic_share.svg";
import { ROUTES } from "@/src/lib/routes";

interface RecommendedRegion {
  code: string;
  id: string;
  rank: number;
  name: string;
  district: string;
}

const RECOMMENDED_REGIONS: readonly RecommendedRegion[] = [
  {
    code: "1174010700",
    id: "noroon-1",
    rank: 1,
    name: "암사동",
    district: "강동구",
  },
  {
    code: "1174010900",
    id: "noroon-2",
    rank: 2,
    name: "천호동",
    district: "강동구",
  },
  {
    code: "1174010100",
    id: "noroon-3",
    rank: 3,
    name: "명일동",
    district: "강동구",
  },
] as const;

const CATEGORY_SCORES = {
  traffic: 43,
  convenience: 58,
  safety: 58,
  noise: 82,
} as const;

/**
 * @component CustomResultsView
 *
 * @returns {JSX.Element} - 사용자 취향 기반 추천 동네 결과 화면입니다.
 * @author 송은지
 */
export default function CustomResultsView() {
  const router = useRouter();
  const goHome = () => router.push(ROUTES.home);
  const goDetail = (regionCode: string) =>
    router.push(`/regions/${regionCode}`, { scroll: true });
  const goMap = (regionCode: string) =>
    router.push(`${ROUTES.home}?region=${regionCode}&focus=region`);

  return (
    <main className="h-dvh overflow-hidden bg-gray-800 text-white desktop:min-w-[1024px]">
      <div className="flex h-full flex-col overflow-hidden desktop:hidden">
        <header className="sticky top-0 z-30 flex h-12 shrink-0 items-center bg-gray-800 px-1">
          <button
            aria-label="뒤로가기"
            className="flex h-11 w-9 items-center justify-center"
            onClick={() => router.back()}
            type="button"
          >
            <IcBack
              aria-hidden="true"
              className="size-5 stroke-current"
              focusable="false"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
            />
          </button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-4">
          <div className="flex flex-col gap-[52px] pb-7">
            <ResultHero mobile />
            <section className="flex flex-col gap-7">
              <ResultDivider />
              <div className="flex flex-col gap-6">
                {RECOMMENDED_REGIONS.map((region) => (
                  <RegionCard
                    averageRent="56만 원"
                    categoryScores={CATEGORY_SCORES}
                    className="!max-w-none"
                    destinationLabel="수유역까지"
                    districtName={region.district}
                    key={region.id}
                    onDetailClick={() => goDetail(region.code)}
                    onMapClick={() => goMap(region.code)}
                    rank={region.rank}
                    regionName={region.name}
                    theme="dark"
                    travelTime="1시간 40분"
                    variant="similar"
                  />
                ))}
              </div>
            </section>
          </div>
        </div>
        <div className="sticky bottom-0 z-30 shrink-0 bg-gray-800 px-4 pt-2 pb-6">
          <ResultActions onHome={goHome} />
        </div>
      </div>

      <div className="hidden h-full overflow-hidden desktop:flex">
        <MenuBar
          activeItem="recommend"
          className="h-full min-h-0"
          theme="dark"
        />
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-[100px] pb-10">
            <div className="flex w-full flex-col items-center gap-[100px]">
              <ResultHero />
              <section className="flex w-full flex-col items-center gap-10">
                <ResultDivider />
                <div className="flex w-full flex-col gap-6">
                  {RECOMMENDED_REGIONS.map((region) => (
                    <RegionCard
                      averageRent="56만 원"
                      categoryScores={CATEGORY_SCORES}
                      className="mx-auto"
                      destinationLabel="수유역까지"
                      districtName={region.district}
                      eggScore={82}
                      key={region.id}
                      layout="desktop"
                      mapRegionCode={region.code}
                      mapRegionName={region.name}
                      onDetailClick={() => goDetail(region.code)}
                      onMapClick={() => goMap(region.code)}
                      rank={region.rank}
                      regionName={region.name}
                      travelTime="1시간 40분"
                      variant="map"
                    />
                  ))}
                </div>
              </section>
            </div>
          </div>
          <div className="sticky bottom-0 z-30 shrink-0 bg-gray-800 px-4 py-5">
            <ResultActions desktop onHome={goHome} />
          </div>
        </div>
      </div>
    </main>
  );
}

interface ResultHeroProps {
  mobile?: boolean;
}

function ResultHero({ mobile = false }: ResultHeroProps) {
  return (
    <section className="flex flex-col items-center gap-6 text-center">
      <div>
        <p
          className={`${mobile ? "typo-body1-m-15" : "typo-head3-m-18"} text-pri-200`}
        >
          파도가 잔잔한 해변을 찾는
        </p>
        <h1
          className={`${mobile ? "typo-display2-sb-32" : "typo-display1-sb-36"} text-pri-700`}
        >
          바다거북
        </h1>
      </div>
      <Image
        alt="바다거북 캐릭터"
        className="size-[168px]"
        height={168}
        priority
        src={TurtleImage}
        width={168}
      />
      <p
        className={`${mobile ? "typo-body3-m-13 text-white" : "typo-body1-m-15 text-gray-300"} text-center`}
      >
        마음 놓고 머물 수 있는 평온함을 가장 중요하게 생각해요.
        <br />
        소란스럽지 않고 긴장을 내려놓을 수 있는 동네에서
        {mobile ? <br /> : " "}
        편안함을 느껴요.
      </p>
    </section>
  );
}

function ResultDivider() {
  return (
    <div className="flex w-full items-center gap-3 px-0 desktop:max-w-[992px] desktop:px-3">
      <span className="h-px min-w-0 flex-1 bg-gray-500" />
      <h2 className="typo-body1-m-15 whitespace-nowrap text-pri-700">
        나만의 노른자 동네
      </h2>
      <span className="h-px min-w-0 flex-1 bg-gray-500" />
    </div>
  );
}

interface ResultActionsProps {
  desktop?: boolean;
  onHome: () => void;
}

function ResultActions({ desktop = false, onHome }: ResultActionsProps) {
  return (
    <div
      className={`mx-auto flex w-full gap-2 ${desktop ? "max-w-[580px]" : ""}`}
    >
      <Button
        aria-label="결과 저장"
        leftIcon={
          <IcDownload
            aria-hidden="true"
            className="size-5 stroke-current"
            strokeWidth={1.2}
          />
        }
        size="l"
        state="icon"
        variant="outline"
      />
      <Button
        aria-label="결과 공유"
        leftIcon={
          <IcShare
            aria-hidden="true"
            className="size-5 stroke-current"
            strokeWidth={1.2}
          />
        }
        size="l"
        state="icon"
        variant="outline"
      />
      <Button
        className="min-w-0 flex-1"
        leftIcon={null}
        onClick={onHome}
        rightIcon={null}
        size="l"
        variant="pri"
      >
        홈으로
      </Button>
    </div>
  );
}
