import sys,json,os,textwrap
from PIL import Image,ImageDraw,ImageFont
B=os.path.dirname(os.path.abspath(__file__));SC=B+'/..'
Y=(255,199,46);INK=(27,20,12)
F=B+'/YoungSerif.ttf'
PX=120 # px por cm
def fit(txt,maxw,size):
    f=ImageFont.truetype(F,size)
    while f.getlength(txt)>maxw: size-=2; f=ImageFont.truetype(F,size)
    return f
def vertical(img,txt,cx,top,length,size):
    f=fit(txt,length,size); w=int(f.getlength(txt))+20; h=int(f.size*1.5)
    t=Image.new('RGBA',(w,h),(0,0,0,0)); ImageDraw.Draw(t).text((10,h/2),txt,font=f,fill=INK+(255,),anchor='lm')
    t=t.rotate(-90,expand=True); img.paste(t,(int(cx-t.width/2),int(top)),t); return t.height
def cover(slug,title,author,W,H,strip,out,focus=(.5,.5),zoom=1):
    im=Image.open(f'{SC}/full/{slug}.jpg').convert('RGB'); w,h=int((W-strip)*PX),int(H*PX)
    s=max(w/im.width,h/im.height)*zoom; im=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS)
    x=int((im.width-w)*focus[0]);y=int((im.height-h)*focus[1]); im.crop((x,y,x+w,y+h)).save(out,quality=92)
def cloth(title,author,strip,arc,H,out):
    # u: tira frontal | canto | lomo | canto | tira trasera
    w=int((strip*2+arc)*PX);h=int(H*PX); im=Image.new('RGB',(w,h),Y)
    c=w/2; n=vertical(im,title,c,1.3*PX,12.6*PX,int(min(arc*.55,1.5)*PX))
    vertical(im,author,c,H*PX-1.1*PX-min(5.2*PX,ImageFont.truetype(F,int(.62*PX)).getlength(author)+20),5.2*PX,int(.62*PX))
    im.save(out,quality=94)
