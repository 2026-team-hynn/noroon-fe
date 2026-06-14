"use client";

import { useRef, useState } from "react";

import AmountSelector from "@/components/onboarding/AmountSelector";
import ProgressBar from "@/components/onboarding/ProgressBar";
import QuestionCard from "@/components/onboarding/QuestionCard";
import StationSelector from "@/components/onboarding/StationSelector";
import SummaryCard from "@/components/onboarding/SummaryCard";

export default function OnboardingPage() {
  const [currentStep, setCurrentStep] = useState(0);

  const [deposit, setDeposit] =
    useState("4,000만원");

  const [rent, setRent] =
    useState("70만원");

  const [duration, setDuration] =
    useState("12개월");

  const [station, setStation] =
    useState("강남");

  const [commute, setCommute] =
    useState("40분");

  const rentRef =
    useRef<HTMLDivElement>(null);

  const durationRef =
    useRef<HTMLDivElement>(null);

  const stationRef =
    useRef<HTMLDivElement>(null);

  const commuteRef =
    useRef<HTMLDivElement>(null);

  const summaryRef =
    useRef<HTMLDivElement>(null);

  const scrollTo = (
    ref: React.RefObject<HTMLDivElement | null>
  ) => {
    setTimeout(() => {
      ref.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }, 250);
  };

  const completed = [
    deposit,
    rent,
    duration,
    station,
    commute,
  ].filter(Boolean).length;

  return (
    <main
      className="
        min-h-screen
        bg-[#F7F7F7]
      "
    >
      <div
        className="
          max-w-[720px]
          mx-auto
          px-8
          py-20

        "
      >
        {/* Progress */}
        <ProgressBar
          current={currentStep}
          total={5}
        />

        {/* 보증금 */}
        <QuestionCard
          title="보증금은 얼마까지 준비할 수 있나요?"
        >
          <AmountSelector
            value={deposit ?? "4,000만원"}
            options={[
              "+100만원",
              "+500만원",
              "+1,000만원",
              "+5,000만원",
            ]}
            onSelect={(value) => {
              setDeposit(value);

              if (currentStep < 1) {
                setCurrentStep(1);
              }

              scrollTo(rentRef);
            }}
          />
        </QuestionCard>

        {/* 월세 */}
        <div ref={rentRef}>
          <QuestionCard
            title={`매달 주거에 쓸 수 있는\n최대 금액은 얼마인가요?`}
            description={`관리비를 포함해 생각해주세요.\n관리비는 일반적으로 4~10만원 정도 추가돼요.`}
          >
            <AmountSelector
              value={rent ?? "70만원"}
              options={[
                "+1만원",
                "+5만원",
                "+10만원",
                "+50만원",
              ]}
              onSelect={(value) => {
                setRent(value);

                if (currentStep < 2) {
                  setCurrentStep(2);
                }

                scrollTo(durationRef);
              }}
            />
          </QuestionCard>
        </div>

        {/* 거주 기간 */}
        <div ref={durationRef} className='py-20'>
          <QuestionCard
            title="예상 거주 기간이 어떻게 되시나요?"
          >
            <AmountSelector
              value={duration ?? "12개월"}
              options={[
                "+3개월",
                "+6개월",
                "+12개월",
              ]}
              onSelect={(value) => {
                setDuration(value);

                if (currentStep < 3) {
                  setCurrentStep(3);
                }

                scrollTo(stationRef);
              }}
            />
          </QuestionCard>
        </div>

        {/* 기준역 */}
        <div ref={stationRef}>
          <QuestionCard
            title={`직장이나 학교 등,\n기준으로 삼아야할\n지하철 역이 있다면 알려주세요`}
          >
            <div className="w-[420] flex-col">
              <StationSelector
                value={station}
                onChange={(value) => {
                  setStation(value);

                  if (value.trim()) {
                    setCurrentStep(4);
                  }
                }}
              />

              <button
                onClick={() =>
                  scrollTo(commuteRef)
                }
                className="
                  mt-6

                  text-sm
                  underline
                  text-neutral-500
                "
              >
                다음 질문 →
              </button>
            </div>
          </QuestionCard>
        </div>

        {/* 통근시간 */}
        <div ref={commuteRef}  className='py-20'>
          <QuestionCard
            title={`${station}역까지 최대로 소요할 수 있는\n이동 시간을 설정하세요`}
          >
            <AmountSelector
              value={commute ?? "40분"}
              options={[
                "+10분",
                "+30분",
                "+60분",
              ]}
              onSelect={(value) => {
                setCommute(value);

                setCurrentStep(5);

                scrollTo(summaryRef);
              }}
            />
          </QuestionCard>
        </div>

        {/* 확인 */}
        <div
          ref={summaryRef}
          className="pt-40 pb-40"
        >
          <SummaryCard
            commute={commute}
            station={station}
            duration={duration}
            rent={rent}
            deposit={deposit}
          />
        </div>
      </div>
    </main>
  );
}