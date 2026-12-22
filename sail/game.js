// PROTOTYPE, throwaway. Three sets of screens (A, B, C) for the first minute of Portwick, over the settled look and steering.
import * as G from './world.js';
import {img} from './art.js';
import {note,awake,installed,zoom} from '../log.js';
const {THREE,TAU,rnd}=G, $=id=>document.getElementById(id);
const T={speed:115,turn:210,push:2.6,coast:1.3,grip:5,stickRadius:44,dead:5,edge:20,tapMs:220,tapMove:14,camRate:3,lead:.55,range:150};
const Z=1.5, HULL=40, DANGER_SECS=280, CHECK_SECS=300, LOOT_R=115;

// ---- What each set does ----
const PARTS={open:['Opening','Push to sail','Title page','Three pages'],hud:['Sea display','Top bar','On the boat','Bottom strip'],teach:['Teaching','Signs, then words','Short words','Pike talks'],cards:['Pick cards','Stacked rows','Side by side','One at a time'],port:['Port','One sheet','The boat','Tabs'],danger:['Danger sign','Green only','Mist closes in'],fire:['Volley','Lift, then tap','Let go to fire','Button'],fill:['Ring','Timer, full only','Hold, any charge']}, CHOSEN={open:'A',hud:'B',teach:'A',cards:'A',port:'B',danger:'B',fire:'B',fill:'B'};
const q=new URLSearchParams(location.search), first=(q.get('variant')||'').toUpperCase(), set=Object.fromEntries(Object.keys(PARTS).map(k=>[k,'ABC'.includes(q.get(k))&&q.get(k)?q.get(k):first&&'ABC'.includes(first)?first:CHOSEN[k]]));
let marksLow=q.get('marks')!=='edge';

const UPS={barb:['Heavy Barb','Hits tough Sunken much harder',1],snag:['Snag','Harpooned Sunken are slowed',1],through:['Run Through','The harpoon carries on into another',1],volley:['Long Volley','Volley lasts longer',1],
  arm:['Strong Arm','Harpoons hit harder'],hands:['Quick Hands','Throws come faster'],reach:['Long Reach','Throws further'],wind:['Second Wind','Volley is ready sooner']};
const GEAR={vent:['Steam Vent','Bursts of steam push crowds back','weapon'],plate:['Iron Plating','A stronger hull','hull'],skids:['Mud Skids','Mud barely slows you','hull']};
const PLACE={weapon:'Weapon place',hull:'Hull place'};
let S,screen='title',ptr=null,last=0,saved=false,sound={Sound:true,Music:true};
const log={},t0=performance.now(), report=()=>{}; // results go through note()
let resumeTo=null; const tally=()=>({up:0,fired:0,kept:0,cut:0,upAtEdge:0,edgeStarts:0,hides:0});
const mark=k=>{if(log[k]===undefined&&S){log[k]=S.at.toFixed(0);report({first:k,at:log[k]+'s'})}};

function newRun(){S={t:S?S.t:0,at:0,x:800,y:760,h:Math.PI/2,vx:0,vy:0,cx:800,cy:760,e:[],foam:[],hull:HULL,brass:0,xp:0,lvl:0,ups:{},gear:{},fit:{},better:[],port:0,far:0,away:false,sea:0,voyages:0,looted:0,vol:0,charge:0,cool:0,vent:3,wake:0,want:-1,due:0,hold:0,turned:0,hits:{},hurt:-9,spent:-9,sink:0,offers:null,
  wrecks:G.WRECKS.map(w=>({...w,p:0})),done:{},bell:null,moved:0,clock:0,hush:false,tally:tally()};G.wreckModels.forEach(m=>m.traverse(o=>{if(o.material?.color)o.material.emissive?.set(0)}));for(const k in log)delete log[k]}

// ---- Sea ----
const any=()=>set.fire==='B'&&set.fill==='B';
const inReach=()=>S.e.some(e=>!e.cling&&!(e.fling>0)&&Math.hypot(e.x-S.x,e.y-S.y)<T.range*(1+.2*up('reach')));
const maxHull=()=>HULL+(S.fit.hull==='plate'?10*Math.min(3,S.gear.plate):0), up=k=>S.ups[k]||0;
const near=(l,x,y,p=0)=>l.find(o=>Math.hypot(o[0]-x,o[1]-y)<o[2]+p);
const dangerNow=()=>Math.min(1,S.far*.2+S.sea/DANGER_SECS);
function puff(x,y,vx,vy,life,r,c=1){S.foam.push({x,y,vx,vy,t:0,life,r:r*1.7,c});if(S.foam.length>250)S.foam.shift()}
function splash(x,y,n=6){for(let i=0;i<n;i++){const a=rnd(0,TAU);puff(x,y,Math.cos(a)*50,Math.sin(a)*50,.5,5)}}
function stick(){if(!ptr)return{m:0,a:0};const dx=ptr.x-ptr.ax,dy=ptr.y-ptr.ay,m=Math.hypot(dx,dy);return{m:m>T.dead?Math.min(1,m/T.stickRadius):0,a:Math.atan2(dy,dx)}}
function steer(dt){const {m,a}=stick(),pots=S.e.filter(e=>e.cling).length,mud=near(G.MUD,S.x,S.y),top=T.speed*(mud?(S.fit.hull==='skids'?.85:.5):1)*Math.max(.45,1-.13*pots),c=Math.cos(S.h),s=Math.sin(S.h);let f=S.vx*c+S.vy*s,side=-S.vx*s+S.vy*c,d=0,did=0;
  if(m){d=Math.atan2(Math.sin(a-S.h),Math.cos(a-S.h));const turn=T.turn*Math.PI/180*(.55+.45*Math.min(1,Math.abs(f)/T.speed))*dt;did=Math.max(-turn,Math.min(turn,d));S.h+=did}
  S.turned=S.turned*Math.exp(-1.6*dt)+did; if(Math.abs(S.turned)>1.35&&pots){for(const e of S.e)if(e.cling){e.cling=0;e.fling=.45;splash(e.x,e.y)}S.turned=0;S.done.fling=1;mark('fling')}
  f+=(m?top*m*Math.max(.2,Math.cos(d))-f:-f)*(1-Math.exp(-(m?T.push:T.coast)*dt));side*=Math.exp(-T.grip*dt);S.vx=f*c-side*s;S.vy=f*s+side*c;S.x+=S.vx*dt;S.y+=S.vy*dt;S.moved+=Math.hypot(S.vx,S.vy)*dt;
  const k=near(G.SOLID,S.x,S.y,21);if(k){const dx=S.x-k[0],dy=S.y-k[1],r=Math.hypot(dx,dy)||1,nx=dx/r,ny=dy/r,v=S.vx*nx+S.vy*ny;S.x=k[0]+nx*(k[2]+21);S.y=k[1]+ny*(k[2]+21);if(v<0){S.vx-=v*nx;S.vy-=v*ny}}
  S.x=Math.max(40,Math.min(G.SEA[0]-40,S.x));S.y=Math.max(40,Math.min(G.SEA[1]-40,S.y))}
