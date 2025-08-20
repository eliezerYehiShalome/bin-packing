import type { Container3D, BoxType3D, Result3D } from "./types";

const BASE = import.meta.env.VITE_API || "http://localhost:3001";

export async function pack3D(container: Container3D, boxes: BoxType3D[]): Promise<Result3D> {
  const res = await fetch(`${BASE}/api/pack`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ container, boxes, algo: "LAYERED_SHELF_3D" }),
  });
  if (!res.ok) throw new Error(`pack failed: ${res.status}`);
  return await res.json();
}
