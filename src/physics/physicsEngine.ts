import { PhysicsCollection } from './physicsCollection';

export class PhysicsEngine extends PhysicsCollection {

  public update(secs: number) {

    for (const key of this.targets) {

      const forces = this.forceVectors.get(key)!;
      
      for (let i = 0; i < forces.length; i++)
        forces[i].set(0, 0, 0);
    }

    for (const engine of this.forceEngines.values()) {

      engine.run();
    }
    
    for (const key of this.targets) {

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
