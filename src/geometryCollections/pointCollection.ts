import {
  Points,
  PointsMaterial,
  Scene,
  Vector3,
  type Vector3Like
} from 'three';

import type { ColorKey } from '../entities/types';

import { BaseGeometryCollection } from './baseGeometryCollection';
import type { GeometryCollection } from './geometryCollection';

export class PointCollection implements GeometryCollection {

  private geometryCollection: BaseGeometryCollection;
  private array: Float32Array;
  
  public vectors: Vector3[];

  constructor(
    vectors: Vector3Like[],
    position: Vector3Like,
    scene: Scene,
    color: ColorKey
  ) {

    this.geometryCollection = new BaseGeometryCollection(vectors, position);
    this.array = this.geometryCollection.array;
    this.vectors = this.geometryCollection.vectors;

    const jointPoints = new Points(
      this.geometryCollection.geometry,
      new PointsMaterial({ color, size: 0.01 })
    );
    
    jointPoints.frustumCulled = false;
    scene.add(jointPoints);
  }

  update(): void {
    this.vectors.forEach(({ x, y, z}, i) => {
      this.array[3*i+0] = x;
      this.array[3*i+1] = y;
      this.array[3*i+2] = z;
    });
    
    this.geometryCollection.update();
  }
}
