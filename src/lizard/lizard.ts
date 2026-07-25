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

import Stats from 'stats.js';

import { getControls } from './controls';
import { ALIGNERS, BONES, JOINTS, MASSES, MUSCLES, type JointName } from './structure';
import { applyLengthConstraint, calculateLengths, updateLineGeometry, updateVertexGeometry } from './utils';

const DAMPING = 2/3;
const DRAG = 1/50;
const G = 1/12;
const FRICTION = 1/1;

const BONE_STIFFNESS = 80;
const MUSCLE_STIFFNESS = 25;
const ALIGNER_STIFFNESS = 3;

const SKIN_THICKNESS = 0.01;
const HEIGHT_PREFERENCE = 0.05;

const RUN_SPEED = 0.2;

// Materials

const jointMaterial = new PointsMaterial({ color: 0xee1111, size: 0.05 });
const boneMaterial = new LineBasicMaterial({ color: 0x00ee00 });
const muscleMaterial = new LineBasicMaterial({ color: 0x2222ee });
const alignerMaterial = new LineBasicMaterial({ color: 0x999999 });
const centerMaterial = new PointsMaterial({ color: 0xeeee11, size: 0.15 });

// Lizard

function XZangle(vector: Vector3Like) {
  return Math.atan2(vector.z, vector.x);
}

function centerOfMass<T extends string>(
  totalMass: number,
  masses: Record<T, number>,
  positions: Record<T, Vector3>,
) {
  return Object.entries(positions).reduce((acc, [key, pos]) => {
    const mass = masses[key as T];
    return acc.addScaledVector(pos as Vector3, mass);
  }, new Vector3(0, 0, 0)).divideScalar(totalMass);
}

const extremities = ['footL', 'footR', 'handL', 'handR'] as const;

