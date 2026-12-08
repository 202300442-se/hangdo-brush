// 도면을 브라우저에서 다시 그린다 (위치정보 삭제). 작은 숫자가 보이게 사진보다 크게 보내고, 옆으로 누운 스캔은 돌린다.
const LONG_SIDE = 2400;

/** fetch(data:)는 보안 헤더(CSP)가 막으므로 직접 푼다 */
export const dataUrlToBlob = (url: string) =>
  new Blob([Uint8Array.from(atob(url.slice(url.indexOf(",") + 1)), (c) => c.charCodeAt(0))], { type: "image/webp" });

export async function drawingToWebp(source: Blob, turnRight = false): Promise<Blob> {
  const bmp = await createImageBitmap(source, { imageOrientation: "from-image" }).catch(() => {
    throw new Error("도면 파일을 열 수 없습니다.");
  });
  try {
    const scale = Math.min(1, LONG_SIDE / Math.max(bmp.width, bmp.height));
    const w = Math.round(bmp.width * scale);
    const h = Math.round(bmp.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = turnRight ? h : w;
    canvas.height = turnRight ? w : h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("이 브라우저에서는 도면을 변환할 수 없습니다.");
    ctx.imageSmoothingQuality = "high";
    if (turnRight) {
      ctx.translate(h, 0);
      ctx.rotate(Math.PI / 2);
    }
    ctx.drawImage(bmp, 0, 0, w, h);
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/webp", 0.82));
    if (!blob || blob.type !== "image/webp") throw new Error("도면을 변환하지 못했습니다. 최신 Chrome·Edge에서 다시 시도해 주세요.");
    return blob;
  } finally {
    bmp.close();
  }
}