function hurt(n,by){S.hull=Math.max(1,S.hull-n);S.hurt=S.t;S.hits[by]=(S.hits[by]||0)+n;$('flash').animate([{opacity:Math.min(.9,.35+n*.12)},{opacity:0}],350);if(S.hull<=0&&!S.sink){S.hull=0;S.sink=.01;ptr=null;mark('sunk')}}
function kill(e){splash(e.x,e.y);S.e.splice(S.e.indexOf(e),1);S.xp+={boot:1,pot:2,anchor:3}[e.k];S.brass+=Math.random()<.35?1:0;S.charge+=.02;if(!S.killed){S.killed=1;mark('kill')}}
function add(k){const a=rnd(0,TAU),d=rnd(430,560);S.e.push({k,x:S.x+Math.cos(a)*d,y:S.y+Math.sin(a)*d*1.3,hp:{boot:2,pot:4,anchor:7}[k]*(1+dangerNow()),vx:0,ph:rnd(0,9),aim:0,ram:0,cling:0,a:0,slow:0})}
function hit(e,n){if(e.k!=='boot')n*=1+.5*up('barb');e.hp-=n;if(up('snag'))e.slow=1+up('snag')*.5;splash(e.x,e.y,2);if(e.hp<=0)kill(e)}
function sea(dt){S.at+=dt;S.clock+=dt;if(S.clock>=CHECK_SECS&&!S.checked){S.checked=1;note('voyage done',{app:installed,...S.tally,zoom:zoom(),lvl:S.lvl,voyages:S.voyages,looted:S.looted});toast('<p><b>5 minutes</b><span>Done. Pause to go back to the list</span></p>')}
  if(S.lesson){S.lesson+=dt;return}
  if(!S.done.tap&&S.charge>=(set.fire==='B'&&set.fill==='B'?.5:1)&&(ptr||set.fill!=='B'||set.fire!=='B')&&!S.sink&&S.e.filter(e=>!e.cling&&Math.hypot(e.x-S.x,e.y-S.y)<210).length>=3){S.lesson=.01;mark('Volley lesson');return}
  if(S.hold>0){S.hold-=dt;return}
  if(S.sink){S.sink+=dt;S.vx*=.95;S.vy*=.95;if(S.sink>2)end('sunk');return}
  steer(dt);const home=G.PORTS.findIndex(p=>Math.hypot(p[0]-S.x,p[1]-S.y)<95);
  if(home<0||Math.hypot(G.PORTS[home][0]-S.x,G.PORTS[home][1]-S.y)>90)if(!S.away&&S.moved>90){S.away=true;S.voyages++;S.sea=0;mark('left Port')}
  if(S.away){S.sea+=dt;if(home>=0&&home<2&&Math.hypot(G.PORTS[home][0]-S.x,G.PORTS[home][1]-S.y)<75){dock(home);return}}
  if(home===2){if(!S.shut||S.t-S.shut>6){S.shut=S.t;toast(img('bell')+'<p><b>The Last Harbour</b><span>Shut until the Bell is beaten</span></p>')}}
  // Sunken: a few boots first, crab pots after 22 seconds, anchors after 45. They stay away from Ports.
  const k=dangerNow(),safe=G.PORTS.some(p=>Math.hypot(p[0]-S.x,p[1]-S.y)<260),start=S.far?2:4,want=S.sea<start||S.bell&&S.e.length>12?0:Math.round(3+k*50);
  S.due-=dt;if(S.e.length<want&&S.due<0&&!safe){S.due=1.1-k*.85;const r=Math.random(),v=S.sea+S.far*60;add(v>45&&r<.16?'anchor':v>22&&(r<.4||!S.e.some(e=>e.k==='pot')&&!S.done.fling)?'pot':'boot')}
  for(const e of [...S.e]){const dx=S.x-e.x,dy=S.y-e.y,d=Math.hypot(dx,dy)||1;let a=Math.atan2(dy,dx),v={boot:66,pot:82,anchor:55}[e.k];
    if(e.fling>0){e.fling-=dt;e.x+=Math.cos(e.a)*260*dt;e.y+=Math.sin(e.a)*260*dt;if(e.fling<=0)kill(e);continue}
    if(e.cling){e.cling+=dt;const w=e.a+S.h;e.x=S.x+Math.cos(w)*28;e.y=S.y+Math.sin(w)*21;if(e.cling>9){hit(e,99)}else if(e.cling%3<dt)hurt(1,'pot');continue}
    if(e.k==='anchor'){if(e.ram>0){e.ram-=dt;a=e.a;v=230}else if(e.aim>0){e.aim-=dt;v=0;if(e.aim<=0)e.ram=1.1}else if(d<200){e.aim=.8;e.a=a;v=0}}
    if(e.slow>0){e.slow-=dt;v*=.55}
    if(G.PORTS.some(p=>Math.hypot(p[0]-e.x,p[1]-e.y)<230)){a+=Math.PI}
    e.vx=Math.cos(a);e.x+=e.vx*v*dt;e.y+=Math.sin(a)*v*dt;
    for(const o of S.e){if(o===e||o.cling)continue;const ox=e.x-o.x,oy=e.y-o.y,r2=ox*ox+oy*oy;if(r2<529&&r2>0){const w=(23/Math.sqrt(r2)-1)*.12;e.x+=ox*w;e.y+=oy*w}}
    if(d<30){if(e.k==='pot'){e.cling=.01;e.a=Math.atan2(-dy,-dx)-S.h;mark('crab pot')}else{hurt(e.k==='anchor'&&e.ram>0?5:1,e.k);splash(e.x,e.y);S.e.splice(S.e.indexOf(e),1)}}else if(d>1000)S.e.splice(S.e.indexOf(e),1)}
  // Pike
  if(!S.vol&&(set.fill!=='B'||ptr))S.charge+=dt/(any()?20-3*up('wind'):11-2*up('wind'));
  if(!any()&&S.want>=S.t&&S.charge>=1){S.vol=(3+up('volley'))*Math.min(1,S.charge);if(any())S.charge=Math.min(1,S.charge);else S.charge=0;S.want=-1;if(!any()){S.ringT=S.t;S.done.tap=1}mark('Volley')}
  if(any()){if(!ptr&&!S.hush&&inReach()&&(S.vol?S.charge>0:S.charge>.03)){S.charge=Math.max(0,Math.min(1,S.charge)-dt/(3+up('volley')));S.vol=S.charge*(3+up('volley'))}else S.vol=0}else S.vol=Math.max(0,S.vol-dt);S.cool-=dt;
  if(S.cool<=0){const l=S.e.filter(e=>!e.cling&&!e.fling).map(e=>[Math.hypot(e.x-S.x,e.y-S.y),e]).filter(o=>o[0]<T.range*(1+.2*up('reach'))).sort((a,b)=>a[0]-b[0]);if(l[0]){const e=l[0][1];S.shot={x:e.x,y:e.y,t:S.t};S.cool=(S.vol?.11:.5)/(1+.25*up('hands'));const dmg=(1+.5*up('arm'))*(S.vol?1.6:1);hit(e,dmg);for(let i=1;i<=up('through')&&l[i];i++)hit(l[i][1],dmg*.7)}}
  if(S.fit.weapon==='vent'&&(S.vent-=dt)<0){S.vent=3.4;S.steam=S.t;for(const e of [...S.e]){const dx=e.x-S.x,dy=e.y-S.y,d=Math.hypot(dx,dy)||1;if(d<95&&!e.cling){e.x+=dx/d*50;e.y+=dy/d*50;hit(e,.6*S.gear.vent)}}}
  // Wrecks
  for(const w of S.wrecks){if(w.p>=1||Math.hypot(w.x-S.x,w.y-S.y)>LOOT_R)continue;const was=w.p;w.p=Math.min(1,w.p+dt/w.dur);const b=Math.floor(w.p*w.brass)-Math.floor(was*w.brass);if(b){S.brass+=b}if(was===0)mark('looting');S.done.loot=1;
    if(w.p>=1){S.looted++;mark('looted a Wreck');if(w.it){S.gear[w.it]=(S.gear[w.it]||0)+1;toast(img(w.it)+`<p><b>${GEAR[w.it][0]}</b><span>${S.gear[w.it]>1?'A copy. Dock to improve yours':'Fit it in Port'}</span></p>`);if(S.gear[w.it]>1)S.better.push(w.it)}}}
  bell(dt);
  S.wake-=dt;if(S.wake<0&&Math.hypot(S.vx,S.vy)>20){S.wake=.06;const c=Math.cos(S.h),s=Math.sin(S.h);for(const o of [-9,9])puff(S.x-c*27-s*o*Z,S.y-s*27+c*o*Z,-s*o,c*o,1.5,7)}
  if(S.hull<maxHull()/3&&Math.random()<dt*9)puff(S.x-10,S.y-18,12,-34,1.3,9,.5);
  const need=3+3*S.lvl;if(S.xp>=need){S.xp-=need;S.lvl++;mark('first pick');pickUp()}}
