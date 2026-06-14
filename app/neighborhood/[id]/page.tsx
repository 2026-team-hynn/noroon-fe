import { notFound } from "next/navigation";

import { mockNeighborhoods } from "@/constants/mockNeighborhoods";

import DetailHeader from "@/components/detail/DetailHeader";
import RentDistribution from "@/components/detail/RentDistribution";
import SubwayInfo from "@/components/detail/SubwayInfo";
import AnalysisSection from "@/components/detail/AnalysisSection";
import SimilarNeighborhoodSection from "@/components/detail/SimilarNeighborhoodSection";

interface Props {
  params: Promise<{
    id: string;
  }>;
}

export default async function NeighborhoodPage({
  params,
}: Props) {
  const { id } = await params;

  const neighborhood =
    mockNeighborhoods.find(
      (item) => item.id === Number(id)
    );

  if (!neighborhood) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-[#F7F7F7]">
      <div className="max-w-[1200px] mx-auto px-8 py-10">
        {/* 상단 영역 */}
        <DetailHeader
          neighborhood={neighborhood}
        />

        {/* 월세 분포 */}
        <section className="mt-8">
          <RentDistribution
            neighborhood={neighborhood}
          />
        </section>

        {/* 지하철 */}
        <section className="mt-8">
          <SubwayInfo
            neighborhood={neighborhood}
          />
        </section>

        {/* 소음 */}
        <section className="mt-16">
          <AnalysisSection
            title="소음"
            score={70}
            description="
            심야 소음 민원은 서울 평균 대비 낮아
            야간 환경은 양호합니다.
          "
            metrics={[
              {
                label: "소음 민원 건수",
                rank: "상위 26%",
              },
              {
                label: "심야 민원 비율",
                rank: "하위 19%",
              },
              {
                label: "공사·교통 민원 비율",
                rank: "상위 49%",
              },
            ]}
          />
        </section>

        {/* 안전 */}
        <section className="mt-16">
          <AnalysisSection
            title="안전"
            score={70}
            description="
            CCTV 밀도와 안전 인프라가
            평균 이상 수준입니다.
          "
            metrics={[
              {
                label: "5대 범죄 신고",
                rank: "상위 26%",
              },
              {
                label: "CCTV 밀도",
                rank: "하위 19%",
              },
              {
                label: "안전 비상벨",
                rank: "상위 49%",
              },
            ]}
          />
        </section>

        {/* 생활편의 */}
        <section className="mt-16">
          <AnalysisSection
            title="생활편의"
            score={70}
            description="
            의료·식품 인프라는 우수하나
            카페 밀도는 다소 낮습니다.
          "
            metrics={[
              {
                label: "병원·의원 수",
                rank: "상위 26%",
              },
              {
                label: "마트·슈퍼 수",
                rank: "하위 19%",
              },
              {
                label: "카페 밀도",
                rank: "상위 49%",
              },
              {
                label: "생활 서비스 다양성",
                rank: "상위 49%",
              },
            ]}
          />
        </section>

        {/* 교통 */}
        <section className="mt-16">
          <AnalysisSection
            title="교통"
            score={70}
            description="
            노선 다양성은 서울 평균 수준이며
            버스 연계 교통이 우수합니다.
          "
            metrics={[
              {
                label: "이용 가능 노선 수",
                rank: "하위 19%",
              },
            ]}
          />
        </section>

        {/* 인구특성 */}
        <section className="mt-16">
          <AnalysisSection
            title="인구특성"
            score={70}
            isPopulation
            description="
            중장년 및 가족 세대 비중이 높고
            안정적인 주거 성향이 강합니다.
          "
            metrics={[
              {
                label: "20대 비율",
                rank: "상위 26%",
              },
              {
                label: "30대 비율",
                rank: "상위 26%",
              },
              {
                label: "40대 비율",
                rank: "상위 26%",
              },
              {
                label: "50대 비율",
                rank: "상위 26%",
              },
              {
                label: "65세 이상",
                rank: "하위 19%",
              },
              {
                label: "외국인 비율",
                rank: "상위 49%",
              },
            ]}
          />
        </section>

        {/* 유사 동네 */}
        <section className="mt-20">
          <SimilarNeighborhoodSection
            neighborhood={neighborhood}
          />
        </section>

        {/* 하단 여백 */}
        <div className="h-40" />
      </div>
    </main>
  );
}