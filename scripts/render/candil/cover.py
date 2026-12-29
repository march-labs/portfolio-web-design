import json,os,colorsys
import numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
B=os.path.dirname(os.path.abspath(__file__));F=B+'/YoungSerif.ttf';PX=110;W,H=14.,21.
OV=json.load(open(B+'/over.json')) if os.path.exists(B+'/over.json') else {}
def tone(slug):
    im=Image.open(f'{B}/../full/{slug}.jpg').convert('RGB').resize((80,80)); c=im.quantize(8,kmeans=1).convert('RGB').getcolors()
    def sc(x): h,s,v=colorsys.rgb_to_hsv(*[k/255 for k in x[1]]); return x[0]**.4*(.12+s*min(1,v*1.6))
    h,l,s=colorsys.rgb_to_hls(*[k/255 for k in max(c,key=sc)[1]]); o=OV.get(slug,{}).get('tone')
    if o: return tuple(int(o[i:i+2],16) for i in(0,2,4))
    return tuple(int(k*255) for k in colorsys.hls_to_rgb(h,min(.46,max(.24,l)),min(.44,max(.16,s*.8))))
def wrap(t,f,mw):
    L=[];
    for w in t.split():
        if L and f.getlength(L[-1]+' '+w)<=mw: L[-1]+=' '+w
        else: L.append(w)
    return L
def front(b):
    s=b['slug'];o=OV.get(s,{});w,h=int(W*PX),int(H*PX);im=Image.open(f'{B}/../full/{s}.jpg').convert('RGB');z=max(w/im.width,h/im.height)*o.get('zoom',1);im=im.resize((round(im.width*z),round(im.height*z)),Image.LANCZOS)
    fx,fy=o.get('focus',b['focus']);x=int((im.width-w)*fx);y=int((im.height-h)*fy);im=im.crop((x,y,x+w,y+h));m=int(1.15*PX);mw=w-2*m
    sz=int(2.5*PX)
    while 1:
        f=ImageFont.truetype(F,sz);L=wrap(b['title'],f,mw)
        if max(map(f.getlength,L))<=mw and len(L)<=3: break
        sz-=4
    fa=ImageFont.truetype(F,int(.74*PX));lh=int(sz*1.02);bh=lh*len(L)+int(1.35*PX)
    g=np.asarray(im.convert('L').filter(ImageFilter.GaussianBlur(6))).astype(float);e=np.abs(np.diff(g,axis=0))[:,:-1]+np.abs(np.diff(g,axis=1))[:-1]
    top=e[m:m+bh].mean();bot=e[h-m-bh:h-m].mean();pos=o.get('pos') or('top' if top<=bot*1.15 else 'bottom');y0=int(m*.8) if pos=='top' else h-m-bh+int(.2*PX)
    lum=g[max(0,y0):y0+bh].mean();dark=o.get('ink','light' if lum<150 else 'dark')=='dark';col=(30,18,10) if dark else (255,243,226)
    ramp=np.zeros((h,1));r=np.linspace(1,0,min(h,int(bh*1.75)))**1.4
    if pos=='top': ramp[:len(r),0]=r
    else: ramp[-len(r):,0]=r[::-1]
    a=np.asarray(im).astype(float);t=np.array([250,240,224] if dark else [int(k*.22) for k in tone(s)]);k=ramp[...,None]*o.get('veil',.5 if dark else .6);im=Image.fromarray((a*(1-k)+t*k).astype('uint8'))
    d=ImageDraw.Draw(im)
    if pos=='bottom': d.text((m,y0),b['author'],font=fa,fill=col);y0+=int(1.15*PX)
    for l in L: d.text((m-int(sz*.03),y0),l,font=f,fill=col);y0+=lh
    if pos=='top': d.text((m,y0+int(.5*PX)),b['author'],font=fa,fill=col)
    return im
def spine(b,arc):
    c=tone(b['slug']);w,h=int(arc*PX),int(H*PX);im=Image.new('RGB',(w,h),c);col=(255,243,226) if .3*c[0]+.59*c[1]+.11*c[2]<150 else (30,18,10)
    def put(t,maxl,size,end):
        sz=int(size)
        while ImageFont.truetype(F,sz).getlength(t)>maxl: sz-=2
        f=ImageFont.truetype(F,sz);n=int(f.getlength(t))+16;k=Image.new('RGBA',(n,int(sz*1.6)),(0,0,0,0));ImageDraw.Draw(k).text((8,sz*.8),t,font=f,fill=col+(255,),anchor='lm');k=k.rotate(-90,expand=True);im.paste(k,(int(w/2-k.width/2),int(1.4*PX) if not end else h-int(1.4*PX)-k.height),k)
    put(b['title'],12*PX,min(1.5,arc*.48)*PX,0);put(b['author'],5.2*PX,min(.8,arc*.28)*PX,1);return im
if __name__=='__main__':
    D=json.load(open(B+'/books.json'));s=Image.new('RGB',(8*250,3*330),'white')
    for i,b in enumerate(D):
        s.paste(front(b).resize((206,309),Image.LANCZOS),(i%8*250,i//8*330));s.paste(spine(b,3).resize((34,309),Image.LANCZOS),(i%8*250+208,i//8*330))
    s.save(B+'/sheet.png')
