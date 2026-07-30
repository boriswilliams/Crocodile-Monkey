import { Vector3 } from 'three';

import type { PhysicsEngine, PhysicsPack } from '../physics';

import { PhysicsBody } from './physicsBody';

export class AppliedPhysicsBody extends PhysicsBody {

  constructor(
    physics: PhysicsEngine,
    vectors: Vector3[],
    masses: number[],
    physicsPack: PhysicsPack,
    triangles?: [number, number, number][],
  ) {

    super(physics, vectors, masses);

    physicsPack.airResistance.apply(this);
    physicsPack.gravity.apply(this, masses);
    physicsPack.collisions.apply(this, vectors, triangles);
  }
}
