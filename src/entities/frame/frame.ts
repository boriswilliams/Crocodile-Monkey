import {
  Scene,
  Vector3,
  type Vector3Like
} from 'three';

import type { ColorKey } from '../types';
import { Entity } from '../entity';

import { applyLengthConstraint } from './utils';
import { Gravity } from '../../physics/forces';

const DAMPING = 2/3;
const DRAG = 1/50;
const FRICTION = 1/1;

type Connection<K extends string> = { from: K, to: K, stiffness: number, color?: ColorKey };
type Constraint<K extends string> = Connection<K> & { length: number };

export class Frame<JointName extends string> extends Entity<JointName> {

  protected skinThickness: number;

  protected initJointPos: Record<JointName, Vector3>;
  protected initCenter: Vector3Like;

  private constraints: Constraint<JointName>[];

  private gravity: Gravity;

  constructor(
    scene: Scene,
    initialPosition: Vector3Like,
    points: Record<JointName, [number, number, number]>,
    masses: Record<JointName, number>,
    connections: Connection<JointName>[],
    render: boolean,
    skinThickness: number
  ) {

    super(
      scene,
      initialPosition,
      points,
      masses,
      connections,
      render
    );

    this.skinThickness = skinThickness;

    this.initJointPos = structuredClone(this.pointPositions);
    this.initCenter = this.centerOfMass();

    this.constraints = connections.map(
      ({ from, to, stiffness, color }) => ({
        from,
        to,
        stiffness,
        color,
        length: this.pointPositions[from].distanceTo(this.pointPositions[to])
      })
    );

    const sortedMasses = Object.entries(masses)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([_, value]) => value as number);

    this.gravity = new Gravity(sortedMasses);
  }

  protected avgVelocity(): Vector3 {
    return Object
      .entries(this.pointVelocities)
      .reduce(
        (acc, [key, vec]) =>
          acc.add((vec as Vector3).clone().multiplyScalar(this.masses[key as JointName])),
        new Vector3(0, 0, 0)
      ).divideScalar(this.totalMass);
  }

  private addLengthForces(jointForces: Record<JointName, Vector3>): void {

    applyLengthConstraint(this.constraints, this.pointPositions, jointForces);
  }

  private addBodyDamping(jointForces: Record<JointName, Vector3>): void {

    const avgVelocity = this.avgVelocity();
    
    for (const jointKey in this.pointPositions) {
      const joint = jointKey as JointName;
    
      jointForces[joint].sub(
        new Vector3().subVectors(
          this.pointVelocities[joint],
          avgVelocity
        ).multiplyScalar(DAMPING)
      );
    }
  }

  private addAirResistance(jointForces: Record<JointName, Vector3>): void {

    for (const jointKey in this.pointPositions) {
      const joint = jointKey as JointName;

      const velocity = this.pointVelocities[joint];
      const speed = velocity.length();
      const dragForce = new Vector3()
        .copy(velocity)
        .multiplyScalar(speed * DRAG);
        
      jointForces[joint].sub(dragForce);
    }
  }

  private addGroundNormalAndFriction(jointForces: Record<JointName, Vector3>): void {

    for (const jointKey in this.pointPositions) {
      const joint = jointKey as JointName;
      const y = this.pointPositions[joint].y;

      if (y > this.skinThickness) continue;
      
      const normal = (this.skinThickness - y) / this.skinThickness;
      jointForces[joint].y += normal ** 2;

      const xzVelocity = new Vector3().copy(this.pointVelocities[joint]);
      xzVelocity.y = 0;
      const friction = xzVelocity.normalize().negate().multiplyScalar(FRICTION * normal);

      jointForces[joint].add(friction);
    }
  }

  protected getPointForces(): Record<JointName, Vector3> {

    const jointForces = super.getPointForces();
    
    this.addLengthForces(jointForces);

    const sortedForces = Object.entries(jointForces)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([_, value]) => value as Vector3);
    this.gravity.calculate(sortedForces);

    this.addBodyDamping(jointForces);
    this.addAirResistance(jointForces);
    this.addGroundNormalAndFriction(jointForces);

    return jointForces;
  }
}
