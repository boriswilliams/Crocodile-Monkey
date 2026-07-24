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

import { calcUnit, calcYNormal } from '../vectors/utils';

import { getControls } from './controls';
import { BONES, JOINTS, MASSES, type JointName } from './structure';
import { updateBones, updateJoints } from './utils';

const DRAG = 2;
const G = 1/10;

const BONE_STIFFNESS = 50;
const SKIN_THICKNESS = 0.01;

const BODY_DAMPING = 1/1_000;
const APPLY_BODY_DAMPING = false;

// Materials

const jointMaterial = new PointsMaterial({ color: 0xff0000, size: 0.05 });
const boneMaterial = new LineBasicMaterial({ color: 0x00ff00 });

// Lizard

export function createLizard(scene: Scene, initialPosition: Vector3Like): (secs: number) => void {

  //==========//
  //  Static  //
  //==========//

  // Add joints to scene

  const jointGeometry = new BufferGeometry();
  const jointPoints = new Points(jointGeometry, jointMaterial);
  scene.add(jointPoints);

  // Add bones to scene

  const boneGeometry = new BufferGeometry();
  const boneLines = new LineSegments(boneGeometry, boneMaterial);
  scene.add(boneLines);

  //===========//
  //  Dynamic  //
  //===========//

  // Joint positions

  const jointPositions = Object.entries(JOINTS).reduce((acc, [key, [x, y, z]]) => {
    acc[key as keyof typeof JOINTS] = new Vector3(x, y, z).add(initialPosition)
    return acc;
  }, {} as Record<JointName, Vector3>);

  // Joint velocities

  const jointVelocities = Object.entries(JOINTS).reduce((acc, [key]) => {
    acc[key as keyof typeof JOINTS] = new Vector3(0, 0, 0);
    return acc;
  }, {} as Record<JointName, Vector3>);

  // Constraints

  const distConstraints = Object.fromEntries(
    Object.entries(BONES)
      .map(([parent, children]) => {
        const childDistances = children.reduce((acc, child) => {
          const parentKey = parent as JointName;
          const childKey = child as JointName;
          acc[childKey] = jointPositions[parentKey].distanceTo(jointPositions[childKey]);
          return acc;
        }, {} as Partial<Record<JointName, number>>);

        return [parent, childDistances];
      })
  ) as Record<JointName, Partial<Record<JointName, number>>>;

  // Controls

  const controls = getControls();

  //==========//
  //  Update  //
  //==========//

  function update(secs: number) {

    //=======//
    //  Add  //
    //=======//

    // Initialise force vectors

    const jointForces = Object.entries(JOINTS).reduce((acc, [key]) => {
      acc[key as keyof typeof JOINTS] = new Vector3(0, 0, 0);
      return acc;
    }, {} as Record<JointName, Vector3>);

    // Add input forces

    if (controls.forwards) {
      const direction = calcUnit(jointPositions.head, jointPositions.neck);
      jointForces.head.addScaledVector(direction, 1);
    }

    if (controls.left) {
      const direction = calcYNormal(jointPositions.head, jointPositions.neck);
      jointForces.head.addScaledVector(direction, -0.4);
    }

    if (controls.right) {
      const direction = calcYNormal(jointPositions.head, jointPositions.neck);
      jointForces.head.addScaledVector(direction, 0.4);
    }

    // Add distance constraint forces

    for (const lead in distConstraints) {
      for (const draw in distConstraints[lead as JointName]) {
        
        const currentVector = new Vector3().subVectors(
          jointPositions[lead as JointName],
          jointPositions[draw as JointName]
        );
        
        const desiredVector = new Vector3()
          .copy(currentVector)
          .normalize()
          .multiplyScalar(distConstraints[lead as JointName][draw as JointName]!);
        
        const forceVector = new Vector3().subVectors(currentVector, desiredVector).multiplyScalar(BONE_STIFFNESS);

        jointForces[draw as JointName].add(forceVector);
        jointForces[lead as JointName].sub(forceVector);
      }
    }

    // Add gravity forces

    for (const jointKey in JOINTS) {
      const joint = jointKey as JointName;
      jointForces[joint].add(new Vector3(0, -1, 0).multiplyScalar(MASSES[joint] * G));
    }

    // Add air resistance forces

    for (const jointKey in JOINTS) {
      const joint = jointKey as JointName;
      const velocity = jointVelocities[joint];
      
      const speed = velocity.length();
      
      const dragForce = new Vector3()
        .copy(velocity)
        .multiplyScalar(speed * DRAG);
        
      jointForces[joint].sub(dragForce);
    }

    // Add ground normal forces

    for (const jointKey in JOINTS) {
      const joint = jointKey as JointName;
      const y = jointPositions[joint].y;
      if (y < SKIN_THICKNESS) {
        jointForces[joint].y += 1_000 * (SKIN_THICKNESS - y);
      }
    }

    // Add body damping

    if (APPLY_BODY_DAMPING) {

      const totalMomentum = Object.entries(jointVelocities).reduce((acc, [key, value]) => {
        return acc.add(new Vector3().copy(value).multiplyScalar(MASSES[key as JointName]));
      }, new Vector3(0, 0, 0));

      for (const jointKey in JOINTS) {
        const joint = jointKey as JointName;
        jointForces[joint].add(new Vector3().copy(totalMomentum).multiplyScalar(BODY_DAMPING));
      }
    }

    //=========//
    //  Apply  //
    //=========//

    // Apply force vectors to velocity vectors

    for (const joint in JOINTS) {
      jointVelocities[joint as JointName].add(
        jointForces[joint as JointName]
          .divideScalar(MASSES[joint as JointName])
          .multiplyScalar(secs)
      );
    }

    // Apply velocity vectors to position vectors

    for (const joint in JOINTS) {
      jointPositions[joint as JointName]
        .add(
          new Vector3()
            .copy(jointVelocities[joint as JointName])
            .multiplyScalar(secs)
        );
    }

    // Update geometry

    updateJoints(jointGeometry, jointPositions);
    updateBones(BONES, boneGeometry, jointPositions);
  }

  return update;
}
