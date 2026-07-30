import { Triangle, Vector3 } from 'three';

import { Force } from './force';

import type { PhysicsCollection } from '../physicsCollection';
import type { PhysicsBody } from '../../body/physicsBody';

const BUFFER = 0.01;
const C = 25;

export class Collisions extends Force {

  private positions: Map<string, Vector3[]>;
  private triangles: Map<string, [number, number, number][] | undefined>;

  constructor(physicsCollection: PhysicsCollection) {

    super(physicsCollection);

    this.positions = new Map();
    this.triangles = new Map();
  }
  
  public apply(body: PhysicsBody, positions: Vector3[], triangles?: [number, number, number][]): void {

    const key = this.add(body);

    this.positions.set(key, positions);
    this.triangles.set(key, triangles);
  }

  run(): void {
    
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
              if (distance < -BUFFER || distance > BUFFER) continue;

              const projectedPoint = new Vector3().copy(v).addScaledVector(normal, -distance);

              const closestPoint = new Vector3();
              triangle.closestPointToPoint(projectedPoint, closestPoint);

              if (projectedPoint.distanceTo(closestPoint) > BUFFER) continue

              const force = normal.multiplyScalar((distance + BUFFER) / (BUFFER + BUFFER)).multiplyScalar(C);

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
