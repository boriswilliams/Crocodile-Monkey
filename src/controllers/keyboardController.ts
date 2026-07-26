import type { Controller, Movement } from './controller';

type Controls = {
  forwards: 0 | 1;
  left:     0 | 1;
  back:     0 | 1;
  right:    0 | 1;
  crouch:   0 | 1;
  jump:     0 | 1;
};

export class KeyboardController implements Controller {
  
  private controls: Controls;
  public movement: Movement;
  
  constructor() {
    this.controls = {
      forwards: 0,
      left:     0,
      back:     0,
      right:    0,
      crouch:   0,
      jump:     0,
    };

    this.movement = {
      longitudinal: 0,
      sideways:     0,
      vertical:     0,
    }

    window.addEventListener('keydown', ev => {
      if (ev.key ===       'w') this.controls.forwards = 1;
      if (ev.key ===       'a') this.controls.left     = 1;
      if (ev.key ===       's') this.controls.back     = 1;
      if (ev.key ===       'd') this.controls.right    = 1;
      if (ev.key === 'Control') this.controls.crouch   = 1;
      if (ev.key ===       ' ') this.controls.jump     = 1;
      this.update();
    });

    window.addEventListener('keyup', ev => {
      if (ev.key ===       'w') this.controls.forwards = 0;
      if (ev.key ===       'a') this.controls.left     = 0;
      if (ev.key ===       's') this.controls.back     = 0;
      if (ev.key ===       'd') this.controls.right    = 0;
      if (ev.key === 'Control') this.controls.crouch   = 0;
      if (ev.key ===       ' ') this.controls.jump     = 0;
      this.update();
    });
  }

  public update() {
    this.movement.longitudinal = this.controls.forwards - this.controls.back   as -1 | 0 | 1;
    this.movement.sideways     = this.controls.right    - this.controls.left   as -1 | 0 | 1;
    this.movement.vertical     = this.controls.jump     - this.controls.crouch as -1 | 0 | 1;
  }
}
