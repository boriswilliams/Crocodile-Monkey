import { Vector3, type Scene, type Vector3Like } from 'three';

import type { PhysicsEngine, PhysicsPack } from '../../physics';

import { DebugPhysicsBody } from '../debugPhysicsBody';

import { JOINTS, TRIANGLES } from './structure';

export class Block extends DebugPhysicsBody {

  constructor(
    physics: PhysicsEngine,
    scene: Scene,
    position: Vector3Like,
    physicsPack: PhysicsPack
  ) {

    const indexes = new Map();

    const masses = Array(8).fill(0.05);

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

    super(physics, scene, vectors, masses, physicsPack, lines, Array(lines.length).fill(100), triangles);
  }
}
