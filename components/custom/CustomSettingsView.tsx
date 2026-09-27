"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { useRouter } from "next/navigation";

import AppHeader from "@/components/common/AppHeader";
import Button from "@/components/common/Button";
import MenuBar from "@/components/common/MenuBar";
import PriorityItem from "@/components/common/PriorityItem";
import Tooltip from "@/components/common/Tooltip";
import { ROUTES } from "@/src/lib/routes";
import type { CategoryScoreKey } from "@/src/types/recommendation";

const INITIAL_PRIORITIES = ["교통", "생활 편의", "안전", "소음"];
const CUSTOM_PRIORITY_STORAGE_KEY = "noroon:custom:priority-categories";
const PRIORITY_CATEGORY_MAP: Record<string, CategoryScoreKey> = {
  "생활 편의": "convenience",
  교통: "traffic",
  소음: "noise",
  안전: "safety",
};

const PRIORITY_DESCRIPTIONS: Readonly<Record<string, string>> = {
  소음: "실제 소음 민원 데이터를 기반으로 얼마나 조용한 동네인지를 나타내요.",
  안전: "범죄 발생 건수와 CCTV 등 안전 시설 데이터로 얼마나 안심하고 살 수 있는지를 나타내요.",
  "생활 편의":
    "병원, 마트, 카페 등 주변 생활 인프라가 얼마나 가까이 있는지를 나타내요.",
  교통: "지하철 접근성을 기반으로 대중교통이 얼마나 편리한지를 나타내요.",
};

/**
 * @component CustomSettingsView
 *
 * @returns {JSX.Element} - 추천 조건의 우선순위를 설정하는 화면입니다.
 * @author 송은지
 */
export default function CustomSettingsView() {
  const router = useRouter();
  const [priorities, setPriorities] = useState(INITIAL_PRIORITIES);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [selectedPriority, setSelectedPriority] = useState<string | null>(null);

  const togglePriority = (priority: string) => {
    setSelectedPriority((current) => (current === priority ? null : priority));
  };

  const movePriority = (fromIndex: number, targetIndex: number) => {
    if (fromIndex === targetIndex) return;
    setPriorities((current) => {
      const next = [...current];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(targetIndex, 0, moved);
      return next;
    });
    setDraggedIndex(targetIndex);
  };

  const goToResults = () => {
    saveCustomPriorityCategories(priorities);
    router.push(ROUTES.customResults);
  };

  return (
    <main className="min-h-dvh bg-white text-black desktop:min-w-[1024px]">
      <div className="relative flex h-dvh flex-col overflow-hidden desktop:hidden">
        <header className="sticky top-0 z-30 shrink-0 bg-white">
          <AppHeader onBackClick={() => router.back()} variant="none" />
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <PriorityPanel
            draggedIndex={draggedIndex}
            onDragEnd={() => setDraggedIndex(null)}
            onDragStart={setDraggedIndex}
            onDragSelect={setSelectedPriority}
            onMove={movePriority}
            onSelect={togglePriority}
            priorities={priorities}
            selectedPriority={selectedPriority}
          />
        </div>
        <div className="sticky bottom-0 z-30 flex shrink-0 flex-col gap-3 bg-white px-4 pt-2 pb-6">
          <PriorityDescription priority={selectedPriority} />
          <Button
            className="w-full"
            leftIcon={null}
            onClick={goToResults}
            rightIcon={null}
            size="l"
            variant="pri"
          >
            결과 보기
          </Button>
        </div>
      </div>

      <div className="hidden h-dvh desktop:flex">
        <MenuBar activeItem="recommend" className="h-full" />
        <section className="flex min-w-0 flex-1 flex-col items-center overflow-hidden px-4 pb-10">
          <div className="flex min-h-0 w-full flex-1 justify-center overflow-y-auto pt-10 pb-7">
            <div className="w-full max-w-[572px]">
              <PriorityPanel
                desktop
                draggedIndex={draggedIndex}
                onDragEnd={() => setDraggedIndex(null)}
                onDragStart={setDraggedIndex}
                onDragSelect={setSelectedPriority}
                onMove={movePriority}
                onSelect={togglePriority}
                priorities={priorities}
                selectedPriority={selectedPriority}
              />
            </div>
          </div>
          <div className="flex w-full max-w-[572px] gap-2 pt-3">
            <Button
              className="w-[120px]"
              leftIcon={null}
              onClick={() => router.back()}
              rightIcon={null}
              size="l"
              variant="outline"
            >
              이전
            </Button>
            <Button
              className="min-w-0 flex-1"
              leftIcon={null}
              onClick={goToResults}
              rightIcon={null}
              size="l"
              variant="pri"
            >
              결과 보기
            </Button>
          </div>
        </section>
      </div>
    </main>
  );
}

interface PriorityPanelProps {
  desktop?: boolean;
  draggedIndex: number | null;
  onDragEnd: () => void;
  onDragStart: (index: number) => void;
  onDragSelect: (priority: string) => void;
  onMove: (fromIndex: number, targetIndex: number) => void;
  onSelect: (priority: string) => void;
  priorities: readonly string[];
  selectedPriority: string | null;
}

