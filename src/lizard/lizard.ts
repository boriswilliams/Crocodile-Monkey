import {
  Scene,
  Vector3,
  type Vector3Like
} from 'three';

import Stats from 'stats.js';

import { ActiveCreature } from '../creatures';
import type { Controller } from '../controllers';

import { BONES, CONNECTIONS, FLESH, JOINTS, MASSES, TRIANGLES, type JointName } from './structure';

const SKIN_THICKNESS = 0.01;
const HEIGHT_PREFERENCE = 0.05;

const jointPairs = {
  'footL': 'hipL',
  'footR': 'hipR',
  'handL': 'shoulderL',
  'handR': 'shoulderR'
} as const;

export class Lizard extends ActiveCreature<JointName, keyof typeof jointPairs> {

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
      FLESH,
      CONNECTIONS,
      TRIANGLES,
      HEIGHT_PREFERENCE,
      jointPairs,
      0x006000,
      controller
    );
  }

  protected getDirection() {
    return new Vector3().subVectors(this.pointPositions.thoracic, this.pointPositions.lumbar).normalize();
  }
}
