"use client";

import { useEffect, useRef, useState } from "react";

import Input from "@/components/common/Input";

interface NumericAmountInputProps {
  value: number;
  suffix: string;
  onValueChange: (value: number) => void;
  onFocus?: () => void;
  className?: string;
  disabled?: boolean;
}

/**
 * 소수점 입력 중에는 원문을 유지하고, 프리셋 등 외부 변경 시 숫자 표기로 동기화합니다.
 */
export default function NumericAmountInput({
  className,
  disabled = false,
  onFocus,
  onValueChange,
  suffix,
  value,
}: NumericAmountInputProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const lastTypedValue = useRef<number | null>(null);
  const previousSuffix = useRef(suffix);
  const allowsDecimal = suffix.includes("억");

  useEffect(() => {
    if (lastTypedValue.current !== value || previousSuffix.current !== suffix) {
      setDraft(null);
    }
    previousSuffix.current = suffix;
  }, [value, suffix]);

  const updateValue = (rawValue: string) => {
    const normalized = rawValue.replaceAll(",", "");
    if (!new RegExp(allowsDecimal ? "^\\d*(?:\\.\\d?)?$" : "^\\d*$").test(normalized)) {
      return;
    }

    const nextValue = Number(normalized) || 0;
    lastTypedValue.current = nextValue;
    setDraft(normalized);
    onValueChange(nextValue);
  };

  return (
    <Input
      className={className}
      disabled={disabled}
      idleIcon="none"
      inputMode={allowsDecimal ? "decimal" : "numeric"}
      onBlur={() => setDraft(null)}
      onChange={(event) => updateValue(event.target.value)}
      onClear={() => {
        lastTypedValue.current = 0;
        setDraft(null);
        onValueChange(0);
      }}
      onFocus={onFocus}
      placeholder="0"
      state={value > 0 ? "fill" : "focus"}
      suffix={suffix}
      value={draft ?? (value > 0 ? value.toLocaleString("ko-KR", { maximumFractionDigits: 1 }) : "")}
    />
  );
}
