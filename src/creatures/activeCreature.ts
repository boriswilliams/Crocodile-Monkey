import {
  Scene,
  Vector3,
  type Vector3Like
} from 'three';

import Stats from 'stats.js';

import { calcXZangle } from '../vectors';
import type { Controller } from '../controllers';
import type { ColorKey } from '../entities/types';

import { PassiveCreature } from './passiveCreature';

export abstract class ActiveCreature<
  JointName extends string,
  Extremity extends JointName
> extends PassiveCreature<JointName, Extremity> {

  private radiansPanel: Stats.Panel;
  private extremityPanels: Record<Extremity, Stats.Panel>;
  private reachersPanel: Stats.Panel;

  private initDirection: Vector3Like;

  private controller: Controller;

  constructor(
    scene: Scene,
    stats: Stats,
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
    skinColour: ColorKey,
    controller: Controller
  ) {

    super(
      scene,
      initialPosition,
      joints,
      masses,
      bones,
      skinThickness,
      flesh,
      connections,
      triangles,
      heightPreference,
      jointPairs,
      skinColour
    );

    // Stats
    
    this.radiansPanel = stats.addPanel(new Stats.Panel('centi radians', '#ff007f', '#33001a'));

    this.extremityPanels = (Object.keys(this.jointPairs) as Extremity[]).reduce((acc, joint) => {
      acc[joint] = stats.addPanel(new Stats.Panel(joint, '#00ff7f', '#33001a'));
      return acc;
    }, {} as Record<Extremity, Stats.Panel>);

    this.reachersPanel = stats.addPanel(new Stats.Panel('reachers', '#5555ff', '#ffffff'));
    
    // Controls

    this.controller = controller;
    this.initDirection = this.getDirection();
  }

  private addActiveForces(jointForces: Record<JointName, Vector3>): void {

    const applyativeForce = (joint: Extremity, vector: Vector3Like) => {
      jointForces[joint].add(vector);
      jointForces[this.jointPairs[joint]].sub(vector);
    }

    // Movement calculation

    const bodyDirection = this.getDirection();
    bodyDirection.y = 0;
    bodyDirection.normalize();

    this.radiansPanel.update(calcXZangle(bodyDirection) * 100, 314);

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

    for (const jointName in this.jointPairs) {
      const joint = jointName as Extremity;

      const component = new Vector3().subVectors(
        new Vector3().subVectors(
          this.pointPositions[joint],
          center
        ),
        new Vector3().subVectors(
          this.initJointPos[joint],
          this.initCenter
        ).applyAxisAngle(
          new Vector3(0, 1, 0),
          calcXZangle(bodyDirection) - calcXZangle(this.initDirection)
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
      for (const joint in this.jointPairs) {
        const action = this.jointActions[joint]

        applyativeForce  (joint, getMovementDirection(joint).clone().multiplyScalar( 2));
        if (this.pointPositions[joint].y <= this.skinThickness)
          applyativeForce(joint, getMovementDirection(joint).clone().multiplyScalar(-4));
        
        if (action === 'reach')
          applyativeForce(joint, { x: 0, y: 2, z: 0 });
        if (action === 'push')
          applyativeForce(joint, { x: 0, y: -2, z: 0 });
      }

    if (this.controller.movement.vertical === -1) {
      
      for (const joint in this.jointPairs)
        applyativeForce(joint, { x: 0, y: 0.5, z: 0 });

    } else if (this.controller.movement.vertical === 1) {

      for (const joint in this.jointPairs)
        applyativeForce(joint, { x: 0, y: -1, z: 0 });
    }
  }

  protected getPointForces(): Record<JointName, Vector3> {
    const jointForces = super.getPointForces();
    this.addActiveForces(jointForces);
    return jointForces;
  }

  protected abstract getDirection(): Vector3;
}
