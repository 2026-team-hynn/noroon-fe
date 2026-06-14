import { redirect } from "next/navigation";
import DesktopLayout from "@/components/layout/DesktopLayout";
import KakaoMap from "@/components/map/KakaoMap";
import MapPanel from "@/components/map/MapPanel";

export default function HomePage() {
  return (
    <DesktopLayout>
      <div className="flex h-screen">
        <MapPanel />

        <div className="flex-1">
          <KakaoMap />
        </div>
      </div>
    </DesktopLayout>
  );
}