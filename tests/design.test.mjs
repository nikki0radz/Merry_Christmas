import {renderItem} from '../public/design-render.js';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {normalizeDesign,ASSETS,makeSticker,makeItem,makeButton,alignItems,distributeItems,snapPosition,replaceSticker,itemBounds,originPoints,WIDTH,HEIGHT} from '../public/design-core.js';
const sample=()=>({id:'birthday',kind:'birthday',title:'Birthday',bg:'#ffeeee',panel:'#ffffff',accent:'#cc88aa',ink:'#441133',shape:'ticket',gift:true,music:'',items:[makeItem('text',{text:'Happy birthday',x:40,y:210,w:320,h:50})]});
test('migrates old designs without losing text or moving existing elements',()=>{const c=sample(),before=structuredClone(c.items[0]);normalizeDesign(c);assert.equal(c.version,2);assert.equal(c.items.filter(i=>i.type==='button').length,4);assert.deepEqual(c.items.find(i=>i.id===before.id).x,before.x);const count=c.items.length;normalizeDesign(c);assert.equal(c.items.length,count);});
test('aligns differently sized text and stickers to the same page centre',()=>{const items=[makeItem('text',{x:30,w:250}),makeItem('sticker',{x:10,w:80}),makeItem('text',{x:60,w:300})];alignItems(items,'center');items.forEach(i=>assert.equal(i.x+i.w/2,WIDTH/2));});
test('distribution uses equal gaps rather than equal centres',()=>{const items=[makeItem('shape',{x:0,w:20}),makeItem('shape',{x:52,w:40}),makeItem('shape',{x:150,w:50})];distributeItems(items,'x');const [a,b,c]=items.map(itemBounds);assert.equal(b.x-a.x-a.w,c.x-b.x-b.w);assert.equal(a.x,0);assert.equal(c.x+c.w,200);});
test('alignment skips locked objects',()=>{const locked=makeItem('sticker',{x:17,y:23,locked:true}),free=makeItem('text',{x:25});alignItems([locked,free],'bottom');assert.equal(locked.y,23);assert.equal(free.y+free.h,HEIGHT);});
test('snapping off preserves exact positions and toggling has no side effects',()=>{const item=makeItem('shape',{x:13.3,y:17.9});const before=structuredClone(item);assert.deepEqual(snapPosition(item.x,item.y,item.w,item.h,false),{x:13.3,y:17.9,guides:[]});assert.deepEqual(item,before);const result=snapPosition(item.x,item.y,item.w,item.h,true);assert.ok(result.x!==13.3||result.y!==17.9);assert.deepEqual(item,before);});
test('replacing a GIF retains its centre, width, rotation and layer ID',()=>{const i=makeItem('sticker',{x:42,y:80,w:100,h:50,rotation:24,src:'/old.png'}),cx=i.x+i.w/2,cy=i.y+i.h/2,id=i.id;replaceSticker(i,'gnome');assert.equal(i.id,id);assert.equal(i.w,100);assert.equal(i.rotation,24);assert.equal(i.x+i.w/2,cx);assert.equal(i.y+i.h/2,cy);assert.equal(i.src,undefined);});
test('effect origins support every requested corner combination',()=>{assert.equal(originPoints('all').length,4);assert.equal(originPoints('top-both').length,2);assert.equal(originPoints('bottom-both').length,2);assert.equal(originPoints('top-left')[0].y,12);assert.equal(originPoints('bottom-right')[0].x,WIDTH-8);});
test('each new celebration button has independent output settings',()=>{const a=makeButton('snow'),b=makeButton('snow');a.effectOptions.colors[0]='#ffffff';a.effectOptions.amount=180;assert.equal(b.effectOptions.amount,75);assert.notEqual(a.effectOptions.colors,b.effectOptions.colors);});
import {MobileEditor} from '../public/mobile-editor.js';
import {frameSVG} from '../public/design-core.js';
test('two-finger canvas zoom changes only the view, never item coordinates or size',()=>{
 const listeners=new Map(),editor=Object.create(MobileEditor.prototype),c=sample(),before=structuredClone(c.items);
 editor.design=c;editor.page='celebration';editor.ids=new Set();editor.multi=false;editor.panMode=false;editor.zoom=1;editor.pan={x:0,y:0};editor.pointers=new Map();editor.gesture=null;editor.history=[];editor.future=[];
 editor.viewport={addEventListener:(type,fn)=>listeners.set(type,fn),setPointerCapture(){},getBoundingClientRect:()=>({left:0,top:0,width:400,height:680})};
 editor.stage={getBoundingClientRect:()=>({left:0,top:0,width:400,height:680})};editor.choose=()=>{};editor.updateView=()=>{};
 const event=(id,x,y)=>({pointerId:id,clientX:x,clientY:y,pointerType:'touch',button:0,target:{closest:()=>null},preventDefault(){}});
 editor.bindGestures();listeners.get('pointerdown')(event(1,100,100));listeners.get('pointerdown')(event(2,200,200));listeners.get('pointermove')(event(2,300,300));
 assert.equal(editor.zoom,2);assert.deepEqual(editor.c.items,before);
});
test('photo frames use the frame aspect ratio for crop rather than stretching a square image',()=>{
 const svg=frameSVG(makeItem('frame',{shape:'heart',w:300,h:160,src:'/stickers/present.webp',photoZoom:1.5}));assert.match(svg,/viewBox="0 0 300 160"/);assert.match(svg,/width="300" height="160" preserveAspectRatio="xMidYMid slice"/);assert.match(svg,/clip-path="url\(#clip-/);
});
import {ensurePresentPage,editablePages,TEXT_PRESETS,textPreset} from '../public/design-core.js';
import {renderScene} from '../public/design-render.js';
test('opening page migration is idempotent and independent of celebration layers',()=>{
 const c=sample(),before=structuredClone(c.items),intro=ensurePresentPage(c);assert.deepEqual(c.items,before);assert.equal(intro.items.filter(i=>i.action==='open').length,1);const first=JSON.stringify(intro);assert.equal(JSON.stringify(ensurePresentPage(c)),first);intro.items[0].text='For Nicole';assert.deepEqual(c.items,before);assert.deepEqual(editablePages({...c,gift:false}).map(p=>[p.id,p.enabled]),[['present',false],['celebration',true]]);
});
test('editing, undo and redo preserve both canvases in the saved document',()=>{
 const c=sample();ensurePresentPage(c);const editor=Object.create(MobileEditor.prototype);Object.assign(editor,{design:c,page:'present',ids:new Set(),history:[],future:[],drawCanvas(){},renderDock(){},queuePagePreviews(){},o:{onChange(design){editor.saved=structuredClone(design);}}});
 const before=structuredClone(c);editor.checkpoint();editor.c.items[0].text='A surprise for you';editor.changed();assert.equal(editor.saved.intro.items[0].text,'A surprise for you');assert.deepEqual(editor.saved.items,before.items);
 editor.page='celebration';editor.undo();assert.equal(editor.design.intro.items[0].text,before.intro.items[0].text);editor.redo();assert.equal(editor.design.intro.items[0].text,'A surprise for you');assert.deepEqual(editor.design.items,before.items);
});
test('foil and artistic lettering stays editable and renders in the recipient scene',()=>{
 for(const preset of TEXT_PRESETS){const c=sample();c.version=2;c.items[0]={...c.items[0],...textPreset(preset.style)};const html=renderScene(c);assert.ok(html.includes('wordstyle-'+preset.style));assert.ok(html.includes('Happy birthday'));assert.equal(c.items[0].type,'text');assert.equal(c.items[0].font,preset.font);}
});
test('opening actions are interactive only in recipient mode',()=>{
 const intro=ensurePresentPage(sample());assert.match(renderScene(intro),/data-open-present tabindex="0" role="button"/);assert.doesNotMatch(renderScene(intro,true),/data-open-present/);
});
import {BUTTON_PRESETS,buttonPreset} from '../public/design-core.js';
test('button presets combine shapes and finishes without replacing effect settings',()=>{
 const button=makeButton('snow'),output=structuredClone(button.effectOptions),id=button.id;for(const p of BUTTON_PRESETS){Object.assign(button,buttonPreset(p.id));assert.equal(button.effect,'snow');assert.equal(button.id,id);assert.deepEqual(button.effectOptions,output);assert.equal(button.buttonStyle,p.buttonStyle);assert.equal(button.buttonShape,p.buttonShape);}assert.ok(BUTTON_PRESETS.length>=18);
});
test('page steps support additional future screens and stop at either end',()=>{
 const editor=Object.create(MobileEditor.prototype),pages=[{id:'present'},{id:'message'},{id:'celebration'},{id:'ending'}];Object.defineProperty(editor,'pages',{value:pages});editor.page='present';editor.switchPage=page=>{editor.page=page;};editor.stepPage(-1);assert.equal(editor.page,'present');for(const id of ['message','celebration','ending']){editor.stepPage(1);assert.equal(editor.page,id);}editor.stepPage(1);assert.equal(editor.page,'ending');editor.stepPage(-1);assert.equal(editor.page,'celebration');
});
test('fit layout shows neighbouring laptop pages but preserves a full-width phone canvas',()=>{
 const editor=Object.create(MobileEditor.prototype);editor.design=sample();ensurePresentPage(editor.design);editor.updateView=()=>{};editor.viewport={clientWidth:1280,clientHeight:800};editor.fit();assert.equal(editor.spreadMode,true);assert.ok(2*WIDTH*editor.baseScale+editor.pageGap<=1280);editor.viewport={clientWidth:390,clientHeight:650};editor.fit();assert.equal(editor.spreadMode,false);assert.ok(WIDTH*editor.baseScale<=390);assert.ok(WIDTH*editor.baseScale>250);
});
test('a sideways gesture changes pages without changing the design',()=>{
 const listeners=new Map(),editor=Object.create(MobileEditor.prototype),c=sample();editor.design=c;editor.page='celebration';editor.ids=new Set();editor.zoom=1;editor.pan={x:0,y:0};editor.pointers=new Map();editor.choose=()=>{};editor.drawGuides=()=>{};editor.stepPage=direction=>{editor.direction=direction;};editor.viewport={addEventListener:(name,fn)=>listeners.set(name,fn),setPointerCapture(){}};editor.stage={getBoundingClientRect:()=>({left:0,top:0,width:400,height:680})};
 const event=(type,x,y=100)=>({type,pointerId:1,clientX:x,clientY:y,pointerType:'touch',target:{closest:()=>null},preventDefault(){}}),before=structuredClone(c);
 editor.bindGestures();listeners.get('pointerdown')(event('pointerdown',220));listeners.get('pointermove')(event('pointermove',80));listeners.get('pointerup')(event('pointerup',80));assert.equal(editor.direction,1);assert.deepEqual(c,before);
 editor.direction=undefined;listeners.get('pointerdown')(event('pointerdown',220));listeners.get('pointermove')(event('pointermove',80));listeners.get('pointercancel')(event('pointercancel',80));assert.equal(editor.direction,undefined);
});
const {moveLayers}=await import('../public/design-core.js');
test('forward and backward move one layer, preserve multi-selection order, and respect locks',()=>{
 const items=['a','b','c','d','e'].map(id=>({id,locked:false}));assert.deepEqual(moveLayers(items,new Set(['b','c']),'forward').map(i=>i.id),['a','d','b','c','e']);assert.deepEqual(moveLayers(items,new Set(['b','c']),'backward').map(i=>i.id),['b','c','a','d','e']);assert.deepEqual(items.map(i=>i.id),['a','b','c','d','e']);items[1].locked=true;assert.deepEqual(moveLayers(items,new Set(['b']),'forward'),items);assert.deepEqual(moveLayers(items,new Set(['e']),'forward'),items);
});
test('phone-width decoration defaults preserve their own proportions and crop rather than stretch',()=>{
 const a=ASSETS.find(a=>a.id==='deco-fiesta-lanterns'),item=makeSticker(a.id);assert.equal(item.w,400);assert.equal(item.x,0);assert.equal(item.y,0);assert.equal(item.h,310);assert.match(renderItem(item),/object-fit:cover/);
});
