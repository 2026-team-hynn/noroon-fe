import type { ButtonHTMLAttributes, ReactNode } from "react";

import IcDownload from "@/src/assets/icon/ic_download.svg";

type ButtonVariant = "pri" | "outline" | "dark";
type ButtonSize = "l" | "m" | "s";
type ButtonState =
  "default" | "hover" | "press" | "disabled" | "progress" | "icon";

type ButtonVariantSizeProps =
  | {
      variant: "pri";
      size: "l" | "s";
    }
  | {
      variant: "outline";
      size: "l" | "s";
    }
  | {
      variant: "dark";
      size: "m";
    };

type ButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "disabled"> &
  ButtonVariantSizeProps & {
    state?: ButtonState;
    isDisabled?: boolean;
    leftIcon?: ReactNode;
    rightIcon?: ReactNode;
    children?: ReactNode;
  };

const BUTTON_BASE_CLASS =
  "inline-flex shrink-0 items-center justify-center whitespace-nowrap border border-solid transition-colors duration-150";

const BUTTON_SIZE_CLASS: Record<ButtonSize, string> = {
  l: "h-12 gap-2 rounded-lg px-5 py-3.5",
  m: "h-10 gap-2 rounded-lg px-4 py-2.5",
  s: "h-9 gap-1 rounded-[48px] px-3 py-2",
};

const ICON_BUTTON_SIZE_CLASS: Record<ButtonSize, string> = {
  l: "size-12 rounded-lg p-0",
  m: "size-10 rounded-lg p-0",
  s: "size-9 rounded-[48px] p-0",
};

const ICON_SIZE_CLASS: Record<ButtonSize, string> = {
  l: "size-4",
  m: "size-4",
  s: "size-4",
};

const SPINNER_SIZE_CLASS: Record<ButtonSize, string> = {
  l: "size-5",
  m: "size-5",
  s: "size-4",
};

const PROGRESS_MIN_WIDTH_CLASS: Record<ButtonSize, string> = {
  l: "min-w-[122px]",
  m: "min-w-[114px]",
  s: "min-w-[102px]",
};

const ALLOWED_SIZE_BY_VARIANT: Record<ButtonVariant, ButtonSize[]> = {
  pri: ["l", "s"],
  outline: ["l", "s"],
  dark: ["m"],
};

const DEFAULT_ICON_STROKE_WIDTH = 1.5;

/**
 * @function joinClassNames
 *
 * @param {Array<string | false | null | undefined>} classNames - 병합할 className 목록입니다.
 * @returns {string} - falsy 값을 제거하고 공백으로 병합한 className 문자열입니다.
 * @example joinClassNames("flex", condition && "hidden")
 * @note 외부 유틸 의존성 없이 Tailwind className을 조합하기 위한 내부 헬퍼입니다.
 * @author noroon-fe
 */
function joinClassNames(
  ...classNames: Array<string | false | null | undefined>
): string {
  return classNames.filter(Boolean).join(" ");
}

/**
 * @function getResolvedButtonSize
 *
 * @param {ButtonVariant} variant - 버튼의 시각적 종류입니다.
 * @param {ButtonSize} size - 요청된 버튼 크기입니다.
 * @returns {ButtonSize} - variant에서 허용되는 최종 버튼 크기입니다.
 * @example getResolvedButtonSize("dark", "s")
 * @note Figma에서 구현 대상으로 지정된 조합만 허용하기 위해 사용합니다.
 * @author noroon-fe
 */
function getResolvedButtonSize(
  variant: ButtonVariant,
  size: ButtonSize,
): ButtonSize {
  const allowedSizes = ALLOWED_SIZE_BY_VARIANT[variant];

  if (allowedSizes.includes(size)) {
    return size;
  }

  return allowedSizes[0];
}

/**
 * @function getButtonVariantClass
 *
 * @param {ButtonVariant} variant - 버튼의 시각적 종류입니다.
 * @param {ButtonState} state - 버튼의 강제 표시 상태입니다.
 * @returns {string} - variant와 state에 대응하는 Tailwind className입니다.
 * @example getButtonVariantClass("pri", "press")
 * @note 모바일은 press까지, 데스크톱은 hover/press까지 대응할 수 있도록 상태 class를 분리합니다.
 * @author noroon-fe
 */
