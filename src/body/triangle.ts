import { Vector3, type Scene, type Vector3Like } from 'three';

import { LineCollection, MeshCollection, PointCollection } from '../graphics';
import type { AirResistance, Gravity, PhysicsEngine } from '../physics';

import { PhysicsBody } from './physicsBody';

export class Triangle extends PhysicsBody {

  constructor(
    physics: PhysicsEngine,
    scene: Scene,
    position: Vector3Like,
    gravity: Gravity,
    airResistance: AirResistance
  ) {

    const vectors = [{ x: 1, y: 0, z: 1 }, { x: 2, y: 0, z: 1 }, { x: 1, y: 0, z: 2 }].map(({ x, y, z }) => new Vector3(x, y, z).add(position));
    const masses = [1, 1, 1];
    const triangles: [number, number, number][] = [[0, 1, 2]];
    const lines: [number, number][] = [[0, 1], [1, 2], [2, 0]];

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
  }
}
