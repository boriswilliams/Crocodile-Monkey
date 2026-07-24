import { BufferGeometry, Float32BufferAttribute, Vector3 } from 'three';

import type { JointName } from './structure';

// Structure

export function calculateLengths(
  relations: Record<JointName, JointName[]>,
  positions: Record<JointName, Vector3>
): Record<JointName, Partial<Record<JointName, number>>> {

  return Object.fromEntries(
    Object.entries(relations)
      .map(([parent, children]) => {
        const childDistances = children.reduce((acc, child) => {
          const parentKey = parent as JointName;
          const childKey = child as JointName;
          acc[childKey] = positions[parentKey].distanceTo(positions[childKey]);
          return acc;
        }, {} as Partial<Record<JointName, number>>);

        return [parent, childDistances];
      })
  ) as Record<JointName, Partial<Record<JointName, number>>>;
}

export function applyLengthConstraint(
  targetLengths: Record<JointName, Partial<Record<JointName, number>>>,
  positions: Record<JointName, Vector3>,
  stiffness: number,
  forces: Record<JointName, Vector3>
): void {

  for (const lead in targetLengths) {
    for (const draw in targetLengths[lead as JointName]) {
      
      const stretchVector = new Vector3().subVectors(
        positions[lead as JointName],
        positions[draw as JointName]
      );
      
      const lengthVector = new Vector3()
        .copy(stretchVector)
        .normalize()
        .multiplyScalar(targetLengths[lead as JointName][draw as JointName]!);
      
      const diffVector = new Vector3().subVectors(stretchVector, lengthVector);

      const forceVector = diffVector.divideScalar(targetLengths[lead as JointName][draw as JointName]!).multiplyScalar(stiffness);

      forces[draw as JointName].add(forceVector);
      forces[lead as JointName].sub(forceVector);
    }
  }
}

// Geometry

export function updateGeometry(
  geometry: BufferGeometry,
  positions: number[],
  updateSize: number
): void {

  geometry.setAttribute('position', new Float32BufferAttribute(positions, updateSize));
  geometry.attributes.position.needsUpdate = true;
}

export function updateVertexGeometry<K extends string>(
  vertexGeometry: BufferGeometry,
  vertexVectors: Record<K, Vector3>
): void {
  
  const vertexPositions: number[] = Object.keys(vertexVectors).flatMap(key => {

    const vertex = vertexVectors[key as K];
    return [vertex.x, vertex.y, vertex.z];
  });

  updateGeometry(vertexGeometry, vertexPositions, 3);
}

export function updateLineGeometry<K extends string>(
  lines: Record<K, K[]>,
  lineGeometry: BufferGeometry,
  jointVectors: Record<K, Vector3>
) {

  const linePositions: number[] = Object.entries(lines).flatMap(([parent, children]) => {

    const lead = jointVectors[parent as K];
    
    return (children as K[]).flatMap((child) => {
      const draw = jointVectors[child];
      
      return [
        lead.x, lead.y, lead.z,
        draw.x, draw.y, draw.z
      ];
    });
  });

  updateGeometry(lineGeometry, linePositions, 3);
}
