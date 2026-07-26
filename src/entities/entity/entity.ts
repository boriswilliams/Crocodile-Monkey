import {
  BufferGeometry,
  LineBasicMaterial,
  LineSegments,
  Points,
  PointsMaterial,
  Scene,
  Vector3,
  type Vector3Like
} from 'three';

import type { ColorKey } from '../types';

import { updateLineGeometry, updateVertexGeometry } from './utils';

const jointMaterial = new PointsMaterial({ color: 0xee1111, size: 0.01 });
const centerMaterial = new PointsMaterial({ color: 0xeeee11, size: 0.15 });

type Line<K extends string> = { from: K, to: K, color?: ColorKey };

export class Entity<JointName extends string> {

  protected masses: Record<JointName, number>;
  private lines: Line<JointName>[];

  private pointGeometry?: BufferGeometry;
  private lineGeometries?: Record<ColorKey, BufferGeometry>;
  private centerGeometry?: BufferGeometry;

  protected totalMass: number;

  protected pointPositions: Record<JointName, Vector3>;
  protected pointVelocities: Record<JointName, Vector3>;

  constructor(
    scene: Scene,
    initialPosition: Vector3Like,
    points: Record<JointName, [number, number, number]>,
    masses: Record<JointName, number>,
    lines: Line<JointName>[],
    render: boolean
  ) {

    this.masses = masses;
    this.lines = lines;

    if (render) {
      this.pointGeometry = new BufferGeometry();
      const jointPoints = new Points(this.pointGeometry, jointMaterial);
      jointPoints.frustumCulled = false;
      scene.add(jointPoints);
      
      this.lineGeometries = {};
      for (const { color } of lines) {
        if (color !== undefined && this.lineGeometries[color] === undefined) {
          this.lineGeometries[color] = new BufferGeometry();
          const lineSegments = new LineSegments(this.lineGeometries[color], new LineBasicMaterial({ color }));
          lineSegments.frustumCulled = false;
          scene.add(lineSegments);
        }
      }

      this.centerGeometry = new BufferGeometry();
      const centerPoints = new Points(this.centerGeometry, centerMaterial);
      centerPoints.frustumCulled = false;
      scene.add(centerPoints);
    }

    this.totalMass = (Object.values(masses) as number[]).reduce((acc: number, mass: number) => acc + mass, 0);

    this.pointPositions = Object.entries(points).reduce((acc, [key, coords]) => {
      const [x, y, z] = coords as [number, number, number];
      acc[key as JointName] = new Vector3(x, y, z).add(initialPosition)
      return acc;
    }, {} as Record<JointName, Vector3>);

    this.pointVelocities = Object.entries(points).reduce((acc, [key]) => {
      acc[key as JointName] = new Vector3(0, 0, 0);
      return acc;
    }, {} as Record<JointName, Vector3>);
  }

  protected centerOfMass(): Vector3Like {
    return Object.entries(this.pointPositions).reduce((acc, [key, pos]) => {
      const mass = this.masses[key as JointName];
      return acc.addScaledVector(pos as Vector3, mass);
    }, new Vector3(0, 0, 0)).divideScalar(this.totalMass);
  }

  protected updateGeometry() {
    if (this.pointGeometry)
      updateVertexGeometry( this.pointGeometry, this.pointPositions);
    if (this.lineGeometries)
      for (const colour in this.lineGeometries) {
        updateLineGeometry(this.lines.filter(({ color }) => colour == color), this.lineGeometries[colour], this.pointPositions);
      }
    if (this.centerGeometry)
      updateVertexGeometry(this.centerGeometry, { center: this.centerOfMass() });
  }

  protected getPointForces(): Record<JointName, Vector3> {
    return Object.keys(this.pointPositions).reduce((acc, key) => {
      acc[key as JointName] = new Vector3(0, 0, 0);
      return acc;
    }, {} as Record<JointName, Vector3>);
  }

  private applyJointForces(jointForces: Record<JointName, Vector3>, secs: number): void {

    for (const joint in this.pointPositions)
      this.pointVelocities[joint as JointName].add(
        jointForces[joint as JointName]
          .divideScalar(this.masses[joint as JointName])
          .multiplyScalar(secs)
      );

    for (const joint in this.pointPositions)
      this.pointPositions[joint as JointName]
        .add(
          new Vector3()
            .copy(this.pointVelocities[joint as JointName])
            .multiplyScalar(secs)
        );

    this.updateGeometry();
  }

  public update(secs: number) {
    this.applyJointForces(this.getPointForces(), secs);
  }
}
