// PDF 도면을 그림으로 바꾸는 pdf.js 파일을 public/pdfjs로 복사한다 (저장소에는 넣지 않는다). npm run dev·build 전에 자동 실행
import { cpSync, mkdirSync } from "node:fs";

const from = "node_modules/pdfjs-dist";
mkdirSync("public/pdfjs", { recursive: true });
cpSync(`${from}/legacy/build/pdf.worker.min.mjs`, "public/pdfjs/pdf.worker.min.mjs");
for (const dir of ["cmaps", "standard_fonts", "wasm"]) cpSync(`${from}/${dir}`, `public/pdfjs/${dir}`, { recursive: true });
