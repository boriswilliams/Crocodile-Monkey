import { Triangle, Vector3 } from 'three';

import { Force } from './force';

import type { PhysicsCollection } from '../physicsCollection';
import type { PhysicsBody } from '../../body/physicsBody';

export class Collisions extends Force {

  private buffer: number;
  private strength: number;

  private positions: Map<string, Vector3[]>;
  private triangles: Map<string, [number, number, number][] | undefined>;

  constructor(physicsCollection: PhysicsCollection, buffer: number, strength: number) {

    super(physicsCollection);

    this.buffer = buffer;
    this.strength = strength;

    this.positions = new Map();
    this.triangles = new Map();
  }
  
  public apply(body: PhysicsBody, positions: Vector3[], triangles?: [number, number, number][]): void {

    const key = this.add(body);

    this.positions.set(key, positions);
    this.triangles.set(key, triangles);
  }

  run(): void {

    if (this.strength === 0) return;
    
    for (const { key: tkey, forces: tforces } of this.getAll()) {

      const triangles = this.triangles.get(tkey);
      if (triangles) {

        for (const { key: pkey, forces: pforces } of this.getAll()) {

          const positions = this.positions.get(pkey)!;

          for (let t = 0; t < triangles.length; t++) {
            const tvis = triangles[t];
            const [a, b, c] = tvis.map(vertex => this.positions.get(tkey)![vertex]);
            const triangle = new Triangle(b, a, c);
            const normal = new Vector3();
            triangle.getNormal(normal);
            
            for (let p = 0; p < positions.length; p++) {

              if (tkey === pkey && tvis.includes(p)) continue;

              const v = positions[p];

              const toPoint = new Vector3().subVectors(v, a);
              const distance = toPoint.dot(normal);
              if (distance < -this.buffer || this.buffer < distance) continue;

              const projectedPoint = new Vector3().copy(v).addScaledVector(normal, -distance);

              const closestPoint = new Vector3();
              triangle.closestPointToPoint(projectedPoint, closestPoint);

              if (projectedPoint.distanceTo(closestPoint) > this.buffer) continue

              const force = normal
                .multiplyScalar((distance + this.buffer) / (this.buffer + this.buffer))
                .multiplyScalar(this.strength);

              pforces[p].add(force);
              
              force.divideScalar(3);
              triangles[t].map(v => tforces![v]).forEach(v => v.sub(force));
            }
          }
        }
      }
    }
  }
}
