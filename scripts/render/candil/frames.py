import sys,os
from PIL import Image
from concurrent.futures import ThreadPoolExecutor as T
f=sys.argv[1]; O='/home/user/portfolio-web-design/public/examples/candil/img/apertura'; os.makedirs(O,exist_ok=True)
def go(i):
    p=f'out/{f}_{int(round(float(f"{i/39:.4f}")*1000)):04d}.png'
    if os.path.exists(p): Image.open(p).convert('RGB').save(f'{O}/{f}-{i:02d}.webp',quality=80 if i in(0,39) else 72,method=6); return 1
    return 0
print(sum(T(3).map(go,range(40))))
