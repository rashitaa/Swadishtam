import numpy as np, sys
from scipy.ndimage import gaussian_filter, map_coordinates
from PIL import Image
rng=np.random.default_rng(7)
W,H=2400,1600
def field(sy,sx,seed):
    r=np.random.default_rng(seed).standard_normal((H,W)).astype(np.float32)
    f=gaussian_filter(r,(sy,sx),mode="wrap"); f-=f.mean(); f/=f.std()+1e-6; return f
y,x=np.mgrid[0:H,0:W].astype(np.float32)
# plank layout (horizontal planks, staggered seams like a real tabletop)
edges=[0]; 
while edges[-1]<H: edges.append(edges[-1]+int(rng.integers(300,360)))
img=np.zeros((H,W,3),np.float32)
warp_big=field(80,420,1)*46+field(20,160,2)*5
fib=field(.7,60,3)                # long fibres along the grain
fib2=field(.5,14,4)
hue=field(40,300,6)
pore=(field(.4,5,5)>2.6).astype(np.float32)
light=np.array([150,98,62],np.float32)/255   # warm teak/walnut
mid=np.array([112,70,42],np.float32)/255
dark=np.array([66,38,22],np.float32)/255
for i in range(len(edges)-1):
    a,b=edges[i],min(edges[i+1],H)
    if a>=H: break
    sl=slice(a,b); v=y[sl]-a; u=x[sl]
    off=rng.uniform(0,400); ring=rng.uniform(34,52); tone=rng.uniform(-.06,.06)
    # growth rings: cathedral-ish arcs from a slowly drifting centre line
    centre=(b-a)*rng.uniform(.3,.7)+40*np.sin(u/rng.uniform(500,900)+off)
    dist=np.abs(v-centre)+warp_big[sl]
    r=np.sin(2*np.pi*(dist/ring+off))
    rings=np.clip((r+1)/2,0,1)**3
    t=.46+.2*rings+.08*fib[sl]+.035*fib2[sl]+tone
    t=np.clip(t,0,1)[...,None]
    col=np.where(t<.5, light+(mid-light)*(t/.5), mid+(dark-mid)*((t-.5)/.5))
    col=col*(1-.22*pore[sl][...,None])
    col=col*(1+np.stack([.05,.02,-.03])[None,None,:]*hue[sl][...,None])
    img[sl]=col
    # seam: dark groove with a faint lit lip
    if b<H:
        img[b-2:b]*=.5; img[b:b+1]*=1.1
    # an end joint somewhere along most planks, like a real boarded top
    if False:
        jx=int(rng.uniform(.15,.85)*W); img[a:b,jx:jx+2]*=.55; img[a:b,jx+2:jx+3]*=1.08
img=np.clip(img,0,1)
im=Image.fromarray((img*255).astype(np.uint8))
out=sys.argv[1]
im.save(out+"-2400.webp",quality=82,method=6)
im.resize((1400,933),Image.LANCZOS).save(out+"-1400.webp",quality=80,method=6)
im.resize((600,400)).save("/home/claude/wood_preview.png")