// The Bell here only shows its marker, warning and ring. It cannot be beaten.
function bell(dt){const b=S.bell,[bx,by]=G.BELL,d=Math.hypot(bx-S.x,by-S.y);if(!b){if(d<450)S.bell={x:bx,y:by,t:-4,a:0};return}if(d>700){S.bell=null;return}
  b.t+=dt;const a=Math.atan2(S.y-b.y,S.x-b.x),far=Math.hypot(S.x-b.x,S.y-b.y);if(b.t<-2&&far>130){b.x+=Math.cos(a)*30*dt;b.y+=Math.sin(a)*30*dt}
  if(b.t>=-2&&!b.set){b.set=1;b.a=a+rnd(.7,1.4)*(Math.random()<.5?-1:1)}
  if(b.t>=0){const r=b.t*130;if(!b.hit&&Math.abs(r-far)<14&&Math.abs(Math.atan2(Math.sin(a-b.a),Math.cos(a-b.a)))>.7){b.hit=1;hurt(5,'bell')}if(r>340){b.t=-6.4;b.set=b.hit=0}}}
const always=dt=>{S.t+=dt;for(const f of S.foam){f.t+=dt;f.x+=f.vx*dt;f.y+=f.vy*dt}S.foam=S.foam.filter(f=>f.t<f.life);const k=1-Math.exp(-T.camRate*dt);S.cx+=(S.x+S.vx*T.lead-S.cx)*k;S.cy+=(S.y+S.vy*T.lead-S.cy)*k};

