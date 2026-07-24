export const JOINTS = {
  head:     [ 0,     0.25,  -0.5 ],
  neck:     [ 0,     0.25,  -0.35],

  shoulder: [ 0,     0.25,  -0.3 ],

  elbowL:   [-0.19,  0.18,  -0.2 ],
  elbowR:   [ 0.19,  0.18,  -0.2 ],

  handL:    [-0.14,  0,     -0.25],
  handR:    [ 0.14,  0,     -0.25],

  hip:      [ 0,     0.25,   0.3 ],

  kneeL:    [-0.19,  0.18,   0.2 ],
  kneeR:    [ 0.19,  0.18,   0.2 ],

  footL:    [-0.25,  0,      0.25],
  footR:    [ 0.25,  0,      0.25],

  tail1:    [ 0,     0.25,   0.4 ],
  tail2:    [ 0,     0.25,   0.5 ],
  tail3:    [ 0,     0.25,   0.6 ],
  tail4:    [ 0,     0.25,   0.7 ],
};

export type JointName = keyof typeof JOINTS;

export const MASSES = {
  head:     2,
  neck:     1,

  shoulder: 3,

  elbowL:   1,
  elbowR:   1,

  handL:    1,
  handR:    1,

  hip:      3,

  kneeL:    1,
  kneeR:    1,

  footL:    1,
  footR:    1,

  tail1:    2,
  tail2:    1,
  tail3:    1,
  tail4:    1,
} satisfies Record<JointName, number>;

export const BONES = {
  head:     ['neck'    , ],
  neck:     ['shoulder', ],
  
  shoulder: ['elbowL'  , 'elbowR', 'hip',   ],
  
  elbowL:   ['handL'   , ],
  elbowR:   ['handR'   , ],
  
  handL:    [],
  handR:    [],
  
  hip:      ['kneeL'   , 'kneeR' , 'tail1', ],
  
  kneeL:    ['footL'   , ],
  kneeR:    ['footR'   , ],
  
  footL:    [],
  footR:    [],
  
  tail1:    ['tail2'   , ],
  tail2:    ['tail3'   , ],
  tail3:    ['tail4'   , ],
  tail4:    [],

} satisfies Record<JointName, JointName[]>;
