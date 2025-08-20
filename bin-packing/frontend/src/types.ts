export type Algo = "SHELF_2D" | "LAYERED_SHELF_3D";

export interface Container3D { width: number; height: number; depth: number }
export interface BoxType3D { typeId: string; width: number; height: number; depth: number; qty: number }

export interface Placement3D {
    typeId: string;
    x: number; y: number; z: number;
    w: number; h: number; d: number;
    orientation: [number, number, number];
}
export interface Result3D {
    placements: Placement3D[];
    utilization: number;
    timeMs: number;
    notPacked: { typeId: string; width: number; height: number; depth: number; count: number }[];
}
