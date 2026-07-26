import {
  BufferGeometry,
  Mesh,
  MeshBasicMaterial,
  Scene,
  type Vector3Like
} from 'three';

import { FrameBody } from '../frameBody';
import { updateTriangleGeometry } from './utils';

export type TriangleConfig<K extends string> = [K, K, K];

export class FullBody<JointName extends string> extends FrameBody<string> {

  private triangles: TriangleConfig<JointName>[];
  protected triangleGeometry: BufferGeometry;

  constructor(
    scene: Scene,
    initialPosition: Vector3Like,
    joints: Record<JointName, [number, number, number]>,
    masses: Record<JointName, number>,
    bones: Record<JointName, JointName[]>,
    triangles: TriangleConfig<JointName>[],
    skinThickness: number,
    triangleMaterial: MeshBasicMaterial
  ) {

    super(
      scene,
      initialPosition,
      joints,
      masses,
      bones,
      false,
      skinThickness
    );

    this.triangles = triangles;

    this.triangleGeometry = new BufferGeometry();
    const triangleMesh = new Mesh(this.triangleGeometry, triangleMaterial);
    triangleMesh.frustumCulled = false;
    scene.add(triangleMesh);
  }

  protected updateGeometry() {
    super.updateGeometry();

    updateTriangleGeometry(
      this.triangles,
      this.triangleGeometry,
      this.jointPositions
    );
  }
}
