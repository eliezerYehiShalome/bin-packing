import { describe, it, expect } from "vitest";
import { packShelf } from "../src/core/shelf.js";

describe("packShelf", () => {
  it("packs within bounds", () => {
    const res = packShelf({ width: 10, height: 10 }, [
      { typeId: "A", width: 5, height: 4, qty: 2 },
      { typeId: "B", width: 2, height: 2, qty: 3 },
    ]);
    for (const p of res.placements) {
      expect(p.x + p.w).toBeLessThanOrEqual(10);
      expect(p.y + p.h).toBeLessThanOrEqual(10);
    }
  });
});
