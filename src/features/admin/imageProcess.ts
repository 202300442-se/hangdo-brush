// 관리자 사진 업로드 전처리 (브라우저에서)
// - 휴대폰 사진 방향(EXIF) 반영 후 캔버스로 다시 그려 webp로 저장 → 위치정보(GPS) 등 EXIF가 모두 빠진다
// - 1600px / 800px 두 크기
export const MAX_INPUT_BYTES = 25 * 1024 * 1024;
export const ACCEPT = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];

export type Processed = { w1600: Blob; w800: Blob; ratio: number };

export function checkFile(f: File): string | null {
  if (!f.type.startsWith("image/")) return `${f.name}: 사진 파일만 올릴 수 있습니다.`;
  if (f.size > MAX_INPUT_BYTES) return `${f.name}: 25MB보다 큰 사진은 올릴 수 없습니다.`;
  return null;
}

async function toWebp(bmp: ImageBitmap, maxW: number): Promise<Blob> {
  const scale = Math.min(1, maxW / bmp.width);
  const w = Math.round(bmp.width * scale);
  const h = Math.round(bmp.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("이 브라우저에서는 사진을 변환할 수 없습니다.");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bmp, 0, 0, w, h);
  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/webp", 0.82));
  if (!blob || blob.type !== "image/webp") throw new Error("webp 변환에 실패했습니다. 최신 Chrome·Edge에서 다시 시도해 주세요.");
  return blob;
}

export async function processPhoto(file: File): Promise<Processed> {
  let bmp: ImageBitmap;
  try {
    bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error(`${file.name}: 사진을 열 수 없습니다. JPG·PNG로 다시 저장해 올려 주세요.`);
  }
  try {
    const [w1600, w800] = await Promise.all([toWebp(bmp, 1600), toWebp(bmp, 800)]);
    return { w1600, w800, ratio: Math.round((bmp.width / bmp.height) * 1000) / 1000 };
  } finally {
    bmp.close();
  }
}
