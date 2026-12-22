// PROTOTYPE, throwaway. The settled cut-paper look, copied from prototype/look-on-phone (storybook.html), with a new small sea.
import * as THREE from 'three';
export {THREE};
const $=id=>document.getElementById(id); export const TAU=Math.PI*2, rnd=(a,b)=>a+Math.random()*(b-a);
const LOOKS={F:{name:'Cut paper',tilt:52,fov:30}}, look='F';
export const SIZE={medium:2.1}, BLUR=[.2,.5,.8], LIGHT={sky:0x6864b0,ground:0x221d48,hemi:.8,moon:.6,lamp:1400,fog:0x1a1838}, VIEW=560, FERRY_AT=.38;
// Port points are where the Ferry docks; the buildings stand just above them. Closer together than the real sea.
export const PORTS=[[800,700],[3300,1500],[1800,4500]], SEA=[4000,4800], BELL=[1800,3800];
export const ROCKS=[[420,900,60],[1240,620,45],[1500,1500,60],[1640,1560,40],[2300,900,60],[2450,1900,55],[1150,2050,50],[2050,2650,55],[2800,1150,45],[700,1900,60],[3500,2200,60],[1250,3500,70],[2400,3550,70]];
export const MUD=[[1500,2350,190],[2050,2150,170],[1050,2700,170],[2350,2650,160],[3000,2500,180]];
// Further from a Port is richer and slower. "It" is the Equipment inside.
export const WRECKS=[{x:1130,y:1080,brass:9,it:'vent',dur:2.2},{x:560,y:1320,brass:8,dur:2.2},{x:1900,y:1250,brass:18,it:'plate',dur:3.5},{x:3050,y:1950,brass:8,dur:2.2},{x:1650,y:2700,brass:42,it:'skids',dur:6},{x:2000,y:2420,brass:38,it:'plate',dur:5.5}];
export const SOLID=[...ROCKS,...PORTS.map(p=>[p[0],p[1]-95,72])];
// ---- Placeholder drawings: one set of shapes, painted three ways ----
// Each shape: path, colour, and optionally w (draw as a line this wide) or glow.
const dot=(x,y,r)=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`;
const silt=(w,y)=>[{p:`M2 ${y+13} C4 ${y+2} 14 ${y-3} 24 ${y+3} C34 ${y-5} 48 ${y-2} 56 ${y+3} C66 ${y-5} 84 ${y-3} ${w-2} ${y+13}Z`,c:'#4f6660'},{p:`M14 ${y+12} C18 ${y+5} 28 ${y+4} 34 ${y+9} C44 ${y+3} 60 ${y+4} 66 ${y+12}Z`,c:'#7f9a86'}];
export const ART={
boot:{w:23,h:23,vw:100,vh:100,s:[
 {p:'M22 12 C34 5 54 6 61 12 C58 26 57 38 60 49 C76 50 94 56 96 72 C97 82 94 87 88 87 L26 87 C19 86 18 78 21 70 C26 50 17 30 22 12Z',c:'#94607f'},
 {p:'M25 12 C36 7 52 8 58 13 C50 18 34 18 25 12Z',c:'#33233f'},
 {p:'M20 17 C32 25 50 25 62 18 C63 23 62 27 60 30 C48 35 32 34 21 28Z',c:'#c08fa4'},
 {p:'M44 40 L60 36 M43 50 L61 46',c:'#e2c9a6',w:3},
 {p:'M22 71 C44 79 72 78 96 71 C97 79 94 84 89 85 L28 85 C22 84 21 78 22 71Z',c:'#291a36'},
 {p:'M32 75 L37 83 L42 77Z M48 78 L53 85 L58 78Z M64 77 L69 84 L74 76Z M80 75 L84 81 L88 73Z',c:'#f1e4c8'},
 {p:dot(64,59,6.5),c:'#d9ffb8',glow:1},{p:dot(81,62,5),c:'#d9ffb8',glow:1},{p:dot(66,60,2.3)+dot(82.5,63,1.9),c:'#1b2a26'},...silt(100,85)]},
pot:{w:26,h:23.5,vw:112,vh:100,s:[
 {p:'M14 72 C2 66 0 48 12 40 C10 50 16 54 22 48 C26 60 22 70 14 72Z',c:'#c0788c'},{p:'M98 72 C110 66 112 48 100 40 C102 50 96 54 90 48 C86 60 90 70 98 72Z',c:'#c0788c'},
 {p:'M16 86 C12 46 32 22 56 22 C80 22 100 46 96 86Z',c:'#2c3358'},
 {p:'M56 86 L56 22 M34 86 C31 56 40 34 54 23 M78 86 C81 56 72 34 58 23 M19 60 C40 67 72 67 93 60 M29 40 C44 46 68 46 83 40',c:'#a3b4da',w:4.5},
 {p:'M44 22 C38 5 74 5 68 22',c:'#d6b67c',w:5},
 {p:dot(42,55,9),c:'#d9ffb8',glow:1},{p:dot(70,55,9),c:'#d9ffb8',glow:1},{p:dot(44,57,3.4)+dot(68,57,3.4),c:'#1b2a26'},
 {p:'M10 78 C36 87 76 87 102 78 C104 84 103 88 101 90 C76 98 36 98 11 90 C9 88 8 84 10 78Z',c:'#7486b6'},...silt(112,87)]},
anchor:{w:24,h:29,vw:100,vh:122,s:[
 {p:dot(50,14,9),c:'#c3d0e8',w:6},
 {p:'M43 24 L57 24 C56 50 57 76 59 102 L41 102 C43 76 44 50 43 24Z',c:'#8295bd'},
 {p:'M16 32 C36 26 64 26 84 32 C87 36 87 39 84 42 C64 36 36 36 16 42 C13 39 13 36 16 32Z',c:'#b98a62'},
 {p:'M4 62 L24 74 L17 78 C24 94 38 99 50 99 C62 99 76 94 83 78 L76 74 L96 62 L97 92 L90 86 C80 108 64 113 50 113 C36 113 20 108 10 86 L3 92Z',c:'#9fb0d4'},
 {p:'M60 34 C72 46 54 54 66 66 C74 76 60 82 66 92',c:'#6f9f7c',w:4},
 {p:dot(50,60,10.5),c:'#d9ffb8',glow:1},{p:dot(51,62,4),c:'#1b2a26'},{p:'M38 52 C44 46 56 46 62 54 C56 51 46 51 38 52Z',c:'#5b6b94'},...silt(100,108)]},
bell:{w:52,h:53,vw:100,vh:102,s:[
 {p:'M40 14 C36 0 64 0 60 14',c:'#3f8580',w:6},
 {p:'M50 11 C73 11 78 34 80 56 C82 72 88 80 97 88 L3 88 C12 80 18 72 20 56 C22 34 27 11 50 11Z',c:'#4c9689'},
 {p:'M50 11 C36 13 32 34 30 54 C28 70 24 80 16 88 L3 88 C12 80 18 72 20 56 C22 34 27 11 50 11Z',c:'#86ccb4'},
 {p:'M19 62 C40 69 60 69 81 62 L83 70 C60 77 40 77 17 70Z',c:'#2b6468'},
 {p:'M70 18 L63 28 L70 35 L64 44',c:'#17343f',w:2.5},
 {p:'M27 40 C32 34 43 38 45 48 C39 55 29 53 27 40Z',c:'#d9ffb8',glow:1},{p:'M73 42 C68 36 57 40 55 48 C61 55 71 53 73 42Z',c:'#d9ffb8',glow:1},{p:dot(38,47,2.6)+dot(62,48,2.6),c:'#17343f'},
 {p:'M38 60 C44 55 56 55 62 60 C56 63 44 63 38 60Z',c:'#17343f'},
 {p:'M3 85 C30 94 70 94 97 85 C99 89 99 93 97 95 C70 102 30 102 3 95 C1 93 1 89 3 85Z',c:'#9ad8bf'},...silt(100,92)]},
pike:{w:19,h:26,vw:80,vh:110,s:[
 {p:'M69 6 L61 106',c:'#c79a5e',w:3.4},{p:'M70 0 L77 18 L70 14 L62 17Z',c:'#f4f7ff'},
 {p:'M22 92 L36 92 L36 106 L16 106 C16 101 20 100 22 98Z M40 92 L54 92 L54 98 C58 100 60 102 59 106 L40 106Z',c:'#35406e'},
 {p:'M16 95 C11 72 18 50 30 43 L46 43 C58 50 63 72 58 95 C46 100 28 100 16 95Z',c:'#f0b03a'},
 {p:'M42 45 C50 60 52 80 47 97 L58 95 C63 72 58 50 46 43Z',c:'#c67f2c'},
 {p:'M37 52 L36 96',c:'#a8641f',w:2},
 {p:'M24 30 C24 44 30 48 38 48 C46 48 52 44 52 30Z',c:'#edbd94'},
 {p:'M25 37 C28 50 48 50 51 37 C53 50 46 57 38 57 C30 57 23 50 25 37Z',c:'#8f4b3a'},
 {p:dot(33,34,1.9)+dot(44,34,1.9),c:'#2a1c30'},
 {p:'M8 32 C16 27 18 9 38 8 C56 8 58 24 70 33 C54 29 26 27 8 36Z',c:'#ffd161'},{p:'M19 24 C32 19 46 20 58 25 L60 29 C46 25 30 25 17 28Z',c:'#c67f2c'},
 {p:'M48 54 C57 55 64 58 68 63 L63 71 C56 67 50 67 45 65Z',c:'#f0b03a'},{p:dot(65.5,66,4.6),c:'#edbd94'}]}};
const INK='#1c1530', shade=(c,k)=>{const q=new THREE.Color(c);k>0?q.lerp(new THREE.Color('#fff1d8'),k):q.lerp(new THREE.Color('#1d1640'),-k);return'#'+q.getHexString()};
export function paint(g,style,s,vw,vh){const p=new Path2D(s.p);g.lineCap=g.lineJoin='round';
  if(s.w){if(style==='E'){g.strokeStyle=INK;g.lineWidth=s.w+4;g.stroke(p)}if(style==='F'){g.save();g.shadowColor='#0b0820cc';g.shadowBlur=6;g.shadowOffsetY=5;g.strokeStyle=s.c;g.lineWidth=s.w+.8;g.stroke(p);g.restore()}
    g.strokeStyle=s.c;g.lineWidth=s.w;g.stroke(p);if(style==='D'){g.save();g.translate(-s.w*.16,-s.w*.16);g.strokeStyle=shade(s.c,.4);g.lineWidth=s.w*.35;g.globalAlpha=.6;g.stroke(p);g.restore()}return}
  if(style==='F'){g.save();g.shadowColor='#0b0820dd';g.shadowBlur=8;g.shadowOffsetX=2;g.shadowOffsetY=6;g.fillStyle=s.c;g.fill(p);g.restore()}
  g.fillStyle=s.c;g.fill(p);if(s.glow){if(style==='E'){g.strokeStyle=INK;g.lineWidth=2.4;g.stroke(p)}return}
  g.save();g.clip(p);
  if(style==='D'){for(let i=0;i<46;i++){const x=rnd(0,vw),y=rnd(0,vh),k=(1-(x/vw*.5+y/vh))*.75+rnd(-.22,.22);g.strokeStyle=shade(s.c,Math.max(-.55,Math.min(.5,k)));g.globalAlpha=.42;g.lineWidth=rnd(4,11);g.beginPath();g.moveTo(x-12,y+rnd(-3,8));g.quadraticCurveTo(x,y-7,x+13,y+rnd(-5,5));g.stroke()}}
  if(style==='E'){const w=g.createLinearGradient(0,0,vw*.5,vh);w.addColorStop(0,shade(s.c,.42));w.addColorStop(.5,s.c+'00');w.addColorStop(1,shade(s.c,-.45));g.fillStyle=w;g.fillRect(0,0,vw,vh);g.globalAlpha=.35;g.strokeStyle=shade(s.c,-.6);g.lineWidth=9;g.stroke(p);
    g.globalAlpha=.4;g.strokeStyle=INK;g.lineWidth=1.1;for(let i=0;i<vw+vh;i+=6)if(i>vw*.95){g.beginPath();g.moveTo(i,0);g.lineTo(i-vh*.8,vh);g.stroke()}}
  if(style==='F'){g.globalAlpha=.75;g.strokeStyle=shade(s.c,.5);g.lineWidth=2.4;g.translate(.6,.9);g.stroke(p);g.globalAlpha=.1;for(let i=0;i<260;i++){g.fillStyle=i%2?'#fff':'#000';g.fillRect(rnd(0,vw),rnd(0,vh),2.4,.8)}}
  g.restore();if(style==='E'){g.strokeStyle=INK;g.lineWidth=2.6;g.stroke(p);g.save();g.translate(.9,-.7);g.lineWidth=1.1;g.stroke(p);g.restore()}}
const finish=(c,wrap)=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;if(wrap)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
function sprite(name,style,flip){const A=ART[name],K=name==='bell'?5:2.6,pad=4;
  const make=glow=>{const c=document.createElement('canvas');c.width=(A.vw+pad*2)*K;c.height=(A.vh+pad)*K;const g=c.getContext('2d');if(glow){g.fillStyle='#000';g.fillRect(0,0,c.width,c.height)}
    if(flip){g.translate(c.width,0);g.scale(-1,1)}g.scale(K,K);g.translate(pad,pad);
    for(const s of A.s)if(!glow)paint(g,style,s,A.vw,A.vh);else if(s.glow){g.shadowColor='#5fe08a';g.shadowBlur=26;g.fillStyle=s.c;g.fill(new Path2D(s.p))}else if(s.c==='#1b2a26'||s.c==='#17343f'){g.shadowBlur=0;g.fillStyle='#000';g.fill(new Path2D(s.p))}
    return finish(c)};
  return{map:make(false),glow:make(true)}}

// ---- Renderer: scene, then a quarter-size blur, then both mixed by screen height (tilt-shift) ----
export const cv=$('c'), renderer=new THREE.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'});
renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.15; renderer.info.autoReset=false;
const scene=new THREE.Scene(), persp=new THREE.PerspectiveCamera(), ortho=new THREE.OrthographicCamera(); let cam=persp;
scene.fog=new THREE.Fog(0,1,2);
const rt=n=>new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:n,depthBuffer:n>=0});
let full=rt(4); const halfA=rt(0), halfB=rt(0); halfA.depthBuffer=halfB.depthBuffer=false;
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const blurMat=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,uniforms:{t:{value:null},d:{value:new THREE.Vector2()}},vertexShader:VS,
  fragmentShader:`varying vec2 v;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.227;
  c+=(texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316;c+=(texture2D(t,v+d*3.231).rgb+texture2D(t,v-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}`});
const mixMat=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{t:{value:null},b:{value:null},band:{value:new THREE.Vector4()},fogK:{value:0},time:{value:0},asp:{value:2}},vertexShader:VS,
  fragmentShader:`varying vec2 v;uniform sampler2D t,b;uniform vec4 band;uniform float fogK,time,asp;void main(){vec3 s=texture2D(t,v).rgb;
  if(band.w>0.){vec3 l=texture2D(b,v).rgb;s=mix(s,l,smoothstep(band.x,band.y,abs(v.y-band.z)))+max(l-.55,0.)*.35;}
  if(fogK>0.){vec2 q=vec2(v.x-.5,(v.y-band.z)*asp);float a=atan(q.y,q.x);float r=length(q)+.035*sin(a*5.+time*.5)+.03*sin(a*9.-time*.8)+.02*sin(q.x*30.+time)*sin(q.y*26.-time*.7);
    float edge=mix(1.25,.42,fogK);float m=smoothstep(edge,edge+.34,r)*mix(.4,.68,fogK);float puff=.9+.06*sin(q.x*9.+q.y*4.+time*.4)+.06*sin(q.y*7.-q.x*3.-time*.3);s=mix(s,vec3(.36,.38,.47)*puff,m);}
  s*=1.-.35*smoothstep(.45,.95,distance(v,vec2(.5,.55)));gl_FragColor=vec4(s,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.rgb+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5)-.5)/255.;}`});
const quadCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1), quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),blurMat), quadScene=new THREE.Scene(); quad.frustumCulled=false; quadScene.add(quad);
const pass=(mat,to)=>{quad.material=mat;renderer.setRenderTarget(to);renderer.render(quadScene,quadCam)};

// ---- Lights: moon, lamp, nearest Port, Bell, plus a sky fill ----
export const hemi=new THREE.HemisphereLight(), moon=new THREE.DirectionalLight(0xc4c8ff), lamp=new THREE.PointLight(0xffa040,1,380,1.05), portLamp=new THREE.PointLight(0xffa040,900,420,1.05), bellLamp=new THREE.PointLight(0x7dffa0,260,320,1);
moon.position.set(-600,900,300); bellLamp.position.set(BELL[0],60,BELL[1]+30); scene.add(hemi,moon,lamp,portLamp,bellLamp);

// ---- World ----
const lam=(color,more)=>{const m=new THREE.MeshLambertMaterial({color,...more});painted.push(m);return m}, painted=[], glowM=c=>new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(1.8)});
// Seamless painted tile: every mark is repeated across the edges.
function tile(size,base,draw){const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,size,size);g.lineCap='round';
  draw(g,f=>{for(const ox of [-size,0,size])for(const oy of [-size,0,size]){g.save();g.translate(ox,oy);f();g.restore()}});return finish(c,true)}
const any=l=>l[Math.random()*l.length|0];
function strokes(g,rep,size,cols,n,len,wid,alpha,bend=10){for(let i=0;i<n;i++){const x=rnd(0,size),y=rnd(0,size),l=rnd(...len),b=rnd(-bend,bend),c=any(cols),w=rnd(...wid),a=rnd(...alpha);rep(()=>{g.strokeStyle=c;g.lineWidth=w;g.globalAlpha=a;g.beginPath();g.moveTo(x-l/2,y);g.quadraticCurveTo(x,y-b,x+l/2,y+b*.3);g.stroke()})}}
function blots(g,rep,size,cols,n,rad,alpha){for(let i=0;i<n;i++){const x=rnd(0,size),y=rnd(0,size),q=rnd(...rad),c=any(cols);rep(()=>{const e=g.createRadialGradient(x,y,q*.2,x,y,q);e.addColorStop(0,c);e.addColorStop(.85,c+'aa');e.addColorStop(1,c+'00');g.fillStyle=e;g.globalAlpha=alpha;g.fillRect(x-q,y-q,q*2,q*2)})}}
function waves(g,rep,size,cols,n,w,alpha){for(let i=0;i<n;i++){const x=rnd(0,size),y=rnd(0,size),c=any(cols),k=rnd(.7,1.4);rep(()=>{g.strokeStyle=c;g.lineWidth=w*k;g.globalAlpha=alpha;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+13*k,y-13*k,x+27*k,y);g.quadraticCurveTo(x+40*k,y-11*k,x+52*k,y+1);g.stroke()})}}
const SEA_PX=1024, seaTex={
  F:tile(SEA_PX,'#50557f',g=>{const cols=['#4b507c','#565d8b','#4f6289','#5d5a8a'];for(let i=-1;i<=16;i++){g.save();g.shadowColor='#17133599';g.shadowBlur=9;g.shadowOffsetY=-4;g.fillStyle=cols[(i+16)%4];g.beginPath();g.moveTo(-20,i*64+90);for(let x=-20;x<=1044;x+=4)g.lineTo(x,i*64-15*Math.abs(Math.sin((x/1024*8+(i%2)*.5)*Math.PI)));g.lineTo(1044,i*64+90);g.fill();g.restore();
    g.strokeStyle='#aab2da';g.globalAlpha=.35;g.lineWidth=2;g.beginPath();for(let x=-20;x<=1044;x+=4)g.lineTo(x,i*64+1-15*Math.abs(Math.sin((x/1024*8+(i%2)*.5)*Math.PI)));g.stroke();g.globalAlpha=1}})};
const mudTex={
  F:tile(512,'#5d5470',(g,r)=>{for(let i=0;i<34;i++){const x=rnd(0,512),y=rnd(0,512),q=rnd(26,70),c=any(['#665c7a','#574e69','#6f6a80']);r(()=>{g.shadowColor='#17133588';g.shadowBlur=8;g.shadowOffsetY=4;g.fillStyle=c;g.beginPath();g.ellipse(x,y,q,q*.55,0,0,TAU);g.fill()})}})};
// Near-white paint marks, tinted by each solid object's own colour.
const coat={F:tile(256,'#ece6e2',(g,r)=>strokes(g,r,256,['#ffffff','#c9c0c8'],240,[3,9],[1,2],[.3,.6],1))};
const flat=(geo,mat,y)=>{const m=new THREE.Mesh(geo,mat);m.rotation.x=-Math.PI/2;m.position.y=y;scene.add(m);return m};
const SEA_W=640, seaMat=new THREE.MeshLambertMaterial(), mudMat=new THREE.MeshLambertMaterial(), shoreMat=new THREE.MeshLambertMaterial({color:0xaab4d8,transparent:true,opacity:.4});
for(const k in seaTex)seaTex[k].repeat.setScalar(8000/SEA_W);
flat(new THREE.PlaneGeometry(8000,8000),seaMat,0).position.set(1800,0,2400);
for(const [x,z,r] of MUD){const s=new THREE.Shape(),n=70;for(let i=0;i<n;i++){const a=i/n*TAU,q=r*(1+.1*Math.sin(a*3+x)+.07*Math.sin(a*7+z));s[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}
  const g=new THREE.ShapeGeometry(s),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/330,uv.getY(i)/330);const e=flat(g,shoreMat,1);e.position.set(x,1,z);e.scale.set(1.06,1.06,1);flat(g,mudMat,1.6).position.set(x,1.6,z)}
export const dummy=new THREE.Object3D();
function inst(geo,mat,n){const m=new THREE.InstancedMesh(geo,mat,n);m.frustumCulled=false;m.count=0;scene.add(m);return m}
const inkM=w=>{const m=new THREE.MeshBasicMaterial({color:INK,side:THREE.BackSide});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position+normalize(position*vec3(.02,.02,.02)+normal)*${w.toFixed(3)};`)};m.customProgramCacheKey=()=>'ink'+w;inks.push(m);return m}, inks=[];
const inkRock=inkM(.05), inkBox=inkM(1.3), inkFerry=inkM(.7);
const rockGeo=new THREE.IcosahedronGeometry(1,2);{const p=rockGeo.attributes.position,v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const k=1+.13*Math.sin(v.x*4+1)*Math.cos(v.z*5)+.1*Math.sin(v.y*6+v.x*3);p.setXYZ(i,v.x*k,v.y*k,v.z*k)}rockGeo.computeVertexNormals();
  const n=rockGeo.attributes.normal;for(let i=0;i<n.count;i++){v.fromBufferAttribute(p,i).normalize();const f=new THREE.Vector3().fromBufferAttribute(n,i).lerp(v,.55).normalize();n.setXYZ(i,f.x,f.y,f.z)}}
