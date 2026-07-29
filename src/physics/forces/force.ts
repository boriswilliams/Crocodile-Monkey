import type { Vector3 } from 'three';

import type { PhysicsBody } from '../../body/physicsBody';

import { PhysicsCollection } from '../physicsCollection';

export abstract class Force {

  protected engine: PhysicsCollection;

  private targets: Set<string>;

  constructor(engine: PhysicsCollection) {

    this.engine = engine;
    this.engine.addForce(this);
    
    this.targets = new Set();
  }

  protected add(body: PhysicsBody): string {

    const key = body.getPhysicsKey();
    this.targets.add(key);
    return key;
  }

  protected *getAll(): Generator<{ key: string, forces: Vector3[] }, void, void> {
    
    for (const key of this.targets)
      yield {
        key,
        forces: this.engine.forceVectors.get(key)!
      };
  }

  public abstract apply(...args: any[]): void;
  
  public abstract run(): void;
}
