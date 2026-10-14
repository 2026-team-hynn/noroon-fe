interface CommuteStepCopy {
  title: string;
  description: string;
}

/** 기준역 선택 여부에 따라 이동 가능 시간 질문 문구를 구성합니다. */
export function getCommuteStepCopy(
  stationName: string | null | undefined,
): CommuteStepCopy {
  const selectedName = stationName?.trim();
  const stationLabel = selectedName
    ? selectedName.endsWith("역")
      ? selectedName
      : `${selectedName}역`
    : "강남역";

  return {
    title: `${stationLabel}까지 최대 몇 분 정도 걸려도 괜찮으신가요?`,
    description: selectedName
      ? "이동 시간을 늘리면 더 많은 동네를 볼 수 있어요."
      : "기준 역이 없다면 서울의 주요 생활권인 강남역을 기준으로 잡아요.",
  };
}