const rocks=inst(rockGeo,lam(0x9a96c2),ROCKS.length*4), rockInk=inst(rockGeo,inkRock,ROCKS.length*4);
for(const [x,z,r] of ROCKS)for(let i=0;i<4;i++){const a=i*2.4+x,d=i?r*.55:0,s=i?r*.45:r*.72;dummy.position.set(x+Math.cos(a)*d,s*.1,z+Math.sin(a)*d);dummy.scale.set(s,s*rnd(.9,1.35),s);dummy.rotation.set(0,a*2,0);dummy.updateMatrix();for(const m of [rocks,rockInk])m.setMatrixAt(m.count++,dummy.matrix)}
const box=(p,mat,w,h,d,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);p.add(m);if(mat!==window_&&w*h*d>500)m.add(new THREE.Mesh(m.geometry,inkBox));return m};
const window_=glowM(0xffb84d), wood=lam(0x8a6a58),stone=lam(0x7d78a0),plaster=[lam(0xd8c8b8),lam(0xb9a6b8),lam(0xc7b48e)],roof=lam(0x7d4f78,{flatShading:true});
for(const [x,z] of PORTS){const p=new THREE.Group();p.position.set(x,0,z-100);scene.add(p);box(p,stone,190,16,80,0,8,-10);box(p,wood,16,8,60,-58,9,55);box(p,wood,16,8,60,58,9,55);
  [[-62,38,44],[-14,60,40],[36,32,48],[74,48,30]].forEach(([hx,h,w],i)=>{const lean=[.05,-.04,.06,-.05][i];box(p,plaster[i%3],w,h,34,hx,16+h/2,-20).rotation.z=lean;box(p,stone,6,18,6,hx+w*.25,h+34,-24);const r=new THREE.Mesh(new THREE.ConeGeometry(w*.8,34,4),roof);r.rotation.y=Math.PI/4;r.scale.z=.8;r.rotation.z=lean;r.position.set(hx-lean*h*.5,32+h,-20);r.add(new THREE.Mesh(r.geometry,inkBox));p.add(r);
    box(p,window_,7,9,2,hx-8,16+h*.55,-3);box(p,window_,7,9,2,hx+8,16+h*.55,-3)});
  for(const lx of [-58,58]){box(p,wood,3,34,3,lx,28,80);box(p,window_,8,8,8,lx,46,80)}}
{const [x,z]=PORTS[2],g=box(scene,wood,130,30,6,x,22,z-20);box(scene,stone,8,46,8,x,26,z-19);g.rotation.z=.02}
function solid(pts,h,mat,ink){const o=pts instanceof THREE.Shape?pts:new THREE.Shape(pts.map(p=>new THREE.Vector2(...p))),g=new THREE.ExtrudeGeometry(o,{depth:h,bevelEnabled:true,bevelSize:.9,bevelThickness:.9,bevelSegments:2,curveSegments:12});
  const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/34,uv.getY(i)/34);g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,mat);if(ink)m.add(new THREE.Mesh(g,ink));return m}
