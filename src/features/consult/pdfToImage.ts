// PDF 도면 첫 장을 브라우저 안에서 그림으로 바꾼다. PDF 파일 자체는 밖으로 보내지 않는다.
import { MAX_INPUT_BYTES } from "@/features/admin/imageProcess";
import { asset } from "@/lib/asset";

const LONG_SIDE = 2400;

export class PdfError extends Error {}

export async function pdfToImage(file: File): Promise<{ image: File; pages: number }> {
  if (file.size > MAX_INPUT_BYTES) throw new PdfError("25MB보다 큰 PDF는 올릴 수 없습니다. 도면 화면을 캡처해 올려 주세요.");
  // PDF를 고른 사람만 내려받는다
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = asset("/pdfjs/pdf.worker.min.mjs");
  const task = pdfjs.getDocument({
    data: new Uint8Array(await file.arrayBuffer()),
    cMapUrl: asset("/pdfjs/cmaps/"),
    standardFontDataUrl: asset("/pdfjs/standard_fonts/"),
    wasmUrl: asset("/pdfjs/wasm/"),
  });
  try {
    const doc = await task.promise;
    const page = await doc.getPage(1);
    const size = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({ scale: LONG_SIDE / Math.max(size.width, size.height) });
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);
    await page.render({ canvas, viewport, background: "#fff" }).promise;
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/png"));
    if (!blob) throw new Error("toBlob");
    return { image: new File([blob], "drawing.png", { type: "image/png" }), pages: doc.numPages };
  } catch (e) {
    if (e instanceof Error && e.name === "PasswordException") throw new PdfError("암호가 걸린 PDF입니다. 암호를 풀거나 도면 화면을 캡처해 올려 주세요.");
    throw new PdfError("PDF를 열지 못했습니다. 도면 화면을 캡처해 JPG나 PNG로 올려 주세요.");
  } finally {
    await task.destroy();
  }
}
