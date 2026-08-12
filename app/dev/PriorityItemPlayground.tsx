"use client";

import { useRef, useState, type PointerEvent } from "react";

import PriorityItem from "@/components/common/PriorityItem";

interface PriorityItemData {
  label: string;
  value: string;
}

const INITIAL_PRIORITY_ITEMS: PriorityItemData[] = [
  {
    label: "교통",
    value: "traffic",
  },
  {
    label: "생활 편의",
    value: "convenience",
  },
  {
    label: "안전",
    value: "safety",
  },
  {
    label: "소음",
    value: "noise",
  },
];

/**
 * @function reorderPriorityItems
 *
 * @param {PriorityItemData[]} items - 현재 우선순위 항목 목록입니다.
 * @param {string} fromValue - 이동할 항목의 value입니다.
 * @param {string} toValue - 이동 위치 기준이 되는 항목의 value입니다.
 * @returns {PriorityItemData[]} - 드래그 결과를 반영한 새 우선순위 목록입니다.
 * @example reorderPriorityItems(items, "traffic", "safety")
 * @note 원본 배열을 직접 수정하지 않고 새 배열을 반환합니다.
 * @author 목소연
 */
function reorderPriorityItems(
  items: PriorityItemData[],
  fromValue: string,
  toValue: string,
): PriorityItemData[] {
  const fromIndex = items.findIndex((item) => item.value === fromValue);
  const toIndex = items.findIndex((item) => item.value === toValue);

  if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) {
    return items;
  }

  const nextItems = [...items];
  const [movedItem] = nextItems.splice(fromIndex, 1);

  if (!movedItem) {
    return items;
  }

  nextItems.splice(toIndex, 0, movedItem);

  return nextItems;
}

/**
 * @component PriorityItemPlayground
 *
 * @returns {JSX.Element} - PriorityItem 목록을 드래그해 순서를 변경하는 개발용 테스트 영역입니다.
 * @example <PriorityItemPlayground />
 * @note 실제 가중치 설정 페이지 구현 전 인터랙션 확인용 컴포넌트입니다.
 * @author 목소연
 */
export default function PriorityItemPlayground() {
  const [items, setItems] = useState<PriorityItemData[]>(
    INITIAL_PRIORITY_ITEMS,
  );
  const [draggedValue, setDraggedValue] = useState<string | null>(null);
  const rowElementMapRef = useRef(new Map<string, HTMLDivElement>());

  const setRowElement = (value: string, element: HTMLDivElement | null) => {
    if (element) {
      rowElementMapRef.current.set(value, element);
      return;
    }

    rowElementMapRef.current.delete(value);
  };

  const getTargetValueByPointerY = (clientY: number): string | null => {
    for (const [value, element] of rowElementMapRef.current.entries()) {
      const rect = element.getBoundingClientRect();

      if (clientY >= rect.top && clientY <= rect.bottom) {
        return value;
      }
    }

    return null;
  };

  const handlePointerDown = (
    event: PointerEvent<HTMLDivElement>,
    value: string,
  ) => {
    if (event.button !== 0) {
      return;
    }

    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    setDraggedValue(value);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!draggedValue) {
      return;
    }

    event.preventDefault();
    const targetValue = getTargetValueByPointerY(event.clientY);

    if (!targetValue || targetValue === draggedValue) {
      return;
    }

    setItems((currentItems) =>
      reorderPriorityItems(currentItems, draggedValue, targetValue),
    );
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    setDraggedValue(null);
  };

  const handlePointerCancel = () => {
    setDraggedValue(null);
  };

  return (
    <div className="grid w-full max-w-[360px] gap-6">
      <div className="grid gap-3">
        {items.map(({ label, value }, index) => (
          <div
            className="grid grid-cols-[72px_1fr] items-center gap-6 transition-transform duration-150 ease-out"
            key={value}
            ref={(element) => setRowElement(value, element)}
          >
            <span className="typo-head3-r-18 text-black">{index + 1}순위</span>
            <PriorityItem
              aria-label={`${label} 우선순위 이동`}
              className={
                draggedValue === value
                  ? "relative z-10 scale-[1.01] shadow-[0_8px_20px_rgb(0_0_0/18%)]"
                  : undefined
              }
              dragHandleLabel={`${label} 드래그 핸들`}
              label={label}
              onPointerCancel={handlePointerCancel}
              onPointerDown={(event) => handlePointerDown(event, value)}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              role="listitem"
              state={draggedValue === value ? "press" : "default"}
            />
          </div>
        ))}
      </div>

      <p className="typo-body3-r-13 text-gray-600">
        항목을 잡고 다른 순위 방향으로 움직이면 놓기 전에도 순서가 미리
        변경됩니다.
      </p>
    </div>
  );
}
