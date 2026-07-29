import { Vector3, type Scene, type Vector3Like } from 'three';

import { LineCollection, MeshCollection, PointCollection } from '../../graphics';
import type { AirResistance, Collisions, Gravity, PhysicsEngine } from '../../physics';

import { PhysicsBody } from '../physicsBody';

import { JOINTS, TRIANGLES } from './structure';

export class Block extends PhysicsBody {

  constructor(
    physics: PhysicsEngine,
    scene: Scene,
    position: Vector3Like,
    gravity: Gravity,
    airResistance: AirResistance,
    collisions: Collisions
  ) {

    const indexes = new Map();

    const masses = Array(8).fill(1_000);

    const vectors = Object.entries(JOINTS).map(([k, [x, y, z]], i) => {
      indexes.set(k, i);
      return new Vector3(x, y, z).add(position);
    });
    
    const triangles: [number, number, number][] = TRIANGLES.map(v => v.map(k => indexes.get(k)) as [number, number, number]);
    
    const lines: [number, number][] = [];
    for (let i = 0; i < vectors.length; i++)
      for (let j = 0; j < vectors.length; j++)
        if (i != j)
          lines.push([i, j]);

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
    gravity.apply(this, Array(8).fill(0));
    collisions.apply(this, vectors, triangles);
  }
}
