export type Movement = {
  longitudinal: -1 | 0 | 1;
  sideways:     -1 | 0 | 1;
  vertical:     -1 | 0 | 1;
}

export interface Controller {
  movement: Movement;
}
