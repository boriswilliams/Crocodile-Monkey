import {
  LineBasicMaterial,
  LineSegments,
  Scene,
  Vector3
} from 'three';

import type { ColorKey } from '../entities/types';

import { GeometryCollection } from './geometryCollection';
import { GraphicsCollection } from './graphicsCollection';

export class LineCollection extends GraphicsCollection {

  constructor(
    vectors: Vector3[],
    lines: [number, number][],
    scene: Scene,
    color: ColorKey
  ) {

    super(new GeometryCollection(vectors, lines.flat()), vectors);

    const lineSegments = new LineSegments(
      this.getGeometry(),
      new LineBasicMaterial({ color })
    );
    
    lineSegments.frustumCulled = false;
    scene.add(lineSegments);
  }
}
