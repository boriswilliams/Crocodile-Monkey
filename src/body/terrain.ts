import { Scene, Vector3 } from 'three';

import { MeshCollection } from '../graphics';
import type { Collisions, PhysicsEngine } from '../physics';

import { PhysicsBody } from './physicsBody';

const Y = 0;

export class Terrain extends PhysicsBody {

  constructor(
    physics: PhysicsEngine,
    scene: Scene,
    collisions: Collisions
  ) {

    const vectors = [
      { x: -50, y: Y, z: -50 },
      { x: -50, y: Y, z:  50 },
      { x:  50, y: Y, z:  50 },
      { x:  50, y: Y, z: -50 }
    ].map(({ x, y, z }) => new Vector3(x, y, z));
    const masses = Array(4).fill(1000000);
    const triangles: [number, number, number][] = [[0, 2, 1], [0, 1, 3], [0, 3, 2], [3, 1, 2]];

    super(physics, vectors, masses);

    this.addGraphics(new MeshCollection(
      vectors,
      triangles,
      scene,
      0xdd9955
    ));

    collisions.apply(this, vectors, triangles);
  }
}
