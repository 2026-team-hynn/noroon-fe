import { notFound } from "next/navigation";

import AppHeader from "@/components/common/AppHeader";
import AreaChip from "@/components/common/AreaChip";
import BottomSheet from "@/components/common/BottomSheet";
import Button from "@/components/common/Button";
import CancelButton from "@/components/common/CancelButton";
import CompareBar from "@/components/common/CompareBar";
import CompareResultChip from "@/components/common/CompareResultChip";
import DetailCard from "@/components/common/DetailCard";
import DownloadIcon from "@/components/common/DownloadIcon";
import EggScore from "@/components/common/EggScore";
import FloatingActionButton from "@/components/common/FloatingActionButton";
import InfoButton from "@/components/common/InfoButton";
import Input from "@/components/common/Input";
import MenuBar from "@/components/common/MenuBar";
import ModalTab from "@/components/common/ModalTab";
import PopupModal from "@/components/common/PopupModal";
import PriorityItem from "@/components/common/PriorityItem";
import RegionCard from "@/components/common/RegionCard";
import Search from "@/components/common/Search";
import ShareIcon from "@/components/common/ShareIcon";
import SidePanel from "@/components/common/SidePanel";
import StationTag from "@/components/common/StationTag";
import TabBar from "@/components/common/TabBar";
import TagButton from "@/components/common/TagButton";
import Tooltip from "@/components/common/Tooltip";
import IcCheck from "@/src/assets/icon/ic_check.svg";
import IcNext from "@/src/assets/icon/ic_next.svg";
import IcSearch from "@/src/assets/icon/ic_search.svg";

import BottomSheetPlayground from "./BottomSheetPlayground";
import CompareBarPlayground from "./CompareBarPlayground";
import InputPlayground from "./InputPlayground";
import PriorityItemPlayground from "./PriorityItemPlayground";

const BUTTON_STATES = [
  "default",
  "hover",
  "press",
  "disabled",
  "progress",
  "icon",
] as const;

const TOOLTIP_PREVIEW_CONTENT = "툴팁 내용입니다\n툴팁 내용입니다";
const INPUT_STATES = ["default", "hover", "focus", "fill"] as const;
const UNIT_INPUT_PREVIEW_ITEMS = [
  {
    label: "주거비",
    suffix: "만 원",
    value: "50",
  },
  {
    label: "거주기간",
    suffix: "개월",
    value: "24",
  },
  {
    label: "통근시간",
    suffix: "분",
    value: "30",
  },
] as const;
const SEARCH_PREVIEW_ITEMS = [
  {
    label: "short",
    state: "short",
    surface: "white",
    value: "",
  },
  {
    label: "short / hover",
    state: "short",
    surface: "gray",
    value: "",
  },
  {
    label: "default",
    state: "default",
    surface: "gray",
    value: "",
  },
  {
    label: "focus",
    state: "focus",
    surface: "gray",
    value: "명일역",
  },
  {
    label: "fill",
    state: "fill",
    surface: "gray",
    value: "명일역",
  },
] as const;
const TAB_BAR_PREVIEW_ITEMS = [
  {
    label: "평균 분석",
    value: "average",
  },
  {
    label: "세부 점수",
    value: "score",
  },
  {
    label: "유사 지역",
    value: "similar",
  },
] as const;
const COMPARE_BAR_PREVIEW_ITEMS = [
  {
    id: "apgujeong",
    label: "압구정",
  },
  {
    id: "amsa",
    label: "암사동",
  },
  {
    id: "suyu",
    label: "수유동",
  },
] as const;