function hull(s,h,mat,ink){const o=new THREE.Shape();o.moveTo(26*s,0);o.bezierCurveTo(16*s,-11*s,4*s,-13.5*s,-19*s,-11*s);o.quadraticCurveTo(-23*s,0,-19*s,11*s);o.bezierCurveTo(4*s,13.5*s,16*s,11*s,26*s,0);return solid(o,h,mat,ink)}
export const wreckModels=[];for(const {x,y:z} of WRECKS){const w=new THREE.Group();wreckModels.push(w);const a=hull(1.5,16,lam(0x6d5a70),inkBox),b=hull(1.3,1,lam(0x3a3048));b.position.y=16;w.add(a,b);box(w,wood,3,60,3,0,34,0);box(w,wood,3,3,26,0,50,0);w.position.set(x,-6,z-26);w.rotation.set(.35,x,.22);scene.add(w)}
export const ferry=new THREE.Group();scene.add(ferry);
{const at=(m,x,y,z)=>{m.position.set(x,y,z);ferry.add(m);return m}, sq=(w,d)=>[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]];
 at(hull(.96,5,lam(0xb5444c),inkFerry),0,0,0);at(hull(1.04,1.6,lam(0xfbefd8),inkFerry),0,6,0);at(hull(.9,.6,lam(0xc79a6c)),0,8,0);
 at(solid(sq(13,12),10,lam(0xfbefd8),inkFerry),-9,9.5,0);at(solid(sq(17,16),1.6,lam(0x3f68a0),inkFerry),-9,20.5,0);
 for(const s of [-1,1])for(const x of [-13,-5])box(ferry,window_,4.4,4.6,.6,x,15.5,s*7.1);box(ferry,window_,.6,4.6,7,-1.4,15.5,0);
 const pipe=(r,h,c,x,y,z)=>{const m=at(new THREE.Mesh(new THREE.CylinderGeometry(r,r*1.1,h,12),lam(c)),x,y,z);m.add(new THREE.Mesh(m.geometry,inkFerry))};pipe(2.6,9,0xb5444c,-14,26,3);pipe(2.8,2,0xfbefd8,-14,28,3);pipe(.7,16,0x6d4f4a,-6,29,-3);
 at(new THREE.Mesh(new THREE.SphereGeometry(3.1,12,10),glowM(0xffc978)),-6,38,-3);
 const ringM=at(new THREE.Mesh(new THREE.TorusGeometry(3,1.1,8,16),lam(0xf0803c)),-9,14,8.2);ringM.scale.setScalar(.9)}

