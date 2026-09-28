import IcShare from "@/src/assets/icon/ic_share.svg";

/** Figma share icon: 20px frame, 1.5px stroke; inherits the button color. */
export default function ShareIcon() {
  return (
    <IcShare
      aria-hidden="true"
      focusable="false"
      className="shrink-0 [&_path]:stroke-current"
    />
  );
}
