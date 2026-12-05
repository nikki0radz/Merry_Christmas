const EDGES=['left','top','right','bottom'];
const STORAGE='little-tada-editor-dock';
const chevron='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
function edgePicture(edge){return `<svg viewBox="0 0 28 28" aria-hidden="true"><rect x="3" y="3" width="22" height="22" rx="4" fill="none" stroke="currentColor" opacity=".5"/><rect ${edge==='left'?'x="4" y="4" width="6" height="20"':edge==='right'?'x="18" y="4" width="6" height="20"':edge==='top'?'x="4" y="4" width="20" height="6"':'x="4" y="18" width="20" height="6"'} rx="2" fill="currentColor"/></svg>`;}
export function dockEdgeAt(x,y,rect){const distances={left:Math.abs(x-rect.left),right:Math.abs(rect.right-x),top:Math.abs(y-rect.top),bottom:Math.abs(rect.bottom-y)};return EDGES.reduce((best,edge)=>distances[edge]<distances[best]?edge:best,'bottom');}
export function dockPreference(value){return {edge:EDGES.includes(value?.edge)?value.edge:'bottom',collapsed:value?.collapsed===true};}
export class EditorDock{
 constructor(root,onLayout){this.root=root;this.dock=root.querySelector('#edit-dock');this.onLayout=onLayout;this.abort=new AbortController();try{this.state=dockPreference(JSON.parse(localStorage.getItem(STORAGE)));}catch{this.state=dockPreference();}this.dock.insertAdjacentHTML('afterbegin',`<div class="dock-handlebar"><button class="dock-position-toggle" aria-label="Move editing tools" aria-expanded="false">${edgePicture(this.state.edge)}</button><button class="dock-drag-handle" aria-label="Drag editing tools to an edge, or use arrow keys" title="Drag to an edge · arrow keys also move the bar"><span class="dock-grip" aria-hidden="true">⠿</span></button><button class="dock-collapse" aria-controls="context-tools" aria-expanded="true" aria-label="Collapse editing tools">${chevron}</button><div class="dock-positions" hidden>${EDGES.map(edge=>`<button data-dock-edge="${edge}" aria-label="Dock ${edge}" title="${edge}">${edgePicture(edge)}</button>`).join('')}</div></div>`);this.handle=this.dock.querySelector('.dock-drag-handle');this.toggle=this.dock.querySelector('.dock-collapse');this.positionToggle=this.dock.querySelector('.dock-position-toggle');this.positions=this.dock.querySelector('.dock-positions');const options={signal:this.abort.signal};
 this.toggle.addEventListener('click',()=>this.set({collapsed:!this.state.collapsed}),options);
 this.positionToggle.addEventListener('click',()=>this.menu(this.positions.hidden),options);
 this.positions.addEventListener('click',e=>{const edge=e.target.closest('[data-dock-edge]')?.dataset.dockEdge;if(edge){this.set({edge});this.menu(false);}},options);
 root.addEventListener('keydown',e=>{if(e.key==='Escape'){this.cancelDrag();this.menu(false);}},options);
 root.addEventListener('pointerdown',e=>{if(!e.target.closest('.dock-handlebar'))this.menu(false);},options);
 this.handle.addEventListener('keydown',e=>{const edge={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'top',ArrowDown:'bottom'}[e.key];if(edge){e.preventDefault();this.set({edge});}if(e.key==='Escape')this.cancelDrag();},options);
 this.handle.addEventListener('pointerdown',e=>this.startDrag(e),options);
 this.handle.addEventListener('pointermove',e=>this.moveDrag(e),options);
 this.handle.addEventListener('pointerup',e=>this.endDrag(e),options);
 this.handle.addEventListener('pointercancel',()=>this.cancelDrag(),options);
 this.handle.addEventListener('lostpointercapture',()=>this.cancelDrag(),options);
 this.apply();
 }
 menu(open){this.positions.hidden=!open;this.positionToggle.setAttribute('aria-expanded',String(open));}
 set(patch){this.state=dockPreference({...this.state,...patch});this.apply();try{localStorage.setItem(STORAGE,JSON.stringify(this.state));}catch{}}
 apply(){const {edge,collapsed}=this.state;this.root.dataset.dockEdge=edge;this.root.dataset.dockCollapsed=String(collapsed);this.toggle.setAttribute('aria-expanded',String(!collapsed));this.toggle.setAttribute('aria-label',`${collapsed?'Expand':'Collapse'} editing tools`);this.positionToggle.innerHTML=edgePicture(edge);for(const b of this.positions.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.dockEdge===edge));this.onLayout?.();}
 startDrag(e){if(e.button!==0||this.drag)return;e.preventDefault();this.menu(false);this.drag={id:e.pointerId,x:e.clientX,y:e.clientY,active:false,edge:this.state.edge};this.handle.setPointerCapture(e.pointerId);}
 moveDrag(e){const d=this.drag;if(!d||e.pointerId!==d.id)return;if(!d.active&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<7)return;if(!d.active){d.active=true;this.root.classList.add('moving-dock');this.root.insertAdjacentHTML('beforeend','<div class="dock-drop-preview" aria-hidden="true"></div><div class="dock-drag-ghost" aria-hidden="true">⠿ Editing tools</div>');}const rect=this.root.getBoundingClientRect(),topbar=this.root.querySelector('.canvas-topbar').getBoundingClientRect();d.edge=dockEdgeAt(e.clientX,e.clientY,{...rect,left:rect.left,right:rect.right,top:topbar.bottom,bottom:rect.bottom});this.root.dataset.dockDrop=d.edge;const ghost=this.root.querySelector('.dock-drag-ghost');ghost.style.left=`${e.clientX-rect.left}px`;ghost.style.top=`${e.clientY-rect.top}px`;}
 endDrag(e){if(!this.drag||e.pointerId!==this.drag.id)return;const {active,edge}=this.drag;this.cancelDrag();if(active)this.set({edge});}
 cancelDrag(){const id=this.drag?.id;this.drag=null;if(id!==undefined&&this.handle.hasPointerCapture(id))this.handle.releasePointerCapture(id);this.root.classList.remove('moving-dock');delete this.root.dataset.dockDrop;this.root.querySelector('.dock-drop-preview')?.remove();this.root.querySelector('.dock-drag-ghost')?.remove();}
 destroy(){this.cancelDrag();this.abort.abort();}
}
