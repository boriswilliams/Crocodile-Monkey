import { Vector3 } from 'three';

export function calcUnit(
  a: Vector3,
  b: Vector3
): Vector3 {

  return new Vector3().subVectors(a, b).normalize();
}
