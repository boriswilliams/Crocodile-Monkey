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

import { applyElasticConstraint, getYNormal } from './utils';

const JOINTS = {
  head:     [ 0,     0.25,  -0.5 ],
  neck:     [ 0,     0.25,  -0.35],

  shoulder: [ 0,     0.25,  -0.3 ],

  elbowL:   [-0.19,  0.18,  -0.2 ],
  elbowR:   [ 0.19,  0.18,  -0.2 ],

  handL:    [-0.14,  0,     -0.25],
  handR:    [ 0.14,  0,     -0.25],

  hip:      [ 0,     0.25,   0.3 ],

  kneeL:    [-0.19,  0.18,   0.2 ],
  kneeR:    [ 0.19,  0.18,   0.2 ],

  footL:    [-0.25,  0,      0.25],
  footR:    [ 0.25,  0,      0.25],

  tail1:    [ 0,     0.25,   0.4 ],
  tail2:    [ 0,     0.25,   0.5 ],
  tail3:    [ 0,     0.25,   0.6 ],
  tail4:    [ 0,     0.25,   0.7 ],
};

type JointName = keyof typeof JOINTS;

const BONES = {
  head:     ['neck'    , ],
  neck:     ['shoulder', ],
  
  shoulder: ['elbowL'  , 'elbowR', 'hip',   ],
  
  elbowL:   ['handL'   , ],
  elbowR:   ['handR'   , ],
  
  handL:    [],
  handR:    [],
  
  hip:      ['kneeL'   , 'kneeR' , 'tail1', ],
  
  kneeL:    ['footL'   , ],
  kneeR:    ['footR'   , ],
  
  footL:    [],
  footR:    [],
  
  tail1:    ['tail2'   , ],
  tail2:    ['tail3'   , ],
  tail3:    ['tail4'   , ],
  tail4:    [],

} satisfies Record<JointName, JointName[]>;

export function createLizard(scene: Scene): () => void {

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

  function update() {

    // Move lead joints

    if (forwards) {
      const direction = new Vector3().subVectors(jointVectors.head, jointVectors.neck).normalize();
      jointVectors.head.addScaledVector(direction, 0.01);
    }

    if (left) {
      const direction = getYNormal(jointVectors.head, jointVectors.neck);
      jointVectors.head.addScaledVector(direction, -0.005);
    }

    if (right) {
      const direction = getYNormal(jointVectors.head, jointVectors.neck);
      jointVectors.head.addScaledVector(direction, 0.005);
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