// ---- Draw the sea ----
const colour=new THREE.Color(),D=G.dummy,put=(m,x,y,z,s,sx=s,ry=0)=>{D.rotation.set(0,ry,0);D.position.set(x,y,z);D.scale.set(sx,s,s);D.updateMatrix();m.setMatrixAt(m.count++,D.matrix)};
function pose(){const u=2.1,bob=Math.sin(S.t*2)*1.2,all=[...G.boards.map(b=>b.m),G.puddles,G.foam,G.lanes,G.crests,G.mist,G.loot],k=screen==='title'||!S.away?S.far*.2:dangerNow(),sunk=S.sink?Math.min(1,S.sink/1.8):0;for(const m of all)m.count=0;G.danger(k);const mk=set.danger==='A'?0:Math.max(0,Math.min(1,(k-.12)/.7));G.mistIn(mk,S.t);
  const show=(n,x,y,h,flip,ph)=>{const a=n==='pike'?Math.sin(S.t*2)*.04:n==='bell'?Math.sin(S.t*1.2)*.07:Math.sin(S.t*4.5+ph)*.14,m=G.B[n][flip?1:0];D.position.set(x,h-G.SINK[n]*u*.5+(n==='pike'?0:Math.abs(Math.cos(S.t*4.5+ph))*u*.7),y);D.quaternion.setFromAxisAngle(G.lean,a);D.scale.setScalar(u);D.updateMatrix();m.setMatrixAt(m.count++,D.matrix)};
  const wrap=(v,c,n)=>c+((v-c)%n+n*1.5)%n-n/2;
  for(const c of G.CREST){const f=Math.sin(S.t*.9+c.ph);if(f<=0)continue;put(G.crests,wrap(c.x+S.t*9,S.cx,900),2,wrap(c.y+S.t*3,S.cy+150,1500),c.s,c.s*(.8+.3*f));colour.setRGB(.42,.45,.62).multiplyScalar(f*.7);G.crests.setColorAt(G.crests.count-1,colour)}
  for(let i=0;i<6;i++)put(G.mist,wrap(i*310+S.t*14,S.cx,1500),34,wrap(i*470+S.t*4,S.cy,1900),620+k*300);
  for(const e of S.e){show(e.k,e.x+(e.aim>0?Math.sin(S.t*60)*2:0),e.y,e.cling?10:0,e.vx<0,e.ph);if(!e.cling)put(G.puddles,e.x,2.2,e.y,(e.aim>0?45:28)+k*12);if(e.aim>0){D.scale.set(250,1,21);D.position.set(e.x,2.4,e.y);D.rotation.set(0,-e.a,0);D.updateMatrix();G.lanes.setMatrixAt(G.lanes.count++,D.matrix)}}
  const b=S.bell||{x:G.BELL[0],y:G.BELL[1]};if(S.bell){show('bell',b.x,b.y,0,false,0);put(G.puddles,b.x,2.2,b.y,112)}G.bellLamp.position.set(b.x,60,b.y+30);G.bellLamp.intensity=S.bell?(b.t>-2&&b.t<0?700:260):0;
  G.toll.visible=!!(S.bell&&b.t>0);if(G.toll.visible){G.toll.position.set(b.x,5,b.y);G.toll.rotation.y=-b.a;G.toll.scale.setScalar(b.t*130);G.toll.material.opacity=1-b.t*130/360}
  for(const w of S.wrecks){if(Math.hypot(w.x-S.cx,w.y-S.cy)>900)continue;const inside=Math.hypot(w.x-S.x,w.y-S.y)<LOOT_R;if(w.p<1)for(let i=0;i<44;i++){const a=i/44*TAU-Math.PI/2,on=i/44<w.p;if(G.loot.count>195)break;put(G.loot,w.x+Math.cos(a)*LOOT_R,3,w.y+Math.sin(a)*LOOT_R,on?13:7);colour.setHex(on?0xffb84d:0xdfe6f5).multiplyScalar(on?1.1:inside?.65:.38);G.loot.setColorAt(G.loot.count-1,colour)}}
  S.wrecks.forEach((w,i)=>G.wreckModels[i].position.y=w.p>=1?-20:-6);
  for(const f of S.foam){const v=f.t/f.life;put(G.foam,f.x,2.6+(f.c<1?40*v+20:0),f.y,f.r*(.5+v));colour.setScalar(.45*(1-v)*f.c);G.foam.setColorAt(G.foam.count-1,colour)}
  for(const m of all){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
  const low=S.hull/maxHull(),list=low<.34?.2:low<.67?.1:0;
  G.ferry.position.set(S.x,bob-1-sunk*46,S.y);G.ferry.scale.setScalar(Z);G.ferry.rotation.set(Math.sin(S.t*1.7)*.05+list+sunk*.5,-S.h,Math.sin(S.t*2.1)*.03+sunk*.4,'YXZ');
  const hx=S.x+Math.cos(S.h)*15,hy=S.y+Math.sin(S.h)*15;if(!sunk)show('pike',hx,hy+3,bob+12.7,Math.cos(S.h)<0,0);
  const vt=(S.t-(S.ringT??-9))/.45,st=(S.t-(S.steam??-9))/.5;G.ring.visible=vt<1||st<1;if(G.ring.visible){const v=vt<1?vt:st;G.ring.position.set(S.x,4,S.y);G.ring.scale.setScalar((vt<1?150:95)*(.2+.8*v));G.ring.material.color.setHex(vt<1?0xffb84d:0xe8eeff);G.ring.material.opacity=1-v}
  G.lamp.position.set(S.x-Math.cos(S.h)*13,120,S.y-Math.sin(S.h)*13);G.lamp.distance=380-120*mk;G.lamp.intensity=1400*(1-.45*mk)*(1+.05*Math.sin(S.t*11)+(S.vol?.35:0))*(1-sunk);
  G.spear.visible=!!S.shot&&S.t-S.shot.t<.09;if(G.spear.visible){const dx=S.shot.x-hx,dy=S.shot.y-hy;G.spear.position.set(hx,27,hy);G.spear.rotation.set(0,-Math.atan2(dy,dx),-Math.atan2(12,Math.hypot(dx,dy)),'YXZ');G.spear.scale.set(Math.hypot(dx,dy),Z,Z)}
  const p=G.PORTS.reduce((a,c)=>Math.hypot(a[0]-S.x,a[1]-S.y)<Math.hypot(c[0]-S.x,c[1]-S.y)?a:c);G.portLamp.position.set(p[0],70,p[1]-20);G.portLamp.intensity=p===G.PORTS[2]?120:900;G.seaScroll(S.t);G.look_at(S.cx,S.cy)}

// ---- Markers at the edge: each a different shape, never on top of each other ----
const MARK={compass:'#ffb84d',light:'#ffe2a0',glint1:'#eef2ff',glint2:'#eef2ff',bell:'#7dffa0'};
for(const k in MARK){const m=document.createElement('div');m.className='mark'+(k==='compass'?' point':'')+(k==='bell'?' toll':'');m.id='m-'+k;m.style.setProperty('--c',MARK[k]);m.innerHTML='<i></i>'+img(k.replace(/\d/,''));$('marks').append(m)}
function marks(){const on=screen==='sea'&&!S.sink,want={};
  if(on){const next=S.far+1,home=[0,1].filter(i=>i<=S.far).sort((a,b)=>Math.hypot(G.PORTS[a][0]-S.x,G.PORTS[a][1]-S.y)-Math.hypot(G.PORTS[b][0]-S.x,G.PORTS[b][1]-S.y))[0];
    if(S.bell)want.bell=[S.bell.x,S.bell.y];want.compass=G.PORTS[next];want.light=G.PORTS[home];
    S.wrecks.filter(w=>w.p<1).map(w=>[Math.hypot(w.x-S.x,w.y-S.y),w]).filter(o=>o[0]<900).sort((a,b)=>a[0]-b[0]).slice(0,2).forEach((o,i)=>want['glint'+(i+1)]=[o[1].x,o[1].y])}
  const [sx,sy]=G.toScreen(S.x,S.y),sin=Math.sin(G.el),taken=[],top=set.hud==='A'?96:set.hud==='B'?66:44,bottom=marksLow?G.H*.27:set.hud==='C'?106:40;
  for(const k of ['bell','compass','light','glint1','glint2']){const el=$('m-'+k),p=want[k];if(!p){el.hidden=true;continue}
    const [px,py]=G.toScreen(p[0],p[1]);if(px>14&&px<G.W-14&&py>top-20&&py<G.H-(set.hud==='C'?90:30)){el.hidden=true;continue}
    const a0=Math.atan2((p[1]-S.y)*sin,p[0]-S.x);let x,y;
    for(const off of [0,.12,-.12,.24,-.24,.36,-.36,.48,-.48,.6,-.6]){const a=a0+off,c=Math.cos(a),s=Math.sin(a),room=Math.min((c<0?sx-28:G.W-28-sx)/Math.max(.001,Math.abs(c)),(s<0?sy-top:G.H-bottom-sy)/Math.max(.001,Math.abs(s)));x=sx+c*room;y=sy+s*room;if(!taken.some(t=>Math.hypot(t[0]-x,t[1]-y)<46))break}
    taken.push([x,y]);el.hidden=false;const pt=k==='compass';el.style.transform=`translate(${x}px,${y}px)`+(pt?` rotate(${a0}rad)`:'');el.firstChild.style.transform=`rotate(${a0}rad)`;if(!pt&&Math.abs(x-sx)>1)el.lastChild.style.transform='';
    el.classList.toggle('look',hinting===k);if(k==='bell')el.classList.toggle('warn',S.bell.t>-2&&S.bell.t<0)}}

// ---- Sea display ----
const HUD={A:`<div class="hudA"><div class="volley" id="vo">${img('volley')}</div><div class="mid"><div class="line">${img('hull')}<div class="bar" id="hb"><b></b></div></div><div class="xp" id="xb"><b></b></div></div><div class="line brass">${img('brass')}<span class="num" id="br"></span></div><button class="pausebtn" aria-label="Pause"></button></div>`,
 B:`<div class="hudB"><svg id="ro" viewBox="-62 -62 124 124"><g transform="rotate(100)"><circle r="54" stroke="#0e0d2299" stroke-dasharray="150.8 400"/><circle r="54" id="ha" stroke="#ffb84d"/></g><g transform="rotate(80) scale(1,-1)"><circle r="54" stroke="#0e0d2299" stroke-dasharray="150.8 400"/><circle r="54" id="va" stroke="#dfe6f5"/></g></svg><div class="brass" id="bb">${img('brass')}<span class="num" id="br"></span></div><button class="pausebtn" aria-label="Pause"></button></div>`,
 C:`<div class="hudC"><button class="face" id="vo" aria-label="Pause">${img('pike')}</button><div class="mid"><div class="bar" id="hb"><b></b></div><div class="xp" id="xb"><b></b></div></div><div class="brass">${img('brass')}<span class="num" id="br"></span></div></div>`};
let hudFor='',brassShown=-1,brassAt=-9;
function hud(){const on=screen==='sea';$('fire').hidden=!on||set.fire!=='C';if(on){$('fire').style.setProperty('--k',Math.min(1,S.charge));$('fire').classList.toggle('ready',S.charge>=1)}$('hud').hidden=!on;if(!on)return;if(hudFor!==set.hud){hudFor=set.hud;$('hud').innerHTML=HUD[set.hud];$('hud').querySelector('button').onclick=()=>pause();brassShown=-1}
  const h=Math.max(0,S.hull/maxHull()),c=Math.min(1,S.vol?S.vol/(3+up('volley')):S.charge),n=S.xp/(3+3*S.lvl);
  if($('br').textContent!==String(S.brass)){$('br').textContent=S.brass;brassAt=S.t}
  if(set.hud==='B'){const [x,y]=G.toScreen(S.x,S.y,14),t=`translate(${x}px,${y}px)`;$('ro').style.transform=t;$('bb').style.transform=t;$('bb').classList.toggle('on',S.t-brassAt<1.6&&S.brass>0);$('ha').setAttribute('stroke-dasharray',`${150.8*h} 400`);$('ha').setAttribute('stroke',h<.34?'#ff6a5a':'#ffb84d');$('va').setAttribute('stroke-dasharray',`${150.8*c} 400`);$('va').setAttribute('class',S.vol?'firing':c>=1?'ready':'');$('ha').setAttribute('class',h<.34?'lowhull':'')}
  else{$('hb').firstChild.style.transform=`scaleX(${h})`;$('hb').classList.toggle('low',h<.34);$('xb').firstChild.style.transform=`scaleX(${n})`;$('vo').style.setProperty('--k',c);$('vo').classList.toggle('ready',c>=1)}}

// ---- Teaching: shown when it first matters, gone once done ----
const LESSON={A:'Lift your thumb, then tap once',B:'Let go to fire. Hold to stop and refill',C:'Press the button to fire'};
const HINT={steer:['push','Push anywhere to steer','Push where you want her to go.'],lesson:['tap','Lift your thumb, then tap once','Lift, then tap, and I’ll let fly!'],fling:['fling','Turn sharply to fling it off','Crab pot on the hull! Turn her hard!'],tap:['tap','Lift, then tap quickly: Volley','Too many! Lift, then tap, and I’ll let fly!'],loot:['','Stay inside the ring to loot the Wreck','A Wreck! Keep inside the ring.'],light:['','The lantern points back to Port','She’s hurting. Follow the lantern to Port.'],compass:['','The arrow points to the next Port','The arrow’s our next Port.']};
let hinting='',hintAt=0,wordy=false;
function hint(){let h='';const d=S.done;
  if(screen==='sea'&&!S.sink&&!(S.hold>0)){const wr=S.wrecks.some(w=>w.p<1&&Math.hypot(w.x-S.x,w.y-S.y)<240);
    if(S.moved>70)d.steer=1;
    h=S.lesson?'lesson':!d.steer?'steer':S.e.some(e=>e.cling)&&!d.fling?'fling':!d.loot&&wr?'loot':!d.light&&S.hull<maxHull()/2&&S.away?'light':!d.compass&&S.moved>230?'compass':'';
    if(h===hinting&&(h==='light'||h==='compass')&&S.t-hintAt>8)d[h]=1}
  const stuck=h&&S.t-hintAt>4;if(h===hinting&&stuck===wordy)return;if(h!==hinting)hintAt=S.t;hinting=h;wordy=h&&S.t-hintAt>4;const [sign,word,talk]=HINT[h]||[];
  $('hint').innerHTML=!h?'':h==='lesson'?`<div class="say big"><b>${set.fill==='B'&&set.fire==='B'?'Volley':'Volley is ready'}</b>${ptr||set.fire!=='B'?LESSON[set.fire]:'Press, then let go to fire'}</div>${set.fire==='C'?'':'<div class="sign tap"><b></b></div>'}`:set.teach==='A'?(wordy?`<div class="say">${word}</div>`:'')+(sign?`<div class="sign ${sign}"><b></b></div>`:''):set.teach==='B'?`<div class="say">${word}</div>`:`<div class="talk">${img('pike')}<span>${talk}</span></div>`}
let toastT;function toast(h){$('toast').innerHTML=`<div>${h}</div>`;clearTimeout(toastT);toastT=setTimeout(()=>$('toast').innerHTML='',2600)}

// ---- Screens ----
let waitT;
function show(name,html,cls='dim',wait=500){screen=name;ptr=null;const el=$('screen');el.className=cls+(wait?' wait':' still');el.innerHTML=html;el.hidden=false;clearTimeout(waitT);if(wait)waitT=setTimeout(()=>el.classList.remove('wait'),wait);el.querySelectorAll('[data-do]').forEach(b=>b.onclick=()=>DO[b.dataset.do](b.dataset.v,b))}
const sail=(hold=0)=>{$('screen').hidden=true;screen='sea';S.hold=hold;ptr=null;last=0};
const btn=(d,t,cls='btn',v='',x='')=>`<button class="${cls}" data-do="${d}" data-v="${v}" ${x}>${t}</button>`;
const pips=(n,add=0,max=3)=>`<span class="pips" role="img" aria-label="${n} of ${max} steps">${Array.from({length:max},(_,i)=>`<i class="${i<n?'on':i<n+add?'new':''}"></i>`).join('')}</span>`;
const price=n=>`<span class="price">${img('brass')}${n}</span>`;
const DO={install:(v,b)=>{b.textContent='Share, then Add to Home Screen'},sail:()=>{mark('set sail');sail()},resume:()=>{const to=resumeTo;resumeTo=null;saved=false;S.hush=true;note('back in play',{charge:+S.charge.toFixed(2)});if(to==='pick')cards();else if(to==='port')port(500);else sail(.7)},list:()=>{keep();location.href='../'},page:v=>title(+v),again:()=>{newRun();saved=false;title()},title:()=>title(),fresh:()=>{saved=false;resumeTo=null;localStorage.removeItem('run');newRun();title()},
 pause:()=>pause(),credits:v=>credits(v),back:v=>v==='title'?title():pause(),
 toggle:(k,b)=>{sound[k]=!sound[k];b.setAttribute('aria-pressed',sound[k]);b.textContent=`${k} ${sound[k]?'on':'off'}`},
 giveup:(v,b)=>{if(b.dataset.sure){newRun();title()}else{b.dataset.sure=1;b.textContent='Sink this Ferry? Tap again'}},
 take:k=>take(k),card:(v,b)=>{if(b.dataset.at==='0')return take(v);fan(+b.dataset.i)},
 mend:v=>{const n=Math.min(+v,maxHull()-S.hull,S.brass*2);S.brass-=Math.ceil(n/2);S.hull=Math.min(maxHull(),S.hull+n);port()},
 fit:k=>{const p=GEAR[k][2];S.fit[p]=S.fit[p]===k?null:k;S.hull=Math.min(S.hull,maxHull());port()},
 slot:p=>{const l=Object.keys(S.gear).filter(k=>GEAR[k][2]===p);if(l.length){const i=l.indexOf(S.fit[p]);S.fit[p]=l[(i+1)%l.length];S.hull=Math.min(S.hull,maxHull());port()}},
 buy:i=>{const o=S.offers[i];S.brass-=o.cost;S.gear[o.k]=(S.gear[o.k]||0)+1;o.sold=1;if(S.gear[o.k]>1)S.better.push(o.k);port()},
 tab:v=>{tab=v;port()},leave:()=>{S.away=false;S.moved=0;S.e=[];S.better=[];const p=G.PORTS[S.port];S.x=p[0];S.y=p[1]+50;S.h=Math.PI/2;S.vx=S.vy=0;sail()}};

function title(p=0){const lines=['A small ferry, a long night, and something stirring in the mud.','Cross to the Last Harbour. Pike will keep them off the deck.'];
  const foot=`<div class="rowl" style="justify-content:center">${btn('toggle',`Sound ${sound.Sound?'on':'off'}`,'link','Sound')}${btn('credits','Credits','link','title')}</div>`;
  if(saved){show('title',`<div class="sheet"><h1>Portwick</h1><p>Your Ferry is waiting at sea, just as you left it.</p>${btn('resume','Sail on','go')}<div style="text-align:center">${btn('fresh','Start a new Run instead','link')}</div></div>`,'');return}
  if(set.open==='A')show('title',`<div class="titleA"><h1>Portwick</h1><p>Push to set sail</p></div><div id="ghost" style="position:fixed;left:50%;margin-left:-75px;bottom:9%"><div class="sign push"><b></b></div></div>${btn('pause','Menu','corner')}`,'through',0);
  if(set.open==='B')show('title',`<div class="sheet"><h1 style="font-size:52px">Portwick</h1><p>${lines.join(' ')}</p>${btn('sail','Set sail','go')}${foot}</div>`,'');
  if(set.open==='C'){const P=[[['hull','pike'],'The Portwick crosses by night, with Pike the Harpooner aboard to defend her.'],[['light','bell'],'Her lamp draws the Sunken. The longer it burns at sea, the more of them come.'],[['light','hull','brass'],'They never come near a Port. Loot what Wrecks you dare, then head in.']][p];
    show('title',`<div class="sheet story">${p?'':'<h1>Portwick</h1>'}<div class="pic">${P[0].map(k=>img(k)).join('')}</div><p class="big">${P[1]}</p>${pips(p+1)}<div class="rowl">${p<2?btn('sail','Skip','btn'):''}<div class="fill">${p<2?btn('page','Turn the page','go',p+1):btn('sail','Set sail','go')}</div></div></div>`,'',p?250:0)}}

function upsList(){const l=Object.keys(S.ups);return l.length?`<div class="ups">${l.map(k=>`<div>${img(k)}<span>${UPS[k][0]}<br>${pips(S.ups[k])}</span></div>`).join('')}</div>`:'<p class="dull">Pike has no Upgrades yet.</p>'}
function pause(){show('pause',`<div class="sheet"><h2>Paused</h2>${upsList()}<div class="two">${['Sound','Music'].map(k=>btn('toggle',`${k} ${sound[k]?'on':'off'}`,'btn',k,`aria-pressed="${sound[k]}"`)).join('')}</div><div class="rowl" style="justify-content:space-between">${btn('giveup','Give up this Run','link')}${btn('credits','Credits','link','pause')}</div>${btn('list','Back to the checklist','btn')}${btn(S.moved?'resume':'title','Sail on','go')}</div>`,'dim',250)}
function credits(from){show('credits',`<div class="sheet"><h2>Credits</h2><p>Drawings made in code with an AI assistant. Sounds from Kenney and BigSoundBank. Port tune by Kevin MacLeod (incompetech.com), CC BY 4.0.</p>${btn('back','Back','go',from)}</div>`,'dim',250)}

let offer=[];
function pickUp(){const open=k=>up(k)<3,own=Object.keys(UPS).filter(k=>UPS[k][2]),mix=l=>[...l].sort(()=>Math.random()-.5);
  if(!Object.keys(S.ups).length)offer=mix(own).slice(0,3);else{const have=mix(Object.keys(UPS).filter(k=>open(k)&&up(k))),neu=mix(Object.keys(UPS).filter(k=>!up(k)));offer=[have.shift(),neu.shift()].filter(Boolean);offer=mix([...offer,...mix([...have,...neu]).slice(0,3-offer.length)])}
  if(!offer.length)return;cards()}
function cards(){const c=(k,cls,x='')=>{const inner=`${img(k)}<div><h3>${UPS[k][0]}</h3><p>${UPS[k][1]}${up(k)?', even more':''}</p>${pips(up(k),1)}</div>`;return `<button class="card ${cls}" data-do="${cls==='cC'?'card':'take'}" data-v="${k}" ${x}>${cls==='cA'?inner:inner.replace('<div>','').replace(/<\/div>$/,'')}</button>`};
  if(set.cards==='A')show('pick',`<div class="cards"><h2>Pike grows stronger</h2>${offer.map(k=>c(k,'cA')).join('')}</div>`);
  if(set.cards==='B')show('pick',`<div class="cards"><h2>Pike grows stronger</h2><div class="row3">${offer.map(k=>c(k,'cB')).join('')}</div></div>`);
  if(set.cards==='C'){show('pick',`<div class="cards"><h2>Pike grows stronger</h2><div class="fan">${offer.map((k,i)=>c(k,'cC',`data-i="${i}"`)).join('')}</div><button class="go" id="takeit" style="background:var(--amber);color:var(--ink)">Take this</button></div>`);fan(offer.length>1?1:0)}}
function fan(i){document.querySelectorAll('.cC').forEach((c,j)=>c.dataset.at=Math.sign(j-i));$('takeit').textContent='Take '+UPS[offer[i]][0];$('takeit').onclick=()=>take(offer[i])}
function take(k){S.ups[k]=up(k)+1;report({took:k});sail(.7)}

let tab='mend',tale='';
function dock(i){mark('docked');S.port=i;if(i>S.far)S.far=i;const was=S.hull,floor=Math.ceil(maxHull()/4);S.hull=Math.max(S.hull,floor);S.e=[];S.vx=S.vy=0;tab='mend';
  tale=[was<floor?'The harbour folk patched the worst of it for free.':'',...new Set(S.better.map(k=>`Your ${GEAR[k][0]} is improved.`))].filter(Boolean).join(' ');
  const neu=Object.keys(GEAR).filter(k=>!S.gear[k]),own=Object.keys(S.gear).filter(k=>S.gear[k]<3),l=[];if(neu[0])l.push({k:neu[0],cost:24});if(own[0])l.push({k:own[0],cost:18});while(l.length<2){const k=[...neu,...own].find(k=>!l.some(o=>o.k===k));if(!k)break;l.push({k,cost:22})}S.offers=l;port(500)}
function port(wait=0){const m=maxHull(),miss=m-S.hull,full=Math.ceil(miss/2),h=S.hull/m,own=Object.keys(S.gear),name=['Lowlight','Candle Quay'][S.port],V=set.port;
  const head=`<div class="rowl"><h2 class="fill">${name}</h2>${price(S.brass)}</div>`, note=tale?`<p class="tag" style="font-weight:600">${tale}</p>`:'', bar=`<div class="hullbar"><b style="transform:scaleX(${h})"></b></div>`;
  const hullLine=`<div class="rowl"><b class="fill">Hull ${Math.round(S.hull)} of ${m}</b></div>${bar}`, leave=btn('leave','Set sail','go');
  const steps=k=>pips(Math.min(3,S.gear[k])), fitRow=k=>`<div class="item">${img(k)}<div><b>${GEAR[k][0]}</b><span>${GEAR[k][1]}</span>${steps(k)}${S.better.includes(k)?' <span class="tag">Improved</span>':''}</div>${btn('fit',S.fit[GEAR[k][2]]===k?'Fitted':'Fit','btn',k,`aria-pressed="${S.fit[GEAR[k][2]]===k}"`)}</div>`;
  const buyWhat=o=>S.gear[o.k]?'A copy, improves yours':GEAR[o.k][1], buyBtn=(o,i)=>btn('buy',o.sold?'Bought':price(o.cost),'btn',i,o.sold||S.brass<o.cost?'disabled':'');
  let html='';
  if(V==='A')html=`<div class="sheet">${head}${note}${hullLine}<div class="two">${btn('mend',`Mend 10 ${price(5)}`,'btn',10,miss<1||S.brass<5?'disabled':'')}${btn('mend',`Mend all ${price(full)}`,'btn',99,miss<1||S.brass<full?'disabled':'')}</div>
    <h3>Aboard</h3>${own.map(fitRow).join('')||'<p class="dull">Nothing to fit yet. Wrecks hold Equipment.</p>'}<h3>For sale</h3>${S.offers.map((o,i)=>`<div class="item">${img(o.k)}<div><b>${GEAR[o.k][0]}</b><span>${buyWhat(o)}</span></div>${buyBtn(o,i)}</div>`).join('')}
    <details><summary>Pike’s Upgrades</summary>${upsList()}</details>${leave}</div>`;
  if(V==='B'){const slot=(p,pos)=>{const k=S.fit[p],any=own.some(k=>GEAR[k][2]===p);return `<button class="slot ${k?'full':''}" style="${pos}" data-do="slot" data-v="${p}">${k?img(k)+'<br>'+GEAR[k][0]+(S.better.includes(k)?'<br>Improved':'')+'<br>'+steps(k):`${PLACE[p]}<br><br>${any?'<b>Tap to fit</b>':'Empty'}`}</button>`};
    html=`<div class="sheet">${head}${note}<div class="boat">${img('hull')}${slot('weapon','left:8px;top:38px')}${slot('hull','right:8px;top:38px')}</div>
    <div class="rowl"><b class="fill">Hull <span id="rh">${Math.round(S.hull)}</span> of ${m}</b>${btn('mend',miss>=1?`Mend <span id="rc">${price(0)}</span>`:'Hull is whole','btn',0,'id="rb" disabled')}</div>${miss>=1?`<input type="range" id="rr" aria-label="How much to mend" min="${Math.round(S.hull)}" max="${m}" value="${Math.round(S.hull)}">`:bar}
    <div class="stalls">${S.offers.map((o,i)=>`<button class="btn stall" data-do="buy" data-v="${i}" ${o.sold||S.brass<o.cost?'disabled':''}>${img(o.k)}<b>${GEAR[o.k][0]}</b><span>${buyWhat(o)}</span>${o.sold?'Bought':price(o.cost)}</button>`).join('')}</div>${leave}</div>`}
  if(V==='C'){const panes={mend:`${hullLine}${btn('none',miss<1?'Hull is whole':S.brass?`Hold to mend ${price('1 for 2')}`:'No Brass to mend with','btn hold','',`id="hold" ${miss<1||!S.brass?'disabled':''}`)}`,fit:own.map(fitRow).join('')||'<p class="dull">Nothing to fit yet. Wrecks hold Equipment.</p>',buy:S.offers.map((o,i)=>`<div class="item">${img(o.k)}<div><b>${GEAR[o.k][0]}</b><span>${buyWhat(o)}</span></div>${buyBtn(o,i)}</div>`).join(''),pike:upsList()};
    const dotOn={mend:h<.7&&S.brass,fit:own.some(k=>!S.fit[GEAR[k][2]]),buy:S.offers.some(o=>!o.sold&&o.cost<=S.brass)};
    html=`<div class="sheet">${head}${note}<div class="pane">${panes[tab]}</div><div class="tabs">${Object.entries({mend:'Mend',fit:'Fit',buy:'Buy',pike:'Pike'}).map(([k,t])=>btn('tab',t+(dotOn[k]&&k!==tab?'<em></em>':''),'btn',k,`aria-pressed="${k===tab}"`)).join('')}</div>${leave}</div>`}
  const y=$('screen').querySelector('.sheet')?.scrollTop||0;show('port',html,'dim',wait);if(!wait)$('screen').querySelector('.sheet').scrollTop=y;
  const rr=$('rr');if(rr)rr.oninput=()=>{let n=rr.value-Math.round(S.hull);n=Math.min(n,S.brass*2);rr.value=Math.round(S.hull)+n;$('rh').textContent=rr.value;$('rc').innerHTML=price(Math.ceil(n/2));$('rb').disabled=n<1;$('rb').dataset.v=n};
  const ho=$('hold');if(ho&&!ho.disabled){let id;const stop=()=>{if(id){clearInterval(id);id=0;port()}};ho.onclick=null;ho.onpointerdown=e=>{ho.setPointerCapture(e.pointerId);id=setInterval(()=>{if(S.brass<1||S.hull>=maxHull())return stop();S.brass--;S.hull=Math.min(maxHull(),S.hull+2);const b=$('screen').querySelector('.hullbar b'),p=$('screen').querySelector('.price');b.style.transform=`scaleX(${S.hull/maxHull()})`;p.lastChild.textContent=S.brass},90)};ho.onpointerup=ho.onpointercancel=stop}}

function end(how){const mins=`${Math.floor(S.at/60)}:${String(Math.floor(S.at%60)).padStart(2,'0')}`,won=how==='won';report({end:how,at:S.at.toFixed(0)});
  const why=(S.hits.pot||0)>=4?['skids','Sharp turns fling crab pots off the hull.']:S.sea>110?['light','The longer her lamp burns at sea, the more of the Sunken come. A Port sends them away.']:S.looted&&!S.wrecks.some(w=>w.p>=1&&w.brass>30)?['brass','Wrecks far from any Port hold the most Brass.']:['light','The Sunken never come near a Port. The lantern shows the way back.'];
  show('end',`<div class="sheet"><h1>${won?'The Last Harbour':'The Portwick is lost'}</h1><p>${won?'The bell is quiet, and there are lamps on the quay.':'The mud keeps what it takes.'}</p><div class="facts"><div><b>${mins}</b><span>afloat</span></div><div><b>${S.voyages}</b><span>${S.voyages===1?'Voyage':'Voyages'}</span></div><div><b>${S.looted}</b><span>${S.looted===1?'Wreck':'Wrecks'} looted</span></div></div>${upsList()}${won?'':`<div class="lesson">${img(why[0])}<span>${why[1]}</span></div>`}${btn('again','Sail again','go')}<div class="rowl" style="justify-content:center">${btn('install','Keep it on your home screen','link')}${btn('credits','Credits','link','title')}</div></div>`,'dim',900)}
const cannot=()=>show('cannot',`<div class="sheet"><h1>Portwick</h1><p><b>This phone or browser can’t draw the sea.</b></p><p>Try the latest Safari on an iPhone, or the latest Chrome on Android.</p>${btn('title','Try again','go')}</div>`,'');

// ---- Touch ----
G.cv.addEventListener('pointerdown',e=>{if(!ptr&&screen==='sea'&&(e.clientX<T.edge||e.clientX>G.W-T.edge))S.tally.edgeStarts++;if(ptr||S.sink||e.clientX<T.edge||e.clientX>G.W-T.edge||(screen!=='sea'&&!(screen==='title'&&set.open==='A'&&!saved)))return;G.cv.setPointerCapture(e.pointerId);S.hush=false;const p={id:e.pointerId,ax:e.clientX,ay:e.clientY,x:e.clientX,y:e.clientY,t:performance.now(),far:0};if(screen==='title'){mark('set sail');sail()}ptr=p});
G.cv.addEventListener('pointermove',e=>{if(!ptr||e.pointerId!==ptr.id)return;ptr.x=e.clientX;ptr.y=e.clientY;ptr.far=Math.max(ptr.far,Math.hypot(ptr.x-ptr.ax,ptr.y-ptr.ay))});
G.cv.addEventListener('pointerup',e=>{if(!ptr||e.pointerId!==ptr.id)return;const quick=set.fire==='B'&&set.fill==='B'?!S.vol&&S.charge>.03:set.fire==='B'?S.lesson>0||S.charge>=1&&S.e.some(e=>!e.cling&&Math.hypot(e.x-S.x,e.y-S.y)<T.range):set.fire==='A'&&performance.now()-ptr.t<(S.lesson?450:T.tapMs)&&ptr.far<T.tapMove*(S.lesson?2:1);if(quick&&S.lesson!==undefined&&S.lesson>0){S.lesson=0;S.done.tap=1}if(quick)S.want=S.t+.25;{const c=S.tally,x=e.clientX,y=e.clientY;c.up++;S.charge>.03&&inReach()?c.fired++:c.kept++;if(x<8||x>G.W-8||y>G.H-12)c.upAtEdge++;lastEnd=['up',performance.now(),S.charge,Math.round(x),Math.round(y)]}ptr=null});
let lastEnd=null;
G.cv.addEventListener('pointercancel',e=>{if(!ptr||e.pointerId!==ptr.id)return;S.tally.cut++;S.hush=true;lastEnd=['cut',performance.now(),S.charge,Math.round(e.clientX),Math.round(e.clientY)];note('touch cut',{x:lastEnd[3],y:lastEnd[4],charge:+S.charge.toFixed(2),near:inReach()});ptr=null});
document.addEventListener('touchmove',e=>{if(screen==='sea'||screen==='title')e.preventDefault()},{passive:false});
// Save the whole Run whenever the page is hidden. The beat shows afterwards how much a kill lost.
function keep(){if(!S.moved||saved)return;const where={sea:'sea',pause:'sea',pick:'pick',port:'port'}[screen];if(where)localStorage.run=JSON.stringify({where,offer,tale,S:{...S,foam:[]}})}
function load(){try{const r=JSON.parse(localStorage.run||'null');if(!r)return;const b=JSON.parse(localStorage.beat||'null');S=r.S;offer=r.offer;tale=r.tale;resumeTo=r.where;saved=true;note('run restored',{app:installed,where:r.where,lost:b?+(b.at-S.at).toFixed(1):null,sameHull:b?.hull===S.hull,sameBrass:b?.brass===S.brass,at:Math.round(S.at),charge:+S.charge.toFixed(2),sunken:S.e.length})}catch(e){note('restore failed',{e:String(e)})}}
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(screen==='sea'){S.tally.hides++;note('hidden at sea',{held:!!ptr,near:inReach(),charge:+S.charge.toFixed(2),end:lastEnd&&[lastEnd[0],Math.round(performance.now()-lastEnd[1])+'ms before',+lastEnd[2].toFixed(2),lastEnd[3],lastEnd[4]]});S.hush=true}keep();if(screen==='sea')pause()}else{last=0;awake()}});
addEventListener('pagehide',keep);
for(const n of ['blur','focus'])addEventListener(n,()=>{if(screen==='sea')note(n+' at sea')});
G.cv.addEventListener('webglcontextlost',()=>note('graphics lost'));
setInterval(()=>{if(screen==='sea')localStorage.beat=JSON.stringify({at:S.at,hull:S.hull,brass:S.brass})},2000);
addEventListener('resize',G.setup);

