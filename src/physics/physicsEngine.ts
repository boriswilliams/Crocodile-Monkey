import type { Vector3 } from 'three';

import { PhysicsCollection } from './physicsCollection';

export class PhysicsEngine extends PhysicsCollection {

  immunities: Map<string, boolean>;

  constructor() {
    
    super();

    this.immunities = new Map();
  }

  public addTarget(masses: number[], positions: Vector3[], immune?: boolean): string {
    
    const key = super.addTarget(masses, positions);
    
    this.immunities.set(key, !!immune);

    return key;
  }

  public update(secs: number) {

    for (const key of this.targets) {

      const forces = this.forceVectors.get(key)!;
      
      for (let i = 0; i < forces.length; i++)
        forces[i].set(0, 0, 0);
    }

    for (const engine of this.forceEngines.values())
      engine.run();
    
    for (const key of this.targets) {

      if (this.immunities.get(key)) continue;

      const masses = this.masses.get(key)!;

      const forces = this.forceVectors.get(key)!;
      const velocities = this.velocities.get(key)!;
      const positions = this.positions.get(key)!;

      for (let i = 0; i < velocities.length; i++) {

        velocities[i].add(
          forces[i]
            .divideScalar(masses[i])
            .multiplyScalar(secs)
        );
        
        positions[i].add(
          velocities[i]
            .clone()
            .multiplyScalar(secs)
        );
      }
    }
  }
}
