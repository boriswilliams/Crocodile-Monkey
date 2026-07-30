import { Vector3, type Scene } from 'three';

import { LineCollection, MeshCollection, PointCollection } from '../graphics';
import type { PhysicsEngine, PhysicsPack } from '../physics';

import { AppliedPhysicsBody } from './appliedPhysicsBody';

export class DebugPhysicsBody extends AppliedPhysicsBody {

  constructor(
    physics: PhysicsEngine,
    scene: Scene,
    vectors: Vector3[],
    masses: number[],
    physicsPack: PhysicsPack,
    lines: [number, number][],
    strengths: number[],
    triangles: [number, number, number][],
  ) {

    super(physics, vectors, masses, physicsPack, lines, strengths, triangles);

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
  }
}
