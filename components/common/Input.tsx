"use client";

import {
  useState,
  type CSSProperties,
  type InputHTMLAttributes,
  type MouseEvent,
} from "react";

import IcSearch from "@/src/assets/icon/ic_search.svg";
import IcX from "@/src/assets/icon/ic_x.svg";
import { COLORS } from "@/src/lib/colors";

type InputState = "default" | "hover" | "focus" | "fill";
type InputIdleIcon = "search" | "none";

interface InputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "children" | "prefix" | "size"
> {
  state?: InputState;
  suffix?: string;
  idleIcon?: InputIdleIcon;
  onClear?: () => void;
  clearButtonLabel?: string;
  inputClassName?: string;
  wrapperClassName?: string;
}

interface InputColorTokens {
  backgroundColor: string;
  borderColor: string;
  color: string;
  iconColor: string;
  placeholderColor: string;
  caretColor: string;
  hoverBackgroundColor: string;
  focusBackgroundColor: string;
  clearBackgroundColor: string;
  clearIconColor: string;
}

type InputColorStyle = CSSProperties & Record<`--input-${string}`, string>;

const INPUT_STATE_CLASS: Record<InputState, string> = {
  default: "bg-[var(--input-bg)]",
  hover: "bg-[var(--input-hover-bg)]",
  focus: "bg-[var(--input-focus-bg)]",
  fill: "bg-[var(--input-bg)]",
};

const SEARCH_ICON_STROKE_WIDTH = 2;
const CLEAR_ICON_STROKE_WIDTH = 1.2;

/**
 * @function joinClassNames
 *
 * @param {Array<string | false | null | undefined>} classNames - 병합할 className 목록입니다.
 * @returns {string} - falsy 값을 제거하고 공백으로 병합한 className 문자열입니다.
 * @example joinClassNames("flex", condition && "hidden")
 * @note 외부 유틸 의존성 없이 Tailwind className을 조합하기 위한 내부 헬퍼입니다.
 * @author 목소연
 */
function joinClassNames(
  ...classNames: Array<string | false | null | undefined>
): string {
  return classNames.filter(Boolean).join(" ");
}

/**
 * @function getInputColorTokens
 *
 * @returns {InputColorTokens} - input 컴포넌트에서 사용하는 컬러팔레트 토큰입니다.
 * @example getInputColorTokens()
 * @note 색상값은 src/lib/colors.ts의 COLORS 상수를 기준으로 관리합니다.
 * @author 목소연
 */
function getInputColorTokens(): InputColorTokens {
  return {
    backgroundColor: COLORS.common.white,
    borderColor: COLORS.gray[200],
    color: COLORS.common.black,
    iconColor: COLORS.common.black,
    placeholderColor: COLORS.gray[500],
    caretColor: COLORS.pri[500],
    hoverBackgroundColor: COLORS.gray[50],
    focusBackgroundColor: COLORS.common.white,
    clearBackgroundColor: COLORS.gray[300],
    clearIconColor: COLORS.common.white,
  };
}

/**
 * @function createInputColorStyle
 *
 * @param {InputColorTokens} tokens - input 컬러팔레트 토큰 묶음입니다.
 * @returns {InputColorStyle} - CSS variable로 변환한 input 색상 스타일입니다.
 * @example createInputColorStyle(getInputColorTokens())
 * @note Tailwind arbitrary class가 참조할 CSS variable을 생성합니다.
 * @author 목소연
 */
function createInputColorStyle(tokens: InputColorTokens): InputColorStyle {
  return {
    "--input-bg": tokens.backgroundColor,
    "--input-border": tokens.borderColor,
    "--input-text": tokens.color,
    "--input-icon": tokens.iconColor,
    "--input-placeholder": tokens.placeholderColor,
    "--input-caret": tokens.caretColor,
    "--input-hover-bg": tokens.hoverBackgroundColor,
    "--input-focus-bg": tokens.focusBackgroundColor,
    "--input-clear-bg": tokens.clearBackgroundColor,
    "--input-clear-icon": tokens.clearIconColor,
  };
}

/**
 * @component Input
 *
 * @param {InputProps} props - input 상태, 고정 단위 suffix, idle 아이콘, clear 동작과 기본 input 속성입니다.
 * @returns {JSX.Element} - 지역명, 주거비, 거주기간, 통근시간 등 단위 입력에 활용하는 공통 입력창입니다.
 * @example <Input state="fill" value="50" suffix="만 원" inputMode="numeric" />
 * @note suffix는 사용자가 삭제할 수 없는 고정 텍스트이며, 역 입력 외 단위 입력에는 suffix와 idleIcon을 조합합니다.
 * @author 목소연
 */
