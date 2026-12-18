import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
src,out=sys.argv[1],sys.argv[2]
TEXT_Y=int(sys.argv[3]) if len(sys.argv)>3 else 10**9
matte=np.array([44,26,12],np.float32)
im=np.asarray(Image.open(src).convert('RGBA')).astype(np.float32)
rgb,a=im[...,:3],im[...,3]/255
base=a>16/255
holes=nd.binary_fill_holes(base)&~base
lab,n=nd.label(holes)
solid=base.copy()
for i in range(1,n+1):
    m=lab==i
    if np.nonzero(m)[0].min()<TEXT_Y and nd.binary_opening(m,structure=np.ones((4,4))).sum()>40 or m.sum()<60: solid|=m

d=nd.distance_transform_edt(np.pad(solid,4))[4:-4,4:-4]
# weight 0 at the outer 2px, 1 from 4px inward -> keeps edge antialiasing
w=np.clip((d-2)/2,0,1)
na=a+(1-a)*w
comp=(rgb*a[...,None]+matte*(1-a[...,None])*w[...,None])/np.maximum(na[...,None],1e-6)
res=np.dstack([comp,na*255]).clip(0,255).round().astype(np.uint8)
Image.fromarray(res,'RGBA').save(out,optimize=True)
