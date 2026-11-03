/**
 * 해커톤 시연용 청년 주거정책 하드코딩 데이터입니다.
 * 관악구 신림동·봉천동·남현동만 지원하며, 좌표는 도로명/지번 주소 기준 근사값입니다.
 */

export type YouthPolicyCategory = "rental" | "cost" | "consult" | "damage";

export interface YouthPolicy {
  id: string;
  name: string;
  category: YouthPolicyCategory;
  /** 표 원문의 유형 (예: 임대주택, 현금(월세)) */
  type: string;
  provider: string;
  benefit: string;
  eligibility: string;
  overlap: string;
  cycle: string;
  applyPeriod: string;
  contact: string;
  /** 카드 상단에 강조할 상태 문구입니다. */
  badge?: string;
  /** 헤더 화살표 아이콘을 눌렀을 때 새 탭으로 열 공고 링크입니다. */
  url?: string;
}

export interface YouthHousingPin {
  id: string;
  name: string;
  regionName: YouthPolicyRegionName;
  address: string;
  lat: number;
  lng: number;
  /** 핀에 연결된 정책 id 목록입니다. 첫 번째 정책을 대표 정보로 사용합니다. */
  policyIds: string[];
}

export const YOUTH_POLICY_SIGUNGU_NAME = "관악구";
export const YOUTH_POLICY_REGION_NAMES = ["신림동", "봉천동", "남현동"] as const;
export type YouthPolicyRegionName = (typeof YOUTH_POLICY_REGION_NAMES)[number];

export const YOUTH_POLICY_CATEGORIES: readonly {
  label: string;
  value: YouthPolicyCategory;
}[] = [
  { label: "임대주택", value: "rental" },
  { label: "비용지원", value: "cost" },
  { label: "상담", value: "consult" },
  { label: "피해지원", value: "damage" },
];

