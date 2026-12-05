import {EXTRA_SHAPE_PATHS} from '../public/extra-shapes.js';
import {EFFECT_SHAPES} from '../public/effect-shapes.js';
import { env } from 'cloudflare:workers';
import { getChatGPTUser } from '../app/chatgpt-auth';
export async function isOwner() {const u=await getChatGPTUser();return !!u && u.email.toLowerCase()==='nikki0radz@gmail.com';}
export function bucket(): R2Bucket {const b=(env as unknown as {BUCKET?:R2Bucket}).BUCKET;if(!b)throw new Error('Storage is unavailable');return b;}
export const json=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const urlOK=(value:unknown)=>typeof value==='string'&&(value===''||/^\/stickers\/[a-z0-9.-]+$/i.test(value)||/^\/api\/studio\/media\/[a-z0-9-]+\.[a-z0-9]+$/i.test(value)||/^https:\/\//i.test(value));
const colour=(v:unknown)=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v);
const bounded=(v:unknown,min:number,max:number)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
const shapes=['round','rectangle','oval','circle','ticket','scallop','cloud','speech','thought','heart','star','burst','hexagon','arch','diamond','ribbon',...Object.keys(EXTRA_SHAPE_PATHS)];
const effects=['confetti','fireworks','sparkles','balloons','bubbles','glitter','streamers','snow','money','poker','music'];
export function validCard(c:any,nested=false) {
 if(nested&&(c?.intro!==undefined||c?.pages!==undefined||c?.playback!==undefined||c?.pageOrder!==undefined))return false;
 if(!c||typeof c!=='object'||!/^[-a-zA-Z0-9]{1,80}$/.test(c.id)||!['birthday','christmas','newyear'].includes(c.kind)||typeof c.title!=='string'||c.title.length>200||!Array.isArray(c.items)||c.items.length>500)return false;
 if(!['bg','panel','accent','ink'].every(k=>colour(c[k]))||!urlOK(c.music)||typeof c.gift!=='boolean')return false;
 if(c.backgroundImage&&!urlOK(c.backgroundImage))return false;
 if(c.backgroundFill!==undefined){const f=c.backgroundFill;if(!f||typeof f!=='object'||Array.isArray(f)||!['solid','linear','radial','sunset','iridescent','stripes','dots','checker','stars','hearts','confetti'].includes(f.style)||!colour(f.color2)||!bounded(f.angle,0,360))return false;}
 if(c.overlay&&!['none','disco','glow','sparkles','snow','bubbles','glitter','pulse'].includes(c.overlay))return false;
 if(c.overlaySpeed!==undefined&&!bounded(c.overlaySpeed,.1,3))return false;
 if(c.overlayAmount!==undefined&&!bounded(c.overlayAmount,0,1))return false;
 if(c.enabled!==undefined&&typeof c.enabled!=='boolean')return false;
 if(c.pageSettings!==undefined){const p=c.pageSettings;if(!p||typeof p!=='object'||Array.isArray(p)||typeof p.name!=='string'||p.name.length>100||!bounded(p.duration,.2,600)||typeof p.autoAdvance!=='boolean'||!['fade','slide-left','slide-right','slide-up','slide-down','zoom','flip','card-turn','circle-reveal','star-reveal','curtain','blinds','diagonal','ripple','spin-swap','confetti-wipe','element-portal','element-swoop','shatter','none'].includes(p.transition)||!bounded(p.transitionDuration,.1,5)||typeof p.focusId!=='string'||p.focusId.length>100)return false;}
 if(c.playback!==undefined){const p=c.playback;if(!p||typeof p!=='object'||Array.isArray(p)||typeof p.autoplay!=='boolean'||typeof p.loop!=='boolean'||!bounded(p.startDelay,0,3600)||typeof p.scheduledStart!=='string'||p.scheduledStart!==''&&(!/^\d{4}-\d\d-\d\dT/.test(p.scheduledStart)||p.scheduledStart.length>35||!Number.isFinite(Date.parse(p.scheduledStart))))return false;}
 if(c.overlayLayers!==undefined){const layers=c.overlayLayers;if(!Array.isArray(layers)||layers.length>6||!layers.every((l:any)=>{if(!l||typeof l!=='object'||typeof l.id!=='string'||l.id.length>100||!['sparkles','glitter','snow','bubbles','confetti','balloons','streamers','disco','glow','pulse'].includes(l.type))return false;const o=l.options;return o&&typeof o==='object'&&!Array.isArray(o)&&Array.isArray(o.colors)&&o.colors.length>=1&&o.colors.length<=8&&o.colors.every(colour)&&bounded(o.speed,.1,12)&&bounded(o.density,3,180)&&bounded(o.size,.2,4)&&bounded(o.opacity,0,1)&&bounded(o.wind,-3,3)&&bounded(o.twinkle,.1,8)&&['natural','twinkle','fall','rise','float','still'].includes(o.mode);})||new Set(layers.map((l:any)=>l.id)).size!==layers.length)return false;}
 if(c.timelineLength!==undefined&&!bounded(c.timelineLength,5,300))return false;
 if(c.customPalettes!==undefined&&(!Array.isArray(c.customPalettes)||c.customPalettes.length>30||!c.customPalettes.every((p:any)=>p&&typeof p.id==='string'&&p.id.length<=100&&typeof p.name==='string'&&p.name.length<=60&&Array.isArray(p.colors)&&p.colors.length>=1&&p.colors.length<=8&&p.colors.every(colour))))return false;
 if(c.pages!==undefined){if(!Array.isArray(c.pages)||c.pages.length>24||!c.pages.every((p:any)=>p&&p.id!=='present'&&p.id!=='celebration'&&validCard(p,true))||new Set(c.pages.map((p:any)=>p.id)).size!==c.pages.length)return false;}
 if(c.pageOrder!==undefined){const ids=['celebration',...(c.pages||[]).map((p:any)=>p.id)];if(!Array.isArray(c.pageOrder)||c.pageOrder.length>25||!c.pageOrder.every((id:any)=>typeof id==='string'&&ids.includes(id))||new Set(c.pageOrder).size!==c.pageOrder.length)return false;}
 if(c.intro!==undefined){
  const p=c.intro;if(!p||typeof p!=='object'||Array.isArray(p)||p.intro!==undefined||!validCard({...p,id:'present',kind:c.kind,title:'Present',gift:false,music:''},true))return false;
 }
 const ids=new Set();
 const checkItem=(i:any,depth=0):boolean=>{
  if(!i||typeof i.id!=='string'||i.id.length>100||ids.has(i.id)||!['text','sticker','shape','frame','button','group'].includes(i.type))return false;ids.add(i.id);
  if(!bounded(i.x,-1600,2000)||!bounded(i.y,-2000,3000)||!bounded(i.w,5,1600)||!bounded(i.size,8,200)||!bounded(i.rotation,-360,360)||typeof i.locked!=='boolean'||typeof i.text!=='string'||i.text.length>6000||typeof i.asset!=='string'||i.asset.length>2500)return false;
  if(i.type==='group'&&(depth>=4||!bounded(i.contentWidth,1,1600)||!bounded(i.contentHeight,1,2400)||!Array.isArray(i.children)||i.children.length<1||i.children.length>500||!i.children.every((child:any)=>checkItem(child,depth+1))))return false;
  if(i.mediaWidth!==undefined&&!bounded(i.mediaWidth,1,20000))return false;if(i.mediaHeight!==undefined&&!bounded(i.mediaHeight,1,20000))return false;
  if(i.mediaEdit!==undefined){const m=i.mediaEdit,r=m?.crop;if(i.type!=='sticker'||!r||!bounded(r.x,0,1)||!bounded(r.y,0,1)||!bounded(r.w,.001,1)||!bounded(r.h,.001,1)||r.x+r.w>1.000001||r.y+r.h>1.000001||!Array.isArray(m.erasures)||m.erasures.length>80||!m.erasures.every((s:any)=>s&&bounded(s.radius,.001,.2)&&Array.isArray(s.points)&&s.points.length>=1&&s.points.length<=180&&s.points.every((p:any)=>p&&bounded(p.x,0,1)&&bounded(p.y,0,1))))return false;}
  if(i.displayTiming!==undefined){const t=i.displayTiming;if(!t||typeof t.enabled!=='boolean'||!bounded(t.start,0,299.9)||!bounded(t.end,.1,300)||t.end<=t.start)return false;}
  if(i.action!==undefined&&i.action!=='open')return false;
  if(i.h!==undefined&&!bounded(i.h,1,2400))return false;
  if(i.src&&!urlOK(i.src))return false;
  if(['color','fill','fill2','borderColor'].some(k=>i[k]&&!colour(i[k])))return false;
  if(i.borderWidth!==undefined&&!bounded(i.borderWidth,0,20))return false;
  if(i.borderStyle&&!['solid','dashed','dotted','double','glow','wavy','scalloped','stitched','dash-dot','beaded'].includes(i.borderStyle))return false;
  if(i.shape&&!shapes.includes(i.shape))return false;
  if(i.keepAspect!==undefined&&typeof i.keepAspect!=='boolean')return false;
  if(i.fillStyle!==undefined&&!['solid','linear','radial','sunset','iridescent','stripes','dots','checker','stars','hearts','confetti'].includes(i.fillStyle))return false;
  if(i.fillAngle!==undefined&&!bounded(i.fillAngle,0,360))return false;
  if(i.glow!==undefined){const g=i.glow;if(!g||typeof g!=='object'||Array.isArray(g)||!bounded(g.size,0,50)||!bounded(g.intensity,0,1)||!colour(g.color))return false;}
  if(i.opacity!==undefined&&!bounded(i.opacity,0,1))return false;
  if(i.align&&!['left','center','right','justify'].includes(i.align))return false;
  if(i.font&&(typeof i.font!=='string'||i.font.length>80||!/^[a-zA-Z0-9 -]+$/.test(i.font)))return false;
  if(i.wordStyle&&!['plain','rainbow','neon','outline','retro','comic','chrome','shadow','sticker','gold','foil-silver','foil-gold','foil-pink','pop-art','halftone','holographic','cut-paper','candy','balloon-gloss','balloon-rainbow'].includes(i.wordStyle))return false;
  if(i.idleMotion!==undefined&&typeof i.idleMotion!=='boolean')return false;
  if(i.motion!==undefined){
   const m=i.motion,styles=['none','pulse','twinkle','swipe','swipe-twinkle','float','bounce','bounce-around','spin','swing','pop','glow'],paths=['none','left-right','right-left','top-bottom','bottom-top','diagonal-up','diagonal-down','arc','orbit','reverse-orbit','figure-eight','spiral','swirl','squiggle','wander','zigzag','wave','heart','loop-de-loop','enter-left','enter-right','enter-top','enter-bottom','enter-curve','enter-spiral','enter-bounce','custom'],record=(v:any)=>v&&typeof v==='object'&&!Array.isArray(v);
   if(!record(m)||!styles.includes(m.effect)||!paths.includes(m.path)||!bounded(m.duration,.4,30)||!bounded(m.speed,.25,3)||!bounded(m.delay,0,30)||!bounded(m.pause,0,60)||!bounded(m.distance,10,400)||typeof m.repeat!=='boolean')return false;
   const track=(t:any)=>record(t)&&bounded(t.duration,.1,120)&&bounded(t.speed,.1,5)&&bounded(t.delay,0,300)&&bounded(t.pause,0,120)&&bounded(t.distance,10,400)&&typeof t.repeat==='boolean'&&Number.isInteger(t.cycles)&&bounded(t.cycles,1,30)&&typeof t.pingPong==='boolean';
   if(m.version!==undefined&&m.version!==2)return false;
   if(m.effects!==undefined&&(!Array.isArray(m.effects)||m.effects.length>8||!m.effects.every((e:any)=>track(e)&&e.type!=='none'&&styles.includes(e.type))||new Set(m.effects.map((e:any)=>e.type)).size!==m.effects.length))return false;
   if(m.pathSettings!==undefined&&!track(m.pathSettings))return false;
   if(m.customPoints!==undefined&&(!Array.isArray(m.customPoints)||m.customPoints.length>180||!m.customPoints.every((p:any)=>record(p)&&bounded(p.x,-2400,2400)&&bounded(p.y,-2400,2400))))return false;
   if(m.sequence!==undefined){const q=m.sequence,types:any={enter:['left','right','top','bottom','fade','pop'],style:styles.filter(t=>t!=='none'),path:paths.filter(t=>t!=='none'),wait:['hold'],exit:['left','right','top','bottom','fade','shrink','explode']};if(!record(q)||typeof q.enabled!=='boolean'||typeof q.repeat!=='boolean'||!bounded(q.delay,0,300)||!bounded(q.interval,.1,600)||!Array.isArray(q.steps)||q.steps.length>24||!q.steps.every((t:any)=>record(t)&&typeof t.id==='string'&&t.id.length<=100&&Object.hasOwn(types,t.kind)&&types[t.kind].includes(t.type)&&bounded(t.duration,.1,120)&&bounded(t.speed,.1,5)&&Number.isInteger(t.cycles)&&bounded(t.cycles,1,30)))return false;}
  }
  if(i.autoOnly!==undefined&&typeof i.autoOnly!=='boolean')return false;
  if(i.autoplay!==undefined){const t=i.autoplay;if(i.type!=='button'||!t||typeof t!=='object'||Array.isArray(t)||typeof t.enabled!=='boolean'||typeof t.repeat!=='boolean'||!bounded(t.delay,0,3600)||!bounded(t.interval,.2,3600)||!Number.isInteger(t.count)||!bounded(t.count,0,100))return false;}
  if(i.type==='button'){
   if(!effects.includes(i.effect)||!['glass','gloss','neon','metal','soft','bubble','disco','pearl','arcade','marquee','wax','jelly','comic','ticket','cloud'].includes(i.buttonStyle)||!['circle','round','hexagon','heart','scallop','star','ticket','cloud'].includes(i.buttonShape)||!Number.isInteger(i.iconVariant)||!bounded(i.iconVariant,0,4))return false;
   const o=i.effectOptions;if(!o||!['button','center','bottom-left','bottom-right','bottom-both','top-left','top-right','top-both','all','bottom','top'].includes(o.origin)||!bounded(o.amount,5,200)||!bounded(o.size,.3,3)||!bounded(o.speed,.2,3)||!Array.isArray(o.colors)||!o.colors.length||o.colors.length>8||!o.colors.every(colour))return false;
   const allowedShapes=(EFFECT_SHAPES as Record<string,string[]>)[i.effect]||[];if(o.shapes!==undefined&&(!Array.isArray(o.shapes)||!o.shapes.length||o.shapes.length>8||new Set(o.shapes).size!==o.shapes.length||!o.shapes.every((s:any)=>allowedShapes.includes(s))))return false;
   const shapeColoursOK=(m:any)=>m&&typeof m==='object'&&!Array.isArray(m)&&Object.keys(m).length<=8&&Object.entries(m).every(([k,v])=>allowedShapes.includes(k)&&colour(v));if(o.shapeColors!==undefined&&!shapeColoursOK(o.shapeColors))return false;if(o.sourceShapeColors!==undefined&&(!o.sourceShapeColors||typeof o.sourceShapeColors!=='object'||Array.isArray(o.sourceShapeColors)||Object.keys(o.sourceShapeColors).length>8||!Object.entries(o.sourceShapeColors).every(([k,v])=>['button','center','top','bottom','top-left','top-right','bottom-left','bottom-right'].includes(k)&&shapeColoursOK(v))))return false;
   if(o.duration!==undefined&&!bounded(o.duration,0,30))return false;
   const sourceKeys=['button','center','top','bottom','top-left','top-right','bottom-left','bottom-right'],moneyTypes=['coins','notes','dollar','pound','euro'];
   const record=(v:any)=>v&&typeof v==='object'&&!Array.isArray(v);
   if(o.sourceColors!==undefined&&(!record(o.sourceColors)||Object.keys(o.sourceColors).length>8||!Object.entries(o.sourceColors).every(([key,v]:[string,any])=>sourceKeys.includes(key)&&Array.isArray(v)&&v.length>=1&&v.length<=8&&v.every(colour))))return false;
   if(o.moneyTypes!==undefined&&(!Array.isArray(o.moneyTypes)||!o.moneyTypes.length||o.moneyTypes.length>5||new Set(o.moneyTypes).size!==o.moneyTypes.length||!o.moneyTypes.every((t:any)=>moneyTypes.includes(t))))return false;
   const moneyColorsOK=(v:any)=>record(v)&&Object.keys(v).length<=5&&Object.entries(v).every(([key,color])=>moneyTypes.includes(key)&&colour(color));
   if(o.moneyColors!==undefined&&!moneyColorsOK(o.moneyColors))return false;
   if(o.sourceMoneyColors!==undefined&&(!record(o.sourceMoneyColors)||Object.keys(o.sourceMoneyColors).length>8||!Object.entries(o.sourceMoneyColors).every(([key,v])=>sourceKeys.includes(key)&&moneyColorsOK(v))))return false;
  }
  if(i.photoZoom!==undefined&&!bounded(i.photoZoom,1,4))return false;
  if(i.photoX!==undefined&&!bounded(i.photoX,-100,100))return false;
  if(i.photoY!==undefined&&!bounded(i.photoY,-100,100))return false;
  return true;
 };return c.items.every((i:any)=>checkItem(i));
}
