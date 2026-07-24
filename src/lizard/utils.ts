import { BufferGeometry, Float32BufferAttribute, Vector3 } from 'three';

export function updateGeometry(
  geometry: BufferGeometry,
  positions: number[],
  updateSize: number
): void {

  geometry.setAttribute('position', new Float32BufferAttribute(positions, updateSize));
  geometry.attributes.position.needsUpdate = true;
}

export function updateJoints<K extends string>(
  jointGeometry: BufferGeometry,
  jointVectors: Record<K, Vector3>
): void {
  
  const jointPositions: number[] = Object.keys(jointVectors).flatMap(key => {

    const joint = jointVectors[key as K];
    return [joint.x, joint.y, joint.z];
  });

  updateGeometry(jointGeometry, jointPositions, 3);
}

export function updateBones<K extends string>(
  bones: Record<K, K[]>,
  boneGeometry: BufferGeometry,
  jointVectors: Record<K, Vector3>
) {

  const bonePositions: number[] = Object.entries(bones).flatMap(([parent, children]) => {

    const lead = jointVectors[parent as K];
    
    return (children as K[]).flatMap((child) => {
      const draw = jointVectors[child];
      
      return [
        lead.x, lead.y, lead.z,
        draw.x, draw.y, draw.z
      ];
    });
  });

  updateGeometry(boneGeometry, bonePositions, 3);
}
