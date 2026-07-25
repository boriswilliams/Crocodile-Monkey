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

import { getControls, type Movement } from './controls';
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

export class Lizard {

  radiansPanel: Stats.Panel;
  extremityPanels: Record<typeof extremities[number], Stats.Panel>;
  reachersPanel: Stats.Panel;

  jointGeometry: BufferGeometry;
  boneGeometry: BufferGeometry;
  muscleGeometry: BufferGeometry;
  alignerGeometry: BufferGeometry;
  centerGeometry: BufferGeometry;

  totalMass: number;
  initJointPos: Record<JointName, Vector3>;
  initCenter: Vector3;
  initDirection: Vector3;

  jointPositions: Record<JointName, Vector3>;
  jointVelocities: Record<JointName, Vector3>;
  
  boneLengths: Record<JointName, Partial<Record<JointName, number>>>;
  muscleLengths: Record<JointName, Partial<Record<JointName, number>>>;
  alignerLengths: Record<JointName, Partial<Record<JointName, number>>>;

  movement: Movement;
  jointActions: Record<JointName, 'reach' | 'push' | 'passive' | 'none'>;

  constructor(
    scene: Scene,
    stats: Stats,
    initialPosition: Vector3Like
  ) {

    //=========//
    //  Stats  //
    //=========//

    this.radiansPanel = stats.addPanel(new Stats.Panel('centi radians', '#ff007f', '#33001a'));

    this.extremityPanels = extremities.reduce((acc, joint) => {
      acc[joint] = stats.addPanel(new Stats.Panel(joint, '#00ff7f', '#33001a'));
      return acc;
    }, {} as Record<typeof extremities[number], Stats.Panel>);

    this.reachersPanel = stats.addPanel(new Stats.Panel('centi radians', '#5555ff', '#ffffff'));

    //==========//
    //  Render  //
    //==========//

    this.jointGeometry = new BufferGeometry();
    const jointPoints = new Points(this.jointGeometry, jointMaterial);
    jointPoints.frustumCulled = false;
    scene.add(jointPoints);
    
    this.boneGeometry = new BufferGeometry();
    const boneLines = new LineSegments(this.boneGeometry, boneMaterial);
    boneLines.frustumCulled = false;
    scene.add(boneLines);
    
    this.muscleGeometry = new BufferGeometry();
    const muscleLines = new LineSegments(this.muscleGeometry, muscleMaterial);
    muscleLines.frustumCulled = false;
    scene.add(muscleLines);
    
    this.alignerGeometry = new BufferGeometry();
    const alignerLines = new LineSegments(this.alignerGeometry, alignerMaterial);
    alignerLines.frustumCulled = false;
    scene.add(alignerLines);
    
    this.centerGeometry = new BufferGeometry();
    const centerPoints = new Points(this.centerGeometry, centerMaterial);
    centerPoints.frustumCulled = false;
    scene.add(centerPoints);
    
    //===========//
    //  Physics  //
    //===========//

    this.totalMass = Object.values(MASSES).reduce((acc, mass) => acc + mass, 0);

    // Joint initials

    this.initJointPos = Object.entries(JOINTS).reduce((acc, [key, [x, y, z]]) => {
      acc[key as JointName] = new Vector3(x, y, z).add(initialPosition)
      return acc;
    }, {} as Record<JointName, Vector3>);

    this.initCenter = centerOfMass(this.totalMass, MASSES, this.initJointPos);

    this.initDirection = new Vector3().subVectors(this.initJointPos.thoracic, this.initJointPos.lumbar).normalize();

    // Joint positions

    this.jointPositions = Object.entries(JOINTS).reduce((acc, [key, [x, y, z]]) => {
      acc[key as JointName] = new Vector3(x, y, z).add(initialPosition)
      return acc;
    }, {} as Record<JointName, Vector3>);

    // Joint velocities

    this.jointVelocities = Object.entries(JOINTS).reduce((acc, [key]) => {
      acc[key as JointName] = new Vector3(0, 0, 0);
      return acc;
    }, {} as Record<JointName, Vector3>);

    // Constraints

    this.boneLengths = calculateLengths(BONES, this.jointPositions);
    this.muscleLengths = calculateLengths(MUSCLES, this.jointPositions);
    this.alignerLengths = calculateLengths(ALIGNERS, this.jointPositions);

    // Controls

    this.movement = getControls();

    this.jointActions = Object.keys(JOINTS).reduce((acc, key) => {
      acc[key as JointName] = 'passive';
      return acc;
    }, {} as Record<JointName, 'reach' | 'push' | 'passive' | 'none'>);

    for (const joint of extremities)
      this.jointActions[joint] = 'push';
  }

