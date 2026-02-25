import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';


const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a0a1a);

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(5, 2, 8);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.toneMapping = THREE.ReinhardToneMapping;
renderer.toneMappingExposure = 1.2;
document.body.appendChild(renderer.domElement);


const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.8;
controls.enableZoom = true;
controls.enablePan = false;
controls.maxPolarAngle = Math.PI / 2;


const ambientLight = new THREE.AmbientLight(0x404060);
scene.add(ambientLight);

const pointLight1 = new THREE.PointLight(0xffffff, 1, 20);
pointLight1.position.set(4, 5, 6);
scene.add(pointLight1);

const pointLight2 = new THREE.PointLight(0x4466aa, 0.8, 20);
pointLight2.position.set(-5, 3, -4);
scene.add(pointLight2);

const dirLight = new THREE.DirectionalLight(0xffffff, 0.6);
dirLight.position.set(1, 2, 1);
scene.add(dirLight);


const starsGeometry = new THREE.BufferGeometry();
const starsCount = 600;
const starPositions = new Float32Array(starsCount * 3);
for (let i = 0; i < starsCount; i++) {
  starPositions[i * 3] = (Math.random() - 0.5) * 200;
  starPositions[i * 3 + 1] = (Math.random() - 0.5) * 200;
  starPositions[i * 3 + 2] = (Math.random() - 0.5) * 200;
}
starsGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
const starsMaterial = new THREE.PointsMaterial({ color: 0x88aaff, size: 0.15, transparent: true });
const stars = new THREE.Points(starsGeometry, starsMaterial);
scene.add(stars);


const sphereGeom = new THREE.SphereGeometry(1.5, 96, 96);
const colorDark = new THREE.Color(0x0a1a3a);
const colorLight = new THREE.Color(0x4a9eff);

const vertexShader = `
  varying vec3 vViewPosition;
  varying vec3 vNormalView;
  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewPosition = -mvPosition.xyz;
    vNormalView = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const fragmentShader = `
  uniform vec3 colorDark;
  uniform vec3 colorLight;
  varying vec3 vViewPosition;
  varying vec3 vNormalView;

  void main() {
    vec3 viewDir = normalize(vViewPosition);
    float fresnel = 1.0 - max(0.0, dot(vNormalView, viewDir));
    fresnel = pow(fresnel, 2.2);
    vec3 finalColor = mix(colorDark, colorLight, fresnel);
    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

const shaderMaterial = new THREE.ShaderMaterial({
  uniforms: {
    colorDark: { value: colorDark },
    colorLight: { value: colorLight }
  },
  vertexShader: vertexShader,
  fragmentShader: fragmentShader
});

const coreSphere = new THREE.Mesh(sphereGeom, shaderMaterial);
scene.add(coreSphere);


function createDeviceRing(value: number, colorHex: number, radius: number, tubeRadius = 0.08) {
  const angleTotal = (value / 100) * Math.PI * 2;
  const points: THREE.Vector3[] = [];
  const steps = 40;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = t * angleTotal;
    const x = radius * Math.cos(angle);
    const z = radius * Math.sin(angle);
    points.push(new THREE.Vector3(x, 0, z));
  }
  const curve = new THREE.CatmullRomCurve3(points);
  const tubeGeom = new THREE.TubeGeometry(curve, 80, tubeRadius, 8, false);
  const material = new THREE.MeshPhongMaterial({
    color: colorHex,
    emissive: new THREE.Color(colorHex).multiplyScalar(0.4),
    shininess: 30,
    transparent: true,
    opacity: 0.9
  });
  return new THREE.Mesh(tubeGeom, material);
}

const ring1 = createDeviceRing(80, 0x00ffff, 2.4, 0.07);
ring1.rotation.y = 0;
scene.add(ring1);

const ring2 = createDeviceRing(60, 0xffaa33, 3.2, 0.09);
ring2.rotation.y = (5 * Math.PI) / 6;
scene.add(ring2);

const ring3 = createDeviceRing(30, 0xaa44ff, 1.9, 0.06);
ring3.rotation.y = (2 * Math.PI) / 3;
scene.add(ring3);

const ringMeshes = [ring1, ring2, ring3];


const particlesGeom = new THREE.BufferGeometry();
const particlePositions: number[] = [];
for (let i = 0; i < 200; i++) {
  const angle = Math.random() * Math.PI * 2;
  const radius = 2.0 + Math.random() * 1.8;
  const x = radius * Math.cos(angle);
  const z = radius * Math.sin(angle);
  const y = (Math.random() - 0.5) * 0.5;
  particlePositions.push(x, y, z);
}
particlesGeom.setAttribute('position', new THREE.Float32BufferAttribute(particlePositions, 3));
const particlesMat = new THREE.PointsMaterial({ color: 0x88aaff, size: 0.05, transparent: true, blending: THREE.AdditiveBlending });
const particles = new THREE.Points(particlesGeom, particlesMat);
scene.add(particles);


