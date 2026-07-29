import {
  BufferAttribute,
  BufferGeometry,
  DynamicDrawUsage,
  Vector3
} from 'three';

export class GeometryCollection {

  private bufferAttribute: BufferAttribute;

  public array: Float32Array;
  public geometry: BufferGeometry;
  public vectors: Vector3[];

  constructor(vectors: Vector3[], indices: number[]) {

    this.array = new Float32Array(vectors.length * 3);

    this.bufferAttribute = new BufferAttribute(this.array, 3);
    this.bufferAttribute.setUsage(DynamicDrawUsage); 

    this.geometry = new BufferGeometry();
    this.geometry.setAttribute('position', this.bufferAttribute);
    this.geometry.setIndex(indices);

    this.vectors = vectors;
  }

  update(): void {
    this.vectors.forEach((v, i) => {
      this.array[i * 3 + 0] = v.x;
      this.array[i * 3 + 1] = v.y;
      this.array[i * 3 + 2] = v.z;
    });
    this.bufferAttribute.needsUpdate = true;
  }
}
