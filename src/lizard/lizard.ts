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
import { ALIGNERS, BONES, JOINTS, MASSES, MUSCLES, type JointName } from './structure';
import { applyLengthConstraint, calculateLengths, updateLineGeometry, updateVertexGeometry } from './utils';

const DRAG = 2;
const G = 1/10;

const SKIN_THICKNESS = 0.01;
const BONE_STIFFNESS = 100;
const MUSCLE_STIFFNESS = 10;
const ALIGNER_STIFFNESS = 2;

const BODY_DAMPING = 1/1_000;
const APPLY_BODY_DAMPING = false;

// Materials

const jointMaterial = new PointsMaterial({ color: 0xee1111, size: 0.05 });
const boneMaterial = new LineBasicMaterial({ color: 0x00ee00 });
const muscleMaterial = new LineBasicMaterial({ color: 0x2222ee });
const alignerMaterial = new LineBasicMaterial({ color: 0x999999 });

// Lizard

export function createLizard(scene: Scene, initialPosition: Vector3Like): (secs: number) => void {

  //==========//
  //  Render  //
  //==========//

  // Add joints to scene

  const jointGeometry = new BufferGeometry();
  scene.add(new Points(jointGeometry, jointMaterial));

  // Add bones to scene

  const boneGeometry = new BufferGeometry();
  scene.add(new LineSegments(boneGeometry, boneMaterial));

  // Add muscles to scene

  const muscleGeometry = new BufferGeometry();
  scene.add(new LineSegments(muscleGeometry, muscleMaterial));

  // Add aligners to scene

  const alignerGeometry = new BufferGeometry();
  scene.add(new LineSegments(alignerGeometry, alignerMaterial));

  //===========//
  //  Physics  //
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

  const boneLengths = calculateLengths(BONES, jointPositions);
  const muscleLengths = calculateLengths(MUSCLES, jointPositions);
  const alignerLengths = calculateLengths(ALIGNERS, jointPositions);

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
      const direction = calcUnit(jointPositions.head, jointPositions.cervical);
      jointForces.head.addScaledVector(direction, 1);
    }

    if (controls.left) {
      const direction = calcYNormal(jointPositions.head, jointPositions.cervical);
      jointForces.head.addScaledVector(direction, -0.4);
    }

    if (controls.right) {
      const direction = calcYNormal(jointPositions.head, jointPositions.cervical);
      jointForces.head.addScaledVector(direction, 0.4);
    }

    // Add distance constraint forces

    applyLengthConstraint(boneLengths, jointPositions, BONE_STIFFNESS, jointForces);
    applyLengthConstraint(muscleLengths, jointPositions, MUSCLE_STIFFNESS, jointForces);
    applyLengthConstraint(alignerLengths, jointPositions, ALIGNER_STIFFNESS, jointForces);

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

    updateVertexGeometry(jointGeometry, jointPositions);
    updateLineGeometry(BONES, boneGeometry, jointPositions);
    updateLineGeometry(MUSCLES, muscleGeometry, jointPositions);
    updateLineGeometry(ALIGNERS, alignerGeometry, jointPositions);
  }

  return update;
}