// Sprites always face the fixed camera, so each kind shares one tilted quad. Normals point up so the lamp lights them from every side.
export const boards=[];
function board(name,n){const A=ART[name];return [0,1].map(fl=>{const tex={};for(const k in LOOKS)tex[k]=sprite(name,k,fl);
  const m=inst(new THREE.BufferGeometry(),new THREE.MeshLambertMaterial({map:tex.F.map,emissiveMap:tex.F.glow,emissive:0xffffff,emissiveIntensity:1.5,alphaTest:.5,alphaToCoverage:true}),n);boards.push({m,tex,w:A.w,h:A.h});return m})}
export const B={boot:board('boot',240),pot:board('pot',240),anchor:board('anchor',240),bell:board('bell',1),pike:board('pike',1)}, SINK={boot:2.5,pot:2.5,anchor:2.5,bell:4,pike:0};
// The lamp sits right above them, so darken the Ferry and Pike or they burn out to white.
ferry.traverse(o=>{if(o.material?.isMeshLambertMaterial)o.material.color.multiplyScalar(.55)});for(const m of B.pike)m.material.color.multiplyScalar(.6);
export const lean=new THREE.Vector3();
function tiltBoards(){const a=THREE.MathUtils.degToRad(LOOKS[look].tilt);lean.set(0,Math.sin(a),Math.cos(a));for(const b of boards){b.m.geometry.dispose();const g=new THREE.PlaneGeometry(b.w,b.h);g.translate(0,b.h/2,0);g.rotateX(-a);const n=g.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,0,.92,.39);b.m.geometry=g;b.m.material.map=b.tex[look].map;b.m.material.emissiveMap=b.tex[look].glow}
  seaMat.map=seaTex[look];mudMat.map=mudTex[look];seaMat.needsUpdate=mudMat.needsUpdate=true;for(const m of painted){m.map=coat[look];m.needsUpdate=true}for(const m of inks)m.visible=look==='E'}
