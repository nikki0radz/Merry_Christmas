import { env } from 'cloudflare:workers';
import { getChatGPTUser } from '../app/chatgpt-auth';
export async function isOwner() {const u=await getChatGPTUser();return !!u && u.email.toLowerCase()==='nikki0radz@gmail.com';}
export function bucket(): R2Bucket {const b=(env as unknown as {BUCKET?:R2Bucket}).BUCKET;if(!b)throw new Error('Storage is unavailable');return b;}
export const json=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const urlOK=(value:unknown)=>typeof value==='string'&&(value===''||/^\/stickers\/[a-z0-9.-]+$/i.test(value)||/^\/api\/studio\/media\/[a-z0-9-]+\.[a-z0-9]+$/i.test(value)||/^https:\/\//i.test(value));
export function validCard(c:any) {
 if(!c||typeof c!=='object'||!/^[-a-zA-Z0-9]{1,80}$/.test(c.id)||!['birthday','christmas','newyear'].includes(c.kind)||typeof c.title!=='string'||c.title.length>200||!Array.isArray(c.items)||c.items.length>80)return false;
 if(!['bg','panel','accent','ink'].every(k=>/^#[0-9a-f]{6}$/i.test(c[k]))||!urlOK(c.music)||typeof c.gift!=='boolean')return false;
 return c.items.every((i:any)=>i&&typeof i.id==='string'&&['text','sticker','shape'].includes(i.type)&&['x','y','w','size','rotation'].every(k=>Number.isFinite(i[k]))&&i.w>=5&&i.w<=450&&i.x>=-100&&i.x<=500&&i.y>=-100&&i.y<=800&&i.size>=8&&i.size<=140&&i.rotation>=-360&&i.rotation<=360&&typeof i.locked==='boolean'&&typeof i.text==='string'&&i.text.length<3000&&typeof i.asset==='string'&&i.asset.length<2500&&(!i.src||urlOK(i.src))&&(!i.color||/^#[0-9a-f]{6}$/i.test(i.color))&&(!i.fill||/^#[0-9a-f]{6}$/i.test(i.fill)));
}