export default function Input({
  className,
  clearButtonLabel = "입력값 지우기",
  disabled = false,
  idleIcon = "search",
  inputClassName,
  onBlur,
  onChange,
  onClear,
  onFocus,
  placeholder = "수유",
  state = "default",
  style,
  suffix = "역",
  type = "text",
  value,
  wrapperClassName,
  ...inputProps
}: InputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const inputColorStyle = createInputColorStyle(getInputColorTokens());
  const shouldShowClearButton =
    !disabled && (state === "focus" || state === "fill");
  const shouldShowSearchIcon = !shouldShowClearButton && idleIcon === "search";
  const isPlaceholderState = state === "default" || state === "hover";
  const resolvedValue = value;
  const inputValueText = String(resolvedValue ?? "");
  const placeholderText = String(placeholder ?? "");
  const inputSizingText =
    inputValueText ||
    (isPlaceholderState && !isFocused ? placeholderText : "") ||
    " ";

  const handleClear = () => {
    onClear?.();
  };

  const moveCaretToEnd = (input: HTMLInputElement) => {
    if (input.selectionStart === null) return;
    const end = input.value.length;
    input.setSelectionRange(end, end);
  };

  const handleWrapperClick = (event: MouseEvent<HTMLDivElement>) => {
    if (disabled || !(event.target instanceof Element)) return;
    // Keep native caret placement and the clear button's own action intact.
    if (event.target.closest("input, button")) return;
    const input = event.currentTarget.querySelector("input");
    if (!input) return;
    input.focus();
    moveCaretToEnd(input);
  };

  return (
    <div
      className={joinClassNames(
        "flex h-[52px] w-full items-center justify-between rounded-lg border-[1.5px] border-solid border-[var(--input-border)] py-1 transition-colors hover:bg-[var(--input-hover-bg)] focus-within:bg-[var(--input-focus-bg)]",
        INPUT_STATE_CLASS[state],
        disabled ? "cursor-not-allowed opacity-60" : "cursor-text",
        className,
        wrapperClassName,
      )}
      onClick={handleWrapperClick}
      style={{ ...inputColorStyle, ...style }}
    >
      <span aria-hidden="true" className="size-11 shrink-0" />
      <div className="flex min-w-0 flex-1 items-center justify-center gap-1">
        <span className="relative inline-grid min-w-0 max-w-full">
          <span
            aria-hidden="true"
            className={joinClassNames(
              "invisible min-w-[1ch] whitespace-pre px-px typo-head3-r-18",
              inputClassName,
            )}
          >
            {inputSizingText}
          </span>
          <input
            {...inputProps}
            className={joinClassNames(
              "absolute inset-0 h-full w-full min-w-0 bg-transparent px-px text-center text-[var(--input-text)] outline-none caret-[var(--input-caret)] placeholder:text-[var(--input-placeholder)] focus:text-right typo-head3-r-18",
              isPlaceholderState && "text-[var(--input-placeholder)]",
              disabled && "cursor-not-allowed",
              inputClassName,
            )}
            disabled={disabled}
            onBlur={(event) => {
              setIsFocused(false);
              onBlur?.(event);
            }}
            onChange={onChange}
            onFocus={(event) => {
              const input = event.currentTarget;
              setIsFocused(true);
              onFocus?.(event);
              // Apply after the browser positions the caret for the initial click.
              requestAnimationFrame(() => {
                if (document.activeElement === input) moveCaretToEnd(input);
              });
            }}
            placeholder={isFocused ? "" : placeholder}
            type={type}
            value={resolvedValue}
          />
        </span>
        {suffix && (
          <span
            aria-hidden="true"
            className={joinClassNames(
              "shrink-0 text-[var(--input-text)] typo-head3-r-18",
              isPlaceholderState && "text-[var(--input-placeholder)]",
              state === "focus" && "text-[var(--input-text)]",
            )}
          >
            {suffix}
          </span>
        )}
      </div>
      <span className="flex size-11 shrink-0 items-center justify-center">
        {shouldShowSearchIcon && (
          <IcSearch
            aria-hidden="true"
            className="size-5 text-[var(--input-icon)]"
            height={20}
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={SEARCH_ICON_STROKE_WIDTH}
            width={20}
          />
        )}
        {shouldShowClearButton && (
          <button
            aria-label={clearButtonLabel}
            className="flex size-5 items-center justify-center rounded-[10px] bg-[var(--input-clear-bg)] text-[var(--input-clear-icon)] transition-opacity hover:opacity-80 active:opacity-70"
            onClick={handleClear}
            onPointerDown={(event) => event.preventDefault()}
            type="button"
          >
            <IcX
              aria-hidden="true"
              className="size-3"
              height={12}
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={CLEAR_ICON_STROKE_WIDTH}
              width={12}
            />
          </button>
        )}
      </span>
    </div>
  );
}
