import { Vector3 } from 'three';

type Constraint<K extends string | number> = { from: K, to: K, length: number, stiffness: number };

export function applyLengthConstraint<K extends string | number>(
  constraints: Constraint<K>[],
  positions: Record<K, Vector3>,
  forces: Record<K, Vector3>
): void {

  for (const { from, to, length, stiffness } of constraints) {
    
    const currentDisplacement = new Vector3().subVectors(
      positions[from],
      positions[to]
    );
      
    const targetDisplacement = new Vector3()
      .copy(currentDisplacement)
      .normalize()
      .multiplyScalar(length);

    const forceVector = new Vector3()
      .subVectors(currentDisplacement, targetDisplacement)
      .divideScalar(Math.max(0.02, length))
      .multiplyScalar(stiffness);

    forces[from].sub(forceVector);
    forces[to].add(forceVector);
  }
}
