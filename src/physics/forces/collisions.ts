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

      const triangleIndexArrays = this.triangles.get(tkey);
      if (!triangleIndexArrays) continue;
      const triangles = triangleIndexArrays.map(
        indexArray => indexArray.map(
          index => this.positions.get(tkey)![index]
        )
      ).map(
        ([a, b, c]) => new Triangle(b, a, c)
      );

      for (const { key: pkey, forces: pforces } of this.getAll()) {

        const positions = this.positions.get(pkey)!;
        
        for (let p = 0; p < positions.length; p++) {

          const v = positions[p];

          let inside = true;
          let bottomBuffer = -this.buffer;

          if (tkey === pkey)
            inside = false;
          else
            for (let t = 0; t < triangles.length; t++) {
              const triangle = triangles[t];
              inside = inside && triangle.isFrontFacing(v)
            }

          for (let t = 0; t < triangles.length; t++) {
            const triangle = triangles[t];
            const normal = new Vector3();
            triangle.getNormal(normal);

            if (tkey === pkey && triangleIndexArrays[t].includes(p)) continue;

            const toPoint = new Vector3().subVectors(v, triangle.a);
            const distance = toPoint.dot(normal);

            if (inside)
              bottomBuffer = distance;
            else
              if (distance < -this.buffer || this.buffer < distance)
                continue;

            const projectedPoint = new Vector3().copy(v).addScaledVector(normal, -distance);

            const closestPoint = new Vector3();
            triangle.closestPointToPoint(projectedPoint, closestPoint);

            if (projectedPoint.distanceTo(closestPoint) > this.buffer) continue

            const force = normal // Denominator is negative
              .multiplyScalar((distance + bottomBuffer) / (bottomBuffer + bottomBuffer))
              .multiplyScalar(this.strength);

            pforces[p].add(force);
            
            force.divideScalar(3);
            triangleIndexArrays[t].map(v => tforces![v]).forEach(v => v.sub(force));
          }
        }
      }
    }
  }
}