const POLICIES: Record<string, YouthPolicy> = {
  juventus240: {
    id: "juventus240",
    name: "청년안심주택(민간) — 유벤투스 240",
    category: "rental",
    type: "임대주택",
    provider: "우리자산신탁",
    benefit: "시세 75~85%, 특공 청년 예 보증금 6,100만/월 41만",
    eligibility: "19~39세 무주택(특공 소득·자산 기준)",
    overlap: "1인 1타입, 기존 계약자·당첨자 신청 불가",
    cycle: "최초 1회 + 수시",
    applyPeriod: "최초 06.13~06.14 / 예비자 10.26~10.28 23:00",
    contact: "juventus240.com · 02-855-2401",
    badge: "접수 중",
  },
  choigangTower: {
    id: "choigangTower",
    name: "청년안심주택(민간) — 최강타워",
    category: "rental",
    type: "임대주택",
    provider: "(주)신림리더스하우징",
    benefit: "시세 75~85%, 특공 예 보증금 5,200만/월 38만",
    eligibility: "19~39세 무주택(특공 소득·자산·자동차 기준)",
    overlap: "1인 1타입, 기존 계약자 신청 불가",
    cycle: "수시(2026년 3회)",
    applyPeriod: "07.05~07.07 / ~09.21 / 10.23~10.26(계약 10.28~11.05)",
    contact: "02-872-8886",
  },
  centerSquare: {
    id: "centerSquare",
    name: "청년안심주택(민간) — 센터스퀘어 서울대점",
    category: "rental",
    type: "임대주택",
    provider: "캡스톤서림역청년주택",
    benefit: "시세 75~85%",
    eligibility: "19~39세 무주택",
    overlap: "기존 계약자·당첨자(예비 포함) 신청 불가",
    cycle: "수시(2026년 1회)",
    applyPeriod: "10.12~10.14(심사 발표 10.15 17:00)",
    contact: "centersquaresnu.com · 02-877-0708",
  },
  sillimPublicResupply: {
    id: "sillimPublicResupply",
    name: "청년안심주택(공공) — 유벤투스·센터스퀘어 재공급",
    category: "rental",
    type: "임대주택",
    provider: "서울시·SH",
    benefit:
      "유벤투스 청년 32.8㎡ A 4,395만/19.4만·B 7,325만 / 센터스퀘어 신혼II 44.62㎡ C 1억 1,850만/52만·D 1억 3,830만/61만",
    eligibility:
      "19~39세 무주택, 청년 2·3순위 기준 / 신혼II 소득 130%(맞벌이 200%)·자산 3.62억",
    overlap: "1세대 1주택만, 관악형 월세 불가",
    cycle: "연 2회 공고에 포함",
    applyPeriod: "2차 08.11~08.13(4세대, 당첨 12.11 예정)",
    contact: "SH",
  },
  cheongchunGaok: {
    id: "cheongchunGaok",
    name: "청춘가옥 계열 5곳·에이블랩",
    category: "rental",
    type: "임대주택(구 매입임대)",
    provider: "관악구·SH",
    benefit: "보증금 1,917만~4,114만, 월 19.75만~52.18만, 최장 10년",
    eligibility: "19~39세 미혼 무주택, 도시근로자 소득 70% 이하, 서울 거주",
    overlap: "공공임대로 관악형 월세 불가, 타 공공임대 중복 입주 불가",
    cycle: "공실 발생 시",
    applyPeriod: "2026 공고 미확인(직전 2025.11.26~12.05)",
    contact: "관악구 행정접수",
  },
  airspaceSillim3: {
    id: "airspaceSillim3",
    name: "에어스페이스 신림3호점",
    category: "rental",
    type: "임대주택(사회주택)",
    provider: "어울리·SH 토지지원",
    benefit: "감정임대료 80% 이하, 최장 10년, 관리비 월 6만",
    eligibility: "무주택, 소득 120% 이하",
    overlap: "공고문 확인",
    cycle: "공실 발생 시",
    applyPeriod: "2026 1세대 추가모집(일자 미확인, 이메일)",
    contact: "어울리",
  },
  lhSillimHappy: {
    id: "lhSillimHappy",
    name: "LH 행복주택 — 힐스테이트관악포레·다온타워",
    category: "rental",
    type: "임대주택",
    provider: "LH",
    benefit: "시세 60~80%",
    eligibility: "계층별 소득·자산",
    overlap: "타 공공임대 중복 입주 불가",
    cycle: "재공급 시",
    applyPeriod: "2026 공고 미확인",
    contact: "LH청약플러스",
  },
  bx201: {
    id: "bx201",
    name: "청년안심주택(민간) — BX201",
    category: "rental",
    type: "임대주택",
    provider: "민간사업자(BX201)",
    benefit: "시세 75~85%, 15㎡ 보증금 5,400만~6,000만/월 32만~40만",
    eligibility:
      "19~39세 무주택 / 특공 소득 120%·관악구 1순위 / 일반공급 소득·자산 무관",
    overlap: "1인 1타입, 기존 계약자 신청 불가",
    cycle: "수시(2026년 5회), 각 하루 접수",
    applyPeriod:
      "01.26 / 02.02 / 04.06 / 06.01(각 10:00~16:00) / ~09.21",
    contact: "bx201.co.kr · 02-3285-0201",
  },
  bx201PublicResupply: {
    id: "bx201PublicResupply",
    name: "청년안심주택(공공) — BX201 재공급",
    category: "rental",
    type: "임대주택",
    provider: "서울시·SH",
    benefit: "15.75㎡ A 2,691만/월 9.5만, B 4,485만/월 15.8만",
    eligibility:
      "19~39세 미혼 무주택 / 2순위 본인+부모 소득 100%·자산 3.45억 / 3순위 본인 월 4,576,036원·자산 2.51억",
    overlap: "1세대 1주택만, 관악형 월세 불가",
    cycle: "연 2회 공고에 포함",
    applyPeriod: "2차 08.11~08.13(청년 1세대, 당첨 12.11 예정)",
    contact: "SH",
  },
  shBongcheonHappy: {
    id: "shBongcheonHappy",
    name: "SH 행복주택 — YK서울대·e편한세상 서울대입구",
    category: "rental",
    type: "임대주택",
    provider: "SH",
    benefit: "시세 60~80%",
    eligibility: "청년·대학생 계층별 소득·자산",
    overlap: "타 공공임대 중복 입주 불가",
    cycle: "SH 행복주택 회차 공고",
    applyPeriod: "2025년 3차: 2026.01.16~",
    contact: "SH",
  },
  lhBongcheonHappy: {
    id: "lhBongcheonHappy",
    name: "LH 행복주택 — 관악봉천 H-1·2·3BL·더헤르미온",
    category: "rental",
    type: "임대주택",
    provider: "LH",
    benefit: "청년 최대 6년, 17~19㎡",
    eligibility: "계층별 소득·자산",
    overlap: "타 공공임대 중복 입주 불가",
    cycle: "재공급 시",
    applyPeriod: "2026 공고 미확인",
    contact: "LH청약플러스",
  },
  bongcheon4648: {
    id: "bongcheon4648",
    name: "봉천동 464-8 청년안심주택",
    category: "rental",
    type: "임대주택(예정)",
    provider: "민간·서울시",
    benefit: "미정",
    eligibility: "—",
    overlap: "—",
    cycle: "준공 후 최초모집",
    applyPeriod: "미정",
    contact: "—",
    badge: "준공 예정",
  },
  seoulYouthSafeHousing: {
    id: "seoulYouthSafeHousing",
    name: "청년안심주택(공공임대) — 서울 전역 공고",
    category: "rental",
    type: "임대주택",
    provider: "서울시·SH",
    benefit: "시세 30%(1순위)·50%(2·3순위), 청년 최장 10년",
    eligibility:
      "19~39세 미혼 무주택 / 2순위 본인+부모 소득 100%·자산 3.45억 / 3순위 본인 월 4,576,036원·자산 2.51억 / 차 4,542만",
    overlap:
      "1세대 1주택만(중복 신청 전부 무효), 타 공공임대 거주자는 명도 조건, 관악형 월세 불가",
    cycle: "연 2회(3월 말·7월 말 공고)",
    applyPeriod:
      "1차 04.10~04.14(당첨 08.12) / 2차 08.11~08.13(당첨 12.11 예정) / 2027 1차 3월 말 예상",
    contact: "SH 인터넷청약",
  },
  lhYouthPurchase: {
    id: "lhYouthPurchase",
    name: "LH 청년 매입임대",
    category: "rental",
    type: "임대주택",
    provider: "LH",
    benefit: "시세 40~50%, 최장 10년",
    eligibility: "청년 무주택(소득·자산 공고문)",
    overlap: "타 공공임대 중복 입주 불가, 관악형 월세 불가",
    cycle: "연 2회",
    applyPeriod: "1차 04.15~04.17(당첨 07.07) / 2차 07.06~07.08(당첨 09.18)",
    contact: "LH청약플러스",
  },
  lhGeneralPurchase: {
    id: "lhGeneralPurchase",
    name: "LH 일반 매입임대 예비입주자(관악구)",
    category: "rental",
    type: "임대주택(일반)",
    provider: "LH",
    benefit: "매입임대 예비입주자 등록",
    eligibility:
      "관악구 거주 무주택세대, 총자산 2.37억·차 4,563만 이하(청년 전용 아님)",
    overlap: "타 공공임대 중복 입주 불가",
    cycle: "비정기",
    applyPeriod: "01.19~01.21",
    contact: "LH 1600-1004",
  },
  molitYouthRent: {
    id: "molitYouthRent",
    name: "국토부 청년월세 지원",
    category: "cost",
    type: "현금(월세)",
    provider: "국토교통부",
    benefit: "월 20만 원 × 최대 24회(480만), 생애 1회",
    eligibility:
      "19~34세 부모와 별도 거주 무주택, 원가구 중위 100%·청년가구 60% 이하",
    overlap: "국토부·지자체 청년월세 수혜 중이면 불가",
    cycle: "연 1회",
    applyPeriod: "03.30 09:00~05.29 16:00(선정 09.14)",
    contact: "복지로",
  },
  seoulYouthRent: {
    id: "seoulYouthRent",
    name: "서울시 청년월세지원",
    category: "cost",
    type: "현금(월세)",
    provider: "서울시",
    benefit: "월 20만 원 × 12개월(240만), 생애 1회, 15,000명",
    eligibility:
      "19~39세 1인가구, 중위 48% 초과~150%, 보증금 8천만·월세 60만 이하",
    overlap:
      "타 월세지원 중복 불가(세부 제외요건 공고문 확인), 관악형 월세 불가",
    cycle: "연 1회",
    applyPeriod: "05.06 10:00~05.19 18:00",
    contact: "서울주거포털",
  },
  gwanakYouthRent: {
    id: "gwanakYouthRent",
    name: "관악형 청년 월세 지원",
    category: "cost",
    type: "현금(월세)",
    provider: "관악구",
    benefit: "월 20만 원 × 12개월(240만), 생애 1회, 50명",
    eligibility:
      "19~39세 관악 주민등록·월세 거주 무주택 1인·신혼, 중위 150%(1인 3,846,357원), 보증금 8천만·월세 60만 이하",
    overlap: "국토부·서울시 등 타 주거비 수혜자, 공공임대 거주자 불가",
    cycle: "연 1회(3월 말 공고)",
    applyPeriod: "04.06 09:00~04.13 18:00(발표 5월)",
    contact: "관악구 행정접수",
    url: "https://www.gwanak.go.kr/site/gwanak/ex/bbsNew/View.do?not_ancmt_mgt_no=40631&typeCode=1",
  },
  seoulBrokerageMoving: {
    id: "seoulBrokerageMoving",
    name: "서울시 청년 중개보수·이사비",
    category: "cost",
    type: "현금(일시)",
    provider: "서울시",
    benefit: "최대 40만 원 실비, 생애 1회",
    eligibility: "2024.1.1 이후 서울 전입·관내 이사 19~39세 무주택",
    overlap: "시·타 기관 중개보수·이사비 수혜자 불가, 월세지원과는 별도",
    cycle: "연 2회(상·하반기)",
    applyPeriod: "상 04.01~04.14 / 하 08.18~08.31",
    contact: "청년몽땅정보통",
  },
  gwanakLivingImprovement: {
    id: "gwanakLivingImprovement",
    name: "관악구 청년 주거환경개선비",
    category: "cost",
    type: "현금(일시)",
    provider: "관악구",
    benefit: "최대 20만 원 실비(입주청소·에어컨·방역), 100명",
    eligibility: "19~39세 무주택, 중위 150%, 이사 후 관악 전입",
    overlap:
      "중앙·서울시·타 지자체 유사사업 수혜자, 기초수급자 불가, 1년 내 재신청 불가",
    cycle: "연 1회(+추가모집)",
    applyPeriod: "02.20~03.31(선착순)",
    contact: "관악구",
  },
  seoulDepositInterest: {
    id: "seoulDepositInterest",
    name: "서울시 청년 임차보증금 이자지원",
    category: "cost",
    type: "대출 이자",
    provider: "서울시·하나은행",
    benefit: "대출 최대 2억(보증금 90%), 이자 최대 연 3.0%, 최장 8년",
    eligibility:
      "19~39세 무주택 세대주(예정), 연소득 본인 5천만·기혼 6천만 이하",
    overlap: "생애 1회(전액상환 후 재신청 불가), 주거급여 수급자 불가",
    cycle: "상시",
    applyPeriod: "연중(6.5부터 완화 기준)",
    contact: "서울주거포털",
    badge: "상시",
  },
  gwanakBrokerageDiscount: {
    id: "gwanakBrokerageDiscount",
    name: "청년 임차인 중개보수 감면",
    category: "cost",
    type: "비용 감면",
    provider: "관악구",
    benefit: "중개보수 감면(감면율 확인 필요)",
    eligibility: "19~39세, 관내 7,500만 원 이하 전월세 계약",
    overlap: "서울시 중개보수 지원과 중복 여부 확인 필요",
    cycle: "상시",
    applyPeriod: "연중",
    contact: "복지정책과 02-879-5842",
    badge: "상시",
  },
  gwanakSafeContract: {
    id: "gwanakSafeContract",
    name: "전월세 안심계약 도움서비스",
    category: "consult",
    type: "상담",
    provider: "관악구",
    benefit: "무료 계약상담·집보기 동행·매물탐색",
    eligibility: "관악 거주(예정) 1인가구",
    overlap: "다른 지원과 함께 이용 가능",
    cycle: "상시",
    applyPeriod: "월·목 13:30~17:30",
    contact: "부동산정보과 02-879-6611",
    badge: "상시",
  },
  gwanakJeonseDamage: {
    id: "gwanakJeonseDamage",
    name: "전세피해지원센터",
    category: "damage",
    type: "피해 지원",
    provider: "관악구",
    benefit: "긴급 주거·법률·심리상담 연계",
    eligibility: "전세사기 피해 구민",
    overlap: "해당 없음",
    cycle: "상시",
    applyPeriod: "연중",
    contact: "구청 별관 6층",
    badge: "상시",
  },
};