export function createLizard(
  scene: Scene,
  stats: Stats,
  initialPosition: Vector3Like,
  visible?: Partial<Record<'joint' | 'bone' | 'muscle' | 'aligner' | 'center', boolean>>
): (secs: number) => void {

  //=========//
  //  Stats  //
  //=========//

  const radiansPanel = stats.addPanel(new Stats.Panel('centi radians', '#ff007f', '#33001a'));

  const extremityPanels = extremities.reduce((acc, joint) => {
    acc[joint] = stats.addPanel(new Stats.Panel(joint, '#00ff7f', '#33001a'));
    return acc;
  }, {} as Record<typeof extremities[number], Stats.Panel>);

  const reachersPanel = stats.addPanel(new Stats.Panel('centi radians', '#5555ff', '#ffffff'));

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

  const totalMass = Object.values(MASSES).reduce((acc, mass) => acc + mass, 0);

  // Joint initials

  const initJointPos = Object.entries(JOINTS).reduce((acc, [key, [x, y, z]]) => {
    acc[key as JointName] = new Vector3(x, y, z).add(initialPosition)
    return acc;
  }, {} as Record<JointName, Vector3>);

  const initCenter = centerOfMass(totalMass, MASSES, initJointPos);

  const initDirection = new Vector3().subVectors(initJointPos.thoracic, initJointPos.lumbar).normalize();

  // Joint positions

  const jointPositions = Object.entries(JOINTS).reduce((acc, [key, [x, y, z]]) => {
    acc[key as JointName] = new Vector3(x, y, z).add(initialPosition)
    return acc;
  }, {} as Record<JointName, Vector3>);

  // Joint velocities

  const jointVelocities = Object.entries(JOINTS).reduce((acc, [key]) => {
    acc[key as JointName] = new Vector3(0, 0, 0);
    return acc;
  }, {} as Record<JointName, Vector3>);

  // Constraints

  const boneLengths = calculateLengths(BONES, jointPositions);
  const muscleLengths = calculateLengths(MUSCLES, jointPositions);
  const alignerLengths = calculateLengths(ALIGNERS, jointPositions);

  // Controls

  const movement = getControls();

  let jointActions = Object.keys(JOINTS).reduce((acc, key) => {
    acc[key as JointName] = 'passive';
    return acc;
  }, {} as Record<JointName, 'reach' | 'push' | 'passive' | 'none'>);

  for (const joint of extremities)
    jointActions[joint] = 'push';
  let reachers = 0;

  //==========//
  //  Update  //
  //==========//

  function update(secs: number) {

    const center = centerOfMass(totalMass, MASSES, jointPositions);

    const avgVelocity = Object
      .entries(jointVelocities)
      .reduce(
        (acc, [key, vec]) =>
          acc.add(vec.clone().multiplyScalar(MASSES[key as JointName])),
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

    function applyMuscleForce(joint: JointName, vector: Vector3Like) {
      jointForces[joint].add(vector);
      forceApplied.add(vector);
    }
    
    const allJoints = Object.keys(jointForces) as JointName[];

    // Off ground

    for (const jointName of allJoints) {
      const joint = jointName as JointName;
      if (joint.includes('foot') || joint.includes('hand')) continue
      const y = jointPositions[joint].y;
      if (y < HEIGHT_PREFERENCE) {
        const normal = 50 * (HEIGHT_PREFERENCE - y);
        applyMuscleForce(joint, { x: 0, y: normal, z: 0 });
      }
    }

    // Reach ground

    const REACH = 1/2;
    const PUSH = 2;

    for (const joint of extremities) {
      
      const y = jointPositions[joint].y;
      
      if (y > SKIN_THICKNESS) {
        const reachForce = - REACH * Math.log(y/SKIN_THICKNESS);
        applyMuscleForce(joint, { x: 0, y: reachForce, z: 0 });

        const dy = avgVelocity.y;

        if (dy < 0) {

          const pushForce = PUSH * dy;
          applyMuscleForce(joint, { x: 0, y: pushForce, z: 0 });
        }
      }
    }

    // Balance

    const EQUALISE = 25;
    const SPREAD = 1;

    const centerOfExtremeties = Object
      .values(extremities)
      .reduce(
        (acc, key) =>
          acc.add(
            new Vector3().copy(jointPositions[key]).multiplyScalar(MASSES[key])
          ),
        new Vector3(0, 0, 0)
      ).divideScalar(Object.values(extremities).reduce((acc, key) => acc += MASSES[key], 0));

    for (const joint of extremities)
      applyMuscleForce(joint, {
        x: SPREAD * (jointPositions[joint].x - centerOfExtremeties.x),
        y: EQUALISE * (centerOfExtremeties.y - jointPositions[joint].y),
        z: SPREAD * (jointPositions[joint].z - centerOfExtremeties.z)
      });

    // Body expansion

    const EXPANSION = 1/20;

    for (const jointKey in JOINTS) {
      const joint = jointKey as JointName;

      applyMuscleForce(joint, new Vector3().copy(jointPositions[joint]).sub(center).normalize().multiplyScalar(EXPANSION));
    }

    // Negate forces

    const normalJoints = allJoints.filter(joint => jointActions[joint] !== 'none');
    const normalMass = normalJoints.reduce((acc, joint) => acc += MASSES[joint], 0);
    forceApplied.negate().divideScalar(normalMass);
    for (const joint of normalJoints)
      jointForces[joint].add(forceApplied.clone().multiplyScalar(MASSES[joint]));

    // INPUT //

    const jointPairs = {
      'footL': 'hipL',
      'footR': 'hipR',
      'handL': 'shoulderL',
      'handR': 'shoulderR'
    } satisfies Partial<Record<JointName, JointName>>;

    function applyInputForce(joint: keyof typeof jointPairs, vector: Vector3Like) {
      jointForces[joint].add(vector);
      jointForces[jointPairs[joint]].sub(vector);
    }

    for (const tail in Array(9))
      jointActions[`tail${tail}` as JointName] = movement.longitudinal === 1 ? 'none' : 'passive';

    const bodyDirection = new Vector3().subVectors(jointPositions.thoracic, jointPositions.lumbar);
    bodyDirection.y = 0;
    bodyDirection.normalize();

    radiansPanel.update(XZangle(bodyDirection) * 100, 314);

    const movementDirection = bodyDirection.clone();

    const frontDirection = movementDirection.clone();
    const backDirection = movementDirection.clone();

    if (movement.longitudinal === -1) {
      frontDirection.negate();
      backDirection.negate();
    }

    if (movement.sideways !== 0) {
      frontDirection.add(
        bodyDirection
          .clone()
          .applyAxisAngle(
            new Vector3(0, -1, 0),
            movement.sideways * Math.PI/2
          )
      ).normalize();
      backDirection.add(
        bodyDirection
          .clone()
          .applyAxisAngle(
            new Vector3(0, 1, 0),
            movement.sideways * Math.PI/2
          )
      ).normalize();
    }

    function getMovementDirection(joint: JointName) {
      return joint.indexOf('foot') === 0 ? backDirection : frontDirection;
    }

    for (const joint of extremities) {
      const component = new Vector3().subVectors(
        new Vector3().subVectors(
          jointPositions[joint],
          center
        ),
        new Vector3().subVectors(
          initJointPos[joint],
          initCenter
        ).applyAxisAngle(
          new Vector3(0, 1, 0),
          XZangle(bodyDirection) - XZangle(initDirection)
        )
      ).dot(getMovementDirection(joint));

      extremityPanels[joint].update(component*100, 100);
      
      if (jointActions[joint] === 'reach' && component > 0.1) {
        jointActions[joint] = 'push';
        reachers -= 1
      }
      if (jointActions[joint] === 'push' && component < -0.05 && reachers < 3) {
        jointActions[joint] = 'reach';
        reachers += 1
      }
    }

    reachersPanel.update(reachers, 4);

    if (movement.longitudinal !== 0 || movement.sideways !== 0)
      for (const joint of extremities) {
        const action = jointActions[joint]

        applyInputForce  (joint, getMovementDirection(joint).clone().multiplyScalar( 2));
        if (jointPositions[joint].y <= SKIN_THICKNESS)
          applyInputForce(joint, getMovementDirection(joint).clone().multiplyScalar(-4));
        
        if (action === 'reach')
          applyInputForce(joint, { x: 0, y: 2, z: 0 });
        if (action === 'push')
          applyInputForce(joint, { x: 0, y: -2, z: 0 });
      }

    if (movement.vertical === -1) {
      
      for (const joint of extremities)
        applyInputForce(joint, { x: 0, y: 0.5, z: 0 });

    } else if (movement.vertical === 1) {

      for (const joint of extremities)
        applyInputForce(joint, { x: 0, y: -1, z: 0 });
    }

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

    // Body damping

    for (const jointKey in JOINTS) {
      const joint = jointKey as JointName;

      jointForces[joint].sub(
        new Vector3().subVectors(
          jointVelocities[joint],
          avgVelocity
        ).multiplyScalar(DAMPING)
      );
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

      if (y > SKIN_THICKNESS) continue;
      
      const normal = (SKIN_THICKNESS - y) / SKIN_THICKNESS;
      jointForces[joint].y += normal ** 2;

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
    if (visible === undefined ? true : visible.center)  updateVertexGeometry(         centerGeometry, { center });
  }

  return update;
}
