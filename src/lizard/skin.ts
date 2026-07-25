import type { Vector3Like } from 'three';

import { BONES, JOINTS, type JointName } from './structure';

/**
 * Checks if a 3D coordinate is within a threshold distance of any bone line segment.
 * @param {[number, number, number]} point - The [x, y, z] coordinate to test.
 * @param {number} threshold - The maximum allowed distance to a bone.
 * @returns {boolean} True if the point is close to any bone.
 */
export function isCloseToAnyBone(point: Vector3Like, threshold: number) {
  const { x: px, y: py, z: pz } = point;
  const thresholdSq = threshold * threshold; // Use squared distances to avoid slow Math.sqrt calls

  // Iterate through each parent joint in the BONES definition
  for (const [parentName, children] of Object.entries(BONES)) {
    const parentJoint = JOINTS[parentName as JointName];
    if (!parentJoint) continue;

    const [ax, ay, az] = parentJoint;

    // Check lines to all connected child joints
    for (const childName of children) {
      const childJoint = JOINTS[childName];
      if (!childJoint) continue;

      const [bx, by, bz] = childJoint;

      // Vector AB (bone direction and length)
      const abx = bx - ax;
      const aby = by - ay;
      const abz = bz - az;

      // Vector AP (from start joint to our test point)
      const apx = px - ax;
      const apy = py - ay;
      const apz = pz - az;

      // Project point P onto line segment AB to find the closest point
      const abLenSq = abx * abx + aby * aby + abz * abz;
      
      // Handle edge case where parent and child joints are at the exact same position
      let t = abLenSq === 0 ? 0 : (apx * abx + apy * aby + apz * abz) / abLenSq;
      
      // Clamp t to the range [0, 1] so it stays bounded within the line segment
      t = Math.max(0, Math.min(1, t));

      // Calculate the closest point on the segment
      const closestX = ax + t * abx;
      const closestY = ay + t * aby;
      const closestZ = az + t * abz;

      // Calculate squared distance from point to closest point on segment
      const dx = px - closestX;
      const dy = py - closestY;
      const dz = pz - closestZ;
      const distSq = dx * dx + dy * dy + dz * dz;

      // Short-circuit immediately if it's close enough
      if (distSq <= thresholdSq) {
        return true;
      }
    }
  }

  return false;
}
