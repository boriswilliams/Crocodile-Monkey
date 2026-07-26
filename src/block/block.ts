import {
  LineBasicMaterial,
  PointsMaterial,
  Scene,
  type Vector3Like
} from 'three';

import { FrameBody } from '../frameBody';

export const JOINTS = {
  a: [0, 0, 0],
  b: [0, 0, 1],
  c: [0, 1, 0],
  d: [0, 1, 1],
  e: [1, 0, 0],
  f: [1, 0, 1],
  g: [1, 1, 0],
  h: [1, 1, 1],
} satisfies Record<string, [number, number, number]>;

export type JointName = keyof typeof JOINTS;

const jointMaterial = new PointsMaterial({ color: 0xee1111, size: 0.05 });
const boneMaterial = new LineBasicMaterial({ color: 0x00ee00 });

export class Block extends FrameBody<JointName> {
  
  constructor(
    scene: Scene,
    initialPosition: Vector3Like,
    size: number,
    mass: number
  ) {

    const joints = Object.entries(JOINTS).reduce((acc, [joint, coords]) => {
      acc[joint as JointName] = coords.map(val => val * size) as [number, number, number];
      return acc;
    }, {} as Record<JointName, [number, number, number]>);

    const masses = Object.keys(JOINTS).reduce((acc, joint) => {
      acc[joint as JointName] = mass/8;
      return acc;
    }, {} as Record<JointName, number>);

    const bones = Object.keys(JOINTS).reduce((acc, joint) => {
      acc[joint as JointName] = Object.keys(JOINTS).filter(other => other != joint) as JointName[];
      return acc;
    }, {} as Record<JointName, JointName[]>);

    super(
      scene,
      initialPosition,
      joints,
      masses,
      bones,
      0.01,
      jointMaterial,
      boneMaterial
    )
  }
}
