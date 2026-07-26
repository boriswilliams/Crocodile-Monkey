import {
  LineBasicMaterial,
  PointsMaterial,
  Scene,
  Vector3,
  type Vector3Like
} from 'three';

import Stats from 'stats.js';

import { Body } from '../body';

import type { Controller } from '../controllers';

// Helpers

function XZangle(vector: Vector3Like) {
  return Math.atan2(vector.z, vector.x);
}

type JointAction = 'reach' | 'push' | 'passive' | 'none';

// Creature

export abstract class Creature<
  
  JointName extends string,
  Extremity extends JointName

> extends Body<JointName> {

  extremities: Extremity[];
  jointPairs: Record<Extremity, JointName>;
  heightPreference: number;

  radiansPanel: Stats.Panel;
  extremityPanels: Record<Extremity, Stats.Panel>;
  reachersPanel: Stats.Panel;

  initDirection: Vector3Like;

  controller: Controller;
  jointActions: Record<JointName, JointAction>;

  constructor(
    scene: Scene,
    stats: Stats,
    initialPosition: Vector3Like,
    joints: Record<JointName, [number, number, number]>,
    masses: Record<JointName, number>,
    bones: Record<JointName, JointName[]>,
    skinThickness: number,
    heightPreference: number,
    jointMaterial: PointsMaterial,
    boneMaterial: LineBasicMaterial,
    extemities: Extremity[],
    jointPairs: Record<Extremity, JointName>,
    controller: Controller
  ) {

    super(scene, initialPosition, joints, masses, bones, skinThickness, jointMaterial, boneMaterial);

    this.extremities = extemities;
    this.jointPairs = jointPairs;
    this.heightPreference = heightPreference;
    this.controller = controller;

    //=========//
    //  Stats  //
    //=========//

    this.radiansPanel = stats.addPanel(new Stats.Panel('centi radians', '#ff007f', '#33001a'));

    this.extremityPanels = this.extremities.reduce((acc, joint) => {
      acc[joint] = stats.addPanel(new Stats.Panel(joint, '#00ff7f', '#33001a'));
      return acc;
    }, {} as Record<typeof this.extremities[number], Stats.Panel>);

    this.reachersPanel = stats.addPanel(new Stats.Panel('reachers', '#5555ff', '#ffffff'));
    
    //===========//
    //  Physics  //
    //===========//

    this.initDirection = this.getDirection();

    this.jointActions = Object.keys(joints).reduce((acc, key) => {
      acc[key as JointName] = 'passive';
      return acc;
    }, {} as Record<JointName, JointAction>);

    for (const joint of this.extremities)
      this.jointActions[joint] = 'push';
  }

  addPassiveForces(jointForces: Record<JointName, Vector3>): void {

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
      if (y < this.heightPreference) {
        const normal = 50 * (this.heightPreference - y);
        applyMuscleForce(joint, { x: 0, y: normal, z: 0 });
      }
    }

    // Reach ground

    const REACH = 1/2;
    const PUSH = 2;

    const avgVelocity = this.avgVelocity();

    for (const joint of this.extremities) {
      
      const y = this.jointPositions[joint].y;
      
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

    const EQUALISE = 25;
    const SPREAD = 1;

    const centerOfExtremeties = Object
      .values(this.extremities)
      .reduce(
        (acc, key) =>
          acc.add(
            new Vector3().copy(this.jointPositions[key]).multiplyScalar(this.masses[key])
          ),
        new Vector3(0, 0, 0)
      ).divideScalar(Object.values(this.extremities).reduce((acc: number, key: Extremity) => acc += this.masses[key], 0));

    for (const joint of this.extremities)
      applyMuscleForce(joint, {
        x: SPREAD * (this.jointPositions[joint].x - centerOfExtremeties.x),
        y: EQUALISE * (centerOfExtremeties.y - this.jointPositions[joint].y),
        z: SPREAD * (this.jointPositions[joint].z - centerOfExtremeties.z)
      });

    // Negate forces

    const normalJoints = allJoints.filter(joint => this.jointActions[joint] !== 'none');
    const normalMass = normalJoints.reduce((acc, joint) => acc += this.masses[joint], 0);
    forceApplied.negate().divideScalar(normalMass);
    for (const joint of normalJoints)
      jointForces[joint].add(forceApplied.clone().multiplyScalar(this.masses[joint]));
  }

  addActiveForces(jointForces: Record<JointName, Vector3>): void {

    const applyativeForce = (joint: Extremity, vector: Vector3Like) => {
      jointForces[joint].add(vector);
      jointForces[this.jointPairs[joint]].sub(vector);
    }

    // Movement calculation

    const bodyDirection = this.getDirection();
    bodyDirection.y = 0;
    bodyDirection.normalize();

    this.radiansPanel.update(XZangle(bodyDirection) * 100, 314);

    const movementDirection = bodyDirection.clone();

    const frontDirection = movementDirection.clone();
    const backDirection = movementDirection.clone();

    if (this.controller.movement.longitudinal === -1) {
      frontDirection.negate();
      backDirection.negate();
    }

    if (this.controller.movement.sideways !== 0) {
      frontDirection.add(
        bodyDirection
          .clone()
          .applyAxisAngle(
            new Vector3(0, -1, 0),
            this.controller.movement.sideways * Math.PI/2
          )
      ).normalize();
      backDirection.add(
        bodyDirection
          .clone()
          .applyAxisAngle(
            new Vector3(0, 1, 0),
            this.controller.movement.sideways * Math.PI/2
          )
      ).normalize();
    }

    const getMovementDirection = (joint: JointName) =>
      joint.indexOf('foot') === 0 ? backDirection : frontDirection;

    // Reachers and pushers

    const center = this.centerOfMass();

    for (let tail = 0; tail < 9; tail++)
      this.jointActions[`tail${tail}` as JointName] = this.controller.movement.longitudinal === 1 ? 'none' : 'passive';

    let reachers = 0;

    for (const jointName of this.extremities) {
      const joint = jointName as Extremity;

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

    if (this.controller.movement.longitudinal !== 0 || this.controller.movement.sideways !== 0)
      for (const joint of this.extremities) {
        const action = this.jointActions[joint]

        applyativeForce  (joint, getMovementDirection(joint).clone().multiplyScalar( 2));
        if (this.jointPositions[joint].y <= this.skinThickness)
          applyativeForce(joint, getMovementDirection(joint).clone().multiplyScalar(-4));
        
        if (action === 'reach')
          applyativeForce(joint, { x: 0, y: 2, z: 0 });
        if (action === 'push')
          applyativeForce(joint, { x: 0, y: -2, z: 0 });
      }

    if (this.controller.movement.vertical === -1) {
      
      for (const joint of this.extremities)
        applyativeForce(joint, { x: 0, y: 0.5, z: 0 });

    } else if (this.controller.movement.vertical === 1) {

      for (const joint of this.extremities)
        applyativeForce(joint, { x: 0, y: -1, z: 0 });
    }
  }

  update(secs: number) {

    const jointForces = this.getJointForces();

    this.addPassiveForces(jointForces);
    this.addActiveForces(jointForces);

    this.applyJointForces(jointForces, secs);
  }

  abstract getDirection(): Vector3;
}
