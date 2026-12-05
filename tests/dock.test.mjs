import {test} from 'node:test';
import assert from 'node:assert/strict';
import {dockEdgeAt,dockPreference} from '../public/editor-dock.js';
test('drag snapping finds all four edges within the workspace below the top bar',()=>{
 const area={left:10,right:1210,top:56,bottom:810};for(const [x,y,edge] of [[12,450,'left'],[1208,400,'right'],[610,58,'top'],[610,808,'bottom'],[-15,450,'left'],[1240,400,'right']])assert.equal(dockEdgeAt(x,y,area),edge);assert.equal(dockEdgeAt(610,433,area),'bottom');
});
test('phone snapping works for tall workspaces and preferences reject stale or malformed values',()=>{
 const area={left:0,right:390,top:46,bottom:720};assert.equal(dockEdgeAt(195,50,area),'top');assert.equal(dockEdgeAt(380,380,area),'right');assert.equal(dockEdgeAt(195,710,area),'bottom');assert.deepEqual(dockPreference(null),{edge:'bottom',collapsed:false});assert.deepEqual(dockPreference({edge:'floating',collapsed:'true'}),{edge:'bottom',collapsed:false});assert.deepEqual(dockPreference({edge:'left',collapsed:true}),{edge:'left',collapsed:true});
});
