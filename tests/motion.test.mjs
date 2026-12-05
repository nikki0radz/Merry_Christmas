import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {makeItem,makeButton,ASSETS,WIDTH as W} from '../public/design-core.js';
import {PRESENT_IDS,assetInCategory} from '../public/celebration-assets.js';
import {motionOptions,pathAnimation,effectAnimation,startSceneMotion} from '../public/item-motion.js';
import {renderItem,balloonTextHTML} from '../public/design-render.js';
import {createParticleEmitter} from '../public/particle-emitter.js';
test('twenty distinct present choices and decoration categories use real transparent assets',()=>{
 assert.equal(PRESENT_IDS.length,20);assert.equal(new Set(PRESENT_IDS).size,20);for(const id of PRESENT_IDS){const a=ASSETS.find(a=>a.id===id);assert.ok(a);assert.ok(assetInCategory(a,'Presents'));assert.ok(existsSync('public'+a.src));}const decorations=ASSETS.filter(a=>assetInCategory(a,'Decorations'));assert.ok(decorations.length>=15);assert.ok(decorations.some(a=>a.id==='deco-santa-sleigh'));assert.ok(ASSETS.filter(a=>assetInCategory(a,'GIFs')).every(a=>!assetInCategory(a,'Presents')));
});
test('paths move the inner content without changing saved placement, rotation or scale',()=>{
 const item=makeItem('sticker',{x:82,y:140,w:110,h:75,rotation:27,flip:true,motion:motionOptions({path:'left-right',duration:4,speed:2,pause:3,delay:2})}),before=structuredClone(item),animation=pathAnimation(item);assert.deepEqual(item,before);assert.equal(animation.options.duration,5000);assert.equal(animation.options.delay,2000);assert.equal(animation.options.iterations,Infinity);assert.equal(animation.frames[0].opacity,0);assert.match(animation.frames[0].transform,/translate\(-216.00px,0.00px\)/);assert.equal(animation.frames.at(-1).opacity,0);assert.ok(animation.frames.some(f=>f.opacity===1));
});
test('orbit is closed, paths can run once, and a pause holds the last frame',()=>{
 const item=makeItem('sticker',{motion:motionOptions({path:'orbit',repeat:false,pause:0})}),a=pathAnimation(item);assert.equal(a.options.iterations,1);assert.equal(a.frames[0].transform,a.frames.at(-1).transform);const b=effectAnimation({effect:'swipe-twinkle',speed:2,pause:4});assert.equal(b.options.duration,5000);assert.ok(b.frames.some(f=>f.opacity===1&&f.transform.includes('20')));assert.equal(b.frames.at(-1).offset,1);
});
test('motion supports every layer type and cancellation cleans up both animation wrappers',()=>{
 const animated=[];const target={animate(frames,options){const animation={cancelled:false,cancel(){this.cancelled=true;}};animated.push(animation);return animation;}};const root={querySelector:()=>({querySelector:()=>target})};const oldCSS=globalThis.CSS;globalThis.CSS={escape:s=>s};try{const items=['text','sticker','shape','frame','button'].map(type=>makeItem(type,{motion:motionOptions({path:'arc',effect:'pulse'})}));const stop=startSceneMotion(root,{items},{reduced:false});assert.equal(animated.length,10);stop();assert.ok(animated.every(a=>a.cancelled));animated.length=0;startSceneMotion(root,{items},{reduced:true});assert.equal(animated.length,0);}finally{globalThis.CSS=oldCSS;}
});
test('glossy balloon letters remain editable text and escape markup in their SVG glyphs',()=>{
 const item=makeItem('text',{text:'Hi & <x>',wordStyle:'balloon-rainbow'}),html=renderItem(item);assert.match(html,/balloon-letter/);assert.match(html,/feSpecularLighting/);assert.match(html,/&lt;/);assert.doesNotMatch(html,/<x>/);assert.equal(item.text,'Hi & <x>');assert.match(renderItem(makeItem('text',{wordStyle:'balloon-gloss',text:'Nicole',color:'#c51060'})),/--balloon-colour:#c51060/);assert.match(renderItem(makeItem('frame')),/motion-path.*motion-effect/);
});
test('poker cannon emits marked-chip particles from the chosen sources over time',()=>{
 const b=makeButton('poker');b.effectOptions.duration=3;b.effectOptions.origin='bottom-both';const e=createParticleEmitter(b),particles=[];for(let t=0;t<=3000;t+=10)particles.push(...e.emitUntil(t));assert.equal(e.done,true);assert.ok(particles.length>100);assert.ok(particles.every(p=>p.type==='poker'&&p.w>=15&&p.w<=25));assert.deepEqual(new Set(particles.map(p=>p.source)),new Set(['bottom-left','bottom-right']));
});
