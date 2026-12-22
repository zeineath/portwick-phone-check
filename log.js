// One small log per browser context: the Safari tab and the home-screen app should each have their own.
export const installed=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
const read=()=>{try{return JSON.parse(localStorage.pc)}catch{return null}};
export function getLog(){let l=read();if(!l){l={id:Math.random().toString(36).slice(2,6),born:Date.now(),env:installed?'app':'tab',opens:0,log:[]};localStorage.pc=JSON.stringify(l)}return l}
export function change(f){const l=getLog();f(l);localStorage.pc=JSON.stringify(l);return l}
// Read again every time: a page brought back by the back gesture holds an old copy.
export const note=(k,v={})=>change(l=>{l.log.push([Math.round((Date.now()-l.born)/1000),k,v]);if(l.log.length>220)l.log.splice(0,l.log.length-220)});
export const did=k=>getLog().log.some(e=>e[1]===k);
export const zoom=()=>Math.round(100*screen.width/innerWidth);
export function insets(){const d=document.createElement('div');d.style.cssText='position:fixed;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';document.body.append(d);const c=getComputedStyle(d),r=['Top','Right','Bottom','Left'].map(s=>parseFloat(c['padding'+s]));d.remove();return r}
let lock;export async function awake(){try{lock=await navigator.wakeLock.request('screen');return true}catch(e){addEventListener('pointerup',()=>navigator.wakeLock?.request('screen').then(l=>{lock=l;note('awake after a tap',{ok:true})},e=>note('awake after a tap',{ok:String(e.name)})),{once:true});return String(e.name||e)}}
