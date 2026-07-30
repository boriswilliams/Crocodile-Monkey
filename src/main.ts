import {
  GridHelper,
  PerspectiveCamera,
  Scene,
  WebGLRenderer
} from 'three';

import Stats from 'stats.js';

import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

import './style.css';

import { Collisions, Constraints, Damping, Gravity, PhysicsEngine, PhysicsPack } from './physics';
import { PhysicsBody } from './body/physicsBody';
import { Triangle } from './body/triangle';
import { Block } from './body/block/block';
import { AirResistance } from './physics/forces/airResistance';
import { Point } from './body/point';
import { Terrain } from './body/terrain';

// Stats

const stats = new Stats();
document.body.appendChild( stats.dom );

// Renderer

const renderer = new WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// Scene

const scene = new Scene();

// Camera

const camera = new PerspectiveCamera();

camera.position.set(3, 1, 5);

new OrbitControls(camera, renderer.domElement);

// Grid

const gridHelper = new GridHelper(100, 100, 0xffffff, 0x808080);
scene.add(gridHelper);

// Bodies

const physicsEngine = new PhysicsEngine();

const gravity = new Gravity(physicsEngine, 9.8);
const airResistance = new AirResistance(physicsEngine, 1/5);
const collisions = new Collisions(physicsEngine, 0.015, 100);
const constraints = new Constraints(physicsEngine);
const damping = new Damping(physicsEngine, 0);

const physicsPack = new PhysicsPack(
  airResistance,
  collisions,
  constraints,
  damping,
  gravity
);

const physicsBodies: PhysicsBody[] = [];

physicsBodies.push(new Terrain(
  physicsEngine,
  scene,
  collisions
));

physicsBodies.push(new Triangle(
  physicsEngine,
  scene,
  { x: -0.4, y: 2, z: -0.2 },
  physicsPack
));

physicsBodies.push(new Block(
  physicsEngine,
  scene,
  { x: -0.2, y: 0.015, z: -0.1 },
  physicsPack
));

physicsBodies.push(new Point(
  physicsEngine,
  scene,
  { x: 0.5, y: 2, z: 0.5 },
  physicsPack
));

// Animate

const PHYSICS_TIMESTEP = 1 / 10_000; 
const REALITY_TIMESTEP = 1 /  1_000;
const MAX_DELTA = 0.25;

let lastTime: number;
let accumulator = 0;

function animate(): void {
  requestAnimationFrame(animate);

  stats.begin();

  const currentTime = performance.now();

  let frameTime = (currentTime - lastTime) / 1_000;
  lastTime = currentTime;

  if (frameTime > MAX_DELTA)
    frameTime = MAX_DELTA;

  accumulator += frameTime;

  while (accumulator >= REALITY_TIMESTEP) {
    physicsEngine.update(PHYSICS_TIMESTEP);
    physicsBodies.forEach(body => body.update());
    accumulator -= REALITY_TIMESTEP;
  }

  renderer.render(scene, camera);

  stats.end();
  
  stats.update();
}

lastTime = performance.now();
animate();

// Listen for resize

function resize(): void {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

window.addEventListener('resize', resize);

resize();
