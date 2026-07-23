import {
  BufferGeometry,
  Float32BufferAttribute,
  LineBasicMaterial,
  LineSegments,
  Points,
  PointsMaterial,
  Scene,
  Vector3
} from 'three';

import { BONES, JOINTS, type JointName } from './structure';
import { applyElasticConstraint, getYNormal } from './utils';

export function createLizard(scene: Scene): (secs: number) => void {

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

  // Add joints to scene

  const jointGeometry = new BufferGeometry();
  const jointMaterial = new PointsMaterial({ color: 0xff0000, size: 0.05 });
  const jointPoints = new Points(jointGeometry, jointMaterial);
  scene.add(jointPoints);

  // Add bones to scene

  const boneGeometry = new BufferGeometry();
  const boneMaterial = new LineBasicMaterial({ color: 0x00ff00 });
  const boneLines = new LineSegments(boneGeometry, boneMaterial);
  scene.add(boneLines);

  // Movement

  let forwards = false;
  let left     = false;
  let right    = false;

  window.addEventListener('keydown', ev => {
    if (ev.key === 'w') forwards = true;
    if (ev.key === 'a') left = true;
    if (ev.key === 'd') right = true;
  });

  window.addEventListener('keyup', ev => {
    if (ev.key === 'w') forwards = false;
    if (ev.key === 'a') left = false;
    if (ev.key === 'd') right = false;
  });

  // Render points

  function update(secs: number) {

    // Move lead joints

    if (forwards) {
      const direction = new Vector3().subVectors(jointVectors.head, jointVectors.neck).normalize();
      jointVectors.head.addScaledVector(direction, 1 * secs);
    }

    if (left) {
      const direction = getYNormal(jointVectors.head, jointVectors.neck);
      jointVectors.head.addScaledVector(direction, -0.4 * secs);
    }

    if (right) {
      const direction = getYNormal(jointVectors.head, jointVectors.neck);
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

    // Build joint positions to render

    const jointPositions: number[] = Object.keys(jointVectors).flatMap(key => {
      const joint = jointVectors[key as JointName];
      return [joint.x, joint.y, joint.z];
    });

    jointGeometry.setAttribute('position', new Float32BufferAttribute(jointPositions, 3));
    jointGeometry.attributes.position.needsUpdate = true;

    // Build bone positions to render

    const bonePositions: number[] = Object.entries(BONES).flatMap(([parent, children]) => {
      const lead = jointVectors[parent as JointName];
      
      return children.flatMap((child) => {
        const draw = jointVectors[child as JointName];
        
        return [
          lead.x, lead.y, lead.z,
          draw.x, draw.y, draw.z
        ];
      });
    });

    boneGeometry.setAttribute('position', new Float32BufferAttribute(bonePositions, 3));
    boneGeometry.attributes.position.needsUpdate = true;
  }

  return update;
}
