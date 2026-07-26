import { type Vector3Like } from 'three';

export function calcXZangle(
  a: Vector3Like
) {

  return Math.atan2(a.z, a.x);
}
