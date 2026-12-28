# how busy a screen is: mean local contrast, mean color strength, share of strongly colored pixels; play area only
import sys,numpy as np
from PIL import Image
for a in sys.argv[1:]:
    f,_,box=a.partition('@'); im=Image.open(f).convert('RGB')
    if box: im=im.crop(tuple(map(int,box.split(','))))
    im=im.resize((480,270),Image.NEAREST).crop((0,72,480,250)); n=np.asarray(im).astype(float)/255; L=n@[.3,.59,.11]
    e=(abs(np.diff(L,axis=0)).mean()+abs(np.diff(L,axis=1)).mean())*100; s=n.max(2)-n.min(2)
    print(f"edges {e:5.1f}  color {s.mean()*100:4.0f}  strong {100*(s>.55).mean():4.0f}%  light {L.mean()*100:3.0f}  {f[-40:]} {box}")
