import {
  MeshBasicMaterial,
  Scene,
  Vector3,
  type Vector3Like
} from 'three';

import { Body } from '../entities/body';
import type { ColorKey } from '../entities/types';

export type JointAction = 'reach' | 'push' | 'passive' | 'none';

const REACH = 1/2;
const PUSH = 2;
const EQUALISE = 25;
const SPREAD = 1;

export class PassiveCreature<
  JointName extends string,
  Extremity extends JointName
> extends Body<JointName> {

  protected jointPairs: Record<Extremity, JointName>;
  private heightPreference: number;

  protected jointActions: Record<JointName, JointAction>;

  constructor(
    scene: Scene,
    initialPosition: Vector3Like,
    joints: Record<JointName, [number, number, number]>,
    masses: Record<JointName, number>,
    bones: Record<JointName, JointName[]>,
    skinThickness: number,
    flesh: [number, number, number][],
    connections: (number | JointName)[][],
    triangles: [number, number, number][],
    heightPreference: number,
    jointPairs: Record<Extremity, JointName>,
    skinColour: ColorKey
  ) {

    super(
      scene,
      initialPosition,
      joints,
      masses,
      bones,
      flesh,
      connections,
      triangles,
      skinThickness,
      skinColour
    );

    this.jointPairs = jointPairs;
    this.heightPreference = heightPreference;

    this.jointActions = Object.keys(joints).reduce((acc, key) => {
      acc[key as JointName] = 'passive';
      return acc;
    }, {} as Record<JointName, JointAction>);

    for (const joint in this.jointPairs)
      this.jointActions[joint] = 'push';
  }

  private addPassiveForces(jointForces: Record<JointName, Vector3>): void {

    // Overall negation

    const forceApplied = new Vector3(0, 0, 0);

    function applyMuscleForce(joint: JointName, vector: Vector3Like) {
      jointForces[joint].add(vector);
      forceApplied.add(vector);
    }
    
    const allJoints = Object.keys(jointForces) as JointName[];

    // Off ground

    for (const jointName of allJoints) {
      const joint = jointName as JointName;
      if (joint.includes('foot') || joint.includes('hand')) continue
      const y = this.pointPositions[joint].y;
      if (y < this.heightPreference) {
        const normal = 50 * (this.heightPreference - y);
        applyMuscleForce(joint, { x: 0, y: normal, z: 0 });
      }
    }

    // Reach ground

    const avgVelocity = this.avgVelocity();

    for (const joint in this.jointPairs) {
      
      const y = this.pointPositions[joint].y;
      
      if (y > this.skinThickness) {
        const reachForce = - REACH * Math.log(y/this.skinThickness);
        applyMuscleForce(joint, { x: 0, y: reachForce, z: 0 });

        const dy = avgVelocity.y;

        if (dy < 0) {

          const pushForce = PUSH * dy;
          applyMuscleForce(joint, { x: 0, y: pushForce, z: 0 });
        }
      }
    }

    // Balance

    const centerOfExtremeties = (
      Object.keys(this.jointPairs) as Extremity[]
    )
      .reduce(
        (acc, joint) =>
          acc.add(
            new Vector3().copy(this.pointPositions[joint]).multiplyScalar(this.masses[joint])
          )
        , new Vector3(0, 0, 0)
      )
      .divideScalar(
        (
          Object.keys(this.jointPairs) as Extremity[]
        ).reduce(
          (acc: number, joint: Extremity) =>
            acc += this.masses[joint]
          , 0
        )
      );

    for (const joint in this.jointPairs)
      applyMuscleForce(joint, {
        x: SPREAD * (this.pointPositions[joint].x - centerOfExtremeties.x),
        y: EQUALISE * (centerOfExtremeties.y - this.pointPositions[joint].y),
        z: SPREAD * (this.pointPositions[joint].z - centerOfExtremeties.z)
      });

    // Negate forces

    const normalJoints = allJoints.filter(joint => this.jointActions[joint] !== 'none');
    const normalMass = normalJoints.reduce((acc, joint) => acc += this.masses[joint], 0);
    forceApplied.negate().divideScalar(normalMass);
    for (const joint of normalJoints)
      jointForces[joint].add(forceApplied.clone().multiplyScalar(this.masses[joint]));
  }

  protected getPointForces(): Record<JointName, Vector3> {
    const jointForces = super.getPointForces();
    this.addPassiveForces(jointForces);
    return jointForces;
  }
}
