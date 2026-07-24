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

import { getControls } from './controls';
import { ALIGNERS, BONES, JOINTS, MASSES, MUSCLES, type JointName } from './structure';
import { applyLengthConstraint, calculateLengths, updateLineGeometry, updateVertexGeometry } from './utils';

const DRAG = 2;
const G = 1/10;
const FRICTION = 0.5;

const SKIN_THICKNESS = 0.01;
const BONE_STIFFNESS = 100;
const MUSCLE_STIFFNESS = 20;
const ALIGNER_STIFFNESS = 3;

const HEIGHT_PREFERENCE = 0.05;

// Materials

const jointMaterial = new PointsMaterial({ color: 0xee1111, size: 0.05 });
const boneMaterial = new LineBasicMaterial({ color: 0x00ee00 });
const muscleMaterial = new LineBasicMaterial({ color: 0x2222ee });
const alignerMaterial = new LineBasicMaterial({ color: 0x999999 });
const centerMaterial = new PointsMaterial({ color: 0xeeee11, size: 0.15 });

// Lizard

export function createLizard(
  scene: Scene,
  initialPosition: Vector3Like,
  visible?: Partial<Record<'joint' | 'bone' | 'muscle' | 'aligner' | 'center', boolean>>
): (secs: number) => void {

  //==========//
  //  Render  //
  //==========//

  const jointGeometry = new BufferGeometry();
  if (visible === undefined ? true : visible.joint) {
    const jointPoints = new Points(jointGeometry, jointMaterial);
    jointPoints.frustumCulled = false;
    scene.add(jointPoints);
  }

  const boneGeometry = new BufferGeometry();
  if (visible === undefined ? true : visible.bone) {
    const boneLines = new LineSegments(boneGeometry, boneMaterial);
    boneLines.frustumCulled = false;
    scene.add(boneLines);
  }

  const muscleGeometry = new BufferGeometry();
  if (visible === undefined ? true : visible.muscle) {
    const muscleLines = new LineSegments(muscleGeometry, muscleMaterial);
    muscleLines.frustumCulled = false;
    scene.add(muscleLines);
  }

  const alignerGeometry = new BufferGeometry();
  if (visible === undefined ? true : visible.aligner) {
    const alignerLines = new LineSegments(alignerGeometry, alignerMaterial);
    alignerLines.frustumCulled = false;
    scene.add(alignerLines);
  }

  const centerGeometry = new BufferGeometry();
  if (visible === undefined ? true : visible.center) {
    const centerPoints = new Points(centerGeometry, centerMaterial);
    centerPoints.frustumCulled = false;
    scene.add(centerPoints);
  }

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

    const center = Object
      .entries(jointPositions)
      .reduce(
        (acc, [key, [x, y, z]]) =>
          acc.add(
            new Vector3(x, y, z).multiplyScalar(MASSES[key as JointName])
          ),
        new Vector3(0, 0, 0)
      ).divideScalar(Object.values(MASSES).reduce((acc, mass) => acc += mass, 0));

    //=======//
    //  Add  //
    //=======//

    // Initialise

    const jointForces = Object.entries(JOINTS).reduce((acc, [key]) => {
      acc[key as keyof typeof JOINTS] = new Vector3(0, 0, 0);
      return acc;
    }, {} as Record<JointName, Vector3>);

    // MUSCLES //

    const forceApplied = new Vector3(0, 0, 0);

    function applyForce(joint: JointName, vector: Vector3Like) {
      jointForces[joint].add(vector);
      forceApplied.add(vector);
    }
    
    const allJoints = Object.keys(jointForces);

    // Off ground

    for (const jointName of allJoints) {
      const joint = jointName as JointName;
      if (joint.includes('foot') || joint.includes('hand')) continue
      const y = jointPositions[joint].y;
      if (y < HEIGHT_PREFERENCE) {
        const normal = 10 * (HEIGHT_PREFERENCE - y);
        applyForce(joint, { x: 0, y: normal, z: 0 });
      }
    }

    // Input

    if (controls.forwards) {

      const sides = Math.floor(performance.now()/800) % 2 ? ['L', 'R'] as const : ['R', 'L'] as const;

      // Reaching forwards

      const direction = new Vector3().subVectors(jointPositions.thoracic, jointPositions.lumbar)
      direction.y = 0
      direction.normalize();

      applyForce(`knee${sides[0]}`, { x: 0, y: 0.5, z: 0 });
      applyForce(`foot${sides[0]}`, direction.normalize().multiplyScalar(1));

      applyForce(`elbow${sides[1]}`, direction.normalize().multiplyScalar(1));
      applyForce(`elbow${sides[1]}`, { x: 0, y: -1, z: 0 });
      applyForce(`hand${sides[1]}`, { x: 0, y: 1, z: 0 });

      // Pushing back

      direction.negate();

      applyForce(`foot${sides[1]}`, { x: 0, y: -1, z: 0 });
      applyForce(`foot${sides[1]}`, direction.normalize().multiplyScalar(1));

      applyForce(`hand${sides[0]}`, direction.normalize().multiplyScalar(1));
    }

    // Negate forces

    forceApplied.negate().divideScalar(allJoints.length);

    for (const joint of allJoints)
      jointForces[joint as JointName].add(forceApplied);

    // NATURAL //

    // Length constraints

    applyLengthConstraint(boneLengths, jointPositions, BONE_STIFFNESS, jointForces);
    applyLengthConstraint(muscleLengths, jointPositions, MUSCLE_STIFFNESS, jointForces);
    applyLengthConstraint(alignerLengths, jointPositions, ALIGNER_STIFFNESS, jointForces);

    // Gravity

    for (const jointKey in JOINTS) {
      const joint = jointKey as JointName;
      jointForces[joint].add(new Vector3(0, -1, 0).multiplyScalar(MASSES[joint] * G));
    }

    // Air resistance

    for (const jointKey in JOINTS) {
      const joint = jointKey as JointName;
      const velocity = jointVelocities[joint];
      
      const speed = velocity.length();
      
      const dragForce = new Vector3()
        .copy(velocity)
        .multiplyScalar(speed * DRAG);
        
      jointForces[joint].sub(dragForce);
    }

    // Ground normal and friction

    for (const jointKey in JOINTS) {
      const joint = jointKey as JointName;
      const y = jointPositions[joint].y;

      if (y >= SKIN_THICKNESS) continue;
      
      const normal = 1_000 * (SKIN_THICKNESS - y);
      jointForces[joint].y += normal;

      const xzVelocity = new Vector3().copy(jointVelocities[joint]);
      xzVelocity.y = 0;
      const friction = xzVelocity.normalize().negate().multiplyScalar(FRICTION * normal);

      jointForces[joint].add(friction);
    }

    //=========//
    //  Apply  //
    //=========//

    // Force vectors to velocity vectors

    for (const joint in JOINTS) {
      jointVelocities[joint as JointName].add(
        jointForces[joint as JointName]
          .divideScalar(MASSES[joint as JointName])
          .multiplyScalar(secs)
      );
    }

    // Velocity vectors to position vectors

    for (const joint in JOINTS) {
      jointPositions[joint as JointName]
        .add(
          new Vector3()
            .copy(jointVelocities[joint as JointName])
            .multiplyScalar(secs)
        );
    }

    // Update geometry

    if (visible === undefined ? true : visible.joint)   updateVertexGeometry(          jointGeometry, jointPositions);
    if (visible === undefined ? true : visible.bone)    updateLineGeometry(BONES,       boneGeometry, jointPositions);
    if (visible === undefined ? true : visible.muscle)  updateLineGeometry(MUSCLES,   muscleGeometry, jointPositions);
    if (visible === undefined ? true : visible.aligner) updateLineGeometry(ALIGNERS, alignerGeometry, jointPositions);
    if (visible === undefined ? true : visible.center)  updateVertexGeometry(         centerGeometry, { center: center });
  }

  return update;
}
