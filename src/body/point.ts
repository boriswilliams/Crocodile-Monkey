import { Vector3, type Scene, type Vector3Like } from 'three';

import { PointCollection } from '../graphics';
import { PhysicsPack, type PhysicsEngine } from '../physics';

import { AppliedPhysicsBody } from './appliedPhysicsBody';

export class Point extends AppliedPhysicsBody {

  constructor(
    physics: PhysicsEngine,
    scene: Scene,
    position: Vector3Like,
    physicsPack: PhysicsPack
  ) {

    const vectors = [{ x: 0, y: 0, z: 0 }].map(({ x, y, z }) => new Vector3(x, y, z).add(position));
    const masses = Array(1).fill(0.5);

    super(physics, vectors, masses, physicsPack);

    this.addGraphics(new PointCollection(
      vectors,
      scene,
      0xff0000
    ));
  }
}