$('fire').innerHTML=img('volley');$('fire').addEventListener('pointerdown',e=>{e.preventDefault();if(screen!=='sea'||S.charge<1)return;S.lesson=0;S.done.tap=1;S.want=S.t+.25});

// ---- Prototype controls ----
const JUMP={'Opening':()=>{newRun();saved=false;title()},'Coming back':()=>{ready(30);saved=true;title()},'At sea':()=>{newRun();sail()},'A pick':()=>{ready(40);S.ups={barb:1,arm:2};pickUp()},'Port':()=>{ready(100);Object.assign(S,{x:3300,y:1500,cx:3300,cy:1500});S.hull=9;S.brass=38;S.gear={vent:2,plate:1};S.better=['vent'];dock(1)},'Thick Danger':()=>{ready(150);sail()},'Four markers':()=>{ready(10);Object.assign(S,{x:1500,y:1950,cx:1500,cy:1950});sail()},'The Bell':()=>{ready(40);Object.assign(S,{x:1440,y:3760,cx:1440,cy:3760,far:1,h:Math.PI/2});S.done={steer:1,tap:1,loot:1,fling:1,light:1,compass:1};S.ups={arm:2,through:2,barb:3};sail()},'Sunk':()=>{ready(130);S.looted=2;S.hits.boot=30;sail();hurt(99,'boot')},'Won':()=>{ready(900);S.voyages=3;S.looted=8;end('won')},'Can’t draw':cannot,'Paused':()=>{ready(60);pause()}};
function ready(t){newRun();saved=false;Object.assign(S,{x:1300,y:1300,cx:1300,cy:1300,at:t,sea:t,away:true,voyages:1,moved:999,brass:14,ups:{barb:1,hands:1}});S.done.steer=S.done.compass=1;for(let i=0;i<Math.min(40,t/4);i++)add(i%5?'boot':'pot')}
function proto(){const el=$('proto');const all=[...'ABC'].find(v=>Object.values(set).every(x=>x===v));$('tab').textContent=all||'•••';$('tab').style.fontSize=all?'':'11px';
  const u=new URLSearchParams({...(all?{variant:all}:set),...(marksLow?{}:{marks:'edge'})});history.replaceState(null,'','?'+u);
  el.innerHTML=`<b>Prototype controls (not part of the game)</b><div class="r"><span>Whole set</span>${[...'ABC'].map(v=>`<button data-all="${v}" aria-pressed="${all===v}">${v}</button>`).join('')}</div>${Object.entries(PARTS).map(([k,[n,...o]])=>`<div class="r"><span>${n}</span>${o.map((t,i)=>`<button data-k="${k}" data-v="${'ABC'[i]}" aria-pressed="${set[k]==='ABC'[i]}">${t}</button>`).join('')}</div>`).join('')}<div class="r"><span>Markers</span><button data-m="1" aria-pressed="${marksLow}">Above the thumb</button><button data-m="" aria-pressed="${!marksLow}">Screen edge</button></div><button data-all="D"><b>Your chosen mix</b></button><b>Go straight to</b><div class="j">${Object.keys(JUMP).map(k=>`<button data-j="${k}">${k}</button>`).join('')}</div><b>Seconds at sea until first</b><span>${Object.entries(log).map(([k,v])=>`${k} ${v}`).join(', ')||'nothing yet'}</span><button id="shut" style="background:#111;color:#fff">Close</button>`;
  el.onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(b.id==='shut'){el.hidden=true;last=0;return}if(d.j){el.hidden=true;$('toast').innerHTML='';JUMP[d.j]();report({jump:d.j});return}if(d.all)for(const k in set)set[k]=d.all==='D'?CHOSEN[k]:d.all;if(d.k)set[d.k]=d.v;if('m'in d)marksLow=!!d.m;proto();hinting='-';if(screen==='title')title();if(screen==='pick')cards();if(screen==='port')port()}}
