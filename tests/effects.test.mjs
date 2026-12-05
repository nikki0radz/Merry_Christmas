import {test} from 'node:test';
import assert from 'node:assert/strict';
import {makeButton,WIDTH as W,HEIGHT as H} from '../public/design-core.js';
import {createParticleEmitter,effectSources,sourceColours,setSourceColours,moneyColour,setMoneyColour} from '../public/particle-emitter.js';
const collect=emitter=>{const list=[];for(let t=0;t<=emitter.emissionMs;t+=10)list.push(...emitter.emitUntil(t));list.push(...emitter.emitUntil(emitter.emissionMs));return list;};
test('continuous emission keeps producing through three seconds and then stops',()=>{
 const e=createParticleEmitter(makeButton('confetti'),{duration:3});const a=e.emitUntil(0),b=e.emitUntil(1000),c=e.emitUntil(2000),d=e.emitUntil(2990),end=e.emitUntil(3000);assert.ok(a.length>0&&b.length>0&&c.length>0&&d.length>0);assert.ok(end.length>0);assert.equal(e.done,true);assert.deepEqual(e.emitUntil(5000),[]);assert.equal(e.emissionMs,3000);
});
test('duration controls wall time independently of speed and clamps at thirty seconds',()=>{
 for(const speed of [.2,1,3]){const e=createParticleEmitter(makeButton('confetti'),{duration:3,speed});assert.equal(e.emissionMs,3000);assert.equal(collect(e).length,e.total);}assert.equal(createParticleEmitter(makeButton('confetti'),{duration:99}).emissionMs,30000);assert.ok(createParticleEmitter(makeButton('confetti'),{duration:3}).total>createParticleEmitter(makeButton('confetti'),{duration:0}).total);
});
test('top and bottom sources cover the whole edge rather than the centre point',()=>{
 for(const origin of ['top','bottom']){const e=createParticleEmitter(makeButton('confetti'),{origin,amount:150}),list=collect(e),xs=list.map(p=>p.x);assert.equal(e.sources[0].edge,true);assert.ok(Math.min(...xs)<W*.05);assert.ok(Math.max(...xs)>W*.95);assert.ok(list.every(p=>origin==='top'?p.y<10&&p.vy>0:p.y>H-10&&p.vy<0));}
});
test('middle confetti is a radial explosion with varied speeds and no shared leading line',()=>{
 for(const origin of ['center','button']){const e=createParticleEmitter({...makeButton('confetti'),x:170,y:300},{origin}),list=collect(e);assert.ok(list.some(p=>p.vx>3));assert.ok(list.some(p=>p.vx<-3));assert.ok(list.some(p=>p.vy>3));assert.ok(list.some(p=>p.vy<-3));assert.ok(new Set(list.map(p=>Math.round(p.y*10))).size>50);const speeds=list.map(p=>Math.hypot(p.vx,p.vy));assert.ok(Math.max(...speeds)-Math.min(...speeds)>5);}
});
test('multi-corner palettes are independent and all-corners changes reset overrides',()=>{
 const b=makeButton('confetti');Object.assign(b.effectOptions,{origin:'all'});setSourceColours(b.effectOptions,'top-left',['#ff0000']);setSourceColours(b.effectOptions,'top-right',['#00ff00']);setSourceColours(b.effectOptions,'bottom-left',['#0000ff']);setSourceColours(b.effectOptions,'bottom-right',['#ffff00']);const list=collect(createParticleEmitter(b));for(const [key,colors] of Object.entries(b.effectOptions.sourceColors))assert.ok(list.filter(p=>p.source===key).every(p=>p.color===colors[0]));assert.equal(effectSources('all').length,4);assert.deepEqual(sourceColours(b.effectOptions,'top-left'),['#ff0000']);setSourceColours(b.effectOptions,'all',['#ffffff']);assert.equal(b.effectOptions.sourceColors,undefined);assert.deepEqual(sourceColours(b.effectOptions,'bottom-right'),['#ffffff']);
});
test('streamers are varied-width long curling ribbons falling from the top edge',()=>{
 const e=createParticleEmitter(makeButton('streamers'),{origin:'top',amount:150}),list=collect(e);assert.equal(e.options.origin,'top');assert.ok(list.length>=25);assert.ok(list.every(p=>p.type==='streamers'&&p.y<0&&p.vy>0&&p.length>=95&&p.ribbonWidth>=6));assert.ok(Math.min(...list.map(p=>p.x))<40);assert.ok(Math.max(...list.map(p=>p.x))>360);assert.ok(new Set(list.map(p=>Math.round(p.length))).size>10);assert.ok(list.every(p=>Math.abs(p.spin)<.002));
});
test('money supports mixed types with independent per-type and per-corner colours',()=>{
 const b=makeButton('money');Object.assign(b.effectOptions,{origin:'top-both',moneyTypes:['coins','notes','dollar','pound','euro']});setMoneyColour(b.effectOptions,'all','coins','#eeaa00');setMoneyColour(b.effectOptions,'top-right','coins','#ff5588');setMoneyColour(b.effectOptions,'top-left','pound','#7722cc');const list=collect(createParticleEmitter(b));assert.deepEqual([...new Set(list.map(p=>p.moneyType))].sort(),[...b.effectOptions.moneyTypes].sort());assert.ok(list.filter(p=>p.source==='top-right'&&p.moneyType==='coins').every(p=>p.color==='#ff5588'));assert.ok(list.filter(p=>p.source==='top-left'&&p.moneyType==='coins').every(p=>p.color==='#eeaa00'));assert.equal(moneyColour(b.effectOptions,'pound','top-left'),'#7722cc');setMoneyColour(b.effectOptions,'all','coins','#ffddaa');assert.equal(moneyColour(b.effectOptions,'coins','top-right'),'#ffddaa');assert.equal(moneyColour(b.effectOptions,'pound','top-left'),'#7722cc');
});
test('a delayed frame has bounded emissions and reduced motion never creates a five-second barrage',()=>{
 const e=createParticleEmitter(makeButton('confetti'),{duration:5,amount:200});e.emitUntil(0);assert.ok(e.emitUntil(4500).length<=80);assert.ok(e.emitUntil(5000).length<=80);const reduced=createParticleEmitter(makeButton('streamers'),{duration:5,amount:200},true);assert.ok(reduced.emissionMs<1000);assert.ok(collect(reduced).length<=10);
});
test('an active flow keeps its colour snapshot when the draft is edited',()=>{
 const b=makeButton('money');Object.assign(b.effectOptions,{duration:3,moneyTypes:['coins'],sourceMoneyColors:{top:{coins:'#ff0000'}}});const e=createParticleEmitter(b);b.effectOptions.sourceMoneyColors.top.coins='#00ff00';assert.ok(collect(e).every(p=>p.color==='#ff0000'));
});
import {createCelebrationEffects} from '../public/celebration-effects.js';
test('all effect renderers run and stop cancels active emissions and removes their canvas',()=>{
 const originals=Object.fromEntries(['document','matchMedia','requestAnimationFrame','cancelAnimationFrame'].map(k=>[k,globalThis[k]]));let next=0,queue=new Map(),removed=0;
 const gradient={addColorStop(){}},ctx=new Proxy({createRadialGradient:()=>gradient,createLinearGradient:()=>gradient},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
 globalThis.document={createElement:()=>({setAttribute(){},getContext:()=>ctx,remove(){removed++;}})};globalThis.matchMedia=()=>({matches:false});globalThis.requestAnimationFrame=fn=>{const id=++next;queue.set(id,fn);return id;};globalThis.cancelAnimationFrame=id=>queue.delete(id);
 try{const stage={append(){},dataset:{}};for(const effect of ['confetti','streamers','money','poker','balloons','bubbles','snow','glitter','sparkles','fireworks']){const engine=createCelebrationEffects(stage),b=makeButton(effect);b.effectOptions.duration=3;engine.fire(b);assert.equal(stage.dataset.lastEffect,effect);const start=performance.now();for(let frame=1;frame<=230;frame++){const callbacks=[...queue.values()];queue.clear();callbacks.forEach(fn=>fn(start+frame*16.667));}engine.stop();assert.equal(queue.size,0);}assert.equal(removed,10);}finally{for(const [key,value] of Object.entries(originals)){if(value===undefined)delete globalThis[key];else globalThis[key]=value;}}
});
import {MobileEditor} from '../public/mobile-editor.js';
test('cancelling colour edits restores all existing corner overrides',()=>{
 const b=makeButton('money');Object.assign(b.effectOptions,{origin:'all',sourceColors:{'top-left':['#ff0000']},sourceMoneyColors:{'top-right':{coins:'#ff0000'}}});const editor=Object.create(MobileEditor.prototype),design={id:'test',kind:'birthday',items:[b],accent:'#ffffff',bg:'#000000',panel:'#000000',ink:'#ffffff',gift:true};Object.assign(editor,{design,page:'celebration',ids:new Set([b.id]),effectSource:'all',history:[],future:[],changed(){},renderDock(){},o:{onColor(title,initial,change,done){change('#0000ff');change(initial);done();}}});const before=structuredClone(b.effectOptions);editor.effectColor(0);assert.deepEqual(b.effectOptions,before);editor.moneyColor('coins');assert.deepEqual(b.effectOptions,before);
});