function PriorityPanel({
  desktop = false,
  draggedIndex,
  onDragEnd,
  onDragStart,
  onDragSelect,
  onMove,
  onSelect,
  priorities,
  selectedPriority,
}: PriorityPanelProps) {
  const touchInteractionRef = useRef<{
    moved: boolean;
    pointerId: number;
    priority: string;
    startY: number;
    targetIndex: number;
    wasSelected: boolean;
  } | null>(null);
  const suppressedClickPriorityRef = useRef<string | null>(null);

  const handlePriorityKeyDown = (
    event: KeyboardEvent<HTMLDivElement>,
    priority: string,
  ) => {
    if (event.key !== "Enter" && event.key !== " ") return;

    event.preventDefault();
    onSelect(priority);
  };

  const handlePointerDown = (
    event: PointerEvent<HTMLDivElement>,
    priority: string,
    index: number,
  ) => {
    if (event.button !== 0) return;

    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    touchInteractionRef.current = {
      moved: false,
      pointerId: event.pointerId,
      priority,
      startY: event.clientY,
      targetIndex: index,
      wasSelected: selectedPriority === priority,
    };
    suppressedClickPriorityRef.current = priority;
    onDragSelect(priority);
    onDragStart(index);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const interaction = touchInteractionRef.current;
    if (!interaction || interaction.pointerId !== event.pointerId) return;

    event.preventDefault();
    if (Math.abs(event.clientY - interaction.startY) >= 6) {
      interaction.moved = true;
    }

    const target = document
      .elementFromPoint(event.clientX, event.clientY)
      ?.closest<HTMLElement>("[data-priority-index]");
    const targetIndex = Number(target?.dataset.priorityIndex);

    if (Number.isInteger(targetIndex)) {
      if (interaction.moved && targetIndex !== interaction.targetIndex) {
        onMove(interaction.targetIndex, targetIndex);
      }
      interaction.targetIndex = targetIndex;
    }
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const interaction = touchInteractionRef.current;
    if (!interaction || interaction.pointerId !== event.pointerId) return;

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    touchInteractionRef.current = null;
    window.setTimeout(() => {
      if (suppressedClickPriorityRef.current === interaction.priority) {
        suppressedClickPriorityRef.current = null;
      }
    }, 0);
    if (interaction.moved) {
      onDragEnd();
      return;
    }

    onDragEnd();
    if (interaction.wasSelected) {
      onSelect(interaction.priority);
    }
  };

  const handlePointerCancel = () => {
    touchInteractionRef.current = null;
    suppressedClickPriorityRef.current = null;
    onDragEnd();
  };

  const handlePriorityClick = (priority: string) => {
    if (suppressedClickPriorityRef.current === priority) {
      suppressedClickPriorityRef.current = null;
      return;
    }

    onSelect(priority);
  };

  return (
    <section className="flex w-full flex-col gap-5 px-4 desktop:gap-10 desktop:px-0">
      <header className="flex flex-col gap-1">
        <h1 className="typo-head1-m-24 text-pri-800">
          나만의 노른자 동네 취향
        </h1>
        <p className="typo-body1-r-15 text-gray-500">
          항목을 드래그 해서 우선 순위를 변경할 수 있어요.
        </p>
      </header>
      <div className="flex w-full flex-col desktop:gap-[5px]">
        <ol className="flex w-full flex-col gap-3">
          {priorities.map((priority, index) => (
            <li
              className="flex items-center gap-3"
              data-priority-index={index}
              key={priority}
            >
              <span className="w-10 shrink-0 text-center typo-body1-r-15">
                {index + 1}순위
              </span>
              <PriorityItem
                aria-pressed={selectedPriority === priority}
                className="min-w-0 flex-1"
                label={priority}
                onClick={() => handlePriorityClick(priority)}
                onKeyDown={(event) => handlePriorityKeyDown(event, priority)}
                onPointerCancel={handlePointerCancel}
                onPointerDown={(event) =>
                  handlePointerDown(event, priority, index)
                }
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                role="button"
                state={
                  draggedIndex !== null
                    ? draggedIndex === index
                      ? "press"
                      : "default"
                    : selectedPriority === priority
                      ? "press"
                      : "default"
                }
                tabIndex={0}
              />
            </li>
          ))}
        </ol>
        {desktop && <DesktopPriorityDescription priority={selectedPriority} />}
      </div>
      {!desktop && (
        <p className="sr-only" aria-live="polite">
          우선순위 항목을 드래그해 순서를 변경할 수 있습니다.
        </p>
      )}
    </section>
  );
}

function DesktopPriorityDescription({ priority }: PriorityDescriptionProps) {
  if (!priority) return null;

  return (
    <Tooltip
      autoHideDuration={null}
      className="w-full"
      content={PRIORITY_DESCRIPTIONS[priority]}
      display="inline"
      open
      textAlign="center"
    />
  );
}

interface PriorityDescriptionProps {
  priority: string | null;
}

function PriorityDescription({ priority }: PriorityDescriptionProps) {
  if (!priority) return null;

  return (
    <p
      aria-live="polite"
      className="w-full rounded-lg bg-gray-700 p-3 typo-body3-r-13 text-white"
      role="status"
    >
      {PRIORITY_DESCRIPTIONS[priority]}
    </p>
  );
}

/**
 * @function saveCustomPriorityCategories
 *
 * @param {readonly string[]} priorities - 사용자가 정렬한 한글 우선순위 목록입니다.
 * @returns {void}
 * @example saveCustomPriorityCategories(["교통", "생활 편의", "안전", "소음"])
 * @note 추천 생성 API의 priority_categories body로 전달하기 위해 sessionStorage에 저장합니다.
 * @author 목소연
 */
function saveCustomPriorityCategories(priorities: readonly string[]): void {
  if (typeof window === "undefined" || !("sessionStorage" in window)) {
    return;
  }

  const priorityCategories = priorities
    .map((priority) => PRIORITY_CATEGORY_MAP[priority])
    .filter((category): category is CategoryScoreKey => Boolean(category));

  window.sessionStorage.setItem(
    CUSTOM_PRIORITY_STORAGE_KEY,
    JSON.stringify(priorityCategories),
  );
}
