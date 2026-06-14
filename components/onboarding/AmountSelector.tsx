"use client";

interface AmountSelectorProps {
  value: string;
  options: string[];
  onSelect: (value: string) => void;
  allowSkip?: boolean;
}

export default function AmountSelector({
  value,
  options,
  onSelect,
  allowSkip = true,
}: AmountSelectorProps) {
  return (
    <div
      className="
        w-full
        max-w-[420px]

        rounded-[24px]

        bg-neutral-200

        px-8
        py-7
      "
    >
      <div
        className="
          text-center
          text-[28px]
          font-bold
        "
      >
        {value}
      </div>

      <div
        className="
          mt-5

          flex
          flex-wrap
          justify-center
          gap-2
        "
      >
        {options.map((option) => (
          <button
            key={option}
            onClick={() => onSelect(option)}
            className="
              px-3
              py-2

              rounded-full

              bg-white

              text-xs
              font-medium

              hover:bg-neutral-100
              transition
            "
          >
            {option}
          </button>
        ))}
      </div>

      {allowSkip && (
        <div className="mt-5 text-center">
          <button
            className="
              text-xs
              text-neutral-500
              underline
            "
          >
            상관없어요 &gt;
          </button>
        </div>
      )}
    </div>
  );
}