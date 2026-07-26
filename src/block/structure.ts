import type { TriangleConfig } from '../entities/body';

export const JOINTS = {
  a: [0, 0, 0],
  b: [0, 0, 1],
  c: [0, 1, 0],
  d: [0, 1, 1],
  e: [1, 0, 0],
  f: [1, 0, 1],
  g: [1, 1, 0],
  h: [1, 1, 1]
} satisfies Record<string, [number, number, number]>;

export type JointName = keyof typeof JOINTS;

export const TRIANGLES: TriangleConfig<JointName>[] = [
  ['b', 'a', 'c'],
  ['a', 'b', 'e'],
  ['c', 'a', 'e'],
  ['b', 'c', 'd'],
  ['b', 'd', 'f'],
  ['e', 'b', 'f'],
  ['d', 'c', 'g'],
  ['c', 'e', 'g'],
  ['f', 'd', 'h'],
  ['d', 'g', 'h'],
  ['e', 'f', 'g'],
  ['g', 'f', 'h']
];
