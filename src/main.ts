import {
  GridHelper,
  PerspectiveCamera,
  Scene,
  WebGLRenderer
} from 'three';

import './style.css';

const scene = new Scene();

const camera = new PerspectiveCamera();

camera.position.set(0, 1, 0);
camera.lookAt(0, 0, 100);

const renderer = new WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const gridHelper = new GridHelper(100, 100, 0xffffff, 0x808080);
scene.add(gridHelper);

function animate(): void {
  requestAnimationFrame(animate);

  renderer.render(scene, camera);
}

animate();

window.addEventListener('resize', (): void => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
