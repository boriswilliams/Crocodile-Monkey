import {
  Points,
  PointsMaterial,
  Scene,
  Vector3
} from 'three';

import type { ColorKey } from '../entities/types';

import { GeometryCollection } from './geometryCollection';
import { GraphicsCollection } from './graphicsCollection';

export class PointCollection extends GraphicsCollection {

  constructor(
    vectors: Vector3[],
    scene: Scene,
    color: ColorKey
  ) {

    super(new GeometryCollection(vectors, Array.from(vectors, (_, i) => i)), vectors);

    const jointPoints = new Points(
      this.getGeometry(),
      new PointsMaterial({ color, size: 0.01 })
    );
    
    jointPoints.frustumCulled = false;
    scene.add(jointPoints);
  }
}
