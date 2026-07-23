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

export function createLizard(scene: Scene): () => void {

  // Joints

  const joints = {
    head:     new Vector3( 0,     0.25,  -0.5 ),
    neck:     new Vector3( 0,     0.25,  -0.35),

    shoulder: new Vector3( 0,     0.25,  -0.3 ),

    elbowL:   new Vector3(-0.19,  0.18,  -0.2 ),
    elbowR:   new Vector3( 0.19,  0.18,  -0.2 ),

    handL:    new Vector3(-0.14,  0,     -0.25),
    handR:    new Vector3( 0.14,  0,     -0.25),

    hip:      new Vector3( 0,     0.25,   0.3 ),

    kneeL:    new Vector3(-0.19,  0.18,   0.2 ),
    kneeR:    new Vector3( 0.19,  0.18,   0.2 ),

    footL:    new Vector3(-0.25,  0,      0.25),
    footR:    new Vector3( 0.25,  0,      0.25),

    tail1:    new Vector3( 0,     0.25,   0.4 ),
    tail2:    new Vector3( 0,     0.25,   0.5 ),
    tail3:    new Vector3( 0,     0.25,   0.6 ),
    tail4:    new Vector3( 0,     0.25,   0.7 ),
  };

  type JointName = keyof typeof joints;

  // Constraints

  const constraints = {
    head: {
      neck: joints.head.distanceTo(joints.neck),
    },
    neck: {
      shoulder: joints.neck.distanceTo(joints.shoulder),
    },
    shoulder: {
      elbowL: joints.shoulder.distanceTo(joints.elbowL),
      elbowR: joints.shoulder.distanceTo(joints.elbowR),
      hip: joints.shoulder.distanceTo(joints.hip),
    },
    elbowL: {
      handL: joints.elbowL.distanceTo(joints.handL),
    },
    elbowR: {
      handR: joints.elbowR.distanceTo(joints.handR),
    },
    hip: {
      kneeL: joints.hip.distanceTo(joints.kneeL),
      kneeR: joints.hip.distanceTo(joints.kneeR),
      tail1: joints.hip.distanceTo(joints.tail1),
    },
    kneeL: {
      footL: joints.kneeL.distanceTo(joints.footL),
    },
    kneeR: {
      footR: joints.kneeR.distanceTo(joints.footR),
    },
    tail1: {
      tail2: joints.tail1.distanceTo(joints.tail2),
    },
    tail2: {
      tail3: joints.tail2.distanceTo(joints.tail3),
    },
    tail3: {
      tail4: joints.tail3.distanceTo(joints.tail4),
    },
  } satisfies Partial<Record<JointName, Partial<Record<JointName, number>>>>;

  type LeadJoint = keyof typeof constraints;
  type DrawJoint<L extends LeadJoint> = keyof (typeof constraints)[L];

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

  // Rerender points

  function update() {

    // Move lead joints

    if (forwards) {
      const direction = new Vector3().subVectors(joints.head, joints.neck).normalize();
      joints.head.addScaledVector(direction, 0.01);
    }

    if (left) {
      const direction = getYNormal(joints.head, joints.neck);
      joints.head.addScaledVector(direction, -0.005);
    }

    if (right) {
      const direction = getYNormal(joints.head, joints.neck);
      joints.head.addScaledVector(direction, 0.005);
    }

    // Apply constraints

    for (const lead in constraints) {
      for (const draw in constraints[lead as LeadJoint]) {
        applyElasticConstraint(
          joints[lead as LeadJoint],
          joints[draw as DrawJoint<LeadJoint>],
          constraints[lead as LeadJoint][draw as DrawJoint<LeadJoint>]
        );
      }
    }

    // Build joint positions to render

    const jointPositions = [
      joints.head.x,     joints.head.y,     joints.head.z,
      joints.neck.x,     joints.neck.y,     joints.neck.z,

      joints.shoulder.x, joints.shoulder.y, joints.shoulder.z,

      joints.elbowL.x,   joints.elbowL.y,   joints.elbowL.z,
      joints.elbowR.x,   joints.elbowR.y,   joints.elbowR.z,

      joints.handL.x,    joints.handL.y,    joints.handL.z,
      joints.handR.x,    joints.handR.y,    joints.handR.z,
      
      joints.hip.x,      joints.hip.y,      joints.hip.z,

      joints.kneeL.x,    joints.kneeL.y,    joints.kneeL.z,
      joints.kneeR.x,    joints.kneeR.y,    joints.kneeR.z,

      joints.footL.x,    joints.footL.y,    joints.footL.z,
      joints.footR.x,    joints.footR.y,    joints.footR.z,
      
      joints.tail1.x,    joints.tail1.y,    joints.tail1.z,
      joints.tail2.x,    joints.tail2.y,    joints.tail2.z,
      joints.tail3.x,    joints.tail3.y,    joints.tail3.z,
      joints.tail4.x,    joints.tail4.y,    joints.tail4.z,
    ];

    jointGeometry.setAttribute('position', new Float32BufferAttribute(jointPositions, 3));
    jointGeometry.attributes.position.needsUpdate = true;

    // Build bone positions to render

    const bonePositions = [
      // Spine line chain
      joints.head.x, joints.head.y, joints.head.z,             joints.neck.x, joints.neck.y, joints.neck.z,
      joints.neck.x, joints.neck.y, joints.neck.z,             joints.shoulder.x, joints.shoulder.y, joints.shoulder.z,
      joints.shoulder.x, joints.shoulder.y, joints.shoulder.z, joints.hip.x, joints.hip.y, joints.hip.z,
      joints.hip.x, joints.hip.y, joints.hip.z,                joints.tail1.x, joints.tail1.y, joints.tail1.z,
      joints.tail1.x, joints.tail1.y, joints.tail1.z,          joints.tail2.x, joints.tail2.y, joints.tail2.z,
      joints.tail2.x, joints.tail2.y, joints.tail2.z,          joints.tail3.x, joints.tail3.y, joints.tail3.z,
      joints.tail3.x, joints.tail3.y, joints.tail3.z,          joints.tail4.x, joints.tail4.y, joints.tail4.z,

      // Elbows attached to shoulder
      joints.shoulder.x, joints.shoulder.y, joints.shoulder.z, joints.elbowL.x, joints.elbowL.y, joints.elbowL.z,
      joints.shoulder.x, joints.shoulder.y, joints.shoulder.z, joints.elbowR.x, joints.elbowR.y, joints.elbowR.z,

      // Hands attached to elbows
      joints.elbowL.x, joints.elbowL.y, joints.elbowL.z,       joints.handL.x, joints.handL.y, joints.handL.z,
      joints.elbowR.x, joints.elbowR.y, joints.elbowR.z,       joints.handR.x, joints.handR.y, joints.handR.z,

      // Knees attached to hip
      joints.hip.x, joints.hip.y, joints.hip.z,                joints.kneeL.x, joints.kneeL.y, joints.kneeL.z,
      joints.hip.x, joints.hip.y, joints.hip.z,                joints.kneeR.x, joints.kneeR.y, joints.kneeR.z,

      // Feet attached to knees
      joints.footL.x, joints.footL.y, joints.footL.z,          joints.kneeL.x, joints.kneeL.y, joints.kneeL.z,
      joints.footR.x, joints.footR.y, joints.footR.z,          joints.kneeR.x, joints.kneeR.y, joints.kneeR.z,
    ];

    boneGeometry.setAttribute('position', new Float32BufferAttribute(bonePositions, 3));
    boneGeometry.attributes.position.needsUpdate = true;
  }

  return update;
}
