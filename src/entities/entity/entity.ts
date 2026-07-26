import {
  BufferGeometry,
  LineBasicMaterial,
  LineSegments,
  Points,
  PointsMaterial,
  Scene,
  Vector3,
  type Vector3Like
} from 'three';

import { updateLineGeometry, updateVertexGeometry } from './utils';

const jointMaterial = new PointsMaterial({ color: 0xee1111, size: 0.05 });
const boneMaterial = new LineBasicMaterial({ color: 0x00ee00 });
const centerMaterial = new PointsMaterial({ color: 0xeeee11, size: 0.15 });

export class Entity<JointName extends string> {

  protected joints: Record<JointName, [number, number, number]>;
  protected masses: Record<JointName, number>;
  private bones: Record<JointName, JointName[]>;

  private jointGeometry?: BufferGeometry;
  private boneGeometry?: BufferGeometry;
  private centerGeometry?: BufferGeometry;

  protected totalMass: number;

  protected jointPositions: Record<JointName, Vector3>;
  protected jointVelocities: Record<JointName, Vector3>;

  constructor(
    scene: Scene,
    initialPosition: Vector3Like,
    joints: Record<JointName, [number, number, number]>,
    masses: Record<JointName, number>,
    bones: Record<JointName, JointName[]>,
    render: boolean
  ) {

    this.joints = joints;
    this.masses = masses;
    this.bones = bones;

    if (render) {
      this.jointGeometry = new BufferGeometry();
      const jointPoints = new Points(this.jointGeometry, jointMaterial);
      jointPoints.frustumCulled = false;
      scene.add(jointPoints);
      
      this.boneGeometry = new BufferGeometry();
      const boneLines = new LineSegments(this.boneGeometry, boneMaterial);
      boneLines.frustumCulled = false;
      scene.add(boneLines);

      this.centerGeometry = new BufferGeometry();
      const centerPoints = new Points(this.centerGeometry, centerMaterial);
      centerPoints.frustumCulled = false;
      scene.add(centerPoints);
    }

    this.totalMass = (Object.values(masses) as number[]).reduce((acc: number, mass: number) => acc + mass, 0);

    this.jointPositions = Object.entries(joints).reduce((acc, [key, coords]) => {
      const [x, y, z] = coords as [number, number, number];
      acc[key as JointName] = new Vector3(x, y, z).add(initialPosition)
      return acc;
    }, {} as Record<JointName, Vector3>);

    this.jointVelocities = Object.entries(joints).reduce((acc, [key]) => {
      acc[key as JointName] = new Vector3(0, 0, 0);
      return acc;
    }, {} as Record<JointName, Vector3>);
  }

  protected centerOfMass(): Vector3Like {
    return Object.entries(this.jointPositions).reduce((acc, [key, pos]) => {
      const mass = this.masses[key as JointName];
      return acc.addScaledVector(pos as Vector3, mass);
    }, new Vector3(0, 0, 0)).divideScalar(this.totalMass);
  }

  protected updateGeometry() {
    if (this.jointGeometry)
      updateVertexGeometry( this.jointGeometry, this.jointPositions);
    if (this.boneGeometry)
      updateLineGeometry(this.bones, this.boneGeometry, this.jointPositions);
    if (this.centerGeometry)
      updateVertexGeometry(this.centerGeometry, { center: this.centerOfMass() });
  }

  protected getJointForces(): Record<JointName, Vector3> {
    return Object.entries(this.joints).reduce((acc, [key]) => {
      acc[key as JointName] = new Vector3(0, 0, 0);
      return acc;
    }, {} as Record<JointName, Vector3>);
  }

  private applyJointForces(jointForces: Record<JointName, Vector3>, secs: number): void {

    for (const joint in this.joints)
      this.jointVelocities[joint as JointName].add(
        jointForces[joint as JointName]
          .divideScalar(this.masses[joint as JointName])
          .multiplyScalar(secs)
      );

    for (const joint in this.joints)
      this.jointPositions[joint as JointName]
        .add(
          new Vector3()
            .copy(this.jointVelocities[joint as JointName])
            .multiplyScalar(secs)
        );

    this.updateGeometry();
  }

  public update(secs: number) {
    this.applyJointForces(this.getJointForces(), secs);
  }
}
