import type { Vector3 } from 'three';

import type { Force } from './force';

const G = 1/12;

export class Gravity implements Force {

  masses: number[];

  constructor(masses: number[]) {
    this.masses = masses;
  }

  calculate(forces: Vector3[]): void {
    for (let i = 0; i < forces.length; i++)
      forces[i].add({ x: 0, y: -G * this.masses[i], z: 0 });
  }
}
