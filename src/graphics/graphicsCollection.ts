import type { Vector3 } from "three";

export interface GraphicsCollection {
  
  vectors: Vector3[];

  update(): void
}
