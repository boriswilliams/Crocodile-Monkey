import { Triangle, Vector3 } from 'three';

import { Force } from './force';

import type { PhysicsCollection } from '../physicsCollection';
import type { PhysicsBody } from '../../body/physicsBody';

export class Collisions extends Force {

  private B: number;
  private N: number;
  private F: number;

  private positions: Map<string, Vector3[]>;
  private triangles: Map<string, [number, number, number][] | undefined>;

  constructor(physicsCollection: PhysicsCollection, B: number, N: number, F: number) {

    super(physicsCollection);

    this.B = B;
    this.N = N;
    this.F = F;

    this.positions = new Map();
    this.triangles = new Map();
  }
  
  public apply(
    body: PhysicsBody,
    positions: Vector3[],
    triangles?: [number, number, number][]
  ): void {

    const key = this.add(body);

    this.positions.set(key, positions);
    this.triangles.set(key, triangles);
  }

  run(): void {

    if (this.N === 0) return;
    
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
          let bottomBuffer = -this.B;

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
              if (distance < -this.B || this.B < distance)
                continue;

            const projectedPoint = new Vector3().copy(v).addScaledVector(normal, -distance);

            const closestPoint = new Vector3();
            triangle.closestPointToPoint(projectedPoint, closestPoint);

            if (projectedPoint.distanceTo(closestPoint) > this.B) continue

            const force = normal // Denominator is negative
              .multiplyScalar((distance + bottomBuffer) / (bottomBuffer + bottomBuffer))
              .multiplyScalar(this.N);

            this.addNormalAndFriction(pforces[p], force, this.engine.velocities.get(pkey)![p]);

            force.divideScalar(-3)
            triangleIndexArrays[t]
              .forEach(
                v => this.addNormalAndFriction(
                  tforces[v],
                  force,
                  this.engine.velocities.get(tkey)![v]
                )
              );
          }
        }
      }
    }
  }

  private addNormalAndFriction(total: Vector3, normal: Vector3, velocity: Vector3) {
    
    total.add(normal);

    total.sub(
      velocity
        .clone()
        .sub(
          velocity
            .clone()
            .projectOnVector(
              normal
            )
        ).multiplyScalar(
          this.F
        )
    );
  }
}
