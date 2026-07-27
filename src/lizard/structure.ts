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
  // --- RING 0: SNOUT / NOSE (Z: -1.15) ---
  [ 0.0,    0.22,   -1.15], // 0: Nose Top Mid
  [-0.05,   0.20,   -1.15], // 1: Nose Top Left
  [-0.08,   0.16,   -1.15], // 2: Nose Mid Left
  [-0.05,   0.13,   -1.15], // 3: Nose Bottom Left
  [ 0.0,    0.12,   -1.15], // 4: Nose Bottom Mid
  [ 0.05,   0.13,   -1.15], // 5: Nose Bottom Right
  [ 0.08,   0.16,   -1.15], // 6: Nose Mid Right
  [ 0.05,   0.20,   -1.15], // 7: Nose Top Right

  // --- RING 1: HEAD / JAW REGION (Z: -0.92) ---
  [ 0.0,    0.32,   -0.92], // 8: Head Top Mid
  [-0.10,   0.28,   -0.90], // 9: Head Top Left
  [-0.20,   0.15,   -0.88], // 10: Left Jaw Flare (jawL)
  [-0.11,   0.07,   -0.88], // 11: Throat Lower Left
  [ 0.0,    0.05,   -0.88], // 12: Throat Bottom Mid
  [ 0.11,   0.07,   -0.88], // 13: Throat Lower Right
  [ 0.20,   0.15,   -0.88], // 14: Right Jaw Flare (jawR)
  [ 0.10,   0.28,   -0.90], // 15: Head Top Right

  // --- RING 2: NECK / CERVICAL (Z: -0.70) ---
  [ 0.0,    0.30,   -0.70], // 16: Neck Top Mid
  [-0.11,   0.26,   -0.70], // 17: Neck Upper Left
  [-0.18,   0.18,   -0.70], // 18: Neck Mid Left
  [-0.11,   0.10,   -0.70], // 19: Neck Lower Left
  [ 0.0,    0.06,   -0.70], // 20: Neck Bottom Mid
  [ 0.11,   0.10,   -0.70], // 21: Neck Lower Right
  [ 0.18,   0.18,   -0.70], // 22: Neck Mid Right
  [ 0.11,   0.26,   -0.70], // 23: Neck Upper Right

  // --- RING 3: FRONT THORACIC / SHOULDERS (Z: -0.30) ---
  [ 0.0,    0.35,   -0.30], // 24: Spine Upper Mid
  [-0.15,   0.31,   -0.30], // 25: Shoulder Upper Left
  [-0.26,   0.20,   -0.30], // 26: Rib Side Left (ribL)
  [-0.16,   0.09,   -0.30], // 27: Chest Lower Left
  [ 0.0,    0.04,   -0.30], // 28: Sternum Bottom Mid
  [ 0.16,   0.09,   -0.30], // 29: Chest Lower Right
  [ 0.26,   0.20,   -0.30], // 30: Rib Side Right (ribR)
  [ 0.15,   0.31,   -0.30], // 31: Shoulder Upper Right

  // --- RING 4: LUMBAR / MID TORSO (Z: 0.10) ---
  [ 0.0,    0.34,    0.10], // 32: Lumbar Spine Top
  [-0.16,   0.30,    0.10], // 33: Flank Upper Left
  [-0.25,   0.18,    0.10], // 34: Flank Side Left (costalL)
  [-0.15,   0.10,    0.10], // 35: Belly Lower Left
  [ 0.0,    0.06,    0.10], // 36: Belly Bottom Mid
  [ 0.15,   0.10,    0.10], // 37: Belly Lower Right
  [ 0.25,   0.18,    0.10], // 38: Flank Side Right (costalR)
  [ 0.16,   0.30,    0.10], // 39: Flank Upper Right

  // --- RING 5: SACRUM / HIPS (Z: 0.45) ---
  [ 0.0,    0.31,    0.45], // 40: Rump Spine Top
  [-0.13,   0.28,    0.45], // 41: Hip Upper Left
  [-0.20,   0.22,    0.45], // 42: Outer Hip Left (hipL)
  [-0.12,   0.12,    0.45], // 43: Pelvis Lower Left
  [ 0.0,    0.08,    0.45], // 44: Pelvis Bottom Mid
  [ 0.12,   0.12,    0.45], // 45: Pelvis Lower Right
  [ 0.20,   0.22,    0.45], // 46: Outer Hip Right (hipR)
  [ 0.13,   0.28,    0.45], // 47: Hip Upper Right

  // --- RING 6: TAIL BASE / TAIL0 (Z: 0.64) ---
  [ 0.0,    0.28,    0.64], // 48: Tail Base Top
  [-0.08,   0.24,    0.64], // 49: Tail Base Upper Left
  [-0.12,   0.18,    0.64], // 50: Tail Base Mid Left
  [-0.08,   0.13,    0.64], // 51: Tail Base Lower Left
  [ 0.0,    0.10,    0.64], // 52: Tail Base Bottom
  [ 0.08,   0.13,    0.64], // 53: Tail Base Lower Right
  [ 0.12,   0.18,    0.64], // 54: Tail Base Mid Right
  [ 0.08,   0.24,    0.64], // 55: Tail Base Upper Right

  // --- RING 7: MID TAIL / TAIL3 (Z: 1.06) ---
  [ 0.0,    0.21,    1.06], // 56: Mid Tail Top
  [-0.04,   0.19,    1.06], // 57: Mid Tail Upper Left
  [-0.07,   0.15,    1.06], // 58: Mid Tail Mid Left
  [-0.04,   0.12,    1.06], // 59: Mid Tail Lower Left
  [ 0.0,    0.11,    1.06], // 60: Mid Tail Bottom
  [ 0.04,   0.12,    1.06], // 61: Mid Tail Lower Right
  [ 0.07,   0.15,    1.06], // 62: Mid Tail Mid Right
  [ 0.04,   0.19,    1.06], // 63: Mid Tail Upper Right

  // --- POINT 8: TAIL TIP TERMINATION / TAIL8 (Z: 1.37) ---
  [ 0.0,    0.15,    1.37], // 64: Terminal Tail Tip Node
] satisfies [number, number, number][];

