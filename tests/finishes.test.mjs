import {test} from 'node:test';
import assert from 'node:assert/strict';
import {FILL_STYLES,fillCSS,svgPaint,decorativePath,frameRatio} from '../public/design-finishes.js';
import {FRAME_SHAPES,SHAPES,frameSVG,shapeSVG,makeItem} from '../public/design-core.js';
import {MobileEditor} from '../public/mobile-editor.js';
test('frame shapes remain proportional in old rectangular boxes and photos crop without stretching',()=>{
 const svg=frameSVG(makeItem('frame',{shape:'circle',w:300,h:150,src:'/stickers/present.webp'}));assert.match(svg,/translate\(75 0\) scale\(0.75\)/);assert.match(svg,/preserveAspectRatio="xMidYMid meet"/);assert.match(svg,/<image[^>]+preserveAspectRatio="xMidYMid slice"/);assert.equal(frameRatio('circle'),1);assert.equal(frameRatio('rectangle'),4/3);
});
test('frame insertion waits for a selected image and successful upload before adding a layer',async()=>{
 const added=[],events=[],editor={c:{accent:'#aabbcc'},file:async()=>{events.push('choose');return null;},o:{onUpload:async f=>{events.push('upload');return '/api/studio/media/photo';},toast:msg=>events.push(msg)},add:item=>added.push(item)};
 await MobileEditor.prototype.insertPhotoFrame.call(editor,'circle');assert.equal(added.length,0);assert.deepEqual(events,['choose']);editor.file=async()=>new Blob(['photo']);await MobileEditor.prototype.insertPhotoFrame.call(editor,'circle');assert.equal(added.length,1);assert.equal(added[0].src,'/api/studio/media/photo');assert.equal(added[0].w,added[0].h);assert.equal(added[0].keepAspect,true);editor.o.onUpload=async()=>{throw Error('Upload failed');};await MobileEditor.prototype.insertPhotoFrame.call(editor,'heart');assert.equal(added.length,1);assert.equal(events.at(-1),'Upload failed');
});
test('every fill has safe CSS and matching SVG paint for shapes',()=>{
 for(const fillStyle of FILL_STYLES){const item=makeItem('shape',{fillStyle,fill:'#123456',fill2:'#abcdef',fillAngle:75});const css=fillCSS(item),paint=svgPaint(item,'test-key');assert.ok(css);if(fillStyle==='solid')assert.equal(paint.fill,'#123456');else {assert.match(paint.fill,/url\(#testkey\)/);assert.match(paint.defs,/#123456/);assert.match(paint.defs,/#abcdef/);}assert.doesNotMatch(shapeSVG(item),/undefined|NaN/);}assert.equal(fillCSS({fill:'url(evil)',fillStyle:'madeup'}),'#d3aecb');
});
test('wavy and scalloped borders generate finite closed outlines and matching frame clips',()=>{
 const base='M5 5H195V195H5Z';for(const style of ['wavy','scalloped']){const path=decorativePath(base,'rectangle',style);assert.notEqual(path,base);assert.ok(path.endsWith('Z'));assert.doesNotMatch(path,/NaN|Infinity/);assert.ok((path.match(/L/g)||[]).length>100);for(const shape of [...new Set([...FRAME_SHAPES,...SHAPES])]){const svg=shapeSVG(makeItem('shape',{shape,borderStyle:style}));assert.doesNotMatch(svg,/NaN|Infinity/);}const svg=frameSVG(makeItem('frame',{shape:'heart',borderStyle:style}));const paths=[...svg.matchAll(/<path d="([^"]+)"/g)].map(m=>m[1]);assert.equal(paths[0],paths.at(-1));}
});
test('quick deletion removes only its selected unlocked item and clears the deleted animation pane; undo restores it',()=>{
 const item=makeItem('sticker',{asset:'tree'}),other=makeItem('text',{text:'Keep me'}),editor={c:{items:[item,other]},ids:new Set([item.id]),panel:'motion',history:[],checkpoint(){this.history.push(JSON.stringify({items:this.c.items}));},changed(){},drawCanvas(){},renderDock(){assert.equal(this.panel,'');}};MobileEditor.prototype.deleteItem.call(editor,item.id);assert.deepEqual(editor.c.items,[other]);assert.equal(editor.ids.size,0);const undo={history:editor.history,future:[],design:{items:[other]},ids:new Set(),panel:'motion',changed(){},drawCanvas(){},renderDock(){assert.equal(this.panel,'');}};MobileEditor.prototype.undo.call(undo);assert.equal(undo.design.items.length,2);const locked={...item,locked:true};editor.c.items=[locked,other];MobileEditor.prototype.deleteItem.call(editor,locked.id);assert.equal(editor.c.items.length,2);
});
