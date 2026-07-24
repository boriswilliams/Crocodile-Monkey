export const JOINTS = {
  head:     [ 0,     0.2 ,   -1   ],

  cervical: [ 0,     0.2 ,   -0.7 ],

  shoulderL:[-0.24,  0.225,  -0.5 ],
  shoulderR:[ 0.24,  0.225,  -0.5 ],

  thoracic: [ 0,     0.25,   -0.3 ],

  elbowL:   [-0.38,  0.15,   -0.3 ],
  elbowR:   [ 0.38,  0.15,   -0.3 ],

  handL:    [-0.28,  0,      -0.5 ],
  handR:    [ 0.28,  0,      -0.5 ],

  lumbar:   [ 0,     0.25,    0.2 ],

  sacrum:   [ 0,     0.25,    0.4 ],

  hipL:     [-0.12,  0.25,    0.6 ],
  hipR:     [ 0.12,  0.25,    0.6 ],

  coccyx:   [ 0,     0.25,    0.64],

  kneeL:    [-0.42,  0.18,    0.3 ],
  kneeR:    [ 0.42,  0.18,    0.3 ],

  footL:    [-0.28,  0,       0.5 ],
  footR:    [ 0.28,  0,       0.5 ],

  tail1:    [ 0,     0.25,    0.8 ],
  tail2:    [ 0,     0.25,    1   ],
  tail3:    [ 0,     0.25,    1.2 ],
  tail4:    [ 0,     0.25,    1.4 ],
} satisfies Record<string, [number, number, number]>;

export type JointName = keyof typeof JOINTS;

export const MASSES = {
  head:     2,
  cervical: 1,

  shoulderL:1,
  shoulderR:1,

  thoracic: 1.5,

  elbowL:   1,
  elbowR:   1,

  handL:    1,
  handR:    1,

  lumbar:   1,

  sacrum:   0.5,

  hipL:     1.5,
  hipR:     1.5,

  coccyx:   0.25,

  kneeL:    1,
  kneeR:    1,

  footL:    1,
  footR:    1,

  tail1:    1,
  tail2:    1,
  tail3:    1,
  tail4:    1,
} satisfies Record<JointName, number>;

export const BONES = {
  head:     ['cervical', ],

  cervical: ['thoracic', 'shoulderL', 'shoulderR', ],
  
  thoracic: ['lumbar'  , 'shoulderL', 'shoulderR', ],

  shoulderL:['elbowL'  , ],
  shoulderR:['elbowR'  , ],
  
  elbowL:   ['handL'   , ],
  elbowR:   ['handR'   , ],
  
  handL:    [],
  handR:    [],

  lumbar:   ['sacrum'  , ],

  sacrum:   ['coccyx'  , 'hipL'    , 'hipR',       ],
  
  hipL:     ['kneeL'   , 'hipR'    , ],
  hipR:     ['kneeR'   , ],
  
  coccyx:   ['tail1'   , 'hipL'    , 'hipR',       ],
  
  kneeL:    ['footL'   , ],
  kneeR:    ['footR'   , ],
  
  footL:    [],
  footR:    [],
  
  tail1:    ['tail2'   , ],
  tail2:    ['tail3'   , ],
  tail3:    ['tail4'   , ],
  tail4:    [],

} satisfies Record<JointName, JointName[]>;

export const MUSCLES = {
  head:     ['thoracic', ],

  cervical: ['lumbar'  , 'elbowL'   , 'elbowR'   , ],
  
  thoracic: ['sacrum'  , 'elbowL'   , 'elbowR'   , ],

  shoulderL:['handL'   , 'shoulderR', ],
  shoulderR:['handR'   , ],
  
  elbowL:   [],
  elbowR:   [],
  
  handL:    [],
  handR:    [],

  lumbar:   ['coccyx'  , ],

  sacrum:   ['tail1'   , 'kneeL'   ,  'kneeR'    , ],
  
  hipL:     ['footL'   , ],
  hipR:     ['footR'   , ],
  
  coccyx:   ['tail2'   , 'kneeL'   ,  'kneeR'    , ],
  
  kneeL:    [],
  kneeR:    [],
  
  footL:    [],
  footR:    [],
  
  tail1:    ['tail3'   , ],
  tail2:    ['tail4'   , ],
  tail3:    [],
  tail4:    [],

} satisfies Record<JointName, JointName[]>;

export const ALIGNERS = {
  head:     ['elbowL', 'elbowR', ],

  cervical: ['handL' , 'handR' , ],
  
  thoracic: ['handL' , 'handR' , 'footL', 'footR', ],

  shoulderL:[],
  shoulderR:[],
  
  elbowL:   ['elbowR', ],
  elbowR:   [],
  
  handL:    ['handR' , ],
  handR:    [],

  lumbar:   ['elbowL', 'elbowR', 'kneeL', 'kneeR', ],

  sacrum:   ['footL' , 'footR' , 'handL', 'handR', ],
  
  hipL:     [],
  hipR:     [],
  
  coccyx:   ['footL' , 'footR' , ],
  
  kneeL:    ['kneeR' , ],
  kneeR:    [],
  
  footL:    ['footR' , ],
  footR:    [],
  
  tail1:    ['kneeL' , 'kneeR' , ],
  tail2:    [],
  tail3:    [],
  tail4:    [],

} satisfies Record<JointName, JointName[]>;