export const CONNECTIONS = [
  [1,8,"nose"],
  [2,9,"nose"],
  [3,10,"nose"],
  [4,11,"nose"],
  [5,12,"nose"],
  [6,13,"nose"],
  [7,14,"nose"],
  [0,15,"nose"],
  [9,16,"head"],
  [10,17,"head"],
  [11,18,"jawL"],
  [12,19,"clivus"],
  [13,20,"clivus"],
  [14,21,"clivus"],
  [15,22,"jawR"],
  [8,23,"head"],
  [17,24,"cervical"],
  [18,25,"cervical"],
  [19,26,"cervical"],
  [20,27,"cervical"],
  [21,28,"cervical"],
  [22,29,"cervical"],
  [23,30,"cervical"],
  [16,31,"cervical"],
  [25,32,"thoracic"],
  [26,33,"thoracic"],
  [27,34,"ribL"],
  [28,35,"sternumT"],
  [29,36,"sternumT"],
  [30,37,"sternumT"],
  [31,38,"ribR"],
  [24,39,"thoracic"],
  [33,40,"lumbar"],
  [34,41,"lumbar"],
  [35,42,"costalL"],
  [36,43,"sternumB"],
  [37,44,"sternumB"],
  [38,45,"sternumB"],
  [39,46,"costalR"],
  [32,47,"lumbar"],
  [41,48,"sacrum"],
  [42,49,"sacrum"],
  [43,50,"hipL"],
  [44,51,"sacrum"],
  [45,52,"sacrum"],
  [46,53,"sacrum"],
  [47,54,"hipR"],
  [40,55,"sacrum"],
  [49,56,"tail0"],
  [50,57,"tail0"],
  [51,58,"tail0"],
  [52,59,"tail0"],
  [53,60,"tail0"],
  [54,61,"tail0"],
  [55,62,"tail0"],
  [48,63,"tail0"],
  [57,"tail3"],
  [58,"tail3"],
  [59,"tail3"],
  [60,"tail3"],
  [61,"tail3"],
  [62,"tail3"],
  [63,"tail3"],
  [56,"tail3"],
  ["tail8"]
] satisfies (number | JointName)[][];

export const TRIANGLES = [
  [1,10,2],
  [2,11,3],
  [3,12,4],
  [4,13,5],
  [5,14,6],
  [6,15,7],
  [7,8,0],
  [9,18,10],
  [10,19,11],
  [11,20,12],
  [12,21,13],
  [13,22,14],
  [14,23,15],
  [15,16,8],
  [17,26,18],
  [18,27,19],
  [19,28,20],
  [20,29,21],
  [21,30,22],
  [22,31,23],
  [23,24,16],
  [25,34,26],
  [26,35,27],
  [27,36,28],
  [28,37,29],
  [29,38,30],
  [30,39,31],
  [31,32,24],
  [33,42,34],
  [34,43,35],
  [35,44,36],
  [36,45,37],
  [37,46,38],
  [38,47,39],
  [39,40,32],
  [41,50,42],
  [42,51,43],
  [43,52,44],
  [44,53,45],
  [45,54,46],
  [46,55,47],
  [47,48,40],
  [49,58,50],
  [50,59,51],
  [51,60,52],
  [52,61,53],
  [53,62,54],
  [54,63,55],
  [55,56,48]
] satisfies [number, number, number][];
