"""Measure a union of visible pixels across every frame, without altering assets."""
import json,pathlib
from PIL import Image,ImageChops
root=pathlib.Path(__file__).resolve().parents[1]
bounds={}
for path in (root/'public/stickers').iterdir():
 if path.suffix.lower() not in ('.gif','.webp','.png'):continue
 im=Image.open(path);box=None
 for frame in range(getattr(im,'n_frames',1)):
  im.seek(frame);alpha=im.convert('RGBA').getchannel('A');b=alpha.point(lambda a:255 if a>12 else 0).getbbox()
  if b:box=b if box is None else (min(box[0],b[0]),min(box[1],b[1]),max(box[2],b[2]),max(box[3],b[3]))
 if box:
  x,y,r,b=box;pad=2;x=max(0,x-pad);y=max(0,y-pad);r=min(im.width,r+pad);b=min(im.height,b+pad)
  bounds['/stickers/'+path.name]=[im.width,im.height,x,y,r-x,b-y]
(root/'public/sticker-bounds.js').write_text('// Visible bounds include every animation frame; source files stay untouched.\nexport const STICKER_BOUNDS='+json.dumps(bounds,separators=(',',':'))+';\n')
print('Measured',len(bounds),'animated and still stickers')
