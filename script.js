import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/postprocessing/UnrealBloomPass.js';

const canvas = document.querySelector('#webgl');
const loader = document.querySelector('#loader');

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x07000f, 0.025);

const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 1200);
camera.position.set(0, 7, 42);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.35;

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 1.25, 0.55, 0.08);
composer.addPass(bloom);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.045;
controls.rotateSpeed = 0.62;
controls.zoomSpeed = 0.8;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.45;
controls.minDistance = 18;
controls.maxDistance = 78;
controls.target.set(0, 3, 0);

const root = new THREE.Group();
scene.add(root);

function makeCircleTexture(){
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,'rgba(255,255,255,1)');
  g.addColorStop(.25,'rgba(225,110,255,.95)');
  g.addColorStop(.55,'rgba(135,35,255,.45)');
  g.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0,0,128,128);
  return new THREE.CanvasTexture(c);
}
const sparkle = makeCircleTexture();

const galaxy = new THREE.Group();
root.add(galaxy);

function createGalaxy(count, radius, branches, spin, randomness, size, yScale){
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const colorInside = new THREE.Color('#ffffff');
  const colorMid = new THREE.Color('#b000ff');
  const colorOutside = new THREE.Color('#4211ff');

  for(let i=0;i<count;i++){
    const i3 = i * 3;
    const r = Math.random() * radius;
    const branchAngle = (i % branches) / branches * Math.PI * 2;
    const spinAngle = r * spin;
    const randomPower = Math.pow(Math.random(), 2.4);
    const rx = (Math.random() < .5 ? -1 : 1) * randomPower * randomness * r;
    const ry = (Math.random() - .5) * yScale * Math.pow(1 - r / radius, .55);
    const rz = (Math.random() < .5 ? -1 : 1) * randomPower * randomness * r;
    positions[i3] = Math.cos(branchAngle + spinAngle) * r + rx;
    positions[i3+1] = ry - 6;
    positions[i3+2] = Math.sin(branchAngle + spinAngle) * r + rz;
    const mixed = colorInside.clone().lerp(colorMid, r/radius).lerp(colorOutside, Math.max(0, r/radius-.35));
    colors[i3] = mixed.r; colors[i3+1] = mixed.g; colors[i3+2] = mixed.b;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const mat = new THREE.PointsMaterial({ size, map: sparkle, alphaMap: sparkle, transparent: true, depthWrite:false, blending: THREE.AdditiveBlending, vertexColors: true });
  return new THREE.Points(geo, mat);
}

galaxy.add(createGalaxy(65000, 44, 6, 0.42, 0.62, 0.17, 4.5));
galaxy.add(createGalaxy(22000, 23, 4, -0.72, 0.28, 0.095, 1.6));

const coreGeo = new THREE.RingGeometry(3.2, 8.2, 180);
const coreMat = new THREE.MeshBasicMaterial({ color: 0xb032ff, transparent:true, opacity:.22, side:THREE.DoubleSide, blending:THREE.AdditiveBlending });
const core = new THREE.Mesh(coreGeo, coreMat);
core.rotation.x = Math.PI / 2;
core.position.y = -6.2;
galaxy.add(core);

const blackHole = new THREE.Mesh(new THREE.CircleGeometry(3.05, 128), new THREE.MeshBasicMaterial({color:0x000000, transparent:true, opacity:.92}));
blackHole.rotation.x = -Math.PI / 2;
blackHole.position.y = -6.15;
galaxy.add(blackHole);

function createHeart(){
  const count = 34000;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const c1 = new THREE.Color('#ffffff');
  const c2 = new THREE.Color('#d638ff');
  const c3 = new THREE.Color('#6f24ff');
  for(let i=0;i<count;i++){
    const t = Math.random() * Math.PI * 2;
    const fill = Math.pow(Math.random(), .48);
    let x = 16 * Math.pow(Math.sin(t), 3);
    let y = 13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t);
    x *= fill * .56;
    y *= fill * .56;
    const z = (Math.random() - .5) * 7.5 * Math.sin(fill * Math.PI);
    const i3 = i * 3;
    positions[i3] = x;
    positions[i3+1] = y + 7.5;
    positions[i3+2] = z;
    const mix = Math.random();
    const col = c1.clone().lerp(c2, mix).lerp(c3, Math.max(0, mix - .55));
    colors[i3] = col.r; colors[i3+1] = col.g; colors[i3+2] = col.b;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const mat = new THREE.PointsMaterial({ size:.115, map:sparkle, alphaMap:sparkle, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, vertexColors:true });
  const points = new THREE.Points(geo, mat);
  points.scale.set(.72,.72,.72);
  return points;
}
const heart = createHeart();
root.add(heart);

// halo rings around heart
for(let i=0;i<4;i++){
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(8.5 + i*1.35, .018, 8, 220),
    new THREE.MeshBasicMaterial({ color: i % 2 ? 0x9f25ff : 0xe277ff, transparent:true, opacity:.28 - i*.04, blending:THREE.AdditiveBlending })
  );
  ring.rotation.x = Math.PI/2 + i*.12;
  ring.position.y = 2.2 + i*.08;
  root.add(ring);
}

