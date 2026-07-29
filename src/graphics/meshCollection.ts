import {
  Mesh,
  MeshBasicMaterial,
  Scene,
  Vector3
} from 'three';

import type { ColorKey } from '../entities/types';

import { GeometryCollection } from './geometryCollection';
import { GraphicsCollection } from './graphicsCollection';

export class MeshCollection extends GraphicsCollection {

  constructor(
    vectors: Vector3[],
    triangles: [number, number, number][],
    scene: Scene,
    color: ColorKey
  ) {

    super(new GeometryCollection(vectors, triangles.flat()), vectors);

    const mesh = new Mesh(
      this.getGeometry(),
      new MeshBasicMaterial({ color, wireframe: false, side: 1 })
    );
    
    mesh.frustumCulled = false;
    scene.add(mesh);
  }
}
