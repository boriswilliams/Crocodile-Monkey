type Controls = {
  forwards: 0 | 1;
  left:     0 | 1;
  back:     0 | 1;
  right:    0 | 1;
  crouch:   0 | 1;
  jump:     0 | 1;
};

export type Movement = {
  longitudinal: -1 | 0 | 1;
  sideways:     -1 | 0 | 1;
  vertical:     -1 | 0 | 1;
}

export function getControls(): Movement {

  const controls: Controls = {
    forwards: 0,
    left:     0,
    back:     0,
    right:    0,
    crouch:   0,
    jump:     0,
  };

  const movement: Movement = {
    longitudinal: 0,
    sideways:     0,
    vertical:     0,
  }

  function update() {
    movement.longitudinal = controls.forwards - controls.back   as -1 | 0 | 1;
    movement.sideways     = controls.right    - controls.left   as -1 | 0 | 1;
    movement.vertical     = controls.jump     - controls.crouch as -1 | 0 | 1;
  }

  window.addEventListener('keydown', ev => {
    if (ev.key ===       'w') controls.forwards = 1;
    if (ev.key ===       'a') controls.left     = 1;
    if (ev.key ===       's') controls.back     = 1;
    if (ev.key ===       'd') controls.right    = 1;
    if (ev.key === 'Control') controls.crouch   = 1;
    if (ev.key ===       ' ') controls.jump     = 1;
    update();
  });

  window.addEventListener('keyup', ev => {
    if (ev.key ===       'w') controls.forwards = 0;
    if (ev.key ===       'a') controls.left     = 0;
    if (ev.key ===       's') controls.back     = 0;
    if (ev.key ===       'd') controls.right    = 0;
    if (ev.key === 'Control') controls.crouch   = 0;
    if (ev.key ===       ' ') controls.jump     = 0;
    update();
  });

  return movement;
}
