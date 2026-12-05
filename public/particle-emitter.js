import {WIDTH as W,HEIGHT as H,clamp,PALETTES} from './design-core.js';
export const MONEY_TYPES=['coins','notes','dollar','pound','euro'];
export const MONEY_COLORS={coins:'#e7ba55',notes:'#82be91',dollar:'#8ed5a4',pound:'#c49ce2',euro:'#a2c8ed'};
export const SOURCE_LABELS={button:'Button',center:'Middle',top:'Top edge',bottom:'Bottom edge','top-left':'Top left','top-right':'Top right','bottom-left':'Bottom left','bottom-right':'Bottom right'};
export function effectSources(origin='button',button={x:165,y:590,w:70,h:70}){
 const points={'top-left':{x:3,y:2},'top-right':{x:W-3,y:2},'bottom-left':{x:3,y:H-2},'bottom-right':{x:W-3,y:H-2},center:{x:W/2,y:H/2},button:{x:(button.x||0)+(button.w||60)/2,y:(button.y||0)+(button.h||70)/2}};
 const keys={all:['top-left','top-right','bottom-left','bottom-right'],'top-both':['top-left','top-right'],'bottom-both':['bottom-left','bottom-right']}[origin]||[origin];
 return keys.map(key=>key==='top'||key==='bottom'?{key,edge:true,x:W/2,y:key==='top'?-8:H+8}:{key,...(points[key]||points.button),edge:false});
}
export function sourceColours(o,source='all'){return source!=='all'&&o.sourceColors?.[source]||o.colors||PALETTES[o.palette]||PALETTES.party;}
export function setSourceColours(o,source,colors){if(source==='all'){o.colors=[...colors];o.palette='custom';delete o.sourceColors;}else{o.sourceColors={...o.sourceColors,[source]:[...colors]};}}
export function moneyColour(o,type,source='all'){return source!=='all'&&o.sourceMoneyColors?.[source]?.[type]||o.moneyColors?.[type]||MONEY_COLORS[type];}
export function setMoneyColour(o,source,type,color){if(source==='all'){o.moneyColors={...o.moneyColors,[type]:color};for(const colors of Object.values(o.sourceMoneyColors||{}))delete colors[type];}else{o.sourceMoneyColors={...o.sourceMoneyColors,[source]:{...o.sourceMoneyColors?.[source],[type]:color}};}}
export function effectSettings(button={},overrides={}){const type=button.effect||'confetti',raw={...button.effectOptions,...overrides},o={...raw,origin:raw.origin||(['snow','streamers','money'].includes(type)?'top':['balloons','bubbles'].includes(type)?'bottom':'button'),amount:clamp(raw.amount??75,5,200),size:clamp(raw.size??1,.3,3),speed:clamp(raw.speed??1,.2,3),duration:clamp(raw.duration??0,0,5),sourceColors:structuredClone(raw.sourceColors||{}),moneyColors:structuredClone(raw.moneyColors||{}),sourceMoneyColors:structuredClone(raw.sourceMoneyColors||{}),colors:raw.colors?.length?[...raw.colors]:[...(PALETTES[raw.palette]||PALETTES.party)],moneyTypes:raw.moneyTypes?.filter(t=>MONEY_TYPES.includes(t))||['coins','notes']};if(!o.moneyTypes.length)o.moneyTypes=['coins','notes'];if(type==='streamers'||type==='snow')o.origin='top';return o;}
function random(seed){let s=seed;return()=>{s=(Math.imul(s,1664525)+1013904223)|0;return(s>>>0)/4294967296;};}
// Pure emission model: duration is elapsed wall time, independent of particle speed.
// Emit on animation frames rather than queuing thousands of timeout callbacks.
export function createParticleEmitter(button={},overrides={},reduced=false,seed=2763){
 const type=button.effect||'confetti',o=effectSettings(button,overrides),sources=effectSources(o.origin,button),rand=random(seed+type.length*101),r=(a,b)=>a+(b-a)*rand();
 const burstFactor={confetti:3,poker:.9,streamers:.22,money:.65,balloons:.2,bubbles:.5,snow:1.5,glitter:3,sparkles:.7,fireworks:1/15}[type]||1,rateFactor={confetti:2,poker:.6,streamers:.09,money:.4,balloons:1/9,bubbles:.3,snow:.8,glitter:2,sparkles:.6,fireworks:1/24}[type]||1;
 const emissionMs=reduced?180:o.duration>0?o.duration*1000:({streamers:650,balloons:450,fireworks:700}[type]||280),total=Math.max(1,Math.round(reduced?Math.min(10,o.amount*burstFactor*.08):o.duration>0?o.amount*rateFactor*o.duration:o.amount*burstFactor)),initial=Math.min(total,type==='fireworks'?1:Math.max(1,Math.round(total*(o.duration>0?.015:.035))));let emitted=0,lastElapsed=-1;
 function particle(n){const source=sources[n%sources.length],colors=sourceColours(o,source.key),edge=source.edge,center=source.key==='center'||source.key==='button'&&source.x>W*.2&&source.x<W*.8&&source.y>H*.2&&source.y<H*.8;
  let x=edge?r(0,W):source.x+r(-9,9),y=edge?source.y+r(-9,9):source.y+r(-7,7);const theta=center?r(0,Math.PI*2):edge?(source.key==='top'?Math.PI/2:-Math.PI/2)+r(-.65,.65):Math.atan2(H/2-source.y,W/2-source.x)+r(-.52,.52),launch=r(center?2.5:edge&&source.key==='top'?1.2:4,center?10:edge&&source.key==='top'?4.5:11.5);
  const p={type,source:source.key,x,y,vx:Math.cos(theta)*launch,vy:Math.sin(theta)*launch,age:0,life:340,speed:o.speed,color:colors[Math.floor(n/sources.length)%colors.length],colors,angle:r(0,Math.PI*2),spin:r(-.13,.13),phase:r(0,Math.PI*2),size:r(2,6)*o.size,w:r(3,8)*o.size,h:r(4,10)*o.size,gravity:r(.075,.15),drag:r(.985,.997),flutter:r(.014,.035)};
  if(type==='streamers'){const length=r(160,340)*o.size;Object.assign(p,{x:r(-8,W+8),y:n===0?-length/2+16:-length/2-r(0,25),vx:r(-.3,.3),vy:r(1.8,3.4),length,ribbonWidth:r(6,12)*o.size,curlRadius:r(7,17)*o.size,turns:r(1.4,3.3),angle:r(-.13,.13),spin:r(-.001,.001),life:650,gravity:0});}
  else if(type==='balloons'){const radius=r(13,27)*o.size,top=o.origin.startsWith('top'),anchor=r(radius+12,W-radius-12),vy=r(2.15,3.5);Object.assign(p,{x:anchor,anchor,y:top?-radius+18:H+radius-18,vx:0,vy:top?vy:-vy,r:radius,sway:r(.012,.032),drift:r(7,19),life:(H+radius*3+130)/vy,gravity:0});}
  else if(type==='bubbles'){const top=o.origin.startsWith('top');Object.assign(p,{x:r(20,W-20),y:top?-20:H+20,vx:r(-.35,.35),vy:(top?1:-1)*r(.7,1.6),r:r(12,30)*o.size,life:1100,gravity:0});}
  else if(type==='snow')Object.assign(p,{x:r(0,W),y:r(-22,0),vx:r(-.3,.3),vy:r(.9,2.1),size:r(2,5)*o.size,angle:0,spin:r(-.015,.015),life:950,gravity:0});
  else if(type==='glitter'||type==='sparkles')Object.assign(p,{size:(type==='glitter'?r(.7,2.5):r(3,8))*o.size,life:260,gravity:.035,drag:.985});
  else if(type==='fireworks')Object.assign(p,{type:'rocket',tx:center?p.x:r(35,W-35),ty:center?p.y:r(65,H*.48),life:center?1:r(24,42),size:2.5*o.size,gravity:0});
  else if(type==='poker')Object.assign(p,{w:r(15,25)*o.size,h:r(15,25)*o.size,spin:r(-.08,.08),gravity:r(.08,.15),life:430});
  else if(type==='money'){const kind=o.moneyTypes[n%o.moneyTypes.length];Object.assign(p,{moneyType:kind,color:moneyColour(o,kind,source.key),w:(kind==='notes'?r(24,38):r(17,26))*o.size,h:(kind==='notes'?r(13,20):r(17,26))*o.size,gravity:r(.04,.09),spin:r(-.055,.055),life:520});}
  if(reduced)Object.assign(p,{x:r(25,W-25),y:r(60,H-70),vx:0,vy:0,life:30});return p;
 }
 return {type,options:o,sources,total,emissionMs,get done(){return emitted>=total;},emitUntil(elapsed){if(elapsed<lastElapsed||elapsed<0)return[];lastElapsed=elapsed;const expected=Math.min(total,initial+Math.floor((total-initial)*clamp(elapsed/emissionMs,0,1))),count=Math.min(80,expected-emitted),start=emitted;emitted=expected;return Array.from({length:count},(_,n)=>particle(start+n));}};
}
