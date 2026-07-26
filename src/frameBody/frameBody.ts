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

import { applyLengthConstraint, calculateLengths, updateLineGeometry, updateVertexGeometry } from './utils';

const DAMPING = 2/3;
const DRAG = 1/50;
const G = 1/12;
const FRICTION = 1/1;

const BONE_STIFFNESS = 80;

const jointMaterial = new PointsMaterial({ color: 0xee1111, size: 0.05 });
const boneMaterial = new LineBasicMaterial({ color: 0x00ee00 });
const centerMaterial = new PointsMaterial({ color: 0xeeee11, size: 0.15 });

export class FrameBody<JointName extends string> {

  private joints: Record<JointName, [number, number, number]>;
  protected masses: Record<JointName, number>;
  private bones: Record<JointName, JointName[]>;
  protected skinThickness: number;

  private jointGeometry?: BufferGeometry;
  private boneGeometry?: BufferGeometry;
  private centerGeometry?: BufferGeometry;

  private totalMass: number;
  protected initJointPos: Record<JointName, Vector3>;
  protected initCenter: Vector3Like;

  protected jointPositions: Record<JointName, Vector3>;
  private jointVelocities: Record<JointName, Vector3>;
  
  private boneLengths: Record<JointName, Partial<Record<JointName, number>>>;

  constructor(
    scene: Scene,
    initialPosition: Vector3Like,
    joints: Record<JointName, [number, number, number]>,
    masses: Record<JointName, number>,
    bones: Record<JointName, JointName[]>,
    skinThickness: number,
    render: boolean
  ) {

    this.joints = joints;
    this.masses = masses;
    this.bones = bones;
    this.skinThickness = skinThickness;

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
    
    // Physics

    this.totalMass = (Object.values(masses) as number[]).reduce((acc: number, mass: number) => acc + mass, 0);

    this.jointPositions = Object.entries(joints).reduce((acc, [key, coords]) => {
      const [x, y, z] = coords as [number, number, number];
      acc[key as JointName] = new Vector3(x, y, z).add(initialPosition)
      return acc;
    }, {} as Record<JointName, Vector3>);

    this.initJointPos = structuredClone(this.jointPositions);

    this.initCenter = this.centerOfMass();

    this.jointVelocities = Object.entries(joints).reduce((acc, [key]) => {
      acc[key as JointName] = new Vector3(0, 0, 0);
      return acc;
    }, {} as Record<JointName, Vector3>);

    this.boneLengths = calculateLengths(
      bones,
      this.jointPositions
    ) as Record<JointName, Partial<Record<JointName, number>>>;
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

  protected avgVelocity(): Vector3 {
    return Object
      .entries(this.jointVelocities)
      .reduce(
        (acc, [key, vec]) =>
          acc.add((vec as Vector3).clone().multiplyScalar(this.masses[key as JointName])),
        new Vector3(0, 0, 0)
      ).divideScalar(this.totalMass);
  }

  private initialiseJointForces(): Record<JointName, Vector3> {

    return Object.entries(this.joints).reduce((acc, [key]) => {
      acc[key as JointName] = new Vector3(0, 0, 0);
      return acc;
    }, {} as Record<JointName, Vector3>);
  }

  private addLengthForces(jointForces: Record<JointName, Vector3>): void {
    
    applyLengthConstraint(this.boneLengths, this.jointPositions, BONE_STIFFNESS, jointForces);
  }

  private addGravity(jointForces: Record<JointName, Vector3>): void {

    for (const jointKey in this.joints) {
      const joint = jointKey as JointName;
      jointForces[joint].add(new Vector3(0, -1, 0).multiplyScalar(this.masses[joint] * G));
    }
  }

  private addBodyDamping(jointForces: Record<JointName, Vector3>): void {

    const avgVelocity = this.avgVelocity();
    
    for (const jointKey in this.joints) {
      const joint = jointKey as JointName;
    
      jointForces[joint].sub(
        new Vector3().subVectors(
          this.jointVelocities[joint],
          avgVelocity
        ).multiplyScalar(DAMPING)
      );
    }
  }

  private addAirResistance(jointForces: Record<JointName, Vector3>): void {

    for (const jointKey in this.joints) {
      const joint = jointKey as JointName;

      const velocity = this.jointVelocities[joint];
      const speed = velocity.length();
      const dragForce = new Vector3()
        .copy(velocity)
        .multiplyScalar(speed * DRAG);
        
      jointForces[joint].sub(dragForce);
    }
  }

  private addGroundNormalAndFriction(jointForces: Record<JointName, Vector3>): void {

    for (const jointKey in this.joints) {
      const joint = jointKey as JointName;
      const y = this.jointPositions[joint].y;

      if (y > this.skinThickness) continue;
      
      const normal = (this.skinThickness - y) / this.skinThickness;
      jointForces[joint].y += normal ** 2;

      const xzVelocity = new Vector3().copy(this.jointVelocities[joint]);
      xzVelocity.y = 0;
      const friction = xzVelocity.normalize().negate().multiplyScalar(FRICTION * normal);

      jointForces[joint].add(friction);
    }
  }

  protected getJointForces(): Record<JointName, Vector3> {

    const jointForces = this.initialiseJointForces();
    
    this.addLengthForces(jointForces);
    this.addGravity(jointForces);
    this.addBodyDamping(jointForces);
    this.addAirResistance(jointForces);
    this.addGroundNormalAndFriction(jointForces);

    return jointForces;
  }

  protected applyJointForces(jointForces: Record<JointName, Vector3>, secs: number): void {

    for (const joint in this.joints) {
      this.jointVelocities[joint as JointName].add(
        jointForces[joint as JointName]
          .divideScalar(this.masses[joint as JointName])
          .multiplyScalar(secs)
      );
    }

    for (const joint in this.joints) {
      this.jointPositions[joint as JointName]
        .add(
          new Vector3()
            .copy(this.jointVelocities[joint as JointName])
            .multiplyScalar(secs)
        );
    }

    this.updateGeometry();
  }

  public update(secs: number) {
    this.applyJointForces(this.getJointForces(), secs);
  }
}
