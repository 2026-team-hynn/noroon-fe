"use client";

import type { MouseEvent, ReactNode } from "react";
import { useEffect, useId } from "react";

import IcAppKakao from "@/src/assets/icon/ic_app_kakao.svg";
import IcAppNaver from "@/src/assets/icon/ic_app_naver.svg";
import IcAppNpay from "@/src/assets/icon/ic_app_npay.svg";
import IcAppZb from "@/src/assets/icon/ic_app_zb.svg";
import IcArrow from "@/src/assets/icon/ic_arrow.svg";

import CancelButton from "./CancelButton";

type PopupModalService = "npay" | "zigbang" | "naver" | "kakao";

export interface PopupModalLink {
  service: PopupModalService;
  href: string;
  label?: string;
}

interface PopupModalBaseProps {
  open?: boolean;
  onClose?: () => void;
  services: PopupModalLink[];
  className?: string;
  presentation?: "modal" | "inline";
  titleId?: string;
}

interface EstatePopupModalProps extends PopupModalBaseProps {
  variant: "estate";
  budget: string;
  contractType: "jeonse" | "monthly";
}

interface MapPopupModalProps extends PopupModalBaseProps {
  variant: "map";
  regionName: string;
  departureStation: string;
  destinationStation: string;
  duration: string;
}

type PopupModalProps = EstatePopupModalProps | MapPopupModalProps;

const SERVICE_CONFIG: Record<
  PopupModalService,
  {
    label: string;
    icon: ReactNode;
  }
> = {
  npay: {
    label: "네이버페이 부동산",
    icon: <IcAppNpay aria-hidden="true" className="h-4 w-12" />,
  },
  zigbang: {
    label: "직방",
    icon: <IcAppZb aria-hidden="true" className="h-4 w-[82px]" />,
  },
  naver: {
    label: "네이버 지도",
    icon: <IcAppNaver aria-hidden="true" className="size-6" />,
  },
  kakao: {
    label: "카카오 맵",
    icon: <IcAppKakao aria-hidden="true" className="size-6" />,
  },
};

/**
 * @component PopupModal
 *
 * @param {PopupModalProps} props - 모달 variant, 표시 데이터와 닫기 동작입니다.
 * @returns {JSX.Element | null} - 배경 overlay를 포함한 반응형 팝업 모달입니다.
 * @example
 * <PopupModal
 *   open={open}
 *   onClose={() => setOpen(false)}
 *   variant="estate"
 *   budget="3.5억 원"
 *   contractType="jeonse"
 *   services={[{ service: "npay", href: "/estate" }]}
 * />
 * @note 모바일에서는 300px, md 이상에서는 520px 너비로 표시합니다.
 * @author 송은지
 */
export default function PopupModal(props: PopupModalProps) {
  const {
    onClose = () => undefined,
    open = false,
    presentation = "modal",
  } = props;
  const generatedTitleId = useId();
  const titleId = props.titleId ?? generatedTitleId;

  useEffect(() => {
    if (!open || presentation === "inline") return;

    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose, open, presentation]);

  if (!open && presentation === "modal") return null;

  const handleOverlayClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) onClose();
  };

  const modal = (
    <section
      aria-labelledby={titleId}
      aria-modal={presentation === "modal" ? "true" : undefined}
      className={`flex w-[300px] flex-col items-end rounded-xl bg-gray-100 md:w-[520px] ${props.className ?? ""}`}
      role={presentation === "modal" ? "dialog" : undefined}
    >
      <CancelButton onClick={presentation === "modal" ? onClose : undefined} />

      <div className="flex w-full flex-col items-start gap-9 px-3 pb-3 md:gap-5 md:px-4 md:pb-5">
        {props.variant === "estate" ? (
          <EstateContent
            budget={props.budget}
            contractType={props.contractType}
            titleId={titleId}
          />
        ) : (
          <MapContent
            departureStation={props.departureStation}
            destinationStation={props.destinationStation}
            duration={props.duration}
            regionName={props.regionName}
            titleId={titleId}
          />
        )}

        <div className="flex w-full flex-col gap-2 md:flex-row">
          {props.services.map((service) => (
            <PopupModalLinkButton key={service.service} {...service} />
          ))}
        </div>
      </div>
    </section>
  );

  if (presentation === "inline") return modal;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={handleOverlayClick}
    >
      {modal}
    </div>
  );
}

interface EstateContentProps {
  budget: string;
  contractType: "jeonse" | "monthly";
  titleId: string;
}

function EstateContent({ budget, contractType, titleId }: EstateContentProps) {
  const costLabel = contractType === "jeonse" ? "전세" : "월세";
  const budgetText = budget === "상관 없음"
    ? `${costLabel} 예산에 상관없이,`
    : `내가 입력한 ${costLabel} 예산 ${budget} 기준,`;

  return (
    <div className="flex w-full flex-col gap-3 px-2 md:px-0">
      <h2 className="typo-head3-m-18 text-black" id={titleId}>
        {budgetText}
        <br />
        <span className="text-pri-600">최근 {costLabel} 실거래 중간값</span>
        이에요.
      </h2>
      <p className="typo-caption1-r-11 text-gray-700 md:typo-body3-r-13">
        층수, 옵션, 신축 여부에 따라 달라질 수 있어요.
        <br />이 수치는 동네를 비교하는 참고용으로 활용해주세요.
      </p>
      <p className="typo-caption1-r-11 text-gray-400 md:typo-body3-r-13">
        * 전용 면적 33㎡(10평) 이하 원룸, 반지하 · 옥탑 제외
      </p>
    </div>
  );
}

interface MapContentProps {
  regionName: string;
  departureStation: string;
  destinationStation: string;
  duration: string;
  titleId: string;
}

function MapContent({
  departureStation,
  destinationStation,
  duration,
  regionName,
  titleId,
}: MapContentProps) {
  return (
    <div className="w-full px-2 md:px-0">
      <h2 className="typo-head3-m-18 text-black" id={titleId}>
        {regionName} <span className="text-pri-600">{departureStation}</span>
        에서 <span className="text-pri-600">{destinationStation}</span>까지는
        <br />
        <span className="text-pri-600">약 {duration}</span> 소요돼요.
      </h2>
    </div>
  );
}

function PopupModalLinkButton({ href, label, service }: PopupModalLink) {
  const config = SERVICE_CONFIG[service];

  return (
    <a
      className="flex h-12 min-h-12 max-h-12 w-full flex-none items-center justify-between rounded-lg border-[1.5px] border-gray-200 bg-white px-4 text-black hover:bg-gray-50 active:bg-gray-100 md:min-w-0 md:flex-1"
      href={href}
      rel="noreferrer"
      target="_blank"
    >
      <span className="flex min-w-0 items-center gap-2">
        <span className="shrink-0">{config.icon}</span>
        <span className="truncate typo-body1-r-15">
          {label ?? config.label}
        </span>
      </span>
      <span className="flex size-4 shrink-0 items-center justify-center">
        <IcArrow
          aria-hidden="true"
          className="size-3 stroke-black"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.2}
        />
      </span>
    </a>
  );
}
