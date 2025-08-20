export type Algo = "SHELF_2D" | "LAYERED_SHELF_3D";

/** 2D (לשכבה בודדת) */
export interface Container2D { width: number; height: number }
export interface BoxType2D { typeId: string; width: number; height: number; qty: number }
export interface Placement2D {
  typeId: string; x: number; y: number; w: number; h: number; rotated: boolean;
}
export interface PackResult2D {
  placements: Placement2D[];
  utilization: number;
  timeMs: number;
  notPacked: NotPackedItem[];
}

/** 3D (כללי) */
export interface Container3D { width: number; height: number; depth: number }
export interface BoxType3D { typeId: string; width: number; height: number; depth: number; qty: number }
export interface Placement3D {
  typeId: string;
  x: number; y: number; z: number;
  w: number; h: number; d: number;
  orientation: [number, number, number]; // המידות לאחר הרוטציה
}
export interface PackResult3D {
  placements: Placement3D[];
  utilization: number; // נפח מנוצל / נפח כולל
  timeMs: number;
  notPacked: NotPackedItem[];
}

export interface NotPackedItem {
  typeId: string;
  width: number;
  height: number;
  depth?: number; // 2D בלי עומק
  count: number;
}
