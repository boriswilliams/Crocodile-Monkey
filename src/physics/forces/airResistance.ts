import { Force } from './force';

import type { PhysicsCollection } from '../physicsCollection';
import type { PhysicsBody } from '../../body/physicsBody';

export class AirResistance extends Force {

  private drag: number;

  constructor(physicsCollection: PhysicsCollection, drag: number) {

    super(physicsCollection);

    this.drag = drag;
  }
  
  public apply(body: PhysicsBody): void {
    
    this.add(body);
  }

  run(): void {
    
    for (const { key, forces } of this.getAll()) {

      const velocities = this.engine.velocities.get(key)!;
      
      for (let i = 0; i < forces.length; i++)
        forces[i].sub(
          velocities[i]
            .clone()
            .multiplyScalar(
              velocities[i].length() * this.drag
            )
        );
    }
  }
}
