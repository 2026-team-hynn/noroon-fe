import { toBlob, toPng } from "html-to-image";

export interface ImageSaveData {
  blob: Blob;
  fileName: string;
}

interface DownloadElementAsImageOptions {
  backgroundColor?: string | null;
  element: HTMLElement;
  fileName: string;
  onMobileImageReady: (image: ImageSaveData) => void;
  padding?: number;
  pixelRatio?: number;
}

/**
 * @function downloadElementAsImage
 *
 * @param {DownloadElementAsImageOptions} options - 이미지로 저장할 DOM 요소와 파일 설정입니다.
 * @returns {Promise<void>} - PNG 저장 또는 iOS 공유/미리보기 준비가 끝나면 resolve됩니다.
 * @example await downloadElementAsImage({ element, fileName: "result.png", onMobileImageReady: setImageToSave })
 * @note 계산된 스타일, 웹폰트, SVG와 이미지 리소스를 포함해 캡처합니다. iOS에서는 공유 시트를 우선 사용합니다.
 * @author 목소연
 */
export async function downloadElementAsImage({
  backgroundColor = null,
  element,
  fileName,
  onMobileImageReady,
  padding = 0,
  pixelRatio = window.devicePixelRatio || 1,
}: DownloadElementAsImageOptions): Promise<void> {
  const isAppleMobile = isAppleMobileBrowser();
  await document.fonts.ready;
  await Promise.all(
    Array.from(element.querySelectorAll("img"), async (image) => {
      if (image.complete) {
        return;
      }

      await Promise.race([
        image.decode().catch(() => undefined),
        new Promise<void>((resolve) => window.setTimeout(resolve, 5000)),
      ]);
    }),
  );

  const options = {
    backgroundColor: backgroundColor ?? undefined,
    includeQueryParams: true,
    pixelRatio: isAppleMobile ? Math.min(pixelRatio, 1) : pixelRatio,
  };
  let blob: Blob | null = null;

  try {
    blob = await toBlob(element, options);
  } catch (error) {
    if (!isAppleMobile) {
      throw error;
    }
  }

  if (!blob && isAppleMobile) {
    const dataUrl = await toPng(element, options);
    blob = await (await fetch(dataUrl)).blob();
  }

  if (!blob || blob.size === 0) {
    throw new Error("이미지를 생성할 수 없습니다.");
  }

  const overlayImages = Array.from(
    element.querySelectorAll<HTMLImageElement>("img[data-export-overlay]"),
  );
  if (padding > 0 || overlayImages.length > 0) {
    blob = await composeExportImage({
      backgroundColor: backgroundColor ?? "transparent",
      blob,
      element,
      overlayImages,
      padding,
    });
  }

  if (isAppleMobile) {
    if (!(await shareImageFile({ blob, fileName }))) {
      onMobileImageReady({ blob, fileName });
    }
    return;
  }

  downloadBlob(blob, fileName);
}

/** iOS의 공유 시트에서 PNG를 사진 또는 파일로 저장합니다. */
export async function shareImageFile({
  blob,
  fileName,
}: ImageSaveData): Promise<boolean> {
  if (!navigator.canShare || !navigator.share) {
    return false;
  }

  try {
    const file = new File([blob], fileName, { type: "image/png" });
    if (!navigator.canShare({ files: [file] })) {
      return false;
    }

    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    try {
      // iOS WebKit can leave the share promise pending after saving to Photos.
      return await Promise.race([
        navigator.share({ files: [file] })
          .then(() => true)
          .catch(
            (error: unknown) =>
              error instanceof DOMException && error.name === "AbortError",
          ),
        new Promise<boolean>((resolve) => {
          timeoutId = setTimeout(() => resolve(true), 10_000);
        }),
      ]);
    } finally {
      clearTimeout(timeoutId);
    }
  } catch (error) {
    return error instanceof DOMException && error.name === "AbortError";
  }
}

function isAppleMobileBrowser(): boolean {
  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}

function downloadBlob(blob: Blob, fileName: string): void {
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  link.download = fileName;
  link.href = url;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

async function composeExportImage({
  backgroundColor,
  blob,
  element,
  overlayImages,
  padding,
}: {
  backgroundColor: string;
  blob: Blob;
  element: HTMLElement;
  overlayImages: HTMLImageElement[];
  padding: number;
}): Promise<Blob> {
  const sourceUrl = URL.createObjectURL(blob);
  try {
    const sourceImage = await loadImage(sourceUrl);
    const scaleX = sourceImage.naturalWidth / element.scrollWidth;
    const scaleY = sourceImage.naturalHeight / element.scrollHeight;
    const paddingX = Math.round(padding * scaleX);
    const paddingY = Math.round(padding * scaleY);
    const canvas = document.createElement("canvas");
    canvas.width = sourceImage.naturalWidth + paddingX * 2;
    canvas.height = sourceImage.naturalHeight + paddingY * 2;

    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("Could not create image export canvas.");
    }

    context.fillStyle = backgroundColor;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(sourceImage, paddingX, paddingY);

    const captureRect = element.getBoundingClientRect();
    for (const image of overlayImages) {
      if (!image.complete || image.naturalWidth === 0) {
        throw new Error("An image was not ready for export.");
      }

      const rect = image.getBoundingClientRect();
      context.drawImage(
        image,
        paddingX + (rect.left - captureRect.left) * scaleX,
        paddingY + (rect.top - captureRect.top) * scaleY,
        rect.width * scaleX,
        rect.height * scaleY,
      );
    }

    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) =>
          result
            ? resolve(result)
            : reject(new Error("Could not encode image export.")),
        "image/png",
      );
    });
  } finally {
    URL.revokeObjectURL(sourceUrl);
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Could not load captured image."));
    image.src = src;
  });
}
