import { Force } from './force';

import type { PhysicsCollection } from '../physicsCollection';
import type { PhysicsBody } from '../../body/physicsBody';

export class Gravity extends Force {

  private G: number;

  private masses: Map<string, number[]>;

  constructor(physicsCollection: PhysicsCollection, G: number) {

    super(physicsCollection);

    this.G = G;

    this.masses = new Map();
  }
  
  public apply(body: PhysicsBody, masses: number[]): void {

    this.masses.set(this.add(body), masses);
  }

  run(): void {

    if (this.G === 0) return;
    
    for (const { key, forces } of this.getAll()) {

      const masses = this.masses.get(key)!;
      
      for (let i = 0; i < forces.length; i++)
        forces[i].add({ x: 0, y: -this.G * masses[i], z: 0 });
    }
  }
}
