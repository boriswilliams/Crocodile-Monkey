import { Vector3 } from 'three';

import type { PhysicsEngine, PhysicsPack } from '../physics';

import { PhysicsBody } from './physicsBody';

export class AppliedPhysicsBody extends PhysicsBody {

  constructor(
    physics: PhysicsEngine,
    vectors: Vector3[],
    masses: number[],
    physicsPack: PhysicsPack,
    lines?: [number, number][],
    strengths?: number[],
    triangles?: [number, number, number][]
  ) {

    super(physics, vectors, masses);

    physicsPack.airResistance.apply(this);
    physicsPack.collisions.apply(this, vectors, triangles);
    if (lines && strengths)
      physicsPack.constraints.apply(this, vectors, strengths, lines);
    physicsPack.damping.apply(this, masses);
    physicsPack.gravity.apply(this, masses);
  }
}
