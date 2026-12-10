
import * as THREE from 'three';
import { createWorld, createResourceNodes } from './game/world.js';
import { createPlayer } from './game/player.js';
import { createSurvival, updateSurvival } from './game/survival.js';
import { BUILDINGS, placeBuilding } from './game/buildings.js';
import { createInventory, spend } from './game/inventory.js';
import { connectMultiplayer } from './game/multiplayer.js';
import './style.css';

const $ = id => document.getElementById(id);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xb96c4b);
scene.fog = new THREE.Fog(0xb96c4b, 90, 430);

const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, 0.1, 1000);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance'
});

renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

$('app').prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xffd8b6, 0x59372d, 2.1));

const sun = new THREE.DirectionalLight(0xffd4ad, 3);
sun.position.set(-80, 120, 60);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
scene.add(sun);

createWorld(scene);

const player = createPlayer(scene);
const nodes = createResourceNodes(scene);

const inventory = createInventory();
const survival = createSurvival();
const buildings = [];

let running = false;
let paused = false;
let mode = 'solo';
let yaw = 0;
let pitch = 0.18;
let velocityY = 0;
let onGround = true;
let moveX = 0;
let moveZ = 0;
let lastTime = 0;
let toastTimer;

const keys = {};
const clock = new THREE.Clock();
const raycaster = new THREE.Raycaster();
const center = new THREE.Vector2(0, 0);

function toast(msg) {
  $('toast').textContent = msg;
  $('toast').style.opacity = 1;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('toast').style.opacity = 0, 2300);
}

function setMode(m) {
  mode = m;
  $('mode-label').textContent = m === 'online' ? '온라인 협동 준비' : '싱글 생존';
}

function startGame(m = 'solo', load = false) {
  setMode(m);
  $('main-menu').classList.add('hidden');
  $('hud').classList.remove('hidden');
  running = true;
  paused = false;

  if (load) {
    const data = JSON.parse(localStorage.getItem('mars-save') || 'null');

    if (data) {
      Object.assign(inventory, data.inventory || {});
      Object.assign(survival, data.survival || {});
      player.group.position.set(...(data.position || [4, 0, 9]));
      toast('저장된 세계를 불러왔습니다.');
    }
  }

  if (m === 'online') {
    const socket = connectMultiplayer(msg => toast(msg));
    if (!socket) toast('온라인 기능은 서버 배포 후 활성화됩니다.');
  }

  toast('화성 탐사 시작! 우주선 주변을 살펴보세요.');
}

function saveGame() {
  localStorage.setItem('mars-save', JSON.stringify({
    inventory,
    survival,
    position: player.group.position.toArray()
  }));

  toast('탐사 기록을 저장했습니다.');
}

function openModal(id) {
  $(id).classList.remove('hidden');
  paused = true;
}

function closeModal(id) {
  $(id).classList.add('hidden');
  paused = false;
}

function updateHUD() {
  for (const k of ['oxygen', 'water', 'food', 'temp', 'power']) {
    $(`${k}-bar`).style.width = `${survival[k]}%`;
    $(`${k}-value`).textContent = `${Math.round(survival[k])}%`;
  }

  for (const k of ['iron', 'ice', 'aluminum', 'silicon', 'parts']) {
    $(`${k}-count`).textContent = inventory[k];
  }

  $('rations-count').textContent = inventory.rations;
}

function buildMenu() {
  $('building-options').innerHTML = '';

  for (const def of BUILDINGS) {
    const b = document.createElement('button');
    b.className = 'building-option';
    b.innerHTML = `<b>${def.name}</b><small>${def.desc}</small>`;

    b.onclick = () => {
      if (!spend(inventory, def.cost)) {
        toast('자원이 부족합니다. 주변을 탐사해 채집하세요.');
        return;
      }

      const p = player.group.position.clone();
      p.x += Math.sin(yaw) * 7;
      p.z -= Math.cos(yaw) * 7;

      placeBuilding(scene, def, p);
      buildings.push(def.id);

      closeModal('build-menu');
      updateHUD();
      toast(`${def.name} 건설 완료!`);
    };

    $('building-options').appendChild(b);
  }
}

function inventoryMenu() {
  $('inventory-list').innerHTML = '';

  for (const [k, v] of Object.entries(inventory)) {
    const d = document.createElement('div');

    d.innerHTML = `<span>${({
      iron: '철',
      ice: '얼음',
      aluminum: '알루미늄',
      silicon: '실리콘',
      parts: '부품',
      rations: '식량'
    })[k]}</span><b>${v}</b>`;

    $('inventory-list').appendChild(d);
  }

  openModal('inventory-menu');
}

function interact() {
  raycaster.setFromCamera(center, camera);

  const hits = raycaster.intersectObjects(
    nodes.filter(n => !n.userData.collected),
    false
  );

  if (hits.length && hits[0].distance < 13) {
    const n = hits[0].object;
    n.userData.collected = true;
    inventory[n.userData.key] += n.userData.amount;
    n.visible = false;

    toast(`${n.userData.name} +${n.userData.amount}`);
    updateHUD();
    return;
  }

  toast('가까이에 채집할 자원이 없습니다.');
}

