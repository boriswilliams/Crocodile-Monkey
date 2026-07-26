import {
  BufferGeometry,
  Mesh,
  MeshBasicMaterial,
  Scene,
  type Vector3Like
} from 'three';

import type { ColorKey } from '../types';
import { Frame } from '../frame';

import { updateTriangleGeometry } from './utils';

const BONE_STIFFNESS = 80;
const FLESH_STIFFNESS = 100;
const FLESH_MASS = 0.01;

type Constraint<K extends string> = { from: K, to: K, stiffness: number, color?: ColorKey };

export class Body<JointName extends string> extends Frame<JointName> {

  private triangles: [JointName, JointName, JointName][];
  protected triangleGeometry: BufferGeometry;

  constructor(
    scene: Scene,
    initialPosition: Vector3Like,
    joints: Record<JointName, [number, number, number]>,
    jointMasses: Record<JointName, number>,
    bones: Record<JointName, JointName[]>,
    flesh: [number, number, number][] | undefined,
    connections: (number | JointName)[][] | undefined,
    triangles: [JointName|number, JointName|number, JointName|number][],
    skinThickness: number,
    skinColour: ColorKey
  ) {

    const points = {} as Record<JointName, [number, number, number]>;
    for (const point in joints)
      points[point] = joints[point];
    if (flesh)
      for (const point in flesh)
        points[`${point}` as JointName] = flesh[point];
    
    const constraints: Constraint<JointName>[] = [];
    for (const from in bones)
      for (const to of bones[from])
        constraints.push({ from, to, stiffness: BONE_STIFFNESS, color: 0x00ee00 });
    if (connections)
      for (const from in connections)
        for (const to of connections[from])
          constraints.push({
            from: `${from}` as JointName,
            to: `${to}` as JointName,
            stiffness: FLESH_STIFFNESS,
            color: 0xdddddd
          });
    
    const masses = {} as Record<JointName, number>;
    for (const point in jointMasses)
      masses[point] = jointMasses[point]
    if (flesh)
      for (const point in flesh)
        masses[`${point}` as JointName] = FLESH_MASS;

    super(
      scene,
      initialPosition,
      points,
      masses,
      constraints,
      true,
      skinThickness
    );

    this.triangles = triangles.map(([a, b, c]) => [`${a}` as JointName, `${b}` as JointName, `${c}` as JointName]);

    this.triangleGeometry = new BufferGeometry();
    const triangleMesh = new Mesh(this.triangleGeometry, new MeshBasicMaterial({ color: skinColour, wireframe: false, side: 1 }));
    triangleMesh.frustumCulled = false;
    scene.add(triangleMesh);
  }

  protected updateGeometry() {
    super.updateGeometry();

    updateTriangleGeometry(
      this.triangles,
      this.triangleGeometry,
      this.pointPositions
    );
  }
}
