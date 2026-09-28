import IcDownload20 from "@/src/assets/icon/ic_download_lg.svg";
import IcDownload16 from "@/src/assets/icon/ic_download.svg";

/** Each size uses its own Figma asset, preserving geometry and stroke width. */
export default function DownloadIcon({ size = 20 }: { size?: 16 | 20 }) {
  const Icon = size === 16 ? IcDownload16 : IcDownload20;
  return (
    <Icon
      aria-hidden="true"
      focusable="false"
      className="shrink-0 [&_path]:stroke-current"
    />
  );
}
