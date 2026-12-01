import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

const FRAME_HEIGHT = 1600; // 미리보기 기기 화면 높이(px). 칸에 맞춰 축소해 보여줌

// 미리보기 틀: iframe 안에 실제 사이트 화면을 그림 → 기기 폭(PC·모바일)에 맞는 반응형 스타일이 그대로 적용됨.
// 부모 문서의 스타일(사이트 디자인 토큰 포함)을 iframe에 복사하고, React 포털로 내용을 넣음.
// 기기 폭이 칸보다 넓으면 비율대로 축소해서 편집 화면이 밀리지 않게 함.
export default function PreviewFrame({ width, title, children }: { width: number; title: string; children: ReactNode }) {
  const [frame, setFrame] = useState<HTMLIFrameElement | null>(null);
  const [body, setBody] = useState<HTMLElement | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [boxWidth, setBoxWidth] = useState(width);

  useEffect(() => {
    if (!frame) return;
    const doc = frame.contentDocument;
    if (!doc) return;
    doc.open();
    doc.write('<!doctype html><html lang="ko"><head><meta charset="utf-8"></head><body class="bg-white text-ink antialiased"></body></html>');
    doc.close();
    // 스타일 복사 (빌드: <link rel=stylesheet>, 개발 서버: <style>)
    document.head.querySelectorAll('link[rel="stylesheet"], style').forEach((node) => {
      doc.head.appendChild(node.cloneNode(true));
    });
    setBody(doc.body);
  }, [frame]);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const observer = new ResizeObserver(([entry]) => setBoxWidth(entry.contentRect.width));
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  const scale = Math.min(1, boxWidth / width);

  return (
    <div ref={boxRef} className="w-full min-w-0 overflow-hidden rounded-xl border border-line bg-surface-alt">
      <div style={{ height: FRAME_HEIGHT * scale, width: width * scale }} className="mx-auto overflow-hidden">
        <iframe
          ref={setFrame}
          title={title}
          className="block origin-top-left border-0 bg-white"
          style={{ width, height: FRAME_HEIGHT, transform: `scale(${scale})` }}
        />
      </div>
      {body && createPortal(children, body)}
      {scale < 1 && <p className="px-3 py-1.5 text-right text-[11px] text-ink-sub">{Math.round(scale * 100)}% 크기로 보는 중</p>}
    </div>
  );
}