const disc=new THREE.CircleGeometry(1,20).rotateX(-Math.PI/2), add=o=>({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,...o});
const softTex=(()=>{const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d'),q=g.createRadialGradient(16,16,0,16,16,16);q.addColorStop(0,'#fff');q.addColorStop(1,'#000');g.fillStyle=q;g.fillRect(0,0,32,32);return new THREE.CanvasTexture(c)})();
export const puddles=inst(disc,new THREE.MeshBasicMaterial(add({map:softTex,color:0x2f8f62,opacity:.5})),242), foam=inst(disc,new THREE.MeshBasicMaterial(add({map:softTex,color:0xffffff,opacity:.9})),260);
const crestTex=(()=>{const c=document.createElement('canvas');c.width=128;c.height=32;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,128,32);g.fillStyle='#fff';g.beginPath();g.moveTo(4,26);g.quadraticCurveTo(34,0,64,20);g.quadraticCurveTo(94,2,124,26);g.quadraticCurveTo(92,13,64,27);g.quadraticCurveTo(34,13,4,26);g.fill();return new THREE.CanvasTexture(c)})();
export const crests=inst(new THREE.PlaneGeometry(1,.25).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial(add({map:crestTex})),70), CREST=Array.from({length:70},()=>({x:rnd(0,900),y:rnd(0,1500),ph:rnd(0,6),s:rnd(28,58)}));
export const mist=inst(new THREE.PlaneGeometry(1,.45).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial(add({map:softTex,color:0x3a3a66,opacity:.8})),6);
export const lanes=inst(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2).translate(.5,0,0),new THREE.MeshBasicMaterial(add({map:softTex,color:0xb8ffb0,opacity:.6})),240);
export const ring=new THREE.Mesh(new THREE.RingGeometry(.86,1,40).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial(add({color:0xffb84d})));ring.position.y=4;scene.add(ring);
export const spear=new THREE.Mesh(new THREE.BoxGeometry(1,2,2).translate(.5,0,0),glowM(0xffe2a8));scene.add(spear);

