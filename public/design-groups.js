import {makeItem,groupBounds,clone,uid,clamp} from './design-core.js';
export function groupDepth(item){return item.type==='group'?1+Math.max(0,...item.children.map(groupDepth)):0;}
export function groupItems(items,ids){const selected=items.filter(i=>ids.has(i.id)&&!i.locked&&!i.autoOnly);if(selected.length<2)return null;const b=groupBounds(selected);if(b.w>1600||b.h>2400||selected.some(i=>groupDepth(i)>=4))return null;const group=makeItem('group',{text:'Group',x:b.x,y:b.y,w:b.w,h:b.h,contentWidth:b.w,contentHeight:b.h,children:selected.map(i=>({...clone(i),x:i.x-b.x,y:i.y-b.y}))});const at=Math.max(...selected.map(i=>items.indexOf(i)));return {group,items:items.flatMap((i,n)=>n===at?[group]:selected.includes(i)?[]:[i])};}
export function ungroupItem(group){const sx=group.w/group.contentWidth,sy=group.h/group.contentHeight,a=(group.rotation||0)*Math.PI/180;return group.children.map(child=>{const i=clone(child),dx=(i.x+i.w/2)*sx-group.w/2,dy=(i.y+i.h/2)*sy-group.h/2,x=group.flip?-dx:dx,cx=group.x+group.w/2+x*Math.cos(a)-dy*Math.sin(a),cy=group.y+group.h/2+x*Math.sin(a)+dy*Math.cos(a);i.w*=sx;i.h*=sy;i.x=cx-i.w/2;i.y=cy-i.h/2;i.rotation=((group.rotation||0)+(group.flip?-(i.rotation||0):i.rotation||0)+540)%360-180;i.flip=!!i.flip!==!!group.flip;if(i.type==='text')i.size=clamp(i.size*sx,8,200);i.opacity=(i.opacity??1)*(group.opacity??1);return i;});}
export function copyItem(item){const next={...clone(item),id:uid()};if(next.children)next.children=next.children.map(copyItem);return next;}

export function flattenedItems(items){return items.flatMap(i=>i.type==='group'?[i,...flattenedItems(ungroupItem(i))]:[i]);}

export function walkItems(items){return items.flatMap(i=>i.type==='group'?[i,...walkItems(i.children)]:[i]);}
