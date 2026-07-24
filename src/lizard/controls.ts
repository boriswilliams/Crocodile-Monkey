type Controls = {
  forwards: boolean;
  left:     boolean;
  right:    boolean;
};

export function getControls(): Controls {

  const movement: Controls = {
    forwards: false,
    left:     false,
    right:    false,
  };

  window.addEventListener('keydown', ev => {
    if (ev.key === 'w') movement.forwards = true;
    if (ev.key === 'a') movement.left     = true;
    if (ev.key === 'd') movement.right    = true;
  });

  window.addEventListener('keyup', ev => {
    if (ev.key === 'w') movement.forwards = false;
    if (ev.key === 'a') movement.left     = false;
    if (ev.key === 'd') movement.right    = false;
  });

  return movement;
}
