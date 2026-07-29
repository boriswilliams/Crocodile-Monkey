import {
  GridHelper,
  PerspectiveCamera,
  Scene,
  WebGLRenderer
} from 'three';

import Stats from 'stats.js';

import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

import './style.css';

import { Gravity, PhysicsEngine } from './physics';
import { PhysicsBody } from './body/physicsBody';
import { Triangle } from './body/triangle';
import { Block } from './body/block/block';
import { AirResistance } from './physics/forces/airResistance';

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
const airResistance = new AirResistance(physicsEngine, 5);

const triangle = new Triangle(
  physicsEngine,
  scene,
  { x: 0, y: 0, z: 0 },
  gravity,
  airResistance
);

const block = new Block(
  physicsEngine,
  scene,
  { x: 0, y: 0, z: 0 },
  gravity,
  airResistance
);

// Animate

const PHYSICS_TIMESTEP = 1 / 500; 
const MAX_DELTA = 0.25;

let lastTime: number;
let accumulator = 0;

function animate(): void {
  requestAnimationFrame(animate);

  stats.begin();

  const currentTime = performance.now();

  let frameTime = (currentTime - lastTime) / 1000;
  lastTime = currentTime;

  if (frameTime > MAX_DELTA)
    frameTime = MAX_DELTA;

  accumulator += frameTime;

  while (accumulator >= PHYSICS_TIMESTEP) {
    // entities.forEach(body => body.update(PHYSICS_TIMESTEP));
    physicsEngine.update(PHYSICS_TIMESTEP);
    triangle.update();
    block.update();
    accumulator -= PHYSICS_TIMESTEP;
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
