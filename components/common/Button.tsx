import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from "react";

import IcDownload from "@/src/assets/icon/ic_download.svg";
import { COLORS } from "@/src/lib/colors";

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
  "inline-flex shrink-0 cursor-pointer items-center justify-center whitespace-nowrap border border-solid transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pri-500";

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

const DEFAULT_ICON_STROKE_WIDTH = 1.2;
const TRANSPARENT_COLOR = "transparent";

interface ButtonColorTokens {
  backgroundColor: string;
  borderColor: string;
  color: string;
  hoverBackgroundColor: string;
  hoverBorderColor: string;
  hoverColor: string;
  activeBackgroundColor: string;
  activeBorderColor: string;
  activeColor: string;
}

type ButtonColorStyle = CSSProperties & Record<`--button-${string}`, string>;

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
 * @function getResolvedButtonSize
 *
 * @param {ButtonVariant} variant - 버튼의 시각적 종류입니다.
 * @param {ButtonSize} size - 요청된 버튼 크기입니다.
 * @returns {ButtonSize} - variant에서 허용되는 최종 버튼 크기입니다.
 * @example getResolvedButtonSize("dark", "s")
 * @note Figma에서 구현 대상으로 지정된 조합만 허용하기 위해 사용합니다.
 * @author 목소연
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
 * @function getButtonColorTokens
 *
 * @param {ButtonVariant} variant - 버튼의 시각적 종류입니다.
 * @param {ButtonState} state - 버튼의 강제 표시 상태입니다.
 * @returns {ButtonColorTokens} - variant와 state에 대응하는 컬러팔레트 토큰입니다.
 * @example getButtonColorTokens("pri", "press")
 * @note 색상값은 src/lib/colors.ts의 COLORS 상수를 기준으로 관리합니다.
 * @author 목소연
 */
function getButtonColorTokens(
  variant: ButtonVariant,
  state: ButtonState,
): ButtonColorTokens {
  if (state === "disabled") {
    if (variant === "dark") {
      return createButtonColorTokens(
        COLORS.gray[800],
        COLORS.gray[600],
        TRANSPARENT_COLOR,
      );
    }

    if (variant === "outline") {
      return createButtonColorTokens(
        COLORS.gray[100],
        COLORS.gray[300],
        TRANSPARENT_COLOR,
      );
    }

    return createButtonColorTokens(
      COLORS.gray[200],
      COLORS.gray[400],
      TRANSPARENT_COLOR,
    );
  }

  if (variant === "outline") {
    if (state === "press") {
      return createButtonColorTokens(
        COLORS.gray[100],
        COLORS.gray[900],
        COLORS.gray[200],
      );
    }

    if (state === "hover") {
      return createButtonColorTokens(
        COLORS.gray[50],
        COLORS.gray[900],
        COLORS.gray[200],
        COLORS.gray[100],
      );
    }

    return createButtonColorTokens(
      COLORS.common.white,
      state === "icon" ? COLORS.common.black : COLORS.gray[900],
      COLORS.gray[200],
      COLORS.gray[50],
      COLORS.gray[100],
    );
  }

  if (variant === "dark") {
    if (state === "icon") {
      return createButtonColorTokens(
        COLORS.gray[700],
        COLORS.common.white,
        COLORS.common.white,
        COLORS.gray[800],
        COLORS.gray[900],
        COLORS.pri[600],
      );
    }

    if (state === "press") {
      return createButtonColorTokens(
        COLORS.gray[900],
        COLORS.common.white,
        COLORS.pri[600],
      );
    }

    if (state === "hover") {
      return createButtonColorTokens(
        COLORS.gray[800],
        COLORS.common.white,
        COLORS.pri[600],
        COLORS.gray[900],
      );
    }

    return createButtonColorTokens(
      COLORS.gray[700],
      COLORS.common.white,
      COLORS.pri[500],
      COLORS.gray[800],
      COLORS.gray[900],
      COLORS.pri[600],
    );
  }

  if (state === "press") {
    return createButtonColorTokens(
      COLORS.pri[600],
      COLORS.common.black,
      TRANSPARENT_COLOR,
    );
  }

  if (state === "hover") {
    return createButtonColorTokens(
      COLORS.pri[500],
      COLORS.common.black,
      TRANSPARENT_COLOR,
      COLORS.pri[600],
    );
  }

  return createButtonColorTokens(
    COLORS.pri[400],
    COLORS.common.black,
    TRANSPARENT_COLOR,
    COLORS.pri[500],
    COLORS.pri[600],
  );
}

