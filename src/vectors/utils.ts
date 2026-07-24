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

export function getQuadNormal(p1: Vector3, p2: Vector3, p3: Vector3, p4: Vector3) {
    // 2. Create reusable vectors to avoid memory allocation inside functions
    const d1 = new Vector3();
    const d2 = new Vector3();
    const normal = new Vector3();

    // 3. Calculate diagonal vectors: d1 = C - A, d2 = D - B
    d1.subVectors(p3, p1);
    d2.subVectors(p4, p2);

    // 4. Compute cross product and normalize
    normal.crossVectors(d1, d2).normalize();

    return normal;
}
