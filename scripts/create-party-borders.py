"""Original editable vectors; 400 design pixels wide, rendered at triple resolution."""
import math,random,json,pathlib
root=pathlib.Path(__file__).resolve().parents[1];out=root/'public/stickers'
party=['#e91c79','#00abc7','#ffc51d','#38be72','#9744d3','#ed6556']
pastel=['#eca8d3','#9ddde3','#e8d48b','#b7a5e6','#a4d7b5']
def svg(name,body,h=330):
 (out/(name+'.svg')).write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 {h}" width="1200" height="{h*3}" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="foil"><stop stop-color="#ffffff99"/><stop offset=".33" stop-color="#ffffff00"/><stop offset=".72" stop-color="#00000055"/><stop offset="1" stop-color="#ffffff88"/></linearGradient></defs>{body}</svg>')
def streamers(seed,colors):
 r=random.Random(seed);parts=[]
 for k in range(13):
  x=k*32+r.uniform(-15,15);length=r.uniform(100,298);a=r.uniform(6,15);phase=r.uniform(-2,2);period=r.uniform(66,110);width=r.uniform(5,10);drift=r.uniform(-25,25);color=colors[k%len(colors)]
  # A folded ribbon is a sequence of tapered surfaces, not a thick wavy stroke.
  for n in range(110):
   pts=[]
   for j,side in [(n,-1),(n,1),(n+1,1),(n+1,-1)]:
    y=-12+j/110*length;t=y/period*math.tau+phase;cx=x+math.sin(t)*a+drift*j/110;w=width*(.15+.85*abs(math.cos(t*.5)))
    pts.append(f'{cx+side*w/2:.2f},{y:.2f}')
   shade='#00000033' if math.cos((n/110*length)/period*math.tau+phase)<-.15 else '#ffffff27'
   p=' '.join(pts);parts.append(f'<polygon points="{p}" fill="{color}"/><polygon points="{p}" fill="{shade}"/>')
 for k in range(95):
  x=r.uniform(0,400);y=r.uniform(0,245);c=r.choice(colors);angle=r.randrange(180);size=r.uniform(2,4)
  if k%4==0:parts.append(f'<path d="m{x:.1f} {y:.1f} 2-4 2 4 4 1-3 3 1 4-4-2-3 2 1-4-3-3Z" fill="{c}" opacity=".8"/>')
  else:parts.append(f'<rect x="{x:.1f}" y="{y:.1f}" width="{size:.1f}" height="{size*1.8:.1f}" rx=".5" fill="{c}" transform="rotate({angle} {x:.1f} {y:.1f})"/>')
 return ''.join(parts)
svg('deco-curl-ribbons',streamers(42,party))
svg('deco-streamers-pastel',streamers(81,pastel))
svg('deco-streamers-gold',streamers(67,['#e4b32d','#f4d785','#b78824','#fff0ba']),310)
svg('deco-streamers-jewel',streamers(91,['#d30c4c','#13aab9','#1163cc','#a935cd','#e9bd18']),340)
def bunting(seed):
 r=random.Random(seed);p=['<path d="M-20 3Q200 118 420 1" fill="none" stroke="#343051" stroke-width="1.5"/>']
 for k in range(15):
  x=-15+k*30;y=3+57*(1-((x-200)/220)**2);p.append(f'<path d="M{x:.1f} {y:.1f}q14 5 28 0l-12 42Z" fill="{party[k%6]}"/>')
 return ''.join(p)
body=bunting(3)
for x,y,scale,angle in [(53,68,.8,9),(210,113,.9,-5),(340,47,.85,-12)]:
 body+=f'<g transform="translate({x} {y}) rotate({angle}) scale({scale})"><path d="M-15 7 0-115 15 7Z" fill="none" stroke="#302b50" stroke-width="2"/><path d="M-15 8 15 8 30 52 20 100 0 111-21 96-30 52Z" fill="#ef286d"/>'
 for n,c in enumerate(party[:5]):
  x1=-15+n*6;x2=x1+6;spread=1.8
  body+=f'<path d="M{x1} 8H{x2}L{x2*spread} 53 {x2*1.25} 98 0 111 {x1*1.25} 98 {x1*spread} 53Z" fill="{c}"/>'
 body+='<path d="M-30 52H30L20 100 0 111-21 96Z" fill="#00000020"/>'
 for n,c in enumerate(party[:5]):
  sx=-18+n*8;body+=f'<path d="M{sx} 101C{sx-15} 132 {sx+24} 145 {sx+8} {165+n%3*9}" fill="none" stroke="{c}" stroke-width="6"/>'
 body+='</g>'
svg('deco-fiesta-lanterns',body,310)
# Paper fans in different sizes and depths, with a scalloped folded edge.
body=bunting(7)
for x,y,radius,base in [(20,35,43,'#ed5aa5'),(132,24,57,'#ffc52d'),(289,49,48,'#00b7c8'),(397,18,66,'#a468d7')]:
 body+=f'<path d="M{x} -20V{y}" stroke="#d5c5e6" stroke-width="1"/>'
 for n in range(32):
  a=n/32*math.tau;b=(n+1)/32*math.tau;r=radius*(1 if n%2 else .88);p=f'{x},{y} {x+math.cos(a)*r:.2f},{y+math.sin(a)*r:.2f} {x+math.cos(b)*radius:.2f},{y+math.sin(b)*radius:.2f}';body+=f'<polygon points="{p}" fill="{base}"/><polygon points="{p}" fill="{["#ffffff22","#00000018"][n%2]}"/>'
 body+=f'<circle cx="{x}" cy="{y}" r="6" fill="#fff1c2"/>'
svg('deco-paper-fans',body,175)
# Slender paper tassels with irregular ribbons on draped cords.
body='<path d="M-10 4Q200 112 410 6" fill="none" stroke="#d3b472" stroke-width="2"/>'
r=random.Random(5)
for n in range(12):
 x=n*37-3;y=6+52*(1-((x-200)/210)**2);c=pastel[n%5];length=r.uniform(48,115);body+=f'<ellipse cx="{x}" cy="{y+9}" rx="7" ry="11" fill="{c}"/>'
 for k in range(8):
  dx=(k-3.5)*2;body+=f'<path d="M{x+dx:.1f} {y+13:.1f}q{dx*1.7:.1f} {length/2:.1f} {dx*1.8+math.sin(k)*6:.1f} {length:.1f}" stroke="{c}" fill="none" stroke-width="2.4"/>'
 body+=f'<path d="M{x-7} {y+17}h14" stroke="#fff0b7" stroke-width="2"/>'
svg('deco-tassel-party',body,215)
body=streamers(103,['#dca0f1','#a5e4ee','#edc17b'])
for n,(x,y) in enumerate([(24,35),(344,65),(208,22)]):
 body+=f'<g transform="translate({x} {y})"><path d="M0-40V0" stroke="#d5c5ed"/><circle r="{22+n*3}" fill="#bba2cd"/><circle r="{22+n*3}" fill="url(#foil)"/>'
 for dx in range(-18,20,6):body+=f'<path d="M{dx} -18V18M-18 {dx}H18" stroke="#573c7555" stroke-width="1"/>'
 body+='<path d="M-21-16l3 8 8 3-8 3-3 8-3-8-8-3 8-3Z" fill="#fff8cd"/></g>'
svg('deco-disco-ceiling',body,330)
print('Created seven original phone-width celebration borders')
