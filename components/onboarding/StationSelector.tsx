"use client";

import { Search } from "lucide-react";

interface StationSelectorProps {
  value: string;
  onChange: (
    value: string
  ) => void;
}

export default function StationSelector({
  value,
  onChange,
}: StationSelectorProps) {
  return (
    <div className="w-full max-w-[420px]">
      <div
        className="
          h-14

          rounded-2xl

          bg-neutral-200

          px-4

          flex
          items-center
          gap-3
        "
      >
        <input
          value={value}
          onChange={(e) =>
            onChange(e.target.value)
          }
          placeholder="강남"
          className="
            flex-1

            bg-transparent

            outline-none

            text-sm
          "
        />

        <Search
          size={20}
          className="text-neutral-600"
        />
      </div>

      {value && (
        <div
          className="
            mt-4

            flex
            items-center
            justify-between

            text-sm
          "
        >
          <div className="flex items-center gap-1">
            <span>{value}</span>

            <span
              className="
                w-5
                h-5

                rounded-full

                bg-[#00A84D]

                flex
                items-center
                justify-center

                text-white
                text-[10px]
              "
            >
              2
            </span>
            <span
              className="
                w-5
                h-5

                rounded-full

                bg-[#D20F46]

                flex
                items-center
                justify-center

                text-white
                text-[5px]
              "
            >
              신분당
            </span>
          </div>

          <span>3.5km</span>
        </div>
      )}

      <button
        className="
          mt-4

          text-xs
          text-neutral-500
          underline
        "
      >
        상관없어요 &gt;
      </button>
    </div>
  );
}