export const loot=inst(disc,new THREE.MeshBasicMaterial(add({map:softTex,color:0xffffff})),200);
export const toll=new THREE.Mesh(new THREE.RingGeometry(.95,1,80,1,.7,TAU-1.4).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial(add({color:0x7dffa0})));toll.position.y=5;toll.visible=false;scene.add(toll);
export const seaScroll=t=>seaTex.F.offset.set(t*.008,Math.sin(t*.4)*.008);
export const el=THREE.MathUtils.degToRad(52); export let W=390,H=800; let dist=2000;
export function look_at(x,y){cam.position.set(x,Math.sin(el)*dist,y+Math.cos(el)*dist);cam.lookAt(x,0,y);cam.updateMatrixWorld()}
export function toScreen(x,y,up=0){const v=new THREE.Vector3(x,up,y).project(cam);return[(v.x+1)/2*W,(1-v.y)/2*H]}
export function setup(){const b=cv.getBoundingClientRect();W=b.width;H=b.height;renderer.setPixelRatio(Math.min(2,devicePixelRatio>1?devicePixelRatio:2));renderer.setSize(W,H,false);
  const w=cv.width,h=cv.height;full.dispose();full=rt(4);full.setSize(w,h);halfA.setSize(w>>2,h>>2);halfB.setSize(w>>2,h>>2);
  persp.fov=30;persp.aspect=W/H;dist=VIEW/2/(Math.tan(30*Math.PI/360)*W/H);persp.near=dist*.3;persp.far=dist*4;
  cam.setViewOffset(W,H,0,(.5-FERRY_AT)*H,W,H);cam.updateProjectionMatrix();
  scene.background=new THREE.Color(LIGHT.fog);scene.fog.color.set(LIGHT.fog);scene.fog.near=dist*1.15;scene.fog.far=dist*2.1;
  hemi.color.set(LIGHT.sky);hemi.groundColor.set(LIGHT.ground);hemi.intensity=LIGHT.hemi;moon.intensity=LIGHT.moon}
