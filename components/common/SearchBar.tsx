"use client";

import { Search } from "lucide-react";
import { useState } from "react";

interface SearchBarProps {
  onSearch?: (value: string) => void;
}

export default function SearchBar({
  onSearch,
}: SearchBarProps) {
  const [keyword, setKeyword] =
    useState("");

  const handleSubmit = (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    onSearch?.(keyword);
  };

  return (
    <form onSubmit={handleSubmit}>
      <div
        className="
          flex
          items-center
          gap-3

          h-12
          px-5

          bg-white
          border
          border-neutral-200

          rounded-md

          transition
          focus-within:border-neutral-400
        "
      >
        <Search
          size={20}
          className="text-neutral-400"
        />

        <input
          type="text"
          value={keyword}
          onChange={(e) =>
            setKeyword(e.target.value)
          }
          placeholder="지역명 또는 지하철역 검색"
          className="
            flex-1

            bg-transparent
            outline-none

            text-sm

            placeholder:text-neutral-400
          "
        />
      </div>
    </form>
  );
}