import type { Vector3 } from 'three';

export interface Force {

  calculate(forces: Vector3[]): void;
}