function createScoreSprite() {
  const canvas = document.createElement('canvas');
  canvas.width = 280;
  canvas.height = 160;
  const context = canvas.getContext('2d')!;

  const draw = (score: number, label: string, change: string) => {
    context.clearRect(0, 0, canvas.width, canvas.height);


    context.shadowColor = 'rgba(0,0,0,0.8)';
    context.shadowBlur = 20;
    context.shadowOffsetX = 0;
    context.shadowOffsetY = 4;
    context.fillStyle = 'rgba(10, 10, 20, 0.85)';
    context.beginPath();
    context.roundRect(10, 10, canvas.width - 20, canvas.height - 20, 30);
    context.fill();


    context.shadowBlur = 30;
    context.shadowColor = 'rgba(100,150,255,0.8)';
    context.font = 'bold 72px "Segoe UI", "Roboto", sans-serif';
    context.fillStyle = '#ffffff';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(score.toString(), canvas.width / 2, canvas.height / 2 - 20);


    context.shadowBlur = 15;
    context.font = 'bold 24px "Segoe UI", "Roboto", sans-serif';
    context.fillStyle = label.includes('ÉLEVÉ') ? '#ffaa88' : (label.includes('FAIBLE') ? '#aaffaa' : '#ffffff');
    context.fillText(label, canvas.width / 2, canvas.height / 2 + 20);


    context.shadowBlur = 12;
    context.font = '20px "Segoe UI", "Roboto", sans-serif';
    let changeColor = change.startsWith('-') ? '#ff8888' : '#a0ffb0';
    context.fillStyle = changeColor;
    context.fillText(change, canvas.width / 2, canvas.height / 2 + 55);
  };

  return { canvas, draw };
}


const { canvas, draw } = createScoreSprite();
const texture = new THREE.CanvasTexture(canvas);
const spriteMaterial = new THREE.SpriteMaterial({ map: texture, depthTest: false, depthWrite: false });
const scoreSprite = new THREE.Sprite(spriteMaterial);
scoreSprite.scale.set(2.2, 1.2, 1);
scoreSprite.position.set(0, 0, 0);
scene.add(scoreSprite);



const style = document.createElement('style');
style.textContent = `
  #note {
    position: absolute; bottom: 30px; right: 30px;
    background: rgba(20,20,30,0.8); color: #ccc;
    padding: 8px 16px; border-radius: 30px; font-size: 0.9rem;
    backdrop-filter: blur(4px); border: 1px solid #334; z-index: 10;
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  }
  body { margin: 0; overflow: hidden; }
`;
document.head.appendChild(style);


let clock = new THREE.Clock();

function animate() {
  clock.getDelta();
  const elapsedTime = performance.now() / 1000;


  const score = 30 + 60 * (0.5 + 0.5 * Math.sin(elapsedTime * 0.6));
  const intScore = Math.round(score);


  let label = "IMPACT MODÉRÉ";
  let change = "+6% cette semaine";
  if (intScore < 45) {
    label = "IMPACT ÉLEVÉ";
    change = "-3% cette semaine";
  } else if (intScore >= 70) {
    label = "IMPACT FAIBLE";
    change = "+12% cette semaine";
  }


  draw(intScore, label, change);
  texture.needsUpdate = true;

  const agitationFactor = 1.0 - intScore / 100; 


if (agitationFactor > 0.2) { 
    const shakeIntensity = agitationFactor * 0.2; 
    coreSphere.position.x = (Math.random() - 0.5) * shakeIntensity;
    coreSphere.position.y = (Math.random() - 0.5) * shakeIntensity;
    coreSphere.position.z = (Math.random() - 0.5) * shakeIntensity;
} else {
    coreSphere.position.set(0, 0, 0);
}


  const breathFreq = 2.0 + agitationFactor * 4.0;
  const breathAmp = 0.04 + agitationFactor * 0.12;
  const breath = 1.0 + Math.sin(elapsedTime * breathFreq) * breathAmp;
  coreSphere.scale.set(breath, breath, breath);


  ringMeshes.forEach((ring, index) => {
    if (!ring.userData.baseRotY) {
      ring.userData.baseRotY = ring.rotation.y;
    }
    ring.rotation.y = ring.userData.baseRotY + Math.sin(elapsedTime * (5 + index)) * 0.15 * agitationFactor;
    ring.position.y = Math.sin(elapsedTime * 4 + index) * 0.1 * agitationFactor;
    const scaleVar = 1.0 + Math.sin(elapsedTime * 6 + index) * 0.02 * agitationFactor;
    ring.scale.set(scaleVar, scaleVar, scaleVar);
  });

  stars.rotation.y += 0.0002;
  stars.rotation.x += 0.0001;

  controls.update();
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

animate();


window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});