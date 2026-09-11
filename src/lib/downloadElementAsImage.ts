import html2canvas from "html2canvas";

interface DownloadElementAsImageOptions {
  backgroundColor?: string | null;
  element: HTMLElement;
  fileName: string;
  pixelRatio?: number;
}

/**
 * @function downloadElementAsImage
 *
 * @param {DownloadElementAsImageOptions} options - 이미지로 저장할 DOM 요소와 파일 설정입니다.
 * @returns {Promise<void>} - PNG 이미지 다운로드가 완료되면 resolve됩니다.
 * @example await downloadElementAsImage({ element, fileName: "result.png" })
 * @note CORS가 허용되지 않는 외부 이미지는 캡처에서 제외될 수 있습니다.
 * @author 목소연
 */
export async function downloadElementAsImage({
  backgroundColor = null,
  element,
  fileName,
  pixelRatio = window.devicePixelRatio || 1,
}: DownloadElementAsImageOptions): Promise<void> {
  await document.fonts.ready;

  const canvas = await html2canvas(element, {
    allowTaint: false,
    backgroundColor,
    scale: pixelRatio,
    scrollX: 0,
    scrollY: -window.scrollY,
    useCORS: true,
    windowHeight: element.scrollHeight,
    windowWidth: element.scrollWidth,
  });

  downloadCanvas(canvas, fileName);
}

function downloadCanvas(canvas: HTMLCanvasElement, fileName: string): void {
  const link = document.createElement("a");
  link.download = fileName;
  link.href = canvas.toDataURL("image/png");
  link.click();
}
