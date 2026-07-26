import {
  Scene,
  Vector3,
  type Vector3Like
} from 'three';

import { applyLengthConstraint, calculateLengths } from './utils';
import { Entity } from '../entity';

const DAMPING = 2/3;
const DRAG = 1/50;
const G = 1/12;
const FRICTION = 1/1;

const BONE_STIFFNESS = 80;

export class FrameBody<JointName extends string> extends Entity<JointName> {

  protected skinThickness: number;

  protected initJointPos: Record<JointName, Vector3>;
  protected initCenter: Vector3Like;

  private boneLengths: Record<JointName, Partial<Record<JointName, number>>>;

  constructor(
    scene: Scene,
    initialPosition: Vector3Like,
    joints: Record<JointName, [number, number, number]>,
    masses: Record<JointName, number>,
    bones: Record<JointName, JointName[]>,
    render: boolean,
    skinThickness: number
  ) {

    super(
      scene,
      initialPosition,
      joints,
      masses,
      bones,
      render
    );

    this.skinThickness = skinThickness;

    this.initJointPos = structuredClone(this.jointPositions);
    this.initCenter = this.centerOfMass();

    this.boneLengths = calculateLengths(
      bones,
      this.jointPositions
    ) as Record<JointName, Partial<Record<JointName, number>>>;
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

    const jointForces = super.getJointForces();
    
    this.addLengthForces(jointForces);
    this.addGravity(jointForces);
    this.addBodyDamping(jointForces);
    this.addAirResistance(jointForces);
    this.addGroundNormalAndFriction(jointForces);

    return jointForces;
  }
}
