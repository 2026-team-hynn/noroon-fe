"use client";

import { useEffect, useId, useRef, useState, type MouseEvent } from "react";

import { createPortal } from "react-dom";
import { ExternalLink, LoaderCircle, Share2, X } from "lucide-react";

import { shareImageFile, type ImageSaveData } from "@/src/lib/downloadElementAsImage";

interface ImageSaveDialogProps {
  error?: boolean;
  image: ImageSaveData | null;
  loading?: boolean;
  onClose: () => void;
}

/** iOS에서 생성한 PNG를 공유 시트로 저장하거나 이미지로 열 수 있게 합니다. */
export default function ImageSaveDialog({
  error = false,
  image,
  loading = false,
  onClose,
}: ImageSaveDialogProps) {
  const titleId = useId();
  const previewRef = useRef<HTMLImageElement>(null);
  const openLinkRef = useRef<HTMLAnchorElement>(null);
  const [shareFailed, setShareFailed] = useState(false);

  useEffect(() => {
    if (!image || loading || error) {
      return;
    }

    const url = URL.createObjectURL(image.blob);
    const preview = previewRef.current;
    const openLink = openLinkRef.current;
    if (preview) preview.src = url;
    if (openLink) openLink.href = url;
    return () => {
      preview?.removeAttribute("src");
      openLink?.removeAttribute("href");
      URL.revokeObjectURL(url);
    };
  }, [error, image, loading]);

  useEffect(() => {
    if (!image && !error && !loading) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !loading) {
        setShareFailed(false);
        onClose();
      }
    };

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleEscape);
    };
  }, [error, image, loading, onClose]);

  if (!image && !error && !loading) {
    return null;
  }

  const handleOverlayClick = (event: MouseEvent<HTMLDivElement>) => {
    if (!loading && event.target === event.currentTarget) {
      setShareFailed(false);
      onClose();
    }
  };

  const handleShare = async () => {
    if (image && !(await shareImageFile(image))) {
      setShareFailed(true);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4"
      onClick={handleOverlayClick}
    >
      <section
        aria-labelledby={titleId}
        aria-modal="true"
        className="flex max-h-[calc(100dvh-32px)] w-full max-w-[420px] flex-col gap-4 rounded-lg bg-gray-800 p-4 text-white"
        role="dialog"
      >
        <header className="flex items-center justify-between gap-3">
          <h2 className="typo-head3-m-18" id={titleId}>
            {loading ? "이미지 준비 중" : error ? "이미지 저장 실패" : "결과 이미지"}
          </h2>
          <button
            aria-label="닫기"
            className="flex size-8 shrink-0 items-center justify-center"
            disabled={loading}
            onClick={() => {
              setShareFailed(false);
              onClose();
            }}
            type="button"
          >
            <X aria-hidden="true" size={20} />
          </button>
        </header>

        {loading ? (
          <div aria-live="polite" className="flex min-h-28 items-center justify-center">
            <LoaderCircle aria-hidden="true" className="animate-spin" size={28} />
          </div>
        ) : error ? (
          <p className="py-4 text-gray-300 typo-body1-m-15">
            이미지를 만들 수 없습니다. 다시 시도해주세요.
          </p>
        ) : (
          <>
            <div className="min-h-0 flex-1 overflow-y-auto rounded bg-gray-700">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                alt="저장할 결과 이미지"
                className="h-auto w-full"
                ref={previewRef}
              />
            </div>
            {shareFailed && (
              <p className="text-pri-500 typo-body1-m-15" role="alert">
                공유 메뉴를 열 수 없습니다.
              </p>
            )}
            <div className="flex gap-2">
              <button
                className="flex h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded bg-pri-500 text-gray-800 typo-body1-m-15"
                onClick={handleShare}
                type="button"
              >
                <Share2 aria-hidden="true" size={18} />
                이미지 저장
              </button>
              <a
                className="flex h-12 items-center justify-center gap-1 rounded border border-gray-400 px-3 typo-body1-m-15"
                ref={openLinkRef}
                rel="noopener noreferrer"
                target="_blank"
              >
                <ExternalLink aria-hidden="true" size={18} />
                이미지 열기
              </a>
            </div>
          </>
        )}
      </section>
    </div>,
    document.body,
  );
}
