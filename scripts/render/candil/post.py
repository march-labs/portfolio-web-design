import sys,glob,os
from PIL import Image,ImageDraw,ImageFilter,ImageChops
import numpy as np
O=sys.argv[1]; os.makedirs(O,exist_ok=True)
def go(f):
    a=np.asarray(Image.open(f).convert('RGBA')).astype(float); h,w=a.shape[:2]
    y,x=np.mgrid[0:h,0:w]; m=np.minimum.reduce([x/(w*.17),(w-1-x)/(w*.17),(h-1-y)/(h*.09),np.ones_like(x,float)]).clip(0,1); m=m*m*(3-2*m)
    solid=a[...,3]>250; k=np.where(solid,1,m); a[...,3]*=k
    im=Image.fromarray(a.astype('uint8')); n=os.path.basename(f)[:-4]
    im.save(f'{O}/{n}.webp',quality=84,method=4)
    im.resize((w//2,h//2),Image.LANCZOS).save(f'{O}/{n}-480w.webp',quality=82,method=4)
from concurrent.futures import ProcessPoolExecutor as E
if __name__=='__main__': list(E(4).map(go,sorted(glob.glob('bk3/*.png'))))
