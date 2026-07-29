import type { BufferGeometry, Vector3 } from 'three';

import type { GeometryCollection } from './geometryCollection';

export abstract class GraphicsCollection {

  private geometryCollection: GeometryCollection;
  
  protected vectors: Vector3[];

  constructor(geometry: GeometryCollection, vectors: Vector3[]) {
    this.geometryCollection = geometry;
    this.vectors = vectors;
  }

  protected getGeometry(): BufferGeometry {
    return this.geometryCollection.geometry;
  }

  public update(): void {
    this.geometryCollection.update();
  }
}