  update(secs: number) {

    const center = centerOfMass(this.totalMass, MASSES, this.jointPositions);

    const avgVelocity = Object
      .entries(this.jointVelocities)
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
      const y = this.jointPositions[joint].y;
      if (y < HEIGHT_PREFERENCE) {
        const normal = 50 * (HEIGHT_PREFERENCE - y);
        applyMuscleForce(joint, { x: 0, y: normal, z: 0 });
      }
    }

    // Reach ground

    const REACH = 1/2;
    const PUSH = 2;

    for (const joint of extremities) {
      
      const y = this.jointPositions[joint].y;
      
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
            new Vector3().copy(this.jointPositions[key]).multiplyScalar(MASSES[key])
          ),
        new Vector3(0, 0, 0)
      ).divideScalar(Object.values(extremities).reduce((acc, key) => acc += MASSES[key], 0));

    for (const joint of extremities)
      applyMuscleForce(joint, {
        x: SPREAD * (this.jointPositions[joint].x - centerOfExtremeties.x),
        y: EQUALISE * (centerOfExtremeties.y - this.jointPositions[joint].y),
        z: SPREAD * (this.jointPositions[joint].z - centerOfExtremeties.z)
      });

    // Negate forces

    const normalJoints = allJoints.filter(joint => this.jointActions[joint] !== 'none');
    const normalMass = normalJoints.reduce((acc, joint) => acc += MASSES[joint], 0);
    forceApplied.negate().divideScalar(normalMass);
    for (const joint of normalJoints)
      jointForces[joint].add(forceApplied.clone().multiplyScalar(MASSES[joint]));

    // INPUT //

    // Joint pair negation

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

    // Movement calculation

    const bodyDirection = new Vector3().subVectors(this.jointPositions.thoracic, this.jointPositions.lumbar);
    bodyDirection.y = 0;
    bodyDirection.normalize();

    this.radiansPanel.update(XZangle(bodyDirection) * 100, 314);

    const movementDirection = bodyDirection.clone();

    const frontDirection = movementDirection.clone();
    const backDirection = movementDirection.clone();

    if (this.movement.longitudinal === -1) {
      frontDirection.negate();
      backDirection.negate();
    }

    if (this.movement.sideways !== 0) {
      frontDirection.add(
        bodyDirection
          .clone()
          .applyAxisAngle(
            new Vector3(0, -1, 0),
            this.movement.sideways * Math.PI/2
          )
      ).normalize();
      backDirection.add(
        bodyDirection
          .clone()
          .applyAxisAngle(
            new Vector3(0, 1, 0),
            this.movement.sideways * Math.PI/2
          )
      ).normalize();
    }

    function getMovementDirection(joint: JointName) {
      return joint.indexOf('foot') === 0 ? backDirection : frontDirection;
    }

    // Reachers and pushers

    for (const tail in Array(9))
      this.jointActions[`tail${tail}` as JointName] = this.movement.longitudinal === 1 ? 'none' : 'passive';

    let reachers = 0;

    for (const joint of extremities) {
      const component = new Vector3().subVectors(
        new Vector3().subVectors(
          this.jointPositions[joint],
          center
        ),
        new Vector3().subVectors(
          this.initJointPos[joint],
          this.initCenter
        ).applyAxisAngle(
          new Vector3(0, 1, 0),
          XZangle(bodyDirection) - XZangle(this.initDirection)
        )
      ).dot(getMovementDirection(joint));

      this.extremityPanels[joint].update(component*100, 100);
      
      if (this.jointActions[joint] === 'reach') {
        reachers += 1
        if (component > 0.1)
          this.jointActions[joint] = 'push';
      }
      if (this.jointActions[joint] === 'push' && component < -0.05 && reachers < 3)
        this.jointActions[joint] = 'reach';
    }

    this.reachersPanel.update(reachers, 4);

    // Apply forces

    if (this.movement.longitudinal !== 0 || this.movement.sideways !== 0)
      for (const joint of extremities) {
        const action = this.jointActions[joint]

        applyInputForce  (joint, getMovementDirection(joint).clone().multiplyScalar( 2));
        if (this.jointPositions[joint].y <= SKIN_THICKNESS)
          applyInputForce(joint, getMovementDirection(joint).clone().multiplyScalar(-4));
        
        if (action === 'reach')
          applyInputForce(joint, { x: 0, y: 2, z: 0 });
        if (action === 'push')
          applyInputForce(joint, { x: 0, y: -2, z: 0 });
      }

    if (this.movement.vertical === -1) {
      
      for (const joint of extremities)
        applyInputForce(joint, { x: 0, y: 0.5, z: 0 });

    } else if (this.movement.vertical === 1) {

      for (const joint of extremities)
        applyInputForce(joint, { x: 0, y: -1, z: 0 });
    }

    // NATURAL //

    // Length constraints

    applyLengthConstraint(this.boneLengths, this.jointPositions, BONE_STIFFNESS, jointForces);
    applyLengthConstraint(this.muscleLengths, this.jointPositions, MUSCLE_STIFFNESS, jointForces);
    applyLengthConstraint(this.alignerLengths, this.jointPositions, ALIGNER_STIFFNESS, jointForces);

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
          this.jointVelocities[joint],
          avgVelocity
        ).multiplyScalar(DAMPING)
      );
    }

    // Air resistance

    for (const jointKey in JOINTS) {
      const joint = jointKey as JointName;

      const velocity = this.jointVelocities[joint];
      const speed = velocity.length();
      const dragForce = new Vector3()
        .copy(velocity)
        .multiplyScalar(speed * DRAG);
        
      jointForces[joint].sub(dragForce);
    }

    // Ground normal and friction

    for (const jointKey in JOINTS) {
      const joint = jointKey as JointName;
      const y = this.jointPositions[joint].y;

      if (y > SKIN_THICKNESS) continue;
      
      const normal = (SKIN_THICKNESS - y) / SKIN_THICKNESS;
      jointForces[joint].y += normal ** 2;

      const xzVelocity = new Vector3().copy(this.jointVelocities[joint]);
      xzVelocity.y = 0;
      const friction = xzVelocity.normalize().negate().multiplyScalar(FRICTION * normal);

      jointForces[joint].add(friction);
    }

    //=========//
    //  Apply  //
    //=========//

    // Force vectors to velocity vectors

    for (const joint in JOINTS) {
      this.jointVelocities[joint as JointName].add(
        jointForces[joint as JointName]
          .divideScalar(MASSES[joint as JointName])
          .multiplyScalar(secs)
      );
    }

    // Velocity vectors to position vectors

    for (const joint in JOINTS) {
      this.jointPositions[joint as JointName]
        .add(
          new Vector3()
            .copy(this.jointVelocities[joint as JointName])
            .multiplyScalar(secs)
        );
    }

    // Update geometry

    updateVertexGeometry(          this.jointGeometry, this.jointPositions);
    updateLineGeometry(BONES,       this.boneGeometry, this.jointPositions);
    updateLineGeometry(MUSCLES,   this.muscleGeometry, this.jointPositions);
    updateLineGeometry(ALIGNERS, this.alignerGeometry, this.jointPositions);
    updateVertexGeometry(         this.centerGeometry, { center });
  }

}
