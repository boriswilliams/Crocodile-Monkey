import { BufferGeometry, Float32BufferAttribute, Vector3, type Vector3Like } from 'three';

function updateGeometry(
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
