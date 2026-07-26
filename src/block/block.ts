import {
  MeshBasicMaterial,
  Scene,
  type Vector3Like
} from 'three';

import { FullBody } from '../fullBody';

import { JOINTS, TRIANGLES, type JointName } from './structure';

const triangleMaterial = new MeshBasicMaterial({ color: 0x00aaff, wireframe: false, side: 1 });

export class Block extends FullBody<JointName> {
  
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
      TRIANGLES,
      0.01,
      triangleMaterial
    )
  }
}
