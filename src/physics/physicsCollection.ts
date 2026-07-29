import { Vector3 } from 'three';

import type { Force } from './forces';

export class PhysicsCollection {

  protected forceEngines: Map<string, Force>;

  protected targets: Set<string>;

  protected masses: Map<string, number[]>;
  public forceVectors: Map<string, Vector3[]>;
  public velocities: Map<string, Vector3[]>;
  protected positions: Map<string, Vector3[]>;

  constructor() {

    this.targets = new Set();

    this.forceEngines = new Map();
    
    this.masses = new Map();
    this.forceVectors = new Map();
    this.velocities = new Map();
    this.positions = new Map();
  }

  public addForce(force: Force): void {
    
    this.forceEngines.set(force.constructor.name, force);
  }

  public addTarget(masses: number[], positions: Vector3[]): string {

    let key: string;

    while ((key = crypto.randomUUID()) in this.targets) {}
    
    this.targets.add(key);

    this.masses.set(key, masses);
    this.forceVectors.set(key, masses.map(_ => new Vector3()));
    this.velocities.set(key, masses.map(_ => new Vector3()));
    this.positions.set(key, positions);
    
    return key;
  }

  public removeTarget(key: string): void {

    this.targets.delete(key);

    this.masses.delete(key);
    this.forceVectors.delete(key);
    this.velocities.delete(key);
    this.positions.delete(key);
  }
}
