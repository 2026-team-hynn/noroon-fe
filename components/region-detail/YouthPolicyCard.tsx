import type { ReactNode } from "react";

import IcBack from "@/src/assets/icon/ic_back.svg";
import type { YouthPolicy } from "@/src/lib/youthHousing";

interface YouthPolicyCardProps {
  policy: YouthPolicy;
}

interface PolicyRow {
  label: string;
  value: string;
}

/**
 * @function getPolicyRows
 *
 * @param {YouthPolicy} policy - 카드에 표시할 정책입니다.
 * @returns {PolicyRow[]} - 분류별로 보여줄 정보 행 목록입니다.
 * @example getPolicyRows(policy)
 * @note 임대주택/비용지원/상담/피해지원마다 사용자가 먼저 확인할 항목 순서가 다릅니다.
 */
function getPolicyRows(policy: YouthPolicy): PolicyRow[] {
  switch (policy.category) {
    case "rental":
      return [
        { label: "자격", value: policy.eligibility },
        { label: "2026 신청", value: policy.applyPeriod },
        { label: "중복 여부", value: policy.overlap },
        { label: "신청처", value: policy.contact },
      ];
    case "cost":
      return [
        { label: "자격", value: policy.eligibility },
        { label: "신청 기간", value: policy.applyPeriod },
        { label: "중복 여부", value: policy.overlap },
        { label: "신청처", value: policy.contact },
      ];
    case "consult":
      return [
        { label: "대상", value: policy.eligibility },
        { label: "운영 시간", value: policy.applyPeriod },
        { label: "이용 안내", value: policy.overlap },
        { label: "문의", value: policy.contact },
      ];
    case "damage":
      return [
        { label: "대상", value: policy.eligibility },
        { label: "운영", value: policy.applyPeriod },
        { label: "위치", value: policy.contact },
      ];
  }
}

const HIGHLIGHT_LABEL: Record<YouthPolicy["category"], string> = {
  rental: "핵심 혜택",
  cost: "지원 금액",
  consult: "지원 내용",
  damage: "지원 내용",
};

/**
 * @component YouthPolicyCard
 *
 * @param {YouthPolicyCardProps} props - 표시할 청년 주거정책입니다.
 * @returns {JSX.Element} - 상세 페이지 지원정책 탭의 정책 카드입니다.
 * @example <YouthPolicyCard policy={policy} />
 * @note DetailCard와 같은 gray-700 카드 톤을 사용합니다.
 */
export default function YouthPolicyCard({ policy }: YouthPolicyCardProps) {
  return (
    <article className="flex flex-col gap-4 rounded-xl bg-gray-700 p-5">
      <header className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-pri-700 typo-body3-m-13">{policy.type}</span>
          {policy.badge && (
            <span className="flex h-6 shrink-0 items-center rounded bg-pri-900 px-2 text-white typo-caption1-m-11">
              {policy.badge}
            </span>
          )}
        </div>
        <div className="flex items-center justify-between gap-2">
          <h3 className="min-w-0 text-white typo-head3-m-18">{policy.name}</h3>
          {/* Figma: 20px 영역 안 8×16 쉐브론(ic_back 좌우반전), stroke 1.6 white.
              SVGO가 ic_back의 viewBox를 제거하므로 직접 넣어야 크기에 맞춰 축소됩니다. */}
          {policy.url ? (
            <a
              aria-label={`${policy.name} 공고 보기`}
              className="flex size-5 shrink-0 items-center justify-center"
              href={policy.url}
              rel="noopener noreferrer"
              target="_blank"
            >
              <ChevronIcon />
            </a>
          ) : (
            <span
              aria-hidden="true"
              className="flex size-5 shrink-0 items-center justify-center"
            >
              <ChevronIcon />
            </span>
          )}
        </div>
      </header>

      <div className="flex flex-col gap-1 rounded-lg bg-gray-600 p-4">
        <span className="text-gray-400 typo-body3-r-13">
          {HIGHLIGHT_LABEL[policy.category]}
        </span>
        <p
          className={`break-keep ${
            policy.category === "cost"
              ? "text-pri-500 typo-head3-m-18"
              : "text-white typo-body1-m-15"
          }`}
        >
          {policy.benefit}
        </p>
      </div>

      <dl className="flex flex-col gap-2.5">
        {getPolicyRows(policy).map((row) => (
          <PolicyInfoRow key={row.label} label={row.label}>
            {row.value}
          </PolicyInfoRow>
        ))}
      </dl>

      <footer className="mt-auto flex flex-wrap items-center gap-2">
        <span className="flex h-7 items-center rounded bg-gray-600 px-2 text-white typo-body3-r-13">
          {policy.provider}
        </span>
        <span className="flex h-7 items-center rounded bg-gray-600 px-2 text-white typo-body3-r-13">
          {policy.cycle}
        </span>
      </footer>
    </article>
  );
}

function ChevronIcon() {
  return (
    <IcBack
      aria-hidden="true"
      className="size-[19.2px] -scale-x-100 [&_path]:stroke-white [&_path]:stroke-[1.6] [&_path]:[vector-effect:non-scaling-stroke]"
      focusable="false"
      viewBox="0 0 24 24"
    />
  );
}

function PolicyInfoRow({
  children,
  label,
}: {
  children: ReactNode;
  label: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <dt className="w-[68px] shrink-0 text-gray-400 typo-body3-r-13">
        {label}
      </dt>
      <dd className="min-w-0 flex-1 break-keep text-gray-100 typo-body3-r-13">
        {children}
      </dd>
    </div>
  );
}
