import type { ComponentPropsWithoutRef } from "react";

type LocationMarkerProps = Omit<ComponentPropsWithoutRef<"span">, "children">;

/**
 * @component LocationMarker
 *
 * @param {LocationMarkerProps} props - 지도 위 마커 컨테이너 속성입니다.
 * @returns {JSX.Element} - 현재 위치를 나타내는 40px 로케이션 마커입니다.
 * @author 송은지
 */
export default function LocationMarker({
  className = "",
  ...props
}: LocationMarkerProps) {
  return (
    <span
      {...props}
      className={`flex size-10 items-start rounded-full bg-pri-900/20 p-3.5 ${className}`}
    >
      <span className="relative size-3 shrink-0" aria-hidden="true">
        <span className="absolute -inset-1 flex items-center justify-center rounded-full bg-white">
          <span className="size-2.5 rounded-full bg-pri-900" />
        </span>
      </span>
    </span>
  );
}
