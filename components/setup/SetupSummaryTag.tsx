"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

/** Desktop summary: hide all line badges when the complete label cannot fit. */
export default function SetupSummaryTag({
  value,
  leading,
}: {
  value: string;
  leading?: ReactNode;
}) {
  const tagRef = useRef<HTMLSpanElement>(null);
  const measurementRef = useRef<HTMLSpanElement>(null);
  const [hideLeading, setHideLeading] = useState(false);

  useLayoutEffect(() => {
    const row = tagRef.current?.closest<HTMLElement>("[data-setup-summary-row]");
    const label = row?.querySelector<HTMLElement>("[data-setup-summary-label]");
    const measurement = measurementRef.current;
    if (!row || !label || !measurement || !leading) return;

    const update = () => {
      const gap = Number.parseFloat(getComputedStyle(row).columnGap) || 0;
      const available = row.clientWidth - label.getBoundingClientRect().width - gap;
      // Measure against the row, not the shrinking tag, to avoid toggling in a loop.
      setHideLeading(measurement.getBoundingClientRect().width > available + 0.5);
    };
    const observer = new ResizeObserver(update);
    observer.observe(row);
    observer.observe(label);
    observer.observe(measurement);
    update();
    return () => observer.disconnect();
  }, [value, leading]);

  return (
    <span ref={tagRef} className="relative flex h-8 min-w-0 items-center justify-center gap-2 rounded bg-gray-100 px-2 py-1 typo-body1-r-15">
      {!hideLeading && leading}
      <span className="min-w-0 truncate">{value}</span>
      {leading && (
        <span
          aria-hidden="true"
          ref={measurementRef}
          className="pointer-events-none invisible absolute left-0 top-0 flex w-max items-center gap-2 whitespace-nowrap px-2"
        >
          {leading}
          <span>{value}</span>
        </span>
      )}
    </span>
  );
}
