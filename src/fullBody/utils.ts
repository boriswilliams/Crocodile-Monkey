import { BufferGeometry, Float32BufferAttribute, Vector3 } from 'three';

export function updateTriangleGeometry<K extends string>(
  triangles: [K, K, K][],
  triangleGeometry: BufferGeometry,
  jointVectors: Record<K, Vector3>
): void {

  // Map every triangle tuple to a flat array of X, Y, Z vertex coordinates
  const positions: number[] = triangles.flatMap(([j1, j2, j3]) => {
    const v1 = jointVectors[j1];
    const v2 = jointVectors[j2];
    const v3 = jointVectors[j3];

    return [
      v1.x, v1.y, v1.z,
      v2.x, v2.y, v2.z,
      v3.x, v3.y, v3.z
    ];
  });

  // Upload to GPU
  triangleGeometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  
  // Recompute normals dynamically so lighting/shading updates correctly
  triangleGeometry.computeVertexNormals();
  triangleGeometry.attributes.position.needsUpdate = true;
}