// floating love words very subtle, no name
const words = ['بحبك','I Love You','Seni seviyorum','Je t’aime','Te amo','愛してる','Ti amo','Ich liebe dich'];
const textGroup = new THREE.Group();
root.add(textGroup);
function textSprite(text){
  const c = document.createElement('canvas'); c.width=1024; c.height=220;
  const ctx = c.getContext('2d');
  ctx.font = 'bold 64px Arial'; ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.shadowColor = '#b726ff'; ctx.shadowBlur = 25; ctx.fillStyle = 'rgba(232,190,255,.95)';
  ctx.fillText(text,512,110);
  const tex = new THREE.CanvasTexture(c);
  const mat = new THREE.SpriteMaterial({ map:tex, transparent:true, opacity:.72, depthWrite:false, blending:THREE.AdditiveBlending });
  const s = new THREE.Sprite(mat); s.scale.set(6.4,1.35,1); return s;
}
for(let i=0;i<28;i++){
  const s = textSprite(words[i % words.length]);
  const a = i / 28 * Math.PI * 2;
  s.position.set(Math.cos(a)*17, -1.4 + Math.sin(i)*.9, Math.sin(a)*17);
  textGroup.add(s);
}

// star field
const starGeo = new THREE.BufferGeometry();
const starCount = 6000;
const starPos = new Float32Array(starCount*3);
for(let i=0;i<starCount;i++){
  const i3=i*3;
  const r = 90 + Math.random()*210;
  const theta = Math.random()*Math.PI*2;
  const phi = Math.acos(2*Math.random()-1);
  starPos[i3] = r*Math.sin(phi)*Math.cos(theta);
  starPos[i3+1] = r*Math.cos(phi);
  starPos[i3+2] = r*Math.sin(phi)*Math.sin(theta);
}
starGeo.setAttribute('position', new THREE.BufferAttribute(starPos,3));
const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color:0xc77dff, size:.28, map:sparkle, alphaMap:sparkle, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending }));
scene.add(stars);

scene.add(new THREE.AmbientLight(0x441166, .8));
const p1 = new THREE.PointLight(0xb728ff, 11, 90); p1.position.set(0, 12, 15); scene.add(p1);
const p2 = new THREE.PointLight(0x5b30ff, 6, 80); p2.position.set(-18, -4, -12); scene.add(p2);

const clock = new THREE.Clock();
let mouseX = 0, mouseY = 0;
addEventListener('mousemove', e => {
  mouseX = (e.clientX / innerWidth - .5) * 2;
  mouseY = (e.clientY / innerHeight - .5) * 2;
});

function animate(){
  const t = clock.getElapsedTime();
  controls.update();
  galaxy.rotation.y = t * .055;
  galaxy.rotation.x = Math.sin(t*.18) * .035;
  heart.rotation.y = t * .28 + mouseX * .18;
  heart.rotation.x = Math.sin(t*.7) * .08 + mouseY * .08;
  heart.scale.setScalar(.72 + Math.sin(t*2.1)*.025);
  textGroup.rotation.y = -t * .18;
  textGroup.children.forEach(s => s.lookAt(camera.position));
  stars.rotation.y = t * .012;
  core.rotation.z = t * .55;
  p1.intensity = 9 + Math.sin(t*2.5)*2.5;
  composer.render();
  requestAnimationFrame(animate);
}

setTimeout(()=>loader.classList.add('hide'), 700);
animate();

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  composer.setSize(innerWidth, innerHeight);
  bloom.setSize(innerWidth, innerHeight);
});
