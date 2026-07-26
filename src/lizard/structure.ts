export const JOINTS = {
  nose:     [ 0,     0.2,    -1.15],

  head:     [ 0,     0.25,   -0.92],
  jawL:     [-0.19,  0.15,   -0.88],
  jawR:     [ 0.19,  0.15,   -0.88],

  clivus:   [ 0,     0.2,    -0.8 ],
  cervical: [ 0,     0.2,    -0.7 ],

  shoulderL:[-0.24,  0.225,  -0.5 ],
  shoulderR:[ 0.24,  0.225,  -0.5 ],

  thoracic: [ 0,     0.25,   -0.3 ],

  elbowL:   [-0.38,  0.15,   -0.3 ],
  elbowR:   [ 0.38,  0.15,   -0.3 ],

  handL:    [-0.32,  0,      -0.5 ],
  handR:    [ 0.32,  0,      -0.5 ],

  ribL:     [-0.25,  0.11,   -0.35],
  ribR:     [ 0.25,  0.11,   -0.35],

  sternumT: [ 0,     0.08,   -0.3 ],

  costalL:  [-0.2,   0.15,    0.1 ],
  costalR:  [ 0.2,   0.15,    0.1 ],

  sternumB: [ 0,     0.09,    0   ],

  lumbar:   [ 0,     0.25,    0.2 ],

  sacrum:   [ 0,     0.24,    0.4 ],

  hipL:     [-0.12,  0.23,    0.55],
  hipR:     [ 0.12,  0.23,    0.55],

  coccyx:   [ 0,     0.15,    0.64],

  kneeL:    [-0.39,  0.18,    0.3 ],
  kneeR:    [ 0.39,  0.18,    0.3 ],

  footL:    [-0.32,  0,       0.5 ],
  footR:    [ 0.32,  0,       0.5 ],

  tail0:    [ 0,     0.21,    0.64],
  tail1:    [ 0,     0.18,    0.8 ],
  tail2:    [ 0,     0.16,    0.94],
  tail3:    [ 0,     0.15,    1.06],
  tail4:    [ 0,     0.15,    1.16],
  tail5:    [ 0,     0.15,    1.24],
  tail6:    [ 0,     0.15,    1.3 ],
  tail7:    [ 0,     0.15,    1.34],
  tail8:    [ 0,     0.15,    1.37],
} satisfies Record<string, [number, number, number]>;

export type JointName = keyof typeof JOINTS;

export const MASSES = {
  nose:     0.3,

  head:     0.1,
  jawL:     0.7,
  jawR:     0.7,

  clivus:   1,
  cervical: 1,

  shoulderL:0.75,
  shoulderR:0.75,

  thoracic: 1,

  elbowL:   1,
  elbowR:   1,

  handL:    2,
  handR:    2,

  ribL:     0.5,
  ribR:     0.5,

  sternumT: 1.1,

  costalL:  0.5,
  costalR:  0.5,

  sternumB: 1.1,

  lumbar:   0.7,

  sacrum:   0.5,

  hipL:     1.1,
  hipR:     1.1,

  coccyx:   0.25,

  kneeL:    1,
  kneeR:    1,

  footL:    2,
  footR:    2,

  tail0:    0.7,
  tail1:    0.7,
  tail2:    0.6,
  tail3:    0.5,
  tail4:    0.4,
  tail5:    0.3,
  tail6:    0.2,
  tail7:    0.1,
  tail8:    0.05,
} satisfies Record<JointName, number>;

export const BONES = {
  nose:     ['clivus', 'head', 'jawL', 'jawR', ],

  head:     ['clivus', ],
  jawL:     ['jawR', ],
  jawR:     [],

  clivus:   ['cervical', ],
  cervical: ['thoracic', 'ribL', 'ribR', 'shoulderL', 'shoulderR', ],
  
  thoracic: ['lumbar'  , 'ribL', 'ribR', 'shoulderL', 'shoulderR', ],

  shoulderL:['elbowL'  , ],
  shoulderR:['elbowR'  , ],
  
  elbowL:   ['handL'   , ],
  elbowR:   ['handR'   , ],
  
  handL:    [],
  handR:    [],

  ribL:     ['sternumT', 'costalL'],
  ribR:     ['sternumT', 'costalR'],

  sternumT: ['sternumB'],

  costalL:  ['sternumB', 'lumbar', 'sacrum'],
  costalR:  ['sternumB', 'lumbar', 'sacrum'],

  sternumB: [],

  lumbar:   ['sacrum'  , ],

  sacrum:   ['tail0'   , 'coccyx'  , 'hipL', 'hipR', ],
  
  hipL:     ['tail0'   , 'kneeL'   , 'hipR', ],
  hipR:     ['tail0'   , 'kneeR'   , ],
  
  coccyx:   ['tail0'   , 'hipL', 'hipR', ],
  
  kneeL:    ['footL'   , ],
  kneeR:    ['footR'   , ],
  
  footL:    [],
  footR:    [],
  
  tail0:    ['tail1'   , ],
  tail1:    ['tail2'   , ],
  tail2:    ['tail3'   , ],
  tail3:    ['tail4'   , ],
  tail4:    ['tail5'   , ],
  tail5:    ['tail6'   , ],
  tail6:    ['tail7'   , ],
  tail7:    ['tail8'   , ],
  tail8:    [],

} satisfies Record<JointName, JointName[]>;

export const FLESH = [
  [ 0,     0.25,   -0.3],
  [ 0,     0.25,    0.2],
  [ 0.2,   0.15,    0.1],
] satisfies [number, number, number][];

export const CONNECTIONS = [
  [1, 2, 'thoracic'],
  [0, 2],
  [0, 1],
] satisfies (number | JointName)[][];

export const TRIANGLES = [
  [0, 2, 1],
] satisfies [number, number, number][];
