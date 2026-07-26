import { BufferGeometry, Float32BufferAttribute, Vector3, type Vector3Like } from 'three';

// Structure

export function calculateLengths<K extends string>(
  relations: Record<K, K[]>,
  positions: Record<K, Vector3>
): Record<K, Partial<Record<K, number>>> {

  return Object.fromEntries(
    Object.entries(relations)
      .map(([joint1, otherJoints]) => {
        const jointDistances = (otherJoints as K[]).reduce((acc, joint2) => {
          acc[joint2] = positions[joint1 as K].distanceTo(positions[joint2]);
          return acc;
        }, {} as Partial<Record<K, number>>);

        return [joint1, jointDistances];
      })
  ) as Record<K, Partial<Record<K, number>>>;
}

export function applyLengthConstraint<K extends string>(
  targetLengths: Record<K, Partial<Record<K, number>>>,
  positions: Record<K, Vector3>,
  stiffness: number,
  forces: Record<K, Vector3>
): void {

  for (const joint1 in targetLengths) {
    for (const joint2 in targetLengths[joint1]) {
      
      const targetDistance = targetLengths[joint1 as K][joint2 as unknown as K]!;

      const currentDisplacement = new Vector3().subVectors(
        positions[joint1],
        positions[joint2 as unknown as K]
      );
      
      const targetDisplacement = new Vector3()
        .copy(currentDisplacement)
        .normalize()
        .multiplyScalar(targetDistance);

      const forceVector = new Vector3()
        .subVectors(currentDisplacement, targetDisplacement)
        .divideScalar(targetDistance)
        .multiplyScalar(stiffness);

      forces[joint2 as unknown as K].add(forceVector);
      forces[joint1].sub(forceVector);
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
  vertexVectors: Record<K, Vector3Like>
): void {
  
  updateGeometry(
    vertexGeometry,
    Object.values<Vector3Like>(vertexVectors).flatMap(vertex => [vertex.x, vertex.y, vertex.z]),
    3
  );
}

export function updateLineGeometry<K extends string>(
  lines: Record<K, K[]>,
  lineGeometry: BufferGeometry,
  jointVectors: Record<K, Vector3>
) {

  const linePositions: number[] = Object.entries(lines).flatMap(([joint1Name, otherJoints]) => {

    const joint1 = jointVectors[joint1Name as K];
    
    return (otherJoints as K[]).flatMap((joint2Name) => {
      const joint2 = jointVectors[joint2Name];
      
      return [
        joint1.x, joint1.y, joint1.z,
        joint2.x, joint2.y, joint2.z
      ];
    });
  });

  updateGeometry(lineGeometry, linePositions, 3);
}
