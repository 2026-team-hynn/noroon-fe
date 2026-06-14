interface ProgressBarProps {
  current: number;
  total: number;
}

export default function ProgressBar({
  current,
  total,
}: ProgressBarProps) {
  const percentage =
    (current / total) * 100;

  return (
    <div
      className="
        sticky
        top-10
        z-50
        mb-24
      "
    >
      <div
        className="
          h-2
          rounded-full
          bg-neutral-200
          overflow-hidden
        "
      >
        <div
          className="
            h-full
            rounded-full
            bg-black

            transition-all
            duration-500
            ease-out
          "
          style={{
            width: `${percentage}%`,
          }}
        />
      </div>

      <div
        className="
          mt-3

          text-sm
          text-neutral-500

          text-right
        "
      >
        {current} / {total}
      </div>
    </div>
  );
}