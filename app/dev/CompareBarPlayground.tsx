"use client";

import { useState } from "react";

import Button from "@/components/common/Button";
import CompareBar, {
  type CompareBarItem,
} from "@/components/common/CompareBar";

const SAMPLE_COMPARE_ITEMS: CompareBarItem[] = [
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
  {
    id: "myeongil",
    label: "명일동",
  },
];

const MAX_COMPARE_ITEMS = 3;

/**
 * @component CompareBarPlayground
 *
 * @returns {JSX.Element} - CompareBar의 지역 추가, 삭제, 최대 개수 제한을 확인하는 개발용 테스트 영역입니다.
 * @example <CompareBarPlayground />
 * @note 실제 home 지도 화면 연결 전 인터랙션 확인용 컴포넌트입니다.
 * @author 목소연
 */
export default function CompareBarPlayground() {
  const [items, setItems] = useState<CompareBarItem[]>([
    SAMPLE_COMPARE_ITEMS[0]!,
  ]);
  const canAddItem = items.length < MAX_COMPARE_ITEMS;

  const handleAddItem = (item: CompareBarItem) => {
    setItems((currentItems) => {
      const hasItem = currentItems.some(
        (currentItem) => currentItem.id === item.id,
      );

      if (hasItem || currentItems.length >= MAX_COMPARE_ITEMS) {
        return currentItems;
      }

      return [...currentItems, item];
    });
  };

  const handleRemoveItem = (id: string) => {
    setItems((currentItems) =>
      currentItems.filter((currentItem) => currentItem.id !== id),
    );
  };

  const handleReset = () => {
    setItems([]);
  };

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-2">
        {SAMPLE_COMPARE_ITEMS.map((item) => {
          const hasItem = items.some(
            (currentItem) => currentItem.id === item.id,
          );

          return (
            <Button
              isDisabled={hasItem || !canAddItem}
              key={item.id}
              leftIcon={null}
              onClick={() => handleAddItem(item)}
              rightIcon={null}
              size="s"
              variant="outline"
            >
              {item.label} 담기
            </Button>
          );
        })}
        <Button
          isDisabled={items.length === 0}
          leftIcon={null}
          onClick={handleReset}
          rightIcon={null}
          size="s"
          variant="outline"
        >
          비우기
        </Button>
      </div>

      <div className="flex min-h-[120px] max-w-[392px] items-end overflow-hidden rounded-lg bg-gray-200 p-4">
        <CompareBar
          items={items}
          onCompareClick={() => undefined}
          onRemoveItem={handleRemoveItem}
        />
      </div>

      <p className="typo-body3-r-13 text-gray-600">
        지역은 최대 3개까지 담을 수 있고, 2개 이상일 때 비교하기 버튼을 사용할
        수 있습니다.
      </p>
    </div>
  );
}
