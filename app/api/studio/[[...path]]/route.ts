import {bucket,isOwner,json,validCard} from '../../../../lib/studio';
export const dynamic='force-dynamic';
async function parts(ctx:any){return (await ctx.params).path||[];}
export async function GET(req:Request,ctx:any){
 try {const p=await parts(ctx),b=bucket();
 if(p[0]==='gift'&&/^[a-f0-9-]{36}$/.test(p[1]||'')){const o=await b.get('shared/'+p[1]);return o?json(await o.json()):json({error:'This celebration is unavailable.'},404);}
 if(p[0]==='media'&&/^[a-f0-9-]{36}\.(gif|webp|png|jpg|mp3|m4a|wav|ogg|mp4)$/.test(p[1]||'')){const o=await b.get('media/'+p[1]);return o?new Response(o.body,{headers:{'Content-Type':o.httpMetadata?.contentType||'application/octet-stream','Cache-Control':'public,max-age=31536000,immutable','X-Content-Type-Options':'nosniff'}}):json({error:'Media unavailable'},404);}
 if(!await isOwner())return json({error:'Sign in to Nicole’s account to open the studio.'},401);
 if(!p.length){let cursor:string|undefined;const records=[];do{const page=await b.list({prefix:'drafts/',cursor});for(const item of page.objects){const o=await b.get(item.key);if(o)records.push(await o.json());}cursor=page.truncated?page.cursor:undefined;}while(cursor);const assets=[];cursor=undefined;do{const page=await b.list({prefix:'assets/',cursor});for(const item of page.objects){const o=await b.get(item.key);if(o)assets.push(await o.json());}cursor=page.truncated?page.cursor:undefined;}while(cursor);return json({cards:records,assets});}
 return json({error:'Not found'},404);
 }catch{return json({error:'Couldn’t load right now. Please try again.'},503);}
}
export async function POST(req:Request,ctx:any){
 if(!await isOwner())return json({error:'Studio access required'},401);
 if(req.headers.get('origin')!==new URL(req.url).origin)return json({error:'Invalid origin'},403);
 try {const p=await parts(ctx),b=bucket();
 if(p[0]==='upload'){
 if(Number(req.headers.get('content-length'))>15*1024*1024)return json({error:'Please use a file under 15 MB.'},413);
 const form=await req.formData(),f=form.get('file');if(!(f instanceof File)||f.size>15*1024*1024)return json({error:'Please use a file under 15 MB.'},400);
 const types:Record<string,string>={'image/gif':'gif','image/webp':'webp','image/png':'png','image/jpeg':'jpg','audio/mpeg':'mp3','audio/mp3':'mp3','audio/mp4':'m4a','audio/x-m4a':'m4a','audio/wav':'wav','audio/x-wav':'wav','audio/ogg':'ogg','video/mp4':'mp4'};
 const ext=types[f.type];if(!ext)return json({error:'Use a GIF, WebP, PNG, JPG, MP3, M4A, WAV, OGG or MP4.'},400);
 const id=crypto.randomUUID()+'.'+ext;await b.put('media/'+id,await f.arrayBuffer(),{httpMetadata:{contentType:f.type}});return json({url:'/api/studio/media/'+id});
 }
 const text=await req.text();if(text.length>1000000)return json({error:'Design is too large'},413);const data=JSON.parse(text);
 if(p[0]==='asset-save'){const a=data.asset;if(!a||typeof a.id!=='string'||!/^upload-[a-f0-9-]{36}$/.test(a.id)||typeof a.name!=='string'||a.name.length>150||typeof a.src!=='string'||!/^\/api\/studio\/media\/[a-f0-9-]{36}\.(gif|webp|png|jpg)$/.test(a.src)||!Number.isInteger(a.width)||a.width<1||a.width>20000||!Number.isInteger(a.height)||a.height<1||a.height>20000)return json({error:'Invalid sticker'},400);const media=a.src.split('/').pop();if(!await b.get('media/'+media))return json({error:'Upload the sticker first'},400);const asset={id:a.id,name:a.name,src:a.src,width:a.width,height:a.height,category:'Uploads',group:'Uploads'};await b.put('assets/'+a.id,JSON.stringify(asset));return json({asset});}
 if(p[0]==='save'){if(!validCard(data.card))return json({error:'Invalid design'},400);const c={...data.card,updated:Date.now()};await b.put('drafts/'+c.id,JSON.stringify(c));return json({saved:true,updated:c.updated});}
 if(p[0]==='share'){if(!validCard(data.card))return json({error:'Invalid design'},400);const token=crypto.randomUUID();const publicScene=(c:any)=>{const {id,version,legacyChrome,overlay,overlaySpeed,overlayAmount,overlayLayers,ambient,backgroundImage,backgroundFill,kind,title,gift,music,shape,bg,panel,accent,ink,items,pageSettings,enabled}=c;return{id,version,legacyChrome,overlay,overlaySpeed,overlayAmount,overlayLayers,ambient,backgroundImage,backgroundFill,kind,title,gift,music,shape,bg,panel,accent,ink,items,pageSettings,enabled};};const card=data.card;await b.put('shared/'+token,JSON.stringify({...publicScene(card),id:token,intro:card.intro?publicScene({...card.intro,id:'present',kind:card.kind,title:'Present',gift:false,music:''}):undefined,pages:card.pages?.map(publicScene),pageOrder:card.pageOrder,playback:card.playback}));return json({url:new URL('/g/'+token,req.url).href,token});}
 if(p[0]==='revoke'){if(!/^[a-f0-9-]{36}$/.test(data.token||''))return json({error:'Invalid link'},400);await b.delete('shared/'+data.token);return json({revoked:true});}
 if(p[0]==='delete'){if(!/^[-a-zA-Z0-9]{1,80}$/.test(data.id||''))return json({error:'Invalid design'},400);await b.delete('drafts/'+data.id);return json({deleted:true});}
 return json({error:'Not found'},404);
 }catch{return json({error:'Couldn’t save. Your design is still open; please try again.'},503);}
}
