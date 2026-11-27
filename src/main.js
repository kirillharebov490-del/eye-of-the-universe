import './style.css';
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

const $ = (s) => document.querySelector(s);
const canvas = $('#universe'), loader = $('#loader'), app = $('#app');
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x03040b); scene.fog = new THREE.FogExp2(0x03040b, .012);
const camera = new THREE.PerspectiveCamera(42, innerWidth/innerHeight, .1, 180); camera.position.set(0,0,13);
const renderer = new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.setSize(innerWidth,innerHeight);
renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.12;
const composer=new EffectComposer(renderer); composer.addPass(new RenderPass(scene,camera));
const bloom=new UnrealBloomPass(new THREE.Vector2(innerWidth,innerHeight),1.25,.72,.12); composer.addPass(bloom);
const clock=new THREE.Clock(); const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)); const mix=(a,b,t)=>a+(b-a)*t;
scene.add(new THREE.AmbientLight(0x7180bd,.55));
const key=new THREE.PointLight(0x9b83ff,42,30);key.position.set(-4,3,6);scene.add(key);
const rim=new THREE.PointLight(0x55dfff,35,25);rim.position.set(4,-2,-3);scene.add(rim);

const eyeGroup=new THREE.Group();scene.add(eyeGroup);
const eyeMat=new THREE.ShaderMaterial({uniforms:{uTime:{value:0},uMorph:{value:0}},vertexShader:`varying vec3 vN;varying vec3 vP;void main(){vN=normalize(normalMatrix*normal);vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float uTime;uniform float uMorph;varying vec3 vN;varying vec3 vP;float n(vec3 p){return .5+.5*sin(p.x*3.1+sin(p.y*4.2+p.z))*sin(p.y*3.7+p.z*2.4);}void main(){vec3 normal=normalize(vN);float fres=pow(1.-max(dot(normal,vec3(0.,0.,1.)),0.),2.2);float grain=n(vP*3.+uTime*.08);vec3 c=mix(vec3(.012,.008,.03),vec3(.22,.13,.42),smoothstep(.15,.95,grain)*.45);c+=fres*mix(vec3(.24,.17,.56),vec3(.08,.72,.92),uMorph)*1.6;float veins=pow(max(0.,sin(vP.x*19.+sin(vP.y*17.)*2.+uTime*.2)),18.);c+=veins*vec3(.08,.28,.42)*(.3+uMorph);gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment> `});
const eye=new THREE.Mesh(new THREE.SphereGeometry(2.12,96,72),eyeMat);eye.scale.set(1.25,.72,.7);eyeGroup.add(eye);
const irisMat=new THREE.ShaderMaterial({uniforms:{uTime:{value:0},uMorph:{value:0}},vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float uTime;uniform float uMorph;varying vec2 vUv;void main(){vec2 p=vUv-.5;float r=length(p)*2.;float a=atan(p.y,p.x);float rays=pow(.5+.5*sin(a*82.+sin(a*17.)*2.+uTime*.22),5.);vec3 col=mix(vec3(.95,.48,.2),vec3(.12,.65,.95),uMorph);col*=.22+rays*1.35;col+=pow(max(0.,1.-abs(r-.67)*18.),8.)*vec3(.7,.5,1.);float ring=pow(max(0.,1.-abs(r-.91)*28.),5.);col+=ring*vec3(.5,.4,1.);col=mix(vec3(.003,.002,.01),col,smoothstep(.15,.22,r));col*=smoothstep(1.,.25,r);gl_FragColor=vec4(col,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment> `});
const iris=new THREE.Mesh(new THREE.CircleGeometry(1,128),irisMat);iris.position.z=1.55;iris.scale.set(1.08,1.08,1);eyeGroup.add(iris);
const pupil=new THREE.Mesh(new THREE.CircleGeometry(.28,96),new THREE.MeshBasicMaterial({color:0x03020b}));pupil.position.z=1.59;eyeGroup.add(pupil);
const rings=new THREE.Group();eyeGroup.add(rings);
for(let i=0;i<5;i++){const m=new THREE.Mesh(new THREE.TorusGeometry(1.16+i*.095,.008+(i%2)*.004,8,180),new THREE.MeshBasicMaterial({color:i%2?0x75dfff:0xa98bff,transparent:true,opacity:.35-i*.045}));m.position.z=1.48-i*.025;m.rotation.z=i*.22;rings.add(m);}

function stars(count,spread,size,color,opacity){const a=new Float32Array(count*3);for(let i=0;i<count;i++){a[i*3]=(Math.random()-.5)*spread;a[i*3+1]=(Math.random()-.5)*spread;a[i*3+2]=(Math.random()-.5)*spread;}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(a,3));const p=new THREE.Points(g,new THREE.PointsMaterial({color,size,transparent:true,opacity,blending:THREE.AdditiveBlending,depthWrite:false}));scene.add(p);return p;}
const starsFar=stars(6500,110,.019,0xaaa3d8,.75),starsNear=stars(1500,60,.034,0x7adfff,.55);
const dustCount=2200,dustPos=new Float32Array(dustCount*3),dustCol=new Float32Array(dustCount*3);
for(let i=0;i<dustCount;i++){const a=Math.random()*Math.PI*2,r=2.7+Math.random()*5.5;dustPos.set([Math.cos(a)*r,(Math.random()-.5)*2.2,Math.sin(a)*r*.42],i*3);const c=new THREE.Color().setHSL(.58+Math.random()*.22,.8,.55);dustCol.set([c.r,c.g,c.b],i*3);}
const dustGeo=new THREE.BufferGeometry();dustGeo.setAttribute('position',new THREE.BufferAttribute(dustPos,3));dustGeo.setAttribute('color',new THREE.BufferAttribute(dustCol,3));
const dust=new THREE.Points(dustGeo,new THREE.PointsMaterial({size:.026,vertexColors:true,transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false}));scene.add(dust);
const nebula=new THREE.Group();scene.add(nebula);
for(let n=0;n<8;n++){const a=new Float32Array(1500);for(let i=0;i<500;i++){const t=Math.random()*Math.PI*2,r=Math.random()*3;a.set([Math.cos(t)*r,Math.sin(t)*r,(Math.random()-.5)*.5],i*3);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(a,3));const p=new THREE.Points(g,new THREE.PointsMaterial({color:[0x4530a0,0x205d9a,0x8c367e,0x284f86][n%4],size:.04,transparent:true,opacity:.24,blending:THREE.AdditiveBlending,depthWrite:false}));p.position.set((Math.random()-.5)*16,(Math.random()-.5)*10,-4-Math.random()*9);p.scale.setScalar(.8+Math.random()*1.8);nebula.add(p);}

const hole=new THREE.Group();scene.add(hole);hole.visible=false;
hole.add(new THREE.Mesh(new THREE.SphereGeometry(.72,64,64),new THREE.MeshBasicMaterial({color:0x010106})));
const diskMat=new THREE.ShaderMaterial({uniforms:{uTime:{value:0}},vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float uTime;varying vec2 vUv;void main(){vec2 p=vUv-.5;float r=length(p)*2.;float a=atan(p.y,p.x);float band=exp(-pow((r-.55)*13.,2.));float swirl=.5+.5*sin(a*8.-uTime*1.5+r*24.);vec3 c=mix(vec3(.15,.1,.7),vec3(.15,.8,1.),swirl);c=mix(c,vec3(1.,.55,.22),pow(swirl,5.)*.8);float outer=exp(-pow((r-.78)*22.,2.));c+=outer*vec3(.4,.22,1.);float alpha=(band+outer*.7)*.95;gl_FragColor=vec4(c*(band+outer*.7),alpha);}`,transparent:true,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false});
const disk=new THREE.Mesh(new THREE.RingGeometry(.78,2.25,256),diskMat);disk.rotation.x=-.22;hole.add(disk);
const lens=new THREE.Mesh(new THREE.TorusGeometry(.92,.035,16,220),new THREE.MeshBasicMaterial({color:0xb8a0ff,transparent:true,opacity:.8}));lens.rotation.x=1.35;hole.add(lens);
const halo=new THREE.Mesh(new THREE.SphereGeometry(1.05,64,64),new THREE.MeshBasicMaterial({color:0x4c32b5,transparent:true,opacity:.12,side:THREE.BackSide}));hole.add(halo);

const heartGroup=new THREE.Group();scene.add(heartGroup);heartGroup.visible=false;
const heartCount=18000,hp=new Float32Array(heartCount*3),hc=new Float32Array(heartCount*3);
for(let i=0;i<heartCount;i++){const t=Math.random()*Math.PI*2,f=Math.sqrt(Math.random());const x=16*Math.pow(Math.sin(t),3),y=13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t);hp.set([x/17*1.8*f,y/17*1.8*f,(Math.random()-.5)*.32],i*3);const c=new THREE.Color().setHSL(.88+Math.random()*.08,.85,.58+Math.random()*.18);hc.set([c.r,c.g,c.b],i*3);}
const hg=new THREE.BufferGeometry();hg.setAttribute('position',new THREE.BufferAttribute(hp,3));hg.setAttribute('color',new THREE.BufferAttribute(hc,3));
const heart=new THREE.Points(hg,new THREE.PointsMaterial({size:.025,vertexColors:true,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));heartGroup.add(heart);

let target=0,morph=0,entered=false,mx=0,my=0,sx=0,sy=0,audio=null,osc=null,gain=null,sound=false;
function enter(){if(entered)return;entered=true;target=1;app.classList.add('is-entered');$('#stateLabel').textContent='EVENT HORIZON';$('#chapterKicker').textContent='EVENT HORIZON · 02';$('#chapterTitle').innerHTML='Beyond the edge<br>of everything.';$('#chapterText').textContent='A black hole does not destroy the universe. It changes the way we understand it.';}
function reset(){entered=false;target=0;app.classList.remove('is-entered');$('#stateLabel').textContent='OBSERVING';}
$('#enterButton').addEventListener('click',enter);$('#returnButton').addEventListener('click',reset);
addEventListener('pointermove',e=>{mx=(e.clientX/innerWidth-.5)*2;my=(e.clientY/innerHeight-.5)*2;$('#coordinates').textContent=mx.toFixed(3)+' / '+(-my).toFixed(3);});
addEventListener('touchmove',e=>{if(e.touches[0]){mx=(e.touches[0].clientX/innerWidth-.5)*2;my=(e.touches[0].clientY/innerHeight-.5)*2;}},{passive:true});
addEventListener('wheel',e=>{camera.position.z=clamp(camera.position.z+e.deltaY*.004,8,18);},{passive:true});
$('#soundToggle').addEventListener('click',()=>{const AC=window.AudioContext||window.webkitAudioContext;if(!audio){if(!AC)return;audio=new AC();osc=audio.createOscillator();gain=audio.createGain();const filter=audio.createBiquadFilter();osc.type='sine';osc.frequency.value=55;filter.type='lowpass';filter.frequency.value=180;gain.gain.value=0;osc.connect(filter);filter.connect(gain);gain.connect(audio.destination);osc.start();}if(audio.state==='suspended')audio.resume();sound=!sound;gain.gain.setTargetAtTime(sound ? .035 : 0,audio.currentTime,.5);$('#soundLabel').textContent=sound?'SOUND ON':'SOUND OFF';});
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);composer.setSize(innerWidth,innerHeight);bloom.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,2));}addEventListener('resize',resize);
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04),t=clock.elapsedTime;morph=mix(morph,target,1-Math.exp(-dt*1.4));sx=mix(sx,mx,.035);sy=mix(sy,my,.035);
eyeMat.uniforms.uTime.value=t;eyeMat.uniforms.uMorph.value=morph;irisMat.uniforms.uTime.value=t;irisMat.uniforms.uMorph.value=morph;eyeGroup.rotation.y=sx*.16+Math.sin(t*.18)*.035;eyeGroup.rotation.x=-sy*.11+Math.sin(t*.23)*.018;eyeGroup.scale.setScalar(1-morph*.28);eyeGroup.position.y=Math.sin(t*.55)*.08;iris.scale.setScalar(1.08*(1-morph*.18));pupil.scale.setScalar(.28*(1-morph*.8));rings.rotation.z=t*.035;
starsFar.rotation.y=t*.003;starsNear.rotation.y=-t*.009;dust.rotation.y=t*.025;dust.rotation.z=Math.sin(t*.12)*.08;nebula.rotation.y=t*.008;
hole.visible=morph>.12;hole.scale.setScalar(Math.max(.001,morph*1.12));disk.rotation.z=t*.12;diskMat.uniforms.uTime.value=t;lens.rotation.z=-t*.18;
heartGroup.visible=morph>.88;heartGroup.position.set(0,0,1.1);heartGroup.rotation.y=Math.sin(t*.3)*.12;heartGroup.scale.setScalar(Math.max(.001,(morph-.88)/.12));heart.material.opacity=clamp((morph-.88)/.12,0,1)*.92;
camera.position.x=mix(camera.position.x,sx*.42,.025);camera.position.y=mix(camera.position.y,-sy*.28,.025);camera.lookAt(0,0,0);
$('#progressBar').style.width=Math.round(morph*100)+'%';$('#stateLabel').textContent=morph<.08?'OBSERVING':morph<.9?'CROSSING HORIZON':'A NEW UNIVERSE';composer.render();}
animate();setTimeout(()=>loader.classList.add('done'),700);