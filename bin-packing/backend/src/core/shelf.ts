import { performance } from "node:perf_hooks";
import type {
  BoxType2D, Container2D, PackResult2D, Placement2D, NotPackedItem
} from "../types";

function area(w: number, h: number) { return w * h; }

/** מרחיב BoxType[] עם qty לרשימה שטוחה */
function expandBoxes2D(boxes: BoxType2D[]) {
  const out: { typeId: string; w: number; h: number }[] = [];
  for (const b of boxes) for (let i = 0; i < b.qty; i++) out.push({ typeId: b.typeId, w: b.width, h: b.height });
  return out;
}

/** Shelf packing 2D (ללא רוטציה), שורות מלמטה למעלה */
export function packShelf2D(container: Container2D, boxes: BoxType2D[]): PackResult2D {
  const { width: W, height: H } = container;
  const t0 = performance.now();

  const items = expandBoxes2D(boxes).sort((a, b) => area(b.w, b.h) - area(a.w, a.h));

  let x = 0, rowY = 0, rowH = 0;
  const placements: Placement2D[] = [];
  const notPacked = new Map<string, { w: number; h: number; count: number }>();
  let usedArea = 0;

  for (const it of items) {
    const { w, h } = it;

    if (x + w > W) { // שורה חדשה
      rowY += rowH;
      x = 0;
      rowH = 0;
    }

    if (rowY + h > H) { // חורג מהגובה
      const e = notPacked.get(it.typeId) ?? { w, h, count: 0 };
      e.count++;
      notPacked.set(it.typeId, e);
      continue;
    }

    placements.push({ typeId: it.typeId, x, y: rowY, w, h, rotated: false });
    x += w;
    rowH = Math.max(rowH, h);
    usedArea += w * h;
  }

  const notPackedArr: NotPackedItem[] = [...notPacked.entries()].map(([typeId, v]) => ({
    typeId, width: v.w, height: v.h, count: v.count
  }));

  const t1 = performance.now();
  return {
    placements,
    utilization: usedArea / (W * H),
    timeMs: +(t1 - t0).toFixed(3),
    notPacked: notPackedArr,
  };
}