function jump() {
  if (onGround) {
    velocityY = 8;
    onGround = false;
  }
}

function update(dt) {
  if (!running || paused) return;

  const forward = new THREE.Vector3(
    Math.sin(yaw), 0, -Math.cos(yaw)
  );

  const right = new THREE.Vector3(
    Math.cos(yaw), 0, Math.sin(yaw)
  );

  const dir = new THREE.Vector3()
    .addScaledVector(forward, moveZ)
    .addScaledVector(right, moveX);

  if (dir.lengthSq() > 0) {
    dir.normalize();
    player.group.position.addScaledVector(dir, dt * 8);
    player.group.rotation.y = Math.atan2(dir.x, dir.z);
  }

  velocityY -= dt * 19;
  player.group.position.y += velocityY * dt;

  if (player.group.position.y <= 0) {
    player.group.position.y = 0;
    velocityY = 0;
    onGround = true;
  }

  const target = player.group.position.clone().add(
    new THREE.Vector3(
      Math.sin(yaw) * -8,
      4.3 + pitch * 3,
      Math.cos(yaw) * 8
    )
  );

  camera.position.lerp(target, 1 - Math.pow(0.001, dt));
  camera.lookAt(
    player.group.position.clone().add(new THREE.Vector3(0, 1.5, 0))
  );

  updateSurvival(survival, dt, buildings.includes('habitat'));
  updateHUD();
}

function animate() {
  requestAnimationFrame(animate);

  const dt = Math.min(clock.getDelta(), 0.05);
  update(dt);
  renderer.render(scene, camera);
}

animate();

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
});

addEventListener('keydown', e => {
  keys[e.code] = true;

  if (e.code === 'KeyE') interact();
  if (e.code === 'KeyB') {
    buildMenu();
    openModal('build-menu');
  }
  if (e.code === 'KeyI') inventoryMenu();
  if (e.code === 'Space') jump();
  if (e.code === 'Escape') openModal('pause-menu');
});

addEventListener('keyup', e => {
  keys[e.code] = false;
});

function keyMove() {
  moveX = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0);
  moveZ = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0);
  requestAnimationFrame(keyMove);
}

keyMove();

renderer.domElement.addEventListener('click', () => {
  if (running && !paused && innerWidth > 700) {
    renderer.domElement.requestPointerLock?.();
  }
});

document.addEventListener('mousemove', e => {
  if (document.pointerLockElement === renderer.domElement) {
    yaw -= e.movementX * 0.0025;
    pitch = Math.max(-0.25, Math.min(0.8, pitch + e.movementY * 0.0018));
  }
});

$('touch-look').addEventListener('touchstart', e => {
  lastTime = e.touches[0].clientX;
}, { passive: true });

$('touch-look').addEventListener('touchmove', e => {
  const x = e.touches[0].clientX;
  yaw -= (x - lastTime) * 0.006;
  lastTime = x;
}, { passive: true });

const joy = $('joystick');
let joyId = null;

joy.addEventListener('touchstart', e => {
  joyId = e.changedTouches[0].identifier;
}, { passive: true });

joy.addEventListener('touchmove', e => {
  const t = [...e.changedTouches].find(x => x.identifier === joyId);
  if (!t) return;

  const r = joy.getBoundingClientRect();
  const dx = t.clientX - (r.left + r.width / 2);
  const dy = t.clientY - (r.top + r.height / 2);

  moveX = Math.max(-1, Math.min(1, dx / 38));
  moveZ = Math.max(-1, Math.min(1, -dy / 38));
}, { passive: true });

joy.addEventListener('touchend', () => {
  joyId = null;
  moveX = 0;
  moveZ = 0;
});

$('jump-btn').onclick = jump;
$('interact-btn').onclick = interact;

$('new-game').onclick = () => startGame('solo');
$('continue-game').onclick = () => startGame('solo', true);
$('multiplayer').onclick = () => startGame('online');

$('save-btn').onclick = saveGame;
$('menu-btn').onclick = () => openModal('pause-menu');
$('resume-btn').onclick = () => closeModal('pause-menu');

$('menu-return').onclick = () => {
  saveGame();
  running = false;
  $('hud').classList.add('hidden');
  $('pause-menu').classList.add('hidden');
  $('main-menu').classList.remove('hidden');
};

document.querySelectorAll('.tool').forEach(b => {
  b.onclick = () => {
    document.querySelectorAll('.tool').forEach(x => x.classList.remove('active'));
    b.classList.add('active');

    if (b.dataset.tool === 'mine') interact();
    if (b.dataset.tool === 'build') openModal('build-menu');
    if (b.dataset.tool === 'bag') inventoryMenu();
  };
});

document.querySelectorAll('[data-close]').forEach(b => {
  b.onclick = () => closeModal(b.dataset.close);
});

buildMenu();

setTimeout(() => $('loading').classList.add('hidden'), 500);
