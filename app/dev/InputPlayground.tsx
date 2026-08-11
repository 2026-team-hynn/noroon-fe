"use client";

import { type ChangeEvent, useState } from "react";

import AppHeader from "@/components/common/AppHeader";
import Input from "@/components/common/Input";
import Search from "@/components/common/Search";

/**
 * @component InputPlayground
 *
 * @returns {JSX.Element} - Input, Search, AppHeader 검색 입력을 직접 테스트하는 개발용 컴포넌트입니다.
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
  const [searchBarKeyword, setSearchBarKeyword] = useState("");
  const [isSearchBarActive, setIsSearchBarActive] = useState(false);
  const [hasSearchBarCompleted, setHasSearchBarCompleted] = useState(false);
  const inputState = isStationInputActive
    ? "focus"
    : hasStationInputCompleted
      ? "fill"
      : "default";
  const searchBarState = isSearchBarActive
    ? "focus"
    : hasSearchBarCompleted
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

  const handleSearchBarChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSearchBarKeyword(event.target.value);
    setHasSearchBarCompleted(false);
  };

  const handleSearchBarClear = () => {
    setSearchBarKeyword("");
    setHasSearchBarCompleted(false);
  };

  const handleSearchBarFocus = () => {
    setIsSearchBarActive(true);
  };

  const handleSearchBarBlur = () => {
    setIsSearchBarActive(false);
    setHasSearchBarCompleted(true);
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
        <h3 className="typo-body1-b-15">Search 직접 입력 테스트</h3>
        <Search
          onBlur={handleSearchBarBlur}
          onChange={handleSearchBarChange}
          onClear={handleSearchBarClear}
          onFocus={handleSearchBarFocus}
          state={searchBarState}
          value={searchBarKeyword}
        />
        <p className="typo-body3-r-13 text-gray-600">
          검색어: {searchBarKeyword || "비어 있음"} / 상태: {searchBarState}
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
