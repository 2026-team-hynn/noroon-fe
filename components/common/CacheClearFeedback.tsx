"use client";

import { useEffect, useState } from "react";
import Toast, { TOAST_DURATION_MS } from "@/components/common/Toast";

const CACHE_CLEAR_FEEDBACK_EVENT = "noroon:cache-clear-feedback";
export const CACHE_CLEAR_REDIRECT_DELAY_MS = 2000;

export function showCacheClearFeedback() {
  window.dispatchEvent(new Event(CACHE_CLEAR_FEEDBACK_EVENT));
}

/** Lives outside the session guard so clearing a session cannot hide its feedback. */
export default function CacheClearFeedback() {
  const [toastKey, setToastKey] = useState(0);

  useEffect(() => {
    const show = () => setToastKey((key) => key + 1);
    window.addEventListener(CACHE_CLEAR_FEEDBACK_EVENT, show);
    return () => window.removeEventListener(CACHE_CLEAR_FEEDBACK_EVENT, show);
  }, []);

  useEffect(() => {
    if (!toastKey) return;
    const timer = window.setTimeout(() => setToastKey(0), TOAST_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [toastKey]);

  return toastKey > 0 ? (
    <Toast
      key={toastKey}
      className="fixed bottom-[calc(24px+env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2"
      message="캐시가 삭제되었어요"
    />
  ) : null;
}