const COMMON_POLICY_IDS = [
  "seoulYouthSafeHousing",
  "lhYouthPurchase",
  "lhGeneralPurchase",
  "molitYouthRent",
  "seoulYouthRent",
  "gwanakYouthRent",
  "seoulBrokerageMoving",
  "gwanakLivingImprovement",
  "seoulDepositInterest",
  "gwanakSafeContract",
  "gwanakBrokerageDiscount",
  "gwanakJeonseDamage",
];

const REGION_POLICY_IDS: Record<YouthPolicyRegionName, string[]> = {
  신림동: [
    "juventus240",
    "choigangTower",
    "centerSquare",
    "sillimPublicResupply",
    "cheongchunGaok",
    "airspaceSillim3",
    "lhSillimHappy",
    ...COMMON_POLICY_IDS,
  ],
  봉천동: [
    "bx201",
    "bx201PublicResupply",
    "shBongcheonHappy",
    "lhBongcheonHappy",
    "bongcheon4648",
    ...COMMON_POLICY_IDS,
  ],
  남현동: COMMON_POLICY_IDS,
};

/**
 * 지도 핀 좌표입니다. 주소가 없던 항목은 공고문·건물정보의 도로명/지번 주소를 찾아 넣었고,
 * 건물 단위 좌표를 확인하지 못한 곳은 해당 도로/블록 기준 근사값입니다.
 */
