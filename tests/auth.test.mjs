import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
const code=ts.transpileModule(readFileSync('app/chatgpt-auth.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
let trustedHeaders=new Headers();
const auth={};
new Function('require','exports',code)(name=>name==='next/headers'?{headers:async()=>trustedHeaders}:{redirect:location=>{throw new Error('redirect:'+location);}},auth);
test('recognizes authenticated email when the host omits the site user ID',async()=>{
 trustedHeaders=new Headers({'oai-authenticated-user-email':'nikki0radz@gmail.com'});
 const user=await auth.requireChatGPTUser('/');
 assert.equal(user.email,'nikki0radz@gmail.com');
 assert.equal(user.userId,'email:nikki0radz@gmail.com');
});
test('preserves a site-specific user ID when supplied',async()=>{
 trustedHeaders=new Headers({'oai-authenticated-user-id':'site-user-id','oai-authenticated-user-email':'nikki0radz@gmail.com'});
 assert.equal((await auth.getChatGPTUser()).userId,'site-user-id');
});
test('anonymous requests stay unauthenticated and must sign in',async()=>{
 trustedHeaders=new Headers();assert.equal(await auth.getChatGPTUser(),null);
 await assert.rejects(auth.requireChatGPTUser('/'),/redirect:\/signin-with-chatgpt/);
});
test('a user ID without the verified email cannot open the studio',async()=>{
 trustedHeaders=new Headers({'oai-authenticated-user-id':'missing-email'});assert.equal(await auth.getChatGPTUser(),null);
});
test('sign-in returns cannot point at another host',()=>{
 assert.equal(auth.chatGPTSignInPath('//evil.example'),'/signin-with-chatgpt?return_to=%2F');
});
