import './style.css';
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

const $ = (s) => document.querySelector(s);
const canvas = $('#universe');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x03050d);
scene.fog = new THREE.FogExp2(0x03050d, 0.009);
const camera = new THREE.PerspectiveCamera(38, innerWidth / innerHeight, 0.1, 180);
camera.position.set(0, 0, 11.5);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.82;
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.42, 0.32, 0.78);
composer.addPass(bloom);

const clock = new THREE.Clock();
const clamp = THREE.MathUtils.clamp;
const lerp = THREE.MathUtils.lerp;
scene.add(new THREE.AmbientLight(0x9ca9cf, 1.15));
const key = new THREE.DirectionalLight(0xffe6d5, 2.2); key.position.set(-3, 4, 7); scene.add(key);
const fill = new THREE.PointLight(0x5479c8, 24, 24); fill.position.set(4, -1, 4); scene.add(fill);
const rim = new THREE.PointLight(0x7653bb, 18, 30); rim.position.set(-2, 1, -5); scene.add(rim);

// A readable, organic eye: ivory sclera, layered iris, pupil and curved eyelid edges.
const eyeGroup = new THREE.Group(); scene.add(eyeGroup);
const eyeball = new THREE.Mesh(
  new THREE.SphereGeometry(1, 96, 64),
  new THREE.MeshPhysicalMaterial({ color: 0xe7e1dc, roughness: 0.27, metalness: 0, clearcoat: 0.48, clearcoatRoughness: 0.16 })
);
eyeball.scale.set(1.72, 0.78, 0.56);
eyeGroup.add(eyeball);

const irisGroup = new THREE.Group(); irisGroup.position.set(0.03, 0.015, 0.545); eyeGroup.add(irisGroup);
const irisBase = new THREE.Mesh(new THREE.CircleGeometry(0.57, 128), new THREE.MeshBasicMaterial({ color: 0x704326 }));
irisGroup.add(irisBase);
const irisShader = new THREE.ShaderMaterial({
  uniforms: { uTime: { value: 0 } },
  vertexShader: `varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
  fragmentShader: `uniform float uTime; varying vec2 vUv;
    void main(){
      vec2 p=vUv-.5; float r=length(p)*2.0; float a=atan(p.y,p.x);
      float fibers=pow(.5+.5*sin(a*118.0+sin(a*23.0)*2.0+sin(r*31.0)*1.5),5.0);
      float inner=smoothstep(.22,.38,r); float outer=1.0-smoothstep(.83,1.0,r);
      vec3 deep=vec3(.075,.032,.018); vec3 brown=vec3(.34,.16,.075); vec3 amber=vec3(.72,.39,.14);
      vec3 c=mix(deep,brown,smoothstep(.16,.62,r));
      c=mix(c,amber,pow(max(0.0,sin(a*7.0+1.0)),8.0)*.34);
      c+=fibers*vec3(.42,.24,.105)*inner;
      c*=outer; c+=pow(max(0.0,1.0-abs(r-.88)*28.0),5.0)*vec3(.58,.34,.16);
      gl_FragColor=vec4(c,1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
});
const irisDisc = new THREE.Mesh(new THREE.CircleGeometry(0.565, 128), irisShader); irisDisc.position.z = 0.008; irisGroup.add(irisDisc);
const pupil = new THREE.Mesh(new THREE.CircleGeometry(0.205, 96), new THREE.MeshBasicMaterial({ color: 0x02050a }));
pupil.position.z = 0.018; irisGroup.add(pupil);
const pupilRim = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.018, 12, 128), new THREE.MeshBasicMaterial({ color: 0x9a6036 }));
pupilRim.position.z = 0.02; irisGroup.add(pupilRim);
const glint = new THREE.Mesh(new THREE.CircleGeometry(0.075, 32), new THREE.MeshBasicMaterial({ color: 0xffffff }));
glint.position.set(-0.19, 0.22, 0.03); irisGroup.add(glint);
const glint2 = new THREE.Mesh(new THREE.CircleGeometry(0.028, 24), new THREE.MeshBasicMaterial({ color: 0xd8efff }));
glint2.position.set(0.2, -0.15, 0.03); irisGroup.add(glint2);

function makeLid(points, color, radius) {
  const curve = new THREE.CatmullRomCurve3(points.map(([x,y,z]) => new THREE.Vector3(x,y,z)));
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 100, radius, 10, false), new THREE.MeshStandardMaterial({ color, roughness: .48 }));
  eyeGroup.add(mesh); return mesh;
}
makeLid([[-1.72,0,0.02],[-1.35,.47,.12],[-.65,.73,.19],[0,.79,.2],[.7,.69,.17],[1.35,.39,.1],[1.72,0,.02]],0x59434a,.075);
makeLid([[-1.72,0,.02],[-1.35,-.43,.12],[-.65,-.69,.19],[0,-.75,.2],[.7,-.64,.17],[1.35,-.36,.1],[1.72,0,.02]],0x59434a,.065);

