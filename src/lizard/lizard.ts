import {
  BufferGeometry,
  LineBasicMaterial,
  LineSegments,
  Points,
  PointsMaterial,
  Scene,
  Vector3
} from 'three';

import { applyElasticConstraint, calcUnit, calcYNormal } from '../vectors/utils';

import { getControls } from './controls';
import { BONES, JOINTS, type JointName } from './structure';
import { updateBones, updateJoints } from './utils';

// Materials

const jointMaterial = new PointsMaterial({ color: 0xff0000, size: 0.05 });
const boneMaterial = new LineBasicMaterial({ color: 0x00ff00 });

// Lizard

export function createLizard(scene: Scene): (secs: number) => void {

  //==========//
  //  Static  //
  //==========//

  // Add joints to scene

  const jointGeometry = new BufferGeometry();
  const jointPoints = new Points(jointGeometry, jointMaterial);
  scene.add(jointPoints);

  // Add bones to scene

  const boneGeometry = new BufferGeometry();
  const boneLines = new LineSegments(boneGeometry, boneMaterial);
  scene.add(boneLines);

  //===========//
  //  Dynamic  //
  //===========//

  // Joints

  const jointVectors = Object.entries(JOINTS).reduce((acc, [key, [x, y, z]]) => {
    acc[key as keyof typeof JOINTS] = new Vector3(x, y, z);
    return acc;
  }, {} as Record<JointName, Vector3>);

  // Constraints

  const distConstraints = Object.fromEntries(
    Object.entries(BONES)
      .map(([parent, children]) => {
        const childDistances = children.reduce((acc, child) => {
          const parentKey = parent as JointName;
          const childKey = child as JointName;
          acc[childKey] = jointVectors[parentKey].distanceTo(jointVectors[childKey]);
          return acc;
        }, {} as Partial<Record<JointName, number>>);

        return [parent, childDistances];
      })
  ) as Record<JointName, Partial<Record<JointName, number>>>;

  // Controls

  const controls = getControls();

  //==========//
  //  Update  //
  //==========//

  function update(secs: number) {

    // Move lead joints

    if (controls.forwards) {
      const direction = calcUnit(jointVectors.head, jointVectors.neck);
      jointVectors.head.addScaledVector(direction, 1 * secs);
    }

    if (controls.left) {
      const direction = calcYNormal(jointVectors.head, jointVectors.neck);
      jointVectors.head.addScaledVector(direction, -0.4 * secs);
    }

    if (controls.right) {
      const direction = calcYNormal(jointVectors.head, jointVectors.neck);
      jointVectors.head.addScaledVector(direction, 0.4 * secs);
    }

    // Apply constraints

    for (const lead in distConstraints) {
      for (const draw in distConstraints[lead as JointName]) {
        applyElasticConstraint(
          jointVectors[lead as JointName],
          jointVectors[draw as JointName],
          distConstraints[lead as JointName][draw as JointName]!
        );
      }
    }

    // Update geometry

    updateJoints(jointGeometry, jointVectors);
    updateBones(BONES, boneGeometry, jointVectors);
  }

  return update;
}
