// PROTOTYPE, throwaway. Small cut-paper pictures for cards, markers and symbols, painted like everything else.
import {paint,ART} from './world.js';
const dot=(x,y,r)=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`;
const W='#c79a5e',M='#dfe6f5',R='#b5444c',A='#ffb84d',B='#7486b6',G='#5f9f86',D='#35406e';
// A harpoon from (x,y) to (u,v)
const harp=(x,y,u,v,w=6)=>{const a=Math.atan2(v-y,u-x),c=Math.cos(a),s=Math.sin(a),q=w*2.1,p=(f,o)=>`${u-c*f-s*o} ${v-s*f+c*o}`;return[{p:`M${x} ${y} L${u-c*q} ${v-s*q}`,c:W,w},{p:`M${u} ${v} L${p(q*2,q)} L${p(q*1.4,0)} L${p(q*2,-q)}Z`,c:M}]};
const star=(x,y,r,k=.3,n=4)=>{let p='';for(let i=0;i<n*2;i++){const a=i*Math.PI/n-Math.PI/2,q=i%2?r*k:r;p+=(i?'L':'M')+(x+Math.cos(a)*q)+' '+(y+Math.sin(a)*q)}return p+'Z'};
const PIC={
 arm:[{p:star(66,34,34,.5,7),c:R},{p:star(66,34,20,.5,7),c:A},...harp(12,90,70,30,9)],
 hands:[...harp(8,66,60,14),...harp(24,82,76,30),...harp(40,98,92,46)],
 reach:[{p:'M8 88 C30 60 44 100 58 66 C66 50 70 54 74 46',c:'#e2c9a6',w:4},{p:dot(84,20,13),c:G},...harp(16,88,80,24,5)],
 wind:[{p:'M12 38 C40 26 66 46 72 30 C76 16 54 12 54 26',c:M,w:8},{p:'M10 58 C40 46 74 66 88 48',c:B,w:8},{p:'M20 78 C44 68 60 84 68 74 C78 86 60 96 56 86',c:M,w:8}],
 barb:[{p:'M50 4 L78 52 L60 44 L64 74 L50 62 L36 74 L40 44 L22 52Z',c:M},{p:'M50 62 L50 98',c:W,w:9}],
 snag:[{p:'M50 6 L50 58 C50 88 16 86 18 58 L10 68 M18 58 L30 66',c:M,w:9},{p:'M50 10 C72 14 58 34 78 38 C92 42 80 62 92 70',c:W,w:5}],
 through:[{p:dot(34,62,18),c:G},{p:dot(66,34,18),c:G},...harp(6,90,94,10,6)],
 volley:[...harp(50,96,10,34,5),...harp(50,96,30,14,5),...harp(50,96,70,14,5),...harp(50,96,90,34,5),...harp(50,96,50,6,5)],
 vent:[{p:'M34 96 L34 58 L66 58 L66 96Z',c:R},{p:'M28 50 L72 50 L72 62 L28 62Z',c:'#fbefd8'},{p:dot(34,36,13)+dot(54,30,17)+dot(72,38,11)+dot(46,14,10),c:M}],
 plate:[{p:'M50 6 L88 18 C90 56 76 80 50 96 C24 80 10 56 12 18Z',c:B},{p:'M50 18 L76 26 C77 54 68 70 50 82 C32 70 23 54 24 26Z',c:'#9fb0d4'},{p:dot(34,34,4)+dot(66,34,4)+dot(50,66,4),c:D}],
 skids:[{p:'M8 76 L78 76 C94 76 94 56 82 56',c:W,w:9},{p:'M26 74 L30 50 M62 74 L58 50',c:'#8a6a58',w:7},{p:'M12 34 C30 28 66 28 84 36 L74 54 L20 54Z',c:R}],
 brass:[{p:star(50,50,46,.8,9),c:'#d9983c'},{p:dot(50,50,24),c:'#ffd27a'},{p:dot(50,50,9),c:'#7a4c1e'}],
 hull:[{p:'M6 50 L94 50 C90 74 80 88 66 90 L30 90 C16 86 8 70 6 50Z',c:R},{p:'M26 26 L60 26 L60 50 L26 50Z',c:'#fbefd8'},{p:'M66 12 L74 12 L74 50 L66 50Z',c:W}],
 compass:[{p:'M96 50 L14 12 L34 50 L14 88Z',c:A},{p:'M90 50 L34 50 L14 88Z',c:'#c67f2c'}],
 light:[{p:'M30 24 C30 4 70 4 70 24',c:W,w:6},{p:'M22 24 L78 24 L72 86 L28 86Z',c:D},{p:'M34 34 L66 34 L62 76 L38 76Z',c:'#ffe2a0'},{p:'M18 84 L82 84 L82 96 L18 96Z',c:R}],
 glint:[{p:star(50,50,48,.2),c:'#eef2ff'}],
 bell:ART.bell.s, pike:ART.pike.s};
const cache={};
export function pic(name){if(cache[name])return cache[name];const c=document.createElement('canvas'),bell=name==='bell',pk=name==='pike',w=bell?100:pk?62:100,h=bell?102:pk?62:100;c.width=c.height=216;const g=c.getContext('2d');g.scale(2,2);g.translate(4,2);g.scale(100/w,100/h);if(pk)g.translate(-6,-4);
  for(const s of PIC[name]){paint(g,'F',s,110,110)}return cache[name]=c.toDataURL()}
export const img=(name,cls='')=>`<img class="${cls}" src="${pic(name)}" alt="">`;