/**
 * @function createButtonColorTokens
 *
 * @param {string} backgroundColor - 기본 배경색 토큰입니다.
 * @param {string} color - 기본 글자색 토큰입니다.
 * @param {string} borderColor - 기본 테두리색 토큰입니다.
 * @param {string} hoverBackgroundColor - hover 배경색 토큰입니다.
 * @param {string} activeBackgroundColor - press 배경색 토큰입니다.
 * @param {string} interactionBorderColor - hover/press 테두리색 토큰입니다.
 * @returns {ButtonColorTokens} - 버튼 상태별 컬러 토큰 묶음입니다.
 * @example createButtonColorTokens(COLORS.pri[400], COLORS.common.black, "transparent")
 * @note 지정하지 않은 interaction 색상은 기본 색상과 동일하게 유지합니다.
 * @author 목소연
 */
function createButtonColorTokens(
  backgroundColor: string,
  color: string,
  borderColor: string,
  hoverBackgroundColor = backgroundColor,
  activeBackgroundColor = hoverBackgroundColor,
  interactionBorderColor = borderColor,
): ButtonColorTokens {
  return {
    backgroundColor,
    borderColor,
    color,
    hoverBackgroundColor,
    hoverBorderColor: interactionBorderColor,
    hoverColor: color,
    activeBackgroundColor,
    activeBorderColor: interactionBorderColor,
    activeColor: color,
  };
}

/**
 * @function createButtonColorStyle
 *
 * @param {ButtonColorTokens} tokens - 버튼 컬러팔레트 토큰 묶음입니다.
 * @returns {ButtonColorStyle} - CSS variable로 변환한 버튼 색상 스타일입니다.
 * @example createButtonColorStyle(getButtonColorTokens("pri", "default"))
 * @note Tailwind arbitrary class가 참조할 CSS variable을 생성합니다.
 * @author 목소연
 */
function createButtonColorStyle(tokens: ButtonColorTokens): ButtonColorStyle {
  return {
    "--button-bg": tokens.backgroundColor,
    "--button-border": tokens.borderColor,
    "--button-text": tokens.color,
    "--button-hover-bg": tokens.hoverBackgroundColor,
    "--button-hover-border": tokens.hoverBorderColor,
    "--button-hover-text": tokens.hoverColor,
    "--button-active-bg": tokens.activeBackgroundColor,
    "--button-active-border": tokens.activeBorderColor,
    "--button-active-text": tokens.activeColor,
  };
}

/**
 * @function getButtonTypographyClass
 *
 * @param {ButtonVariant} variant - 버튼의 시각적 종류입니다.
 * @param {ButtonSize} size - 버튼의 최종 크기입니다.
 * @returns {string} - Figma typography token에 대응하는 Tailwind utility class입니다.
 * @example getButtonTypographyClass("outline", "l")
 * @note pri/l과 dark/m은 Medium, pri/s와 outline 계열은 Regular를 사용합니다.
 * @author 목소연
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
 * @author 목소연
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
  style,
  type = "button",
  ...buttonProps
}: ButtonProps) {
  const resolvedSize = getResolvedButtonSize(variant, size);
  const isIconOnly = state === "icon";
  const isProgress = state === "progress";
  const isButtonDisabled = isDisabled || state === "disabled" || isProgress;
  const visualState = isDisabled ? "disabled" : state;
  const buttonColorStyle = createButtonColorStyle(
    getButtonColorTokens(variant, visualState),
  );
  const defaultIcon = (
    <IcDownload
      aria-hidden="true"
      className={ICON_SIZE_CLASS[resolvedSize]}
      height={16}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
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
        "border-[var(--button-border)] bg-[var(--button-bg)] text-[var(--button-text)] hover:border-[var(--button-hover-border)] hover:bg-[var(--button-hover-bg)] hover:text-[var(--button-hover-text)] active:border-[var(--button-active-border)] active:bg-[var(--button-active-bg)] active:text-[var(--button-active-text)]",
        isButtonDisabled && "cursor-not-allowed",
        isProgress && PROGRESS_MIN_WIDTH_CLASS[resolvedSize],
        className,
      )}
      disabled={isButtonDisabled}
      style={{ ...buttonColorStyle, ...style }}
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
            ? leftIcon !== undefined
              ? leftIcon
              : defaultIcon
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
