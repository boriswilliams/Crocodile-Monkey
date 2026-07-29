import {
  LineBasicMaterial,
  LineSegments,
  Scene,
  Vector3,
  type Vector3Like
} from 'three';

import type { ColorKey } from '../entities/types';

import { GeometryCollection } from './geometryCollection';
import type { GraphicsCollection } from './graphicsCollection';

export class LineCollection implements GraphicsCollection {

  private geometryCollection: GeometryCollection;
  private array: Float32Array;
  private lines: [number, number][];

  public vectors: Vector3[];

  constructor(
    vectors: Vector3Like[],
    position: Vector3Like,
    lines: [number, number][],
    scene: Scene,
    color: ColorKey
  ) {

    this.geometryCollection = new GeometryCollection(vectors, position);
    this.array = this.geometryCollection.array;
    this.vectors = this.geometryCollection.vectors;

    this.lines = lines;

    const lineSegments = new LineSegments(
      this.geometryCollection.geometry,
      new LineBasicMaterial({ color })
    );
    
    lineSegments.frustumCulled = false;
    scene.add(lineSegments);
  }

  update(): void {
    this.lines.forEach(([i, j], x) => {
      this.array[6*x+0] = this.vectors[i].x;
      this.array[6*x+1] = this.vectors[i].y;
      this.array[6*x+2] = this.vectors[i].z;
      this.array[6*x+3] = this.vectors[j].x;
      this.array[6*x+4] = this.vectors[j].y;
      this.array[6*x+5] = this.vectors[j].z;
    });
    
    this.geometryCollection.update();
  }
}
