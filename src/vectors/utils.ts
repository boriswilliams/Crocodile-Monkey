import { Vector3 } from 'three';

const ALPHA = 0.3;

// TODO normalise for fram time
export function applyElasticConstraint(
  lead: Vector3,
  draw: Vector3,
  targetDist: number
): void {

  if (lead.distanceTo(draw) < 0.01) return;

  const dir = new Vector3().subVectors(draw, lead).normalize();
  
  const target = new Vector3().copy(lead).addScaledVector(dir, targetDist);
  
  draw.lerp(target, ALPHA);
}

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
