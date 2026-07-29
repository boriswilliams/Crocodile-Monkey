import { Vector3, type Scene, type Vector3Like } from 'three';

import { LineCollection, MeshCollection, PointCollection } from '../graphics';
import type { AirResistance, Collisions, Gravity, PhysicsEngine } from '../physics';

import { PhysicsBody } from './physicsBody';

export class Triangle extends PhysicsBody {

  constructor(
    physics: PhysicsEngine,
    scene: Scene,
    position: Vector3Like,
    gravity: Gravity,
    airResistance: AirResistance,
    collisions: Collisions
  ) {

    const vectors = [{ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, { x: 0, y: 0, z: 1 }, { x: 0, y: 1, z: 0 }].map(({ x, y, z }) => new Vector3(x, y, z).add(position));
    const masses = Array(4).fill(0.1);
    const triangles: [number, number, number][] = [[0, 2, 1], [0, 1, 3], [0, 3, 2], [3, 1, 2]];
    const lines: [number, number][] = [[0, 1], [1, 2], [2, 0], [3, 1], [3, 2], [3, 0]];

    super(physics, vectors, masses);

    this.addGraphics(new MeshCollection(
      vectors,
      triangles,
      scene,
      0x0000ff
    ));

    this.addGraphics(new LineCollection(
      vectors,
      lines,
      scene,
      0x00ff00
    ));

    this.addGraphics(new PointCollection(
      vectors,
      scene,
      0xff0000
    ));

    airResistance.apply(this);
    gravity.apply(this, masses);
    collisions.apply(this, vectors, triangles);
  }
}
