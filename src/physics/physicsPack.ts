import type { AirResistance, Collisions, Constraints, Damping, Gravity } from './forces';

export class PhysicsPack {
  
  airResistance: AirResistance;
  collisions: Collisions;
  constraints: Constraints;
  damping: Damping;
  gravity: Gravity;
  
  constructor(
    airResistance: AirResistance,
    collisions: Collisions,
    constraints: Constraints,
    damping: Damping,
    gravity: Gravity
  ) {
   
    this.airResistance = airResistance;
    this.collisions = collisions;
    this.constraints = constraints;
    this.damping = damping;
    this.gravity = gravity;
  }
}
