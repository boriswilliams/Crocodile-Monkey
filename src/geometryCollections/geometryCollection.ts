import type { Vector3 } from "three";

export interface GeometryCollection {
  
  vectors: Vector3[];

  update(): void
}
