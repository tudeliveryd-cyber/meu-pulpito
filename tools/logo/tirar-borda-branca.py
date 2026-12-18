import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
src,out=sys.argv[1],sys.argv[2]
band_w=float(sys.argv[3]) if len(sys.argv)>3 else 2.5
im=np.asarray(Image.open(src).convert('RGBA')).astype(np.float32)
rgb,a=im[...,:3],im[...,3]
outside=a<16
dist=nd.distance_transform_edt(np.pad(~outside,4))[4:-4,4:-4]          # distance to outside
mx,mn=rgb.max(-1),rgb.min(-1)
whiteish=(mn>175)&((mx-mn)<70)
fringe=whiteish&(dist<=band_w)&(~outside)
# sources: opaque-ish, not whiteish, not fringe
good=(a>200)&(~whiteish)
idx=nd.distance_transform_edt(~good,return_distances=False,return_indices=True)
near=rgb[idx[0],idx[1]]
d2good=nd.distance_transform_edt(~good)
fix=fringe&(d2good<=6)
new=rgb.copy(); new[fix]=near[fix]
# fringe too far from any colour source (isolated white specks) -> drop
drop=fringe&(d2good>6)
na=a.copy(); new[drop]=np.array([246,220,138],np.float32)
# soften: light semi-transparent edge pixels -> fade a bit
res=np.dstack([new,na]).clip(0,255).astype(np.uint8)
Image.fromarray(res,'RGBA').save(out,optimize=True)
print(src,'fringe',int(fringe.sum()),'fixed',int(fix.sum()),'dropped',int(drop.sum()))