function getButtonVariantClass(
  variant: ButtonVariant,
  state: ButtonState,
): string {
  if (state === "disabled") {
    if (variant === "dark") {
      return "border-transparent bg-gray-800 text-gray-600";
    }

    if (variant === "outline") {
      return "border-transparent bg-gray-100 text-gray-300";
    }

    return "border-transparent bg-gray-200 text-gray-400";
  }

  if (variant === "outline") {
    if (state === "icon") {
      return "border-gray-200 bg-white text-black hover:bg-gray-50 active:bg-gray-100";
    }

    if (state === "press") {
      return "border-gray-200 bg-gray-100 text-gray-900";
    }

    if (state === "hover") {
      return "border-gray-200 bg-gray-50 text-gray-900";
    }

    return "border-gray-200 bg-white text-gray-900 hover:bg-gray-50 active:bg-gray-100";
  }

  if (variant === "dark") {
    if (state === "icon") {
      return "border-white bg-gray-700 text-white hover:border-pri-600 hover:bg-gray-800 active:bg-gray-900";
    }

    if (state === "press") {
      return "border-pri-600 bg-gray-900 text-white";
    }

    if (state === "hover") {
      return "border-pri-600 bg-gray-800 text-white";
    }

    return "border-pri-500 bg-gray-700 text-white hover:border-pri-600 hover:bg-gray-800 active:bg-gray-900";
  }

  if (state === "press") {
    return "border-transparent bg-pri-600 text-black";
  }

  if (state === "hover") {
    return "border-transparent bg-pri-500 text-black";
  }

  return "border-transparent bg-pri-400 text-black hover:bg-pri-500 active:bg-pri-600";
}

/**
 * @function getButtonTypographyClass
 *
 * @param {ButtonVariant} variant - 버튼의 시각적 종류입니다.
 * @param {ButtonSize} size - 버튼의 최종 크기입니다.
 * @returns {string} - Figma typography token에 대응하는 Tailwind utility class입니다.
 * @example getButtonTypographyClass("outline", "l")
 * @note pri/l과 dark/m은 Medium, pri/s와 outline 계열은 Regular를 사용합니다.
 * @author noroon-fe
 */
function getButtonTypographyClass(
  variant: ButtonVariant,
  size: ButtonSize,
): string {
  if (variant === "pri" && size === "l") {
    return "typo-body1-m-15";
  }

  if (variant === "dark") {
    return "typo-body1-m-15";
  }

  return "typo-body1-r-15";
}

/**
 * @component Button
 *
 * @param {ButtonProps} props - 버튼 variant, size, state와 기본 button 속성입니다.
 * @returns {JSX.Element} - Figma btn 컴포넌트의 지정된 variant 조합을 구현한 공통 버튼입니다.
 * @example <Button variant="pri" size="l">다음</Button>
 * @note 구현 대상 조합은 pri/l, pri/s, outline/l, outline/s, dark/m입니다.
 * @author noroon-fe
 */
export default function Button({
  variant,
  size,
  state = "default",
  isDisabled = false,
  leftIcon,
  rightIcon,
  children = "Button",
  className,
  type = "button",
  ...buttonProps
}: ButtonProps) {
  const resolvedSize = getResolvedButtonSize(variant, size);
  const isIconOnly = state === "icon";
  const isProgress = state === "progress";
  const isButtonDisabled = isDisabled || state === "disabled" || isProgress;
  const visualState = isDisabled ? "disabled" : state;
  const defaultIcon = (
    <IcDownload
      aria-hidden="true"
      className={ICON_SIZE_CLASS[resolvedSize]}
      height={16}
      stroke="currentColor"
      strokeWidth={DEFAULT_ICON_STROKE_WIDTH}
      width={16}
    />
  );

  return (
    <button
      className={joinClassNames(
        BUTTON_BASE_CLASS,
        isIconOnly
          ? ICON_BUTTON_SIZE_CLASS[resolvedSize]
          : BUTTON_SIZE_CLASS[resolvedSize],
        !isIconOnly && getButtonTypographyClass(variant, resolvedSize),
        getButtonVariantClass(variant, visualState),
        isButtonDisabled && "cursor-not-allowed",
        isProgress && PROGRESS_MIN_WIDTH_CLASS[resolvedSize],
        className,
      )}
      disabled={isButtonDisabled}
      type={type}
      {...buttonProps}
    >
      {isProgress ? (
        <span
          aria-hidden="true"
          className={joinClassNames(
            "animate-spin rounded-full border-2 border-current border-t-transparent",
            SPINNER_SIZE_CLASS[resolvedSize],
          )}
        />
      ) : (
        <>
          {isIconOnly
            ? defaultIcon
            : leftIcon !== undefined
              ? leftIcon
              : defaultIcon}
          {!isIconOnly && <span>{children}</span>}
          {!isIconOnly && (rightIcon !== undefined ? rightIcon : defaultIcon)}
        </>
      )}
    </button>
  );
}