const REGION_CARD_PREVIEW_DATA = {
  housingCost: "56만 원",
  housingCostLabel: "평균 월세",
  categoryScores: {
    traffic: 43,
    convenience: 58,
    safety: 58,
    noise: 82,
  },
  destinationLabel: "수유역까지",
  districtName: "강동구",
  rank: 1,
  regionName: "암사동",
  travelTime: "1시간 40분",
} as const;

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
          description="Figma input 컴포넌트의 default, hover, focus, fill 상태 예시입니다."
          title="Input states"
        >
          <div className="grid gap-4">
            {INPUT_STATES.map((state) => (
              <div className="grid gap-2" key={state}>
                <h3 className="typo-body1-b-15">{state}</h3>
                <Input
                  readOnly
                  state={state}
                  value={state === "focus" ? "" : "수유"}
                />
              </div>
            ))}
          </div>
        </ComponentSection>

        <ComponentSection
          description="Input은 앞부분만 입력값으로 받고, suffix는 지울 수 없는 고정 텍스트로 표시합니다."
          title="Input usage snippets"
        >
          <pre className="overflow-x-auto rounded-lg bg-gray-900 p-5 text-white typo-body3-r-13">
            {`<Input
  placeholder="수유"
  suffix="역"
/>

<Input
  state="focus"
  value={stationName}
  onChange={handleStationChange}
  onClear={handleStationClear}
/>

<Input
  state="fill"
  value="수유"
  readOnly
/>`}
          </pre>
        </ComponentSection>

        <ComponentSection
          description="suffix를 바꿔 주거비, 거주기간, 통근시간 같은 단위 입력으로 활용하는 예시입니다."
          title="Input unit variants"
        >
          <div className="grid gap-4">
            {UNIT_INPUT_PREVIEW_ITEMS.map(({ label, suffix, value }) => (
              <div className="grid gap-2" key={label}>
                <h3 className="typo-body1-b-15">{label}</h3>
                <Input
                  idleIcon="none"
                  inputMode="numeric"
                  readOnly
                  state="fill"
                  suffix={suffix}
                  value={value}
                />
              </div>
            ))}
          </div>
        </ComponentSection>

        <ComponentSection
          description="Figma search_bar 컴포넌트의 short, short hover, default, focus, fill 상태 예시입니다."
          title="Search states"
        >
          <div className="grid gap-4">
            {SEARCH_PREVIEW_ITEMS.map(({ label, state, surface, value }) => (
              <div className="grid gap-2" key={label}>
                <h3 className="typo-body1-b-15">{label}</h3>
                <Search
                  readOnly
                  state={state}
                  surface={surface}
                  value={value}
                />
              </div>
            ))}
          </div>
        </ComponentSection>

        <ComponentSection
          description="Search는 검색어 입력, focus 상태 clear 버튼, short 상태 좌측 메뉴 아이콘을 함께 제공합니다."
          title="Search usage snippets"
        >
          <pre className="overflow-x-auto rounded-lg bg-gray-900 p-5 text-white typo-body3-r-13">
            {`<Search state="default" placeholder="지역 명, 지하철 역" />

<Search
  state="focus"
  value={searchKeyword}
  onChange={handleSearchChange}
  onClear={handleSearchClear}
/>

<Search
  state="short"
  surface="white"
  readOnly
/>`}
          </pre>
        </ComponentSection>

        <ComponentSection
          description="모바일 지도 선택과 온보딩 입력 흐름에 사용하는 바텀시트 예시입니다."
          title="BottomSheet variants"
        >
          <div className="grid gap-6">
            <BottomSheetPreview title="map / default">
              <BottomSheet
                presentation="inline"
                region={{ ...REGION_CARD_PREVIEW_DATA, eggScore: 82 }}
                variant="map"
              />
            </BottomSheetPreview>

            <BottomSheetPreview title="onboarding / default">
              <BottomSheet
                footer={
                  <div className="flex gap-2">
                    <Button
                      className="flex-1"
                      leftIcon={null}
                      rightIcon={null}
                      size="l"
                      variant="outline"
                    >
                      상관없음
                    </Button>
                    <Button
                      className="flex-1"
                      leftIcon={null}
                      rightIcon={null}
                      size="l"
                      variant="pri"
                    >
                      다음
                    </Button>
                  </div>
                }
                presentation="inline"
                title="자주 방문하는 지하철 역이 있나요?"
                variant="onboarding"
              >
                <div className="grid gap-3">
                  <p className="typo-caption1-r-11 text-gray-500">
                    출퇴근이나 통학 시간을 고려해 추천을 조정합니다.
                  </p>
                  <Input idleIcon="none" readOnly suffix="역" value="수유" />
                </div>
              </BottomSheet>
            </BottomSheetPreview>

            <BottomSheetPreview title="onboarding / long">
              <BottomSheet
                footer={
                  <Button
                    className="w-full"
                    leftIcon={null}
                    rightIcon={null}
                    size="l"
                    variant="pri"
                  >
                    다음
                  </Button>
                }
                presentation="inline"
                sheetState="long"
                title="자주 방문하는 지하철 역이 있나요?"
                variant="onboarding"
              >
                <div className="grid gap-4">
                  <Input idleIcon="none" readOnly suffix="역" value="서울" />
                  <div className="grid gap-3">
                    {["홍대입구역", "서울대입구역", "잠실역"].map(
                      (stationName) => (
                        <div
                          className="flex items-center justify-between"
                          key={stationName}
                        >
                          <span className="flex items-center gap-1.5">
                            <StationTag line="2" />
                            <span className="typo-body3-m-13">
                              {stationName}
                            </span>
                          </span>
                          <span className="typo-caption1-r-11 text-gray-500">
                            12.4 km
                          </span>
                        </div>
                      ),
                    )}
                  </div>
                </div>
              </BottomSheet>
            </BottomSheetPreview>
          </div>
        </ComponentSection>

        <ComponentSection
          description="Figma tab_bar와 tab_bar_item 컴포넌트의 dark, light, hover 상태 예시입니다."
          title="TabBar states"
        >
          <div className="grid gap-5">
            <div className="grid gap-2">
              <h3 className="typo-body1-b-15">dark</h3>
              <TabBar
                defaultActiveValue="average"
                items={TAB_BAR_PREVIEW_ITEMS}
                theme="dark"
              />
            </div>
            <div className="grid gap-2">
              <h3 className="typo-body1-b-15">dark / hover</h3>
              <TabBar
                defaultActiveValue="average"
                items={TAB_BAR_PREVIEW_ITEMS}
                theme="dark"
                visualState="hover"
              />
            </div>
            <div className="grid gap-2">
              <h3 className="typo-body1-b-15">light</h3>
              <TabBar
                defaultActiveValue="average"
                items={TAB_BAR_PREVIEW_ITEMS}
                theme="light"
              />
            </div>
            <div className="grid gap-2">
              <h3 className="typo-body1-b-15">light / hover</h3>
              <TabBar
                defaultActiveValue="average"
                items={TAB_BAR_PREVIEW_ITEMS}
                theme="light"
                visualState="hover"
              />
            </div>
          </div>
        </ComponentSection>

        <ComponentSection
          description="Figma compare_bar와 compare_bar_chip 기준으로 지역 비교함을 표시하는 예시입니다."
          title="CompareBar states"
        >
          <div className="grid gap-4">
            <div className="grid gap-2">
              <h3 className="typo-body1-b-15">1 item</h3>
              <div className="flex max-w-[392px] items-end overflow-hidden rounded-lg bg-gray-200 p-4">
                <CompareBar items={COMPARE_BAR_PREVIEW_ITEMS.slice(0, 1)} />
              </div>
            </div>
            <div className="grid gap-2">
              <h3 className="typo-body1-b-15">3 items</h3>
              <div className="flex max-w-[392px] items-end overflow-hidden rounded-lg bg-gray-200 p-4">
                <CompareBar items={COMPARE_BAR_PREVIEW_ITEMS} />
              </div>
            </div>
          </div>
        </ComponentSection>

        <ComponentSection
          description="지도에서 지역을 비교함에 담는 흐름처럼 chip 추가, 삭제, 최대 3개 제한을 테스트합니다."
          title="CompareBar playground"
        >
          <CompareBarPlayground />
        </ComponentSection>

        <ComponentSection
          description="Figma priority_item 컴포넌트의 default, hover, press 상태 예시입니다."
          title="PriorityItem states"
        >
          <div className="flex flex-wrap gap-4">
            <PriorityItem label="소음" />
            <PriorityItem label="소음" state="hover" />
            <PriorityItem label="소음" state="press" />
          </div>
        </ComponentSection>

        <ComponentSection
          description="사용자 가중치 설정 화면처럼 PriorityItem 목록을 드래그해 순서를 바꿔보는 테스트 영역입니다."
          title="PriorityItem playground"
        >
          <PriorityItemPlayground />
        </ComponentSection>

        <ComponentSection
          description="핸들을 드래그하거나 상태 버튼을 눌러 BottomSheet의 높이 전환과 닫힘 동작을 확인합니다."
          title="BottomSheet playground"
        >
          <BottomSheetPlayground />
        </ComponentSection>

        <ComponentSection
          description="Input과 AppHeader search variant에 실제로 텍스트를 입력하고 clear 동작을 확인하는 영역입니다."
          title="Input playground"
        >
          <InputPlayground />
        </ComponentSection>

        <ComponentSection
          description="담당한 Utility, Indicator, Chip 컴포넌트의 variant와 실제 조합 예시입니다."
          title="Assigned common components"
        >
          <div className="grid gap-6">
            <ButtonStateRow title="Share / Download icons">
              <div className="grid justify-items-center gap-2">
                <ShareIcon />
                <span>공유 20px</span>
              </div>
              <div className="grid justify-items-center gap-2">
                <DownloadIcon size={20} />
                <span>저장 20px</span>
              </div>
              <div className="grid justify-items-center gap-2">
                <DownloadIcon size={16} />
                <span>저장 16px</span>
              </div>
            </ButtonStateRow>
            <ButtonStateRow title="Utility buttons">
              <div className="grid justify-items-center gap-2">
                <CancelButton />
                <span className="typo-caption1-r-11 text-gray-500">
                  CancelButton
                </span>
              </div>
              <div className="grid justify-items-center gap-2">
                <InfoButton />
                <span className="typo-caption1-r-11 text-gray-500">
                  InfoButton
                </span>
              </div>
              <div className="grid justify-items-center gap-2">
                <FloatingActionButton variant="up" />
                <span className="typo-caption1-r-11 text-gray-500">
                  FAB / up
                </span>
              </div>
              <div className="grid justify-items-center gap-2">
                <FloatingActionButton variant="location" />
                <span className="typo-caption1-r-11 text-gray-500">
                  FAB / location
                </span>
              </div>
              <div className="grid justify-items-center gap-2">
                <FloatingActionButton variant="location" size="l" />
                <span className="typo-caption1-r-11 text-gray-500">
                  FAB / location / desktop 52px
                </span>
              </div>
            </ButtonStateRow>

            <ButtonStateRow title="EggScore">
              <div className="grid justify-items-center gap-2">
                <EggScore score={82} />
                <span className="typo-caption1-r-11 text-gray-500">mobile</span>
              </div>
              <div className="grid justify-items-center gap-2">
                <EggScore variant="desktop" score={82} />
                <span className="typo-caption1-r-11 text-gray-500">
                  desktop
                </span>
              </div>
            </ButtonStateRow>

            <ButtonStateRow title="AreaChip">
              <div className="grid justify-items-center gap-2">
                <AreaChip label="암사동" />
                <span className="typo-caption1-r-11 text-gray-500">
                  default / hover / press
                </span>
              </div>
              <div className="grid justify-items-center gap-2">
                <AreaChip label="암사동" selected />
                <span className="typo-caption1-r-11 text-gray-500">
                  selected
                </span>
              </div>
            </ButtonStateRow>

            <ButtonStateRow title="CompareResultChip">
              <div className="grid justify-items-center gap-2 rounded-lg bg-gray-600 p-3">
                <CompareResultChip label="명동" />
                <span className="typo-caption1-r-11 text-gray-200">
                  default / hover / press
                </span>
              </div>
              <div className="grid justify-items-center gap-2 rounded-lg bg-gray-600 p-3">
                <CompareResultChip empty label="비교 지역" />
                <span className="typo-caption1-r-11 text-gray-200">empty</span>
              </div>
            </ButtonStateRow>

            <ButtonStateRow title="TagButton">
              <div className="grid w-full gap-4 rounded-lg bg-gray-500 p-4">
                <TagButtonStatePreview label="s" size="s" />
                <TagButtonStatePreview label="l" showOff size="l" />
                <TagButtonStatePreview label="xl_v1" size="xl_v1" />
                <TagButtonStatePreview label="xl_v2" size="xl_v2" />
              </div>
            </ButtonStateRow>

            <ButtonStateRow title="StationTag">
              <div className="grid w-full gap-4">
                <StationTagPreview
                  lines={["1", "2", "3", "4", "5", "6", "7", "8", "9"]}
                  title="수도권 1–9호선"
                />
                <StationTagPreview
                  lines={[
                    "gj",
                    "sb1",
                    "sb2",
                    "gc",
                    "gh",
                    "us",
                    "sl",
                    "gtx",
                    "sh",
                    "gp",
                    "ic1",
                    "uj",
                    "ic2",
                    "ye",
                    "gg",
                  ]}
                  title="기타 노선"
                />
              </div>
            </ButtonStateRow>

            <ButtonStateRow title="ModalTab usage">
              <div
                aria-label="사용자 메뉴"
                className="flex flex-col items-start rounded-lg bg-white p-2 shadow-[0_0_10px_rgb(0_0_0/10%)]"
                role="tablist"
              >
                <ModalTab label="내 정보 수정하기" />
                <ModalTab className="w-full" label="캐시 삭제하기" />
              </div>
            </ButtonStateRow>

            <ButtonStateRow title="Tooltip">
              <div className="grid w-full gap-5">
                <TooltipUsagePreview />
                <div className="grid gap-3">
                  <span className="typo-body3-m-13 text-gray-600">
                    Variant 확인
                  </span>
                  <div className="flex flex-wrap items-start gap-4">
                    <TooltipVariantPreview label="dark-left" leftAligned>
                      <Tooltip
                        content={TOOLTIP_PREVIEW_CONTENT}
                        variant="dark-left"
                      />
                    </TooltipVariantPreview>
                  </div>
                </div>
              </div>
            </ButtonStateRow>

            <ButtonStateRow title="DetailCard">
              <div className="w-full max-w-[404px]">
                <DetailCard lines={["2", "8"]} stationName="잠실역" />
              </div>
            </ButtonStateRow>

            <ButtonStateRow title="RegionCard">
              <div className="grid w-full gap-6 rounded-lg bg-gray-300 p-4">
                <div className="flex flex-wrap items-start gap-4">
                  <RegionCard
                    {...REGION_CARD_PREVIEW_DATA}
                    theme="dark"
                    variant="similar"
                  />
                  <RegionCard
                    {...REGION_CARD_PREVIEW_DATA}
                    theme="light"
                    variant="similar"
                  />
                  <RegionCard
                    {...REGION_CARD_PREVIEW_DATA}
                    eggScore={82}
                    mapRegionCode="1174010700"
                    mapRegionName="암사동"
                    variant="map"
                  />
                </div>
                <RegionCard
                  {...REGION_CARD_PREVIEW_DATA}
                  className="w-full flex-col md:flex-row [&>button]:aspect-[304/200] [&>button]:w-full [&>div]:w-full md:[&>button]:aspect-auto md:[&>button]:min-w-0 md:[&>button]:flex-[572_1_0] md:[&>div]:min-w-0 md:[&>div]:flex-[404_1_0]"
                  eggScore={82}
                  layout="desktop"
                  mapRegionCode="1174010700"
                  mapRegionName="암사동"
                  variant="map"
                />
              </div>
            </ButtonStateRow>

            <ButtonStateRow title="PopupModal">
              <div className="flex w-full flex-wrap items-start gap-4">
                <PopupModal
                  budget="80만 원"
                  contractType="monthly"
                  presentation="inline"
                  services={[
                    { service: "npay", href: "#" },
                    { service: "zigbang", href: "#" },
                  ]}
                  variant="estate"
                />
                <PopupModal
                  departureStation="수유역"
                  destinationStation="강남역"
                  duration="35분"
                  presentation="inline"
                  regionName="수유동"
                  services={[
                    { service: "naver", href: "#" },
                    { service: "kakao", href: "#" },
                  ]}
                  variant="map"
                />
              </div>
            </ButtonStateRow>

            <ButtonStateRow title="MenuBar">
              <div className="flex h-[520px] flex-wrap items-start gap-4">
                <MenuBar theme="light" />
                <MenuBar theme="dark" />
              </div>
            </ButtonStateRow>

            <ButtonStateRow title="SidePanel">
              <div className="flex w-full flex-wrap items-start gap-10 overflow-hidden rounded-lg bg-gray-300 p-4">
                <div className="h-[420px]">
                  <SidePanel open>
                    <span />
                  </SidePanel>
                </div>
                <div className="h-[420px] w-10">
                  <SidePanel open={false}>
                    <span />
                  </SidePanel>
                </div>
              </div>
            </ButtonStateRow>
          </div>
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
  rightIcon={<IcNext width={16} height={16} stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.2} />}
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

