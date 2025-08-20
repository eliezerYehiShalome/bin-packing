import { performance } from "node:perf_hooks";
import type {
    BoxType3D, Container3D, PackResult3D, Placement3D, NotPackedItem,
    BoxType2D, Container2D
} from "../types";
import { packShelf2D } from "./shelf";

type Box3 = { typeId: string; w: number; h: number; d: number };

/** 6 אוריינטציות אפשריות (היכן כל מידה יושבת — w,h,d) */
const ORIENTS: Array<["w"|"h"|"d","w"|"h"|"d","w"|"h"|"d"]> = [
    ["w","h","d"], ["w","d","h"], ["h","w","d"], ["h","d","w"], ["d","w","h"], ["d","h","w"]
];

function expandBoxes3D(boxes: BoxType3D[]): Box3[] {
    const out: Box3[] = [];
    for (const b of boxes) for (let i=0;i<b.qty;i++) out.push({ typeId:b.typeId, w:b.width, h:b.height, d:b.depth });
    return out;
}

/** בוחרת אוריינטציה שהגובה ≤ heightLimit וממזערת שטח בסיס (w*d) */
function bestOrientationForLayer(b: Box3, heightLimit: number) {
    let best: { w:number; h:number; d:number; orient:[number,number,number]; footprint:number } | null = null;
    for (const o of ORIENTS) {
        const w = b[o[0]] as number;
        const h = b[o[1]] as number;
        const d = b[o[2]] as number;
        if (h <= heightLimit) {
            const footprint = w * d;
            if (!best || footprint < best.footprint) best = { w, h, d, orient: [w,h,d], footprint };
        }
    }
    return best; // יכול להיות null אם אין שום רוטציה שנכנסת לגובה
}

/** אריזה תלת־ממדית בשכבות (z). בכל שכבה מפעילים Shelf דו־ממדי על (W×D). */
export function packLayered3D(container: Container3D, boxes: BoxType3D[]): PackResult3D {
    const t0 = performance.now();
    const { width: W, height: H, depth: D } = container;

    // נמיין בנפח יורד כדי לייצב את ה‑MVP
    const items = expandBoxes3D(boxes).sort((a,b)=>(b.w*b.h*b.d)-(a.w*a.h*a.d));

    let layerZ = 0;
    const placements: Placement3D[] = [];
    const notPacked = new Map<string, NotPackedItem>();
    let usedVolume = 0;

    while (items.length && layerZ < H) {
        // גובה שכבה = הגובה של הפריט הגבוה ביותר שנשאר
        const layerHeight = items.reduce((m, b) => Math.max(m, b.h), 0);
        if (layerZ + layerHeight > H) break;

        // הכנה ל‑2D: בחר לכל פריט אוריינטציה שמכבדת את גובה השכבה
        const candidates: Array<{ typeId:string; width:number; depth:number; orient:[number,number,number]; idx:number }> = [];
        for (let i=0;i<items.length;i++) {
            const b = items[i];
            const best = bestOrientationForLayer(b, layerHeight);
            if (best) {
                candidates.push({ typeId:b.typeId, width: best.w, depth: best.d, orient: best.orient as [number,number,number], idx:i });
            }
        }

        if (candidates.length === 0) { layerZ += layerHeight; continue; }

        // בנה רשימת BoxType2D לאריזה על משטח (W×D)
        const layerBoxes2D: BoxType2D[] = candidates
            .map(c => ({ typeId:c.typeId, width:c.width, height:c.depth, qty:1 }))
            .sort((a,b)=>(b.width*b.height)-(a.width*a.height));

        const res2D = packShelf2D({ width: W, height: D } as Container2D, layerBoxes2D);

        // תרגם חזרה ל‑3D והסר את מה שנתפס מה‑items
        for (const p of res2D.placements) {
            const idx = candidates.findIndex(c => c.typeId===p.typeId && c.width===p.w && c.depth===p.h);
            if (idx >= 0) {
                const c = candidates[idx];
                const origIndex = c.idx;
                const orig = items.splice(origIndex, 1)[0];

                placements.push({
                    typeId: orig.typeId,
                    x: p.x, y: p.y, z: layerZ,
                    w: c.orient[0], h: c.orient[1], d: c.orient[2],
                    orientation: c.orient,
                });
                usedVolume += c.orient[0]*c.orient[1]*c.orient[2];

                // עדכון אינדקסים אחרי splice
                for (const cand of candidates) if (cand.idx > origIndex) cand.idx--;
            }
        }

        // שכבה הבאה
        layerZ += layerHeight;
    }

    // מה שלא נארז
    for (const b of items) {
        const key = `${b.typeId}-${b.w}x${b.h}x${b.d}`;
        const e = notPacked.get(key) ?? { typeId: b.typeId, width: b.w, height: b.h, depth: b.d, count: 0 };
        e.count++;
        notPacked.set(key, e);
    }

    const t1 = performance.now();
    return {
        placements,
        utilization: usedVolume / (W*H*D),
        timeMs: +(t1 - t0).toFixed(3),
        notPacked: [...notPacked.values()],
    };
}
