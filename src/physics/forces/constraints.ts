import { Vector3 } from 'three';

import { Force } from './force';

import type { PhysicsCollection } from '../physicsCollection';
import type { PhysicsBody } from '../../body/physicsBody';

export class Constraints extends Force {

  private positions: Map<string, Vector3[]>;
  private strengths: Map<string, number[]>;
  private lines: Map<string, [number, number][]>;
  private lengths: Map<string, number[]>;

  constructor(physicsCollection: PhysicsCollection) {

    super(physicsCollection);

    this.positions = new Map();
    this.strengths = new Map();
    this.lines = new Map();
    this.lengths = new Map();
  }
  
  public apply(
    body: PhysicsBody,
    positions: Vector3[],
    strengths: number[],
    lines: [number, number][]
  ): void {

    const key = this.add(body);

    this.positions.set(key, positions);
    this.strengths.set(key, strengths);
    this.lines.set(key, lines);
    this.lengths.set(key, lines.map(
      ([a, b]) => positions[a].distanceTo(positions[b])
    ));
  }

  run(): void {
    
    for (const { key, forces } of this.getAll()) {

      const positions = this.positions.get(key)!;
      const strengths = this.strengths.get(key)!;
      const lines = this.lines.get(key)!;
      const lengths = this.lengths.get(key)!;

      for (const i in strengths) {
        
        const strength = strengths[i];
        const [a, b] = lines[i];
        const length = lengths[i];

        const currentDisplacement = new Vector3().subVectors(
          positions[a],
          positions[b]
        );
          
        const targetDisplacement = new Vector3()
          .copy(currentDisplacement)
          .normalize()
          .multiplyScalar(length);
    
        const forceVector = new Vector3()
          .subVectors(currentDisplacement, targetDisplacement)
          .divideScalar(Math.max(0.02, length))
          .multiplyScalar(strength);
    
        forces[a].sub(forceVector);
        forces[b].add(forceVector);
      }
    }
  }
}
