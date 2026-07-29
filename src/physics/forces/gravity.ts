import { Force } from './force';
import type { PhysicsCollection } from '../physicsCollection';

export class Gravity extends Force {

  private G: number;

  constructor(physicsCollection: PhysicsCollection, G: number) {

    super(physicsCollection);

    this.G = G;
  }

  public apply(key: string): void {

    this.add(key);
  }

  run(): void {
    
    for (const target of this.getAll()) {

      const forces = this.engine.forceVectors.get(target)!;
      const masses = this.engine.masses.get(target)!;
      
      for (let i = 0; i < forces.length; i++)
        forces[i].add({ x: 0, y: -this.G * masses[i], z: 0 });
    }
  }
}
