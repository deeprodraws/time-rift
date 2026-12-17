import sys
from PIL import Image
out,cols,*n=sys.argv[1:]; cols=int(cols); ims=[Image.open(f'lf/{k}.png').convert('RGB') for k in n]
w,h=ims[0].size; rows=-(-len(n)//cols); im=Image.new('RGB',(w*cols,h*rows))
for i,x in enumerate(ims): im.paste(x,((i%cols)*w,(i//cols)*h))
im.save(f'lf/{out}.png')
