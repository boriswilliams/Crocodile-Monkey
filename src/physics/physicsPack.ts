import type { AirResistance, Collisions, Gravity } from "./forces";

export class PhysicsPack {
  
  airResistance: AirResistance;
  collisions: Collisions;
  gravity: Gravity;
  
  constructor(
    airResistance: AirResistance,
    collisions: Collisions,
    gravity: Gravity
  ) {
   
    this.airResistance = airResistance;
    this.collisions = collisions;
    this.gravity = gravity;
  }
}
