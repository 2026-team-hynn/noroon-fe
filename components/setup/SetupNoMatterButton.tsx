"use client";

import TagButton from "@/components/common/TagButton";
import IcCheck from "@/src/assets/icon/ic_check.svg";

interface SetupNoMatterButtonProps {
  selected: boolean;
  onClick: () => void;
  disabled?: boolean;
}

export default function SetupNoMatterButton({
  selected,
  onClick,
  disabled = false,
}: SetupNoMatterButtonProps) {
  return (
    <TagButton
      label="상관없음"
      size="xl_v2"
      selected={selected}
      disabled={disabled}
      aria-pressed={selected}
      onClick={onClick}
      leftIcon={
        selected ? (
          <IcCheck
            aria-hidden="true"
            className="size-4 shrink-0 stroke-black"
            strokeWidth={1.5}
          />
        ) : undefined
      }
    />
  );
}
