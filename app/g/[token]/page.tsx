export default async function Gift({ params }: {params: Promise<{token:string}>}) {
 const {token}=await params;
 return <iframe title="A little celebration for you" src={'/canvas.html?gift='+encodeURIComponent(token)} style={{border:0,width:'100%',height:'100dvh',display:'block'}}/>;
}
