import { Vector3, type Scene, type Vector3Like } from 'three';

import { PointCollection } from '../graphics';
import type { AirResistance, Collisions, Gravity, PhysicsEngine } from '../physics';

import { PhysicsBody } from './physicsBody';

export class Point extends PhysicsBody {

  constructor(
    physics: PhysicsEngine,
    scene: Scene,
    position: Vector3Like,
    gravity: Gravity,
    airResistance: AirResistance,
    collisions: Collisions
  ) {

    const vectors = [{ x: 0, y: 0, z: 0 }].map(({ x, y, z }) => new Vector3(x, y, z).add(position));
    const masses = Array(1).fill(1);

    super(physics, vectors, masses);

    this.addGraphics(new PointCollection(
      vectors,
      scene,
      0xff0000
    ));

    airResistance.apply(this);
    gravity.apply(this, masses);
    collisions.apply(this, vectors);
  }
}
