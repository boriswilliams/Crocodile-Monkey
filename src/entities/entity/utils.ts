import {
  BufferGeometry,
  Float32BufferAttribute,
  Vector3,
  type Vector3Like
} from 'three';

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

type Line<K extends string> = { from: K, to: K };

export function updateLineGeometry<K extends string>(
  lines: Line<K>[],
  lineGeometry: BufferGeometry,
  jointVectors: Record<K, Vector3>
) {

  const linePositions: number[] = [];

  for (const { from, to } of lines) {
    const a = jointVectors[from];
    const b = jointVectors[to];
    linePositions.push(
      a.x, a.y, a.z,
      b.x, b.y, b.z
    );
  }

  updateGeometry(lineGeometry, linePositions, 3);
}
