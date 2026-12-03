
import * as THREE from 'three';

const container = document.getElementById('game-container');
const scoreElement = document.getElementById('score');
const coinsElement = document.getElementById('coins');
const menu = document.getElementById('menu');
const startButton = document.getElementById('start-button');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);
scene.fog = new THREE.Fog(0x87ceeb, 25, 90);

const camera = new THREE.PerspectiveCamera(
  65,
  window.innerWidth / window.innerHeight,
  0.1,
  150
);

camera.position.set(0, 5, 10);
camera.lookAt(0, 1, -5);

const renderer = new THREE.WebGLRenderer({
  antialias: true
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
container.appendChild(renderer.domElement);

// Lighting
const sunlight = new THREE.DirectionalLight(0xffffff, 2);
sunlight.position.set(-5, 12, 8);
sunlight.castShadow = true;
scene.add(sunlight);

scene.add(new THREE.HemisphereLight(0xffffff, 0x557755, 1.5));

// Ground
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(200, 200),
  new THREE.MeshStandardMaterial({ color: 0x287c39 })
);

ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.15;
ground.position.z = -40;
ground.receiveShadow = true;
scene.add(ground);

// Road
const road = new THREE.Mesh(
  new THREE.PlaneGeometry(9, 200),
  new THREE.MeshStandardMaterial({ color: 0x30343b })
);

road.rotation.x = -Math.PI / 2;
road.position.set(0, -0.1, -40);
road.receiveShadow = true;
scene.add(road);

// Road boundaries
const lineMaterial = new THREE.MeshStandardMaterial({
  color: 0xffffff
});

for (const x of [-4.45, 4.45, -1.5, 1.5]) {
  const line = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.03, 200),
    lineMaterial
  );

  line.position.set(x, 0, -40);
  scene.add(line);
}

// Player
const player = new THREE.Group();
scene.add(player);

const bodyMaterial = new THREE.MeshStandardMaterial({
  color: 0x1677ff,
  roughness: 0.6
});

const body = new THREE.Mesh(
  new THREE.BoxGeometry(0.8, 1.2, 0.5),
  bodyMaterial
);

body.position.y = 1.25;
body.castShadow = true;
player.add(body);

const head = new THREE.Mesh(
  new THREE.SphereGeometry(0.34, 20, 20),
  new THREE.MeshStandardMaterial({ color: 0xffcc99 })
);

head.position.y = 2.1;
head.castShadow = true;
player.add(head);

// Legs
const legs = [];

for (const x of [-0.23, 0.23]) {
  const leg = new THREE.Mesh(
    new THREE.BoxGeometry(0.25, 0.7, 0.3),
    new THREE.MeshStandardMaterial({ color: 0x172554 })
  );

  leg.position.set(x, 0.35, 0);
  leg.castShadow = true;
  player.add(leg);
  legs.push(leg);
}

player.position.set(0, 0, 0);

// Game state
let running = false;
let score = 0;
let coins = 0;
let lane = 1;
let speed = 0.18;
let jumpVelocity = 0;
let isJumping = false;
let elapsed = 0;
let lastTime = 0;

const clock = new THREE.Clock();

// Mobile controls
function moveLeft() {
  if (running) lane = Math.max(0, lane - 1);
}

function moveRight() {
  if (running) lane = Math.min(2, lane + 1);
}

function jump() {
  if (running && !isJumping) {
    jumpVelocity = 0.22;
    isJumping = true;
  }
}

document.getElementById('left-button')
  .addEventListener('pointerdown', moveLeft);

document.getElementById('right-button')
  .addEventListener('pointerdown', moveRight);

document.getElementById('jump-button')
  .addEventListener('pointerdown', jump);

// Keyboard controls
window.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft' || event.key === 'a') moveLeft();
  if (event.key === 'ArrowRight' || event.key === 'd') moveRight();
  if (event.key === ' ' || event.key === 'ArrowUp') jump();
});

// Game start
function startGame() {
  score = 0;
  coins = 0;
  lane = 1;
  speed = 0.18;
  elapsed = 0;
  player.position.set(0, 0, 0);
  jumpVelocity = 0;
  isJumping = false;

  scoreElement.textContent = '0';
  coinsElement.textContent = '0';

  running = true;
  menu.classList.add('hidden');
}

startButton.addEventListener('click', startGame);

// Animation
function animate(time = 0) {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);

  if (running) {
    elapsed += delta;
    score = Math.floor(elapsed * 10);

    scoreElement.textContent = score;

    speed = Math.min(0.18 + elapsed * 0.001, 0.5);

    const targetX = (lane - 1) * 3;

    player.position.x +=
      (targetX - player.position.x) * Math.min(1, delta * 12);

    // Jump physics
    if (isJumping) {
      player.position.y += jumpVelocity;
      jumpVelocity -= 0.012;

      if (player.position.y <= 0) {
        player.position.y = 0;
        jumpVelocity = 0;
        isJumping = false;
      }
    }

    // Running animation
    body.rotation.x = Math.sin(time * 0.012) * 0.04;
    legs[0].rotation.x = Math.sin(time * 0.012) * 0.7;
    legs[1].rotation.x = -Math.sin(time * 0.012) * 0.7;

    // Moving road markings
    road.position.z += speed;

    if (road.position.z > 0) {
      road.position.z = -40;
    }
  }

  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
  
