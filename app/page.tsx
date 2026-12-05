import { requireChatGPTUser } from './chatgpt-auth';
export const dynamic = 'force-dynamic';
export default async function Home() {
 const user = await requireChatGPTUser('/');
 if (user.email.toLowerCase() !== 'nikki0radz@gmail.com') return <main style={{padding:40,fontFamily:'sans-serif'}}><h1>This is Nicole’s private studio.</h1><p>Your celebration is at the individual link she sent you.</p><a href="/signout-with-chatgpt?return_to=%2F">Switch account</a></main>;
 return <iframe allow="fullscreen" allowFullScreen title="Little Ta-Da studio" src="/canvas.html?studio=1" style={{border:0,width:'100%',height:'100dvh',display:'block'}}/>;
}
