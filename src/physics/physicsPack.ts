import type { AirResistance, Collisions, Constraints, Gravity } from "./forces";

export class PhysicsPack {
  
  airResistance: AirResistance;
  collisions: Collisions;
  constraints: Constraints;
  gravity: Gravity;
  
  constructor(
    airResistance: AirResistance,
    collisions: Collisions,
    constraints: Constraints,
    gravity: Gravity
  ) {
   
    this.airResistance = airResistance;
    this.collisions = collisions;
    this.constraints = constraints;
    this.gravity = gravity;
  }
}
