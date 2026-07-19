import gsap from "gsap";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";
import { Model } from "./model.js";

const start = performance.now();
/*------------------------------
Renderer
------------------------------*/
const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: true,
});
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

/*------------------------------
Scene & Camera
------------------------------*/
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  50,
  window.innerWidth / window.innerHeight,
  0.1,
  100,
);
camera.position.z = 5;
camera.position.y = 1;
/*------------------------------
Mesh
------------------------------*/

// const geometry = new THREE.BoxGeometry(2, 2, 2);
// const material = new THREE.MeshBasicMaterial({
//   color: 0x00ff00,
// });
// const cube = new THREE.Mesh(geometry, material);
// scene.add(cube);

/*------------------------------
OrbitControls
------------------------------*/
const controls = new OrbitControls(camera, renderer.domElement);
controls.enabled = false;

/*------------------------------
Helpers
------------------------------*/
// const gridHelper = new THREE.GridHelper(10, 10);
// scene.add(gridHelper);
// const axesHelper = new THREE.AxesHelper(5);
// scene.add(axesHelper);

const clock = new THREE.Clock();

/*------------------------------
Model
------------------------------*/
const skull = new Model({
  scene,
  placeOnLoad: true,
  name: "skull",
  color1: "red",
  color2: "yellow",
  bg: "#47001b",
  file: "./models/skull.glb",
});

const horse = new Model({
  name: "horse",
  color1: "blue",
  color2: "pink",
  bg: "#110047",
  file: "./models/horse.glb",
  scene,
});

/*------------------------------
Controllers
------------------------------*/
const buttons = document.querySelectorAll(".button");
buttons[0].addEventListener("click", () => {
  if (!skull.inScene) {
    skull.add();
  }
  horse.remove();
});

buttons[1].addEventListener("click", () => {
  if (!horse.inScene) {
    horse.add();
  }
  skull.remove();
});

/*------------------------------
Loop
------------------------------*/
const animate = function () {
  requestAnimationFrame(animate);
  renderer.render(scene, camera);
  if (skull.inScene) {
    skull.particles.material.uniforms.uTime.value = clock.getElapsedTime();
  }

  if (horse.inScene) {
    horse.particles.material.uniforms.uTime.value = clock.getElapsedTime();
  }
};
animate();

/*------------------------------
Resize
------------------------------*/
function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}
window.addEventListener("resize", onWindowResize, false);
window.addEventListener("mousemove", (e) => {
  const x = e.clientX;
  const y = e.clientY;

  gsap.to(scene.rotation, {
    y: gsap.utils.mapRange(0, window.innerWidth, -0.5, 0.5, x),
    x: gsap.utils.mapRange(0, window.innerHeight, -0.5, 0.5, y),
  });
});
console.log("total:", performance.now() - start);
