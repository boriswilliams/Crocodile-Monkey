import type { Vector3 } from 'three';

import type { GraphicsCollection } from '../graphics';
import type { PhysicsEngine } from '../physics';

export class PhysicsBody {

  private physicsKey: string;
  private graphicsCollections: GraphicsCollection[]
  
  constructor(
    physics: PhysicsEngine,
    vectors: Vector3[],
    masses: number[],
  ) {

    this.physicsKey = physics.addTarget(masses, vectors);
    this.graphicsCollections = [];
  }

  getPhysicsKey(): string {
    return this.physicsKey;
  }

  protected addGraphics(collection: GraphicsCollection) {
    this.graphicsCollections.push(collection);
  }

  update(): void {
    this.graphicsCollections.forEach(graphics => graphics.update());
  }
}
