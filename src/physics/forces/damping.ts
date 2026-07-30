import { Vector3 } from 'three';

import { Force } from './force';

import type { PhysicsCollection } from '../physicsCollection';
import type { PhysicsBody } from '../../body/physicsBody';

export class Damping extends Force {

  private damping: number;

  private masses: Map<string, number[]>;
  private totals: Map<string, number>;

  constructor(physicsCollection: PhysicsCollection, damping: number) {

    super(physicsCollection);

    this.damping = damping;

    this.masses = new Map();
    this.totals = new Map();
  }
  
  public apply(body: PhysicsBody, masses: number[]): void {

    const key = this.add(body);

    this.masses.set(key, masses);
    this.totals.set(key, masses.reduce((acc, x) => acc += x, 0));
  }

  run(): void {

    
    for (const { key, forces } of this.getAll()) {

      const velocities = this.engine.velocities.get(key)!;
      const masses = this.masses.get(key)!;
      const totalMass = this.totals.get(key)!;

      const avgVelocity = new Vector3(0, 0, 0);
      for (let i = 0; i < forces.length; i++)
        avgVelocity.add(velocities[i].clone().multiplyScalar(masses[i])),
      avgVelocity.divideScalar(totalMass).divideScalar(totalMass);

      for (let i = 0; i < forces.length; i++)
        forces[i].sub(
          new Vector3().subVectors(
            velocities[i],
            avgVelocity
          ).multiplyScalar(this.damping * masses[i])
        );
    }
  }
}