// Danger, 0 to 1: the only signs are green spreading through the water and fog, and thicker mist.
const sky0=new THREE.Color(LIGHT.sky),sky1=new THREE.Color(0x4fae86),fog0=new THREE.Color(LIGHT.fog),fog1=new THREE.Color(0x17372f),mist0=new THREE.Color(0x3a3a66),mist1=new THREE.Color(0x4f9a78);
export function mistIn(k,t){mixMat.uniforms.fogK.value=k;mixMat.uniforms.time.value=t}
export function danger(k){hemi.color.lerpColors(sky0,sky1,k);scene.fog.color.lerpColors(fog0,fog1,k);scene.background.copy(scene.fog.color);mist.material.color.lerpColors(mist0,mist1,k);puddles.material.opacity=.5+.4*k}
export function render(){renderer.info.reset();renderer.setRenderTarget(full);renderer.render(scene,cam);const b=BLUR;let from=full;
  for(const k of [.6,1.1]){const px=b[2]*k*W/390*2;blurMat.uniforms.t.value=from.texture;blurMat.uniforms.d.value.set(px/W,0);pass(blurMat,halfA);blurMat.uniforms.t.value=halfA.texture;blurMat.uniforms.d.value.set(0,px/H);pass(blurMat,halfB);from=halfB}
  mixMat.uniforms.b.value=halfB.texture;mixMat.uniforms.asp.value=H/W;mixMat.uniforms.t.value=full.texture;mixMat.uniforms.band.value.set(b[0],b[1],1-FERRY_AT,1);pass(mixMat,null)}
export {scene};
tiltBoards();
