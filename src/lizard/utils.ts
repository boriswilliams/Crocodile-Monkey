import { BufferGeometry, Float32BufferAttribute } from 'three';

export function updateGeometry(
  geometry: BufferGeometry,
  positions: number[],
  updateSize: number
): void {

  geometry.setAttribute('position', new Float32BufferAttribute(positions, updateSize));
  geometry.attributes.position.needsUpdate = true;
}
