import {
  BufferAttribute,
  BufferGeometry,
  DynamicDrawUsage,
  Vector3,
  type Vector3Like
} from 'three';

export class BaseGeometryCollection {

  private bufferAttribute: BufferAttribute;

  public array: Float32Array;
  public geometry: BufferGeometry;
  public vectors: Vector3[];

  constructor(
    vectors: Vector3Like[],
    position: Vector3Like
  ) {

    this.array = new Float32Array(vectors.length * 3);

    this.bufferAttribute = new BufferAttribute(this.array, 3);
    this.bufferAttribute.setUsage(DynamicDrawUsage); 

    this.geometry = new BufferGeometry();
    this.geometry.setAttribute('position', this.bufferAttribute);

    this.vectors = vectors.map(vector => new Vector3().copy(vector).add(position));
  }

  update(): void {
    this.bufferAttribute.needsUpdate = true;
  }
}
