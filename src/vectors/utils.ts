import { Vector3 } from 'three';

export function calcUnit(
  a: Vector3,
  b: Vector3
): Vector3 {

  return new Vector3().subVectors(a, b).normalize();
}

export function calcYNormal(
  a: Vector3,
  b: Vector3
): Vector3 {

  const dir = calcUnit(a, b);
  
  const normal = new Vector3(-dir.z, 0, dir.x);
  
  if (normal.lengthSq() === 0)
    normal.set(0, 1, 0); 
  else
    normal.normalize();
  
  return normal;
}