export const YOUTH_HOUSING_PINS: readonly YouthHousingPin[] = [
  {
    id: "pin-juventus240",
    name: "유벤투스 240",
    regionName: "신림동",
    address: "서울 관악구 신림동 1644-3",
    lat: 37.4843,
    lng: 126.9035,
    policyIds: ["juventus240", "sillimPublicResupply"],
  },
  {
    id: "pin-choigang-tower",
    name: "최강타워",
    regionName: "신림동",
    address: "서울 관악구 남부순환로180길 6",
    lat: 37.4838,
    lng: 126.9306,
    policyIds: ["choigangTower"],
  },
  {
    id: "pin-center-square",
    name: "센터스퀘어 서울대점",
    regionName: "신림동",
    address: "서울 관악구 신림로 91 (신림동 240-3)",
    lat: 37.4727,
    lng: 126.9343,
    policyIds: ["centerSquare", "sillimPublicResupply"],
  },
  {
    id: "pin-cheongchun-gaok-1",
    name: "청춘가옥",
    regionName: "신림동",
    address: "서울 관악구 법원단지10길 5 (신림동 610-207)",
    lat: 37.4744,
    lng: 126.9231,
    policyIds: ["cheongchunGaok"],
  },
  {
    id: "pin-cheongchun-gaok-2",
    name: "청춘가옥 2호점",
    regionName: "신림동",
    address: "서울 관악구 법원단지16길 11 (신림동 610-190)",
    lat: 37.4733,
    lng: 126.9219,
    policyIds: ["cheongchunGaok"],
  },
  {
    id: "pin-able-lab",
    name: "에이블랩",
    regionName: "신림동",
    address: "서울 관악구 신림로23길 86-3",
    lat: 37.4688,
    lng: 126.9345,
    policyIds: ["cheongchunGaok"],
  },
  {
    id: "pin-airspace-sillim3",
    name: "에어스페이스 신림3호점",
    regionName: "신림동",
    address: "서울 관악구 신림로7길 25 (신림동 234-3)",
    lat: 37.4697,
    lng: 126.9415,
    policyIds: ["airspaceSillim3"],
  },
  {
    id: "pin-hillstate-gwanak",
    name: "힐스테이트관악포레",
    regionName: "신림동",
    address: "서울 관악구 신림동 1746",
    lat: 37.479,
    lng: 126.926,
    policyIds: ["lhSillimHappy"],
  },
  {
    id: "pin-daon-tower",
    name: "다온타워",
    regionName: "신림동",
    address: "서울 관악구 신원로3마길 33",
    lat: 37.4819,
    lng: 126.9254,
    policyIds: ["lhSillimHappy"],
  },
  {
    id: "pin-bx201",
    name: "BX201",
    regionName: "봉천동",
    address: "서울 관악구 남부순환로224길 25",
    lat: 37.4797,
    lng: 126.9533,
    policyIds: ["bx201", "bx201PublicResupply"],
  },
  {
    id: "pin-yk-snu",
    name: "YK서울대",
    regionName: "봉천동",
    address: "서울 관악구 남부순환로 1755",
    lat: 37.4823,
    lng: 126.9453,
    policyIds: ["shBongcheonHappy"],
  },
  {
    id: "pin-e-pyeonhan-snu",
    name: "e편한세상 서울대입구",
    regionName: "봉천동",
    address: "서울 관악구 청룡10길 45",
    lat: 37.479,
    lng: 126.9441,
    policyIds: ["shBongcheonHappy"],
  },
  {
    id: "pin-lh-bongcheon",
    name: "관악봉천 행복주택",
    regionName: "봉천동",
    address: "서울 관악구 인헌16가길 38 (봉천동 1739 일대)",
    lat: 37.4692,
    lng: 126.9682,
    policyIds: ["lhBongcheonHappy"],
  },
  {
    id: "pin-bongcheon-464-8",
    name: "봉천동 464-8 청년안심주택",
    regionName: "봉천동",
    address: "서울 관악구 봉천동 464-8",
    lat: 37.4806,
    lng: 126.9487,
    policyIds: ["bongcheon4648"],
  },
];

