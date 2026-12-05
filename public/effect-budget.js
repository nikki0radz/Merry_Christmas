export const PARTICLE_BUDGET=850;
export const particleCost=p=>p.type==='streamers'?10:['balloons','bubbles'].includes(p.type)?4:1;
export function trimParticles(particles,budget=PARTICLE_BUDGET){let cost=0;const kept=[];for(let n=particles.length-1;n>=0;n--){const p=particles[n],weight=particleCost(p);if(cost+weight<=budget){kept.push(p);cost+=weight;}}return kept.reverse();}
export function shotLimiter(now=()=>performance.now()){let recent=[];const last=new Map();return key=>{const t=now();recent=recent.filter(n=>t-n<1000);if(recent.length>=3||t-(last.get(key)??-Infinity)<220)return false;recent.push(t);last.set(key,t);return true;};}
