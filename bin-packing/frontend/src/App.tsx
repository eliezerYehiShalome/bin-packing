import React, { useMemo, useState } from "react";
import { pack3D } from "./api";
import type { BoxType3D, Placement3D } from "./types";

function LayerView({ W, D, items }: { W: number; D: number; items: Placement3D[] }) {
  const toY = (y: number, h: number) => D - (y + h);
  return (
      <svg
          width={W}
          height={D}
          viewBox={`0 0 ${W} ${D}`}
          style={{ border: "1px solid #ccc", background: "#fff", marginBottom: 12 }}
      >
        <rect x={0} y={0} width={W} height={D} fill="#f8f9fb" stroke="#aaa" />
        {items.map((p, i) => (
            <g key={i}>
              <rect
                  x={p.x}
                  y={toY(p.y, p.d)}
                  width={p.w}
                  height={p.d}
                  fill={`hsl(${(i * 137) % 360} 70% 75%)`}
                  stroke="#666"
              />
              <text x={p.x + 4} y={toY(p.y, p.d) + 12} fontSize={12}>
                {p.typeId}
              </text>
            </g>
        ))}
      </svg>
  );
}

export default function App(): JSX.Element {
  const [W, setW] = useState(400);
  const [H, setH] = useState(300);
  const [D, setD] = useState(250);

  const [boxes, setBoxes] = useState<BoxType3D[]>([
    { typeId: "A", width: 120, height: 80, depth: 100, qty: 4 },
    { typeId: "B", width: 80, height: 60, depth: 60, qty: 6 },
  ]);

  const [res, setRes] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  // קיבוץ לפי שכבות (z)
  const layers = useMemo(() => {
    if (!res?.placements) return [];
    const map = new Map<number, Placement3D[]>();
    for (const p of res.placements as Placement3D[]) {
      if (!map.has(p.z)) map.set(p.z, []);
      map.get(p.z)!.push(p);
    }
    return [...map.entries()]
        .sort((a, b) => a[0] - b[0])
        .map(([z, items]) => ({ z, items }));
  }, [res]);

  async function onPack() {
    setErr(null);
    setLoading(true);
    try {
      const data = await pack3D({ width: W, height: H, depth: D }, boxes);
      setRes(data);
    } catch (e: any) {
      setErr(e.message ?? String(e));
    } finally {
      setLoading(false);
    }
  }

  function update(i: number, patch: Partial<BoxType3D>) {
    setBoxes((bs) => bs.map((b, idx) => (idx === i ? { ...b, ...patch } : b)));
  }
  function remove(i: number) {
    setBoxes((bs) => bs.filter((_, idx) => idx !== i));
  }
  function add() {
    setBoxes((bs) => [
      ...bs,
      { typeId: `X${bs.length + 1}`, width: 60, height: 60, depth: 60, qty: 1 },
    ]);
  }

  return (
      <div style={{ maxWidth: 960, margin: "30px auto", fontFamily: "Inter, system-ui, Arial" }}>
        <h1>Bin Packing (Layered 3D) — MVP</h1>

        <section style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 16 }}>
          {/* צד שמאל: קלטים */}
          <div>
            <h3>Container (W×H×D)</h3>
            <label>
              W:&nbsp;
              <input
                  type="number"
                  value={W}
                  onChange={(e) => setW(+e.target.value)}
                  style={{ width: 100 }}
              />
            </label>
            <label style={{ marginLeft: 12 }}>
              H:&nbsp;
              <input
                  type="number"
                  value={H}
                  onChange={(e) => setH(+e.target.value)}
                  style={{ width: 100 }}
              />
            </label>
            <label style={{ marginLeft: 12 }}>
              D:&nbsp;
              <input
                  type="number"
                  value={D}
                  onChange={(e) => setD(+e.target.value)}
                  style={{ width: 100 }}
              />
            </label>

            <h3 style={{ marginTop: 20 }}>Boxes (typeId, W, H, D, qty)</h3>
            {boxes.map((b, idx) => (
                <div
                    key={idx}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "60px 70px 70px 70px 60px auto",
                      alignItems: "center",
                      gap: 8,
                      marginBottom: 6,
                    }}
                >
                  <input
                      value={b.typeId}
                      onChange={(e) => update(idx, { typeId: e.target.value })}
                      title="typeId"
                  />
                  <input
                      type="number"
                      value={b.width}
                      onChange={(e) => update(idx, { width: +e.target.value })}
                      title="width"
                  />
                  <input
                      type="number"
                      value={b.height}
                      onChange={(e) => update(idx, { height: +e.target.value })}
                      title="height"
                  />
                  <input
                      type="number"
                      value={b.depth}
                      onChange={(e) => update(idx, { depth: +e.target.value })}
                      title="depth"
                  />
                  <input
                      type="number"
                      value={b.qty}
                      onChange={(e) => update(idx, { qty: +e.target.value })}
                      title="qty"
                  />
                  <button onClick={() => remove(idx)}>Remove</button>
                </div>
            ))}

            <button onClick={add}>Add Box</button>

            <div style={{ marginTop: 16 }}>
              <button onClick={onPack} disabled={loading}>
                Pack
              </button>
              {loading && <span style={{ marginLeft: 8 }}>Running…</span>}
            </div>

            {err && <p style={{ color: "crimson" }}>{err}</p>}
          </div>

          {/* צד ימין: תוצאות / שכבות */}
          <div>
            {res ? (
                <div>
                  <div style={{ marginBottom: 10, display: "flex", gap: 20, alignItems: "center" }}>
                    <div>
                      <b>Utilization:</b> {(res.utilization * 100).toFixed(1)}%
                    </div>
                    <div>
                      <b>Time:</b> {res.timeMs} ms
                    </div>
                    <div>
                      <b>Not packed:</b>{" "}
                      {res.notPacked?.reduce((s: number, it: any) => s + (it.count ?? 0), 0) ?? 0}
                    </div>
                  </div>

                  {layers.length === 0 ? (
                      <p>No layers were packed.</p>
                  ) : (
                      layers.map(({ z, items }) => (
                          <div key={z} style={{ marginBottom: 16 }}>
                            <div style={{ marginBottom: 6, fontWeight: 600 }}>Layer z = {z}</div>
                            <LayerView W={W} D={D} items={items} />
                          </div>
                      ))
                  )}
                </div>
            ) : (
                <p>
                  Set sizes and boxes, then click <b>Pack</b>.
                </p>
            )}
          </div>
        </section>
      </div>
  );
}
