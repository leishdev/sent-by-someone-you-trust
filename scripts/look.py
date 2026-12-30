# Contact sheet: python scripts/look.py out.png cols width a.png b.png ...
import sys
from PIL import Image
out,cols,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
im=[Image.open(f).convert('RGB') for f in sys.argv[4:]]
im=[m.resize((w,round(m.height*w/m.width))) for m in im]
h=max(m.height for m in im)+10
o=Image.new('RGB',(cols*(w+10),-(-len(im)//cols)*h),'#c33')
for i,m in enumerate(im): o.paste(m,((i%cols)*(w+10),(i//cols)*h))
o.save(out)
