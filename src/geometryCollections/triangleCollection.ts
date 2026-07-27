import {
  Mesh,
  MeshBasicMaterial,
  Scene,
  Vector3,
  type Vector3Like
} from 'three';

import type { ColorKey } from '../entities/types';

import { BaseGeometryCollection } from './baseGeometryCollection';
import type { GeometryCollection } from './geometryCollection';

export class TriangleCollection implements GeometryCollection {

  private geometryCollection: BaseGeometryCollection;
  private array: Float32Array;
  private triangles: [number, number, number][];

  public vectors: Vector3[];

  constructor(
    vectors: Vector3Like[],
    position: Vector3Like,
    triangles: [number, number, number][],
    scene: Scene,
    color: ColorKey
  ) {

    this.geometryCollection = new BaseGeometryCollection(vectors, position);
    this.array = this.geometryCollection.array;
    this.vectors = this.geometryCollection.vectors;

    this.triangles = triangles;

    const mesh = new Mesh(
      this.geometryCollection.geometry,
      new MeshBasicMaterial({ color, wireframe: false, side: 2 })
    );
    
    mesh.frustumCulled = false;
    scene.add(mesh);
  }

  update(): void {
    this.triangles.forEach(([i, j, k], x) => {
      this.array[9*x+0] = this.vectors[i].x;
      this.array[9*x+1] = this.vectors[i].y;
      this.array[9*x+2] = this.vectors[i].z;
      this.array[9*x+3] = this.vectors[j].x;
      this.array[9*x+4] = this.vectors[j].y;
      this.array[9*x+5] = this.vectors[j].z;
      this.array[9*x+6] = this.vectors[k].x;
      this.array[9*x+7] = this.vectors[k].y;
      this.array[9*x+8] = this.vectors[k].z;
    });
    
    this.geometryCollection.update();
  }
}
