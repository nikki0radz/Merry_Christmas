export default async function Demo({params}:{params:Promise<{kind:string}>}) {
 const {kind}=await params;
 return <iframe title="Celebration preview" src={'/canvas.html?demo='+encodeURIComponent(kind)} style={{border:0,width:'100%',height:'100dvh',display:'block'}}/>;
}