$('tab').onclick=()=>{proto();$('proto').hidden=!$('proto').hidden};
addEventListener('keydown',e=>{const i='ArrowLeft ArrowRight'.split(' ').indexOf(e.key);if(i<0||e.target.matches('input'))return;const v='ABC'[('ABC'.indexOf(set.open)+(i?1:2))%3];for(const k in set)set[k]=v;proto();if(screen==='title')title();if(screen==='pick')cards();if(screen==='port')port()});

function frame(){const n=performance.now(),dt=last?Math.min(.05,(n-last)/1000):0;last=n;const held=!$('proto').hidden||innerWidth>innerHeight&&innerHeight<500;
  if(!held){if(screen==='sea')sea(dt);if(screen==='sea'||screen==='title'||screen==='port'||screen==='end')always(dt)}
  pose();marks();hud();hint();G.render();$('clock').textContent=screen==='sea'?`${Math.floor(S.clock/60)}:${String(Math.floor(S.clock%60)).padStart(2,'0')}`:'';
  for(const id of ['stick','knob'])$(id).hidden=!ptr;if(ptr){$('stick').style.left=ptr.ax+'px';$('stick').style.top=ptr.ay+'px';$('knob').style.left=ptr.x+'px';$('knob').style.top=ptr.y+'px'}}
newRun();load();G.setup();title();awake().then(r=>note('stay awake',{r}));G.renderer.setAnimationLoop(frame);
Object.assign(window,{P:{get S(){return S},get screen(){return screen},set,JUMP,sail,sea,always,frame,get ptr(){return ptr},set ptr(v){ptr=v}}}); // for checking from a test browser
