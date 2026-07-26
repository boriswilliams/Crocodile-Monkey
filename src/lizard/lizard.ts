import {
  LineBasicMaterial,
  PointsMaterial,
  Scene,
  Vector3,
  type Vector3Like
} from 'three';

import Stats from 'stats.js';

import { Creature } from '../creature';
import type { Controller } from '../controllers';

import { BONES, JOINTS, MASSES, type JointName } from './structure';

const SKIN_THICKNESS = 0.01;
const HEIGHT_PREFERENCE = 0.05;

// Materials

const jointMaterial = new PointsMaterial({ color: 0xee1111, size: 0.05 });
const boneMaterial = new LineBasicMaterial({ color: 0x00ee00 });

// Lizard

export class Lizard extends Creature<JointName, 'footL' | 'footR' | 'handL' | 'handR'> {

  constructor(
    scene: Scene,
    stats: Stats,
    initialPosition: Vector3Like,
    controller: Controller
  ) {
    super(
      scene,
      stats,
      initialPosition,
      JOINTS,
      MASSES,
      BONES,
      SKIN_THICKNESS,
      HEIGHT_PREFERENCE,
      jointMaterial,
      boneMaterial,
      ['footL', 'footR', 'handL', 'handR'],
      {
        'footL': 'hipL',
        'footR': 'hipR',
        'handL': 'shoulderL',
        'handR': 'shoulderR'
      },
      controller
    );
  }

  update(secs: number) {
    super.update(secs);
  }

  getDirection() {
    return new Vector3().subVectors(this.jointPositions.thoracic, this.jointPositions.lumbar).normalize();
  }
}
