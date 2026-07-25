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

const DAMPING = 2/3;
const DRAG = 1/50;
const G = 1/8;
const FRICTION = 1/1;

const BONE_STIFFNESS = 80;
const MUSCLE_STIFFNESS = 25;
const ALIGNER_STIFFNESS = 3;

const SKIN_THICKNESS = 0.01;
const HEIGHT_PREFERENCE = 0.03;

const RUN_SPEED = 0.2;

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

  const movement = getControls();

  const extremityNames = ['footL', 'footR', 'handL', 'handR'] as const;

  type Extremity = typeof extremityNames[number];

  let extremities: Record<Extremity, 'reach' | 'push'> = {
    footL: 'reach',
    footR: 'push',
    handL: 'push',
    handR: 'reach'
  };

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

    const avgVelocity = Object
      .entries(jointVelocities)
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
        const normal = 10 * (HEIGHT_PREFERENCE - y);
        applyMuscleForce(joint, { x: 0, y: normal, z: 0 });
      }
    }

    // Reach ground

    const REACH = 1/2;
    const PUSH = 2;

    for (const joint of extremityNames) {
      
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
      .values(extremityNames)
      .reduce(
        (acc, key) =>
          acc.add(
            new Vector3().copy(jointPositions[key]).multiplyScalar(MASSES[key])
          ),
        new Vector3(0, 0, 0)
      ).divideScalar(Object.values(extremityNames).reduce((acc, key) => acc += MASSES[key], 0));

    for (const joint of extremityNames)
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

    // Input

    if (movement.longitudinal === 1) {

      const REACH_BOT =  0.1;
      const PUSH_TOP  =  0.05;

      const leftFootFarRightHandClose = center.distanceTo(jointPositions.footL) - center.distanceTo(jointPositions.handR);
      const rightFootFarLeftHandClose = center.distanceTo(jointPositions.footR) - center.distanceTo(jointPositions.handL);

      if (leftFootFarRightHandClose > REACH_BOT) {
        extremities.footL = 'reach';
        extremities.handR = 'reach';
      } else if (leftFootFarRightHandClose < PUSH_TOP) {
        extremities.footL = 'push';
        extremities.handR = 'push';
      }

      if (rightFootFarLeftHandClose > REACH_BOT && (extremities.footL === 'push' || avgVelocity.length() > RUN_SPEED)) {
        extremities.footR = 'reach';
        extremities.handL = 'reach';
      } else if (rightFootFarLeftHandClose < PUSH_TOP) {
        extremities.footR = 'push';
        extremities.handL = 'push';
      }

      const direction = new Vector3().subVectors(jointPositions.thoracic, jointPositions.lumbar);
      direction.y = 0;

      for (const extremityKey in extremities) {
        const extremity = extremityKey as Extremity;
        const side = extremity.charAt(extremity.length-1) as 'L' | 'R';
        if (extremities[extremity] === 'push') {
          direction.negate();
          if (extremity.indexOf('foot') === 0) {

            // Push foot
            applyMuscleForce(`foot${side}`, { x: 0, y: -1, z: 0 });
            if (jointPositions[`foot${side}`].y <= SKIN_THICKNESS)
              applyMuscleForce(`foot${side}`, direction.normalize().multiplyScalar(1));
          
          } else if (extremity.indexOf('hand') === 0) {
          
            // Push hand
            applyMuscleForce(`shoulder${side}`, direction.normalize().multiplyScalar(1));
            if (side === 'L')
              applyMuscleForce('elbowL', new Vector3(direction.z, 0, -direction.x).normalize().multiplyScalar(1));
            if (side === 'R')
              applyMuscleForce('elbowR', new Vector3(-direction.z, 0, direction.x).normalize().multiplyScalar(1));
            applyMuscleForce(`elbow${side}`, direction.normalize().multiplyScalar(1));
            if (jointPositions[`hand${side}`].y <= SKIN_THICKNESS)
              applyMuscleForce(`hand${side}`, direction.normalize().multiplyScalar(3));
            else
              applyMuscleForce(`hand${side}`, { x: 0, y: -1, z: 0 });
          
          } else {
            throw new Error('not a foot or a hand');
          }
          direction.negate();
        } else {
          if (extremity.indexOf('foot') === 0) {
          
            // Reach foot
            applyMuscleForce(`knee${side}`, { x: 0, y: 0.6, z: 0 });
            applyMuscleForce(`foot${side}`, direction.normalize().multiplyScalar(2.4));
          
          } else if (extremity.indexOf('hand') === 0) {
          
            // Reach hand
            applyMuscleForce(`shoulder${side}`, { x: 0, y: 0.6, z: 0 });
            applyMuscleForce(`elbow${side}`, direction.normalize().multiplyScalar(1.7));
            applyMuscleForce(`elbow${side}`, { x: 0, y: -1.1, z: 0 });
            applyMuscleForce(`hand${side}`, { x: 0, y: 0.6, z: 0 });
          
          } else {
            throw new Error('not a foot or a hand');
          }
        }
      }
    }

    if (movement.vertical === -1) {
      
      for (const extremityName in extremities) {
        const extremity = extremityName as Extremity;
        applyMuscleForce(extremity, { x: 0, y: 0.5, z: 0 });
      }

    } else if (movement.vertical === 1) {

      for (const extremityName in extremities) {
        const extremity = extremityName as Extremity;
        applyMuscleForce(extremity, { x: 0, y: -1, z: 0 });
      }
    }

    // Negate forces

    const nonTail = allJoints.filter(joint => joint.indexOf('tail') === -1);

    forceApplied.negate().divideScalar(nonTail.length);

    for (const joint of nonTail)
      jointForces[joint].add(forceApplied);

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