/**
 * @function isYouthPolicyRegion
 * @param {{ region_name: string; sigungu_name: string }} region - 확인할 법정동입니다.
 * @returns {boolean} - 지원정책 하드코딩 데이터가 있는 지역이면 true입니다.
 * @example isYouthPolicyRegion({ region_name: "신림동", sigungu_name: "관악구" })
 */
export function isYouthPolicyRegion(region: {
  region_name: string;
  sigungu_name: string;
}): boolean {
  return (
    region.sigungu_name === YOUTH_POLICY_SIGUNGU_NAME &&
    (YOUTH_POLICY_REGION_NAMES as readonly string[]).includes(
      region.region_name,
    )
  );
}

/**
 * @function getYouthPolicies
 * @param {string} regionName - 정책을 조회할 법정동 이름입니다.
 * @param {YouthPolicyCategory} category - 조회할 정책 분류입니다.
 * @returns {YouthPolicy[]} - 지역·분류에 맞는 정책 목록입니다.
 * @example getYouthPolicies("신림동", "rental")
 */
export function getYouthPolicies(
  regionName: string,
  category: YouthPolicyCategory,
): YouthPolicy[] {
  const ids = REGION_POLICY_IDS[regionName as YouthPolicyRegionName] ?? [];

  return ids
    .map((id) => POLICIES[id])
    .filter((policy) => policy.category === category);
}

/**
 * @function getYouthHousingPinPolicies
 * @param {YouthHousingPin} pin - 지도에서 선택한 청년 주택 핀입니다.
 * @returns {YouthPolicy[]} - 핀에 연결된 정책 목록입니다.
 * @example getYouthHousingPinPolicies(pin)
 */
export function getYouthHousingPinPolicies(pin: YouthHousingPin): YouthPolicy[] {
  return pin.policyIds.map((id) => POLICIES[id]);
}