interface BottomSheetPreviewProps {
  title: string;
  children: React.ReactNode;
}

/**
 * @component BottomSheetPreview
 *
 * @param {BottomSheetPreviewProps} props - 바텀시트 예시 제목과 미리보기 콘텐츠입니다.
 * @returns {JSX.Element} - 모바일 화면 하단 기준으로 BottomSheet를 보여주는 개발용 프레임입니다.
 * @example <BottomSheetPreview title="map / default">...</BottomSheetPreview>
 * @note dev 페이지 내부에서만 사용하는 보조 컴포넌트입니다.
 * @author 목소연
 */
function BottomSheetPreview({ title, children }: BottomSheetPreviewProps) {
  return (
    <div className="grid gap-2">
      <h3 className="typo-body1-b-15">{title}</h3>
      <div className="flex min-h-[680px] w-full max-w-[360px] items-end overflow-hidden rounded-lg bg-gray-200 pt-12">
        {children}
      </div>
    </div>
  );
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

interface TagButtonStatePreviewProps {
  label: string;
  size: "s" | "l" | "xl_v1" | "xl_v2";
  showOff?: boolean;
}

function TagButtonStatePreview({
  label,
  size,
  showOff = false,
}: TagButtonStatePreviewProps) {
  const states = showOff
    ? (["on", "off", "hover", "press"] as const)
    : (["on", "hover", "press"] as const);

  return (
    <div className="grid grid-cols-[56px_1fr] items-center gap-3">
      <span className="typo-body3-m-13 text-white">{label}</span>
      <div className="flex flex-wrap gap-3">
        {states.map((state) => (
          <div className="grid justify-items-center gap-1" key={state}>
            <TagButton label="연립다세대" size={size} state={state} />
            <span className="typo-caption1-r-11 text-gray-200">{state}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

type StationLine = React.ComponentProps<typeof StationTag>["line"];

interface StationTagPreviewProps {
  title: string;
  lines: StationLine[];
}

function StationTagPreview({ title, lines }: StationTagPreviewProps) {
  return (
    <div className="grid gap-2">
      <span className="typo-body3-m-13 text-gray-600">{title}</span>
      <div className="flex flex-wrap items-start gap-3">
        {lines.map((line) => (
          <div className="grid justify-items-center gap-1" key={line}>
            <StationTag line={line} />
            <span className="typo-caption1-r-11 text-gray-500">{line}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const TOOLTIP_USAGE_ROWS = [
  { category: "교통", result: "수유동" },
  { category: "생활 편의", result: "명동" },
  { category: "안전", result: "이태원동" },
  { category: "소음", result: "이태원동" },
] as const;

function TooltipUsagePreview() {
  return (
    <div className="grid w-full max-w-[360px] rounded-lg bg-gray-900 p-4">
      <div className="grid gap-2">
        {TOOLTIP_USAGE_ROWS.map(({ category, result }) => (
          <div className="flex items-center justify-between" key={category}>
            <div className="flex items-center">
              <span className="typo-body1-r-15 text-white">{category}</span>
              <Tooltip
                content={TOOLTIP_PREVIEW_CONTENT}
                triggerLabel={`${category} 정보 보기`}
              />
            </div>
            <span className="typo-body1-r-15 flex h-8 items-center rounded px-2 text-white bg-gray-700">
              {result}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

interface TooltipVariantPreviewProps {
  label: string;
  children: React.ReactNode;
  leftAligned?: boolean;
}

function TooltipVariantPreview({
  label,
  children,
  leftAligned = false,
}: TooltipVariantPreviewProps) {
  return (
    <div className="grid w-[100px] justify-items-center gap-1 rounded-lg bg-gray-50 p-3">
      <span className="typo-caption1-r-11 text-gray-500">{label}</span>
      <div className={leftAligned ? "justify-self-start" : ""}>{children}</div>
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
 * @note 타입 A SVG 규칙에 따라 width, height, stroke, strokeWidth와 stroke round 속성을 명시합니다.
 * @author 목소연
 */
function ButtonIcon({ icon }: ButtonIconProps) {
  const iconProps = {
    "aria-hidden": true,
    className: "size-4",
    height: 16,
    stroke: "currentColor",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    strokeWidth: 1.2,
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

  return <DownloadIcon size={16} />;
}
