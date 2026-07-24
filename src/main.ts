import {
  GridHelper,
  PerspectiveCamera,
  Scene,
  Vector3,
  WebGLRenderer
} from 'three';

import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

import './style.css';

import { createLizard } from './lizard';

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

// Lizard

const updateLizard = createLizard(scene, { x: 0, y: 0, z: 0.1 });

// Animate

let time = Date.now();

function animate(): void {
  requestAnimationFrame(animate);

  const newTime = Date.now();

  updateLizard((newTime - time) / 1000);

  time = newTime;

  renderer.render(scene, camera);
}

animate();

// Listen for resize

function resize(): void {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

window.addEventListener('resize', resize);

resize();
