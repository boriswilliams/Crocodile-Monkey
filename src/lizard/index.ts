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



export function createLizard(scene: Scene): () => void {

  // Setup joints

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

  // Rerender points

  function update() {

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