const eyeRim = new THREE.Mesh(new THREE.TorusGeometry(1.22,.012,8,180), new THREE.MeshBasicMaterial({color:0xb8a6a0,transparent:true,opacity:.32}));
eyeRim.scale.set(1.35,.62,1); eyeRim.position.z=.15; eyeGroup.add(eyeRim);

// Quiet starfield; no full-screen color bursts.
function makeStars(count, spread, size, color, opacity) {
  const pos = new Float32Array(count*3);
  for(let i=0;i<count;i++){pos[i*3]=(Math.random()-.5)*spread;pos[i*3+1]=(Math.random()-.5)*spread;pos[i*3+2]=(Math.random()-.5)*spread;}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const points=new THREE.Points(geo,new THREE.PointsMaterial({color,size,transparent:true,opacity,depthWrite:false}));
  scene.add(points);return points;
}
const stars = makeStars(3600, 90, .022, 0xb7c5e8, .68);
const distantDust = makeStars(900, 45, .035, 0x6689bd, .34);

// Restrained black hole: dark center and a thin, warm accretion ring.
const hole = new THREE.Group(); scene.add(hole); hole.visible = false;
const shadow = new THREE.Mesh(new THREE.SphereGeometry(.78, 96, 64), new THREE.MeshBasicMaterial({color:0x000106}));
hole.add(shadow);
const diskMat = new THREE.ShaderMaterial({
  uniforms:{uTime:{value:0}},
  vertexShader:`varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
  fragmentShader:`uniform float uTime; varying vec2 vUv; void main(){
    vec2 p=vUv-.5; float r=length(p)*2.0; float a=atan(p.y,p.x);
    float ring=exp(-pow((r-.61)*18.0,2.0));
    float inner=exp(-pow((r-.76)*35.0,2.0));
    float turbulence=.5+.5*sin(a*9.0-uTime*.7+r*22.0);
    vec3 c=mix(vec3(.30,.20,.53),vec3(.92,.56,.27),turbulence*.55);
    c=mix(c,vec3(.55,.68,.83),smoothstep(.72,.95,r)*.35);
    float alpha=clamp(ring*.55+inner*.24,0.0,.62);
    gl_FragColor=vec4(c*alpha,alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`,
  transparent:true, side:THREE.DoubleSide, depthWrite:false, blending:THREE.NormalBlending
});
const disk = new THREE.Mesh(new THREE.RingGeometry(.8, 1.72, 256), diskMat);
disk.rotation.x = -0.28; hole.add(disk);
const photonRing = new THREE.Mesh(new THREE.TorusGeometry(.84,.018,12,220), new THREE.MeshBasicMaterial({color:0xd9b28a,transparent:true,opacity:.65}));
photonRing.rotation.x=1.32; hole.add(photonRing);

// Dense binary-code heart: thousands of readable 0/1 glyphs form one solid silhouette.
const heartGroup = new THREE.Group(); scene.add(heartGroup); heartGroup.visible = false;
const heartCount = 18000;
function makeDigitTexture(digit) {
  const canvas = document.createElement('canvas');
  canvas.width = 64; canvas.height = 64;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 64, 64);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 54px monospace';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(digit, 32, 34);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  return texture;
}
const digitGeometry = new THREE.PlaneGeometry(0.034, 0.046);
const zeroMaterial = new THREE.MeshBasicMaterial({
  map: makeDigitTexture('0'), color: 0xff79ad, transparent: true,
  opacity: 1, alphaTest: 0.12, depthWrite: false, side: THREE.DoubleSide
});
const oneMaterial = new THREE.MeshBasicMaterial({
  map: makeDigitTexture('1'), color: 0xffd5e5, transparent: true,
  opacity: 1, alphaTest: 0.12, depthWrite: false, side: THREE.DoubleSide
});
const zeroCount = Math.floor(heartCount * 0.5);
const oneCount = heartCount - zeroCount;
const zeroMesh = new THREE.InstancedMesh(digitGeometry, zeroMaterial, zeroCount);
const oneMesh = new THREE.InstancedMesh(digitGeometry, oneMaterial, oneCount);
const digitDummy = new THREE.Object3D();
let zi = 0, oi = 0;
for (let i = 0; i < heartCount; i++) {
  const t = Math.random() * Math.PI * 2;
  const f = Math.sqrt(Math.random());
  const x = 16 * Math.pow(Math.sin(t), 3);
  const y = 13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t);
  digitDummy.position.set(x / 17 * 1.05 * f, y / 17 * 1.05 * f, (Math.random() - .5) * .14);
  digitDummy.rotation.set(0, 0, (Math.random() - .5) * .16);
  const size = .72 + Math.random() * .56;
  digitDummy.scale.set(size, size, 1);
  digitDummy.updateMatrix();
  if (Math.random() < .5) zeroMesh.setMatrixAt(zi++, digitDummy.matrix);
  else oneMesh.setMatrixAt(oi++, digitDummy.matrix);
}
zeroMesh.count = zi;
oneMesh.count = oi;
zeroMesh.instanceMatrix.needsUpdate = true;
oneMesh.instanceMatrix.needsUpdate = true;
heartGroup.add(zeroMesh, oneMesh);
const heartCore = new THREE.Mesh(new THREE.SphereGeometry(.035, 20, 14), new THREE.MeshBasicMaterial({color:0xffc2d5}));
heartCore.position.set(0, -.08, .04);
heartGroup.add(heartCore);

let target=0, progress=0, mx=0, my=0, sx=0, sy=0;
function enter(){
  target=1; $('#app').classList.add('is-entered');
  $('#stateLabel').textContent='FOLLOWING THE GAZE';
  $('#chapterKicker').textContent='THROUGH THE PUPIL · 02';
  $('#chapterTitle').innerHTML='A universe<br>within.';
  $('#chapterText').textContent='The eye does not vanish. We travel inward, through its pupil, toward a small constellation.';
}
function reset(){
  target=0; $('#app').classList.remove('is-entered');
  $('#stateLabel').textContent='THE EYE IS OPEN';
}
$('#enterButton').addEventListener('click',enter);
$('#returnButton').addEventListener('click',reset);
addEventListener('pointermove',e=>{mx=(e.clientX/innerWidth-.5)*2;my=(e.clientY/innerHeight-.5)*2;$('#coordinates').textContent=mx.toFixed(3)+' / '+(-my).toFixed(3);});
addEventListener('touchmove',e=>{if(e.touches[0]){mx=(e.touches[0].clientX/innerWidth-.5)*2;my=(e.touches[0].clientY/innerHeight-.5)*2;}},{passive:true});
addEventListener('wheel',e=>{camera.position.z=clamp(camera.position.z+e.deltaY*.003,9,15);},{passive:true});
let audio=null,osc=null,gain=null,sound=false;
$('#soundToggle').addEventListener('click',()=>{
  const AC=window.AudioContext||window.webkitAudioContext;if(!audio&&AC){audio=new AC();osc=audio.createOscillator();gain=audio.createGain();const filter=audio.createBiquadFilter();osc.type='sine';osc.frequency.value=48;filter.type='lowpass';filter.frequency.value=130;gain.gain.value=0;osc.connect(filter);filter.connect(gain);gain.connect(audio.destination);osc.start();}
  if(!audio)return;if(audio.state==='suspended')audio.resume();sound=!sound;gain.gain.setTargetAtTime(sound ? .025 : 0,audio.currentTime,.5);$('#soundLabel').textContent=sound?'SOUND ON':'SOUND OFF';
});
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);composer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));}
addEventListener('resize',resize);

function animate(){
  requestAnimationFrame(animate);
  const dt=Math.min(clock.getDelta(),.04),t=clock.elapsedTime;
  progress=lerp(progress,target,1-Math.exp(-dt*.72));
  sx=lerp(sx,mx,.035);sy=lerp(sy,my,.035);
  // The iris follows the pointer, as if the eye is watching the visitor.
  // On Enter, the whole eye remains in frame and grows around the pupil.
  const zoom = Math.pow(clamp(progress,0,1), 2.15);
  eyeGroup.visible=true;
  eyeGroup.scale.setScalar(1);
  eyeGroup.rotation.y=sx*.12+Math.sin(t*.22)*.018;
  eyeGroup.rotation.x=-sy*.08+Math.sin(t*.17)*.012;
  eyeGroup.position.y=Math.sin(t*.5)*.025;
  irisGroup.position.x=.03 + (1-progress)*sx*.32;
  irisGroup.position.y=.015 - (1-progress)*sy*.22;
  irisShader.uniforms.uTime.value=t;

  // A restrained ring sits deep inside the pupil during the push-in.
  const holeFade=clamp((progress-.58)/.24,0,1);
  hole.visible=holeFade>.01;
  hole.position.z=-2.25;
  hole.scale.setScalar(.001+holeFade*.42);
  hole.rotation.y=t*.045;
  disk.rotation.z=t*.035;
  diskMat.uniforms.uTime.value=t;
  photonRing.rotation.z=-t*.025;

  // The heart appears in front of the pupil as the camera reaches the iris.
  const heartFade=clamp((progress-.82)/.17,0,1);
  heartGroup.visible=heartFade>.01;
  heartGroup.position.set(0,0,-5.7);
  heartGroup.scale.setScalar(.001+heartFade*.88);
  heartGroup.rotation.y=Math.sin(t*.25)*.035;
  zeroMaterial.opacity=heartFade;\n  oneMaterial.opacity=heartFade;
  stars.rotation.y=t*.002;
  distantDust.rotation.y=-t*.004;
  const journeyZ=11.5-progress*15.0;
  camera.position.z=lerp(camera.position.z,journeyZ,.035);
  camera.position.x=lerp(camera.position.x,(1-progress)*sx*.22,.025);
  camera.position.y=lerp(camera.position.y,-(1-progress)*sy*.14,.025);
  camera.lookAt(0,0,-progress*4.8);
  $('#progressBar').style.width=Math.round(progress*100)+'%';
  $('#stateLabel').textContent=progress<.08?'THE EYE IS OPEN':progress<.7?'CROSSING THE HORIZON':'A SMALL CONSTELLATION';
  composer.render();
}
animate();
setTimeout(()=>$('#loader').classList.add('done'),650);
