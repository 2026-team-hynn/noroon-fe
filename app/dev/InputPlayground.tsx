"use client";

import { type ChangeEvent, useState } from "react";

import AppHeader from "@/components/common/AppHeader";
import Input from "@/components/common/Input";

/**
 * @component InputPlayground
 *
 * @returns {JSX.Element} - Input과 AppHeader 검색 입력을 직접 테스트하는 개발용 컴포넌트입니다.
 * @example <InputPlayground />
 * @note /dev 페이지에서만 사용하는 client-side 입력 테스트 영역입니다.
 * @author 목소연
 */
export default function InputPlayground() {
  const [stationName, setStationName] = useState("");
  const [isStationInputActive, setIsStationInputActive] = useState(false);
  const [hasStationInputCompleted, setHasStationInputCompleted] =
    useState(false);
  const [searchKeyword, setSearchKeyword] = useState("");
  const inputState = isStationInputActive
    ? "focus"
    : hasStationInputCompleted
      ? "fill"
      : "default";

  const handleStationChange = (event: ChangeEvent<HTMLInputElement>) => {
    setStationName(event.target.value);
    setHasStationInputCompleted(false);
  };

  const handleStationClear = () => {
    setStationName("");
    setHasStationInputCompleted(false);
  };

  const handleStationFocus = () => {
    setIsStationInputActive(true);
  };

  const handleStationBlur = () => {
    setIsStationInputActive(false);
    setHasStationInputCompleted(true);
  };

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSearchKeyword(event.target.value);
  };

  const handleSearchClear = () => {
    setSearchKeyword("");
  };

  return (
    <div className="grid gap-6">
      <div className="grid gap-2">
        <h3 className="typo-body1-b-15">Input 직접 입력 테스트</h3>
        <Input
          onBlur={handleStationBlur}
          onChange={handleStationChange}
          onClear={handleStationClear}
          onFocus={handleStationFocus}
          state={inputState}
          suffix="역"
          value={stationName}
        />
        <p className="typo-body3-r-13 text-gray-600">
          입력값: {stationName || "비어 있음"} / 상태: {inputState} / 고정
          suffix: 역
        </p>
      </div>

      <div className="grid gap-2">
        <h3 className="typo-body1-b-15">AppHeader search 입력 테스트</h3>
        <div className="w-full max-w-[360px] overflow-hidden bg-gray-200">
          <AppHeader
            onSearchChange={handleSearchChange}
            onSearchClear={handleSearchClear}
            searchValue={searchKeyword}
            variant="search"
          />
        </div>
        <p className="typo-body3-r-13 text-gray-600">
          검색어: {searchKeyword || "비어 있음"}
        </p>
      </div>
    </div>
  );
}
