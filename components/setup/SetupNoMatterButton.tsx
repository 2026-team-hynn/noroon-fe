"use client";

import TagButton from "@/components/common/TagButton";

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
    />
  );
}
