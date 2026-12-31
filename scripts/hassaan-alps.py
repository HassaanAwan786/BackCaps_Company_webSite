"""Makes the skyline behind Hassaan's road: alps.webp and alps-small.webp, written to the current folder.

    python3 scripts/hassaan-alps.py <folder with tiles>      needs numpy, scipy and pillow

The folder holds web map tiles of the Jungfrau region:
    e_{x}_{y}.png   height, zoom 12, x 2137-2140, y 1446-1449   AWS Terrain Tiles (terrarium)
    p_{x}_{y}.jpg   aerial photo, zoom 14, x 8549-8562, y 5785-5798   swisstopo SWISSIMAGE
swisstopo asks for the credit in the page's footer, so keep it there.

It takes the photo's own sunlight out, adds rock, snow and crevasse detail finer than the survey,
lights the land from the sun used in world/scene.js, and looks at it from above Kleine Scheidegg.
"""
import math, os, sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates
T=os.path.join(sys.argv[1],'')
E=np.zeros((1024,1024),np.float32)
for i in range(4):
    for j in range(4):
        a=np.asarray(Image.open(f'{T}e_{2137+i}_{1446+j}.png').convert('RGB')).astype(np.float32)
        E[j*256:j*256+256,i*256:i*256+256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
P=np.zeros((3584,3584,3),np.uint8)
for i in range(14):
    for j in range(14):
        P[j*256:j*256+256,i*256:i*256+256]=np.asarray(Image.open(f'{T}p_{8549+i}_{5785+j}.jpg').convert('RGB'))
RES=40075016.7*math.cos(math.radians(46.57))/4096/256
def px(lat,lon):
    n=4096*256; return (lon+180)/360*n-2137*256, (1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n-1446*256
OX,OY=8549*64-2137*256, 5785*64-1446*256   # photo origin in elevation pixels
E=gaussian_filter(E,.7)
import time
from scipy.ndimage import zoom, uniform_filter
from concurrent.futures import ThreadPoolExecutor
t0=time.time(); K=4; N=1024*K; G=RES/K     # 6.6 m grid
SUN=np.array([.48,.58,.66]); SUN/=np.linalg.norm(SUN); A0=160.
rng=np.random.default_rng(4)
def noise(cell,ax=1.):   # smooth noise, cell in grid cells, roughly -1..1
    a=rng.standard_normal((int(N/cell)+4,int(N/cell/ax)+4)).astype(np.float32)
    z=zoom(a,(N/(a.shape[0]-3),N/(a.shape[1]-3)),order=1 if cell<3 else 2,mode='nearest')
    r=z[:N,:N]
    if r.shape!=(N,N): r=np.pad(r,((0,N-r.shape[0]),(0,N-r.shape[1])),mode='edge')
    return r/r.std()
yy,xx=np.mgrid[0:N,0:N].astype(np.float32)
def up(a,o=1): return map_coordinates(a,[yy/K,xx/K],order=o,mode='nearest').astype(np.float32)
H=up(E,3)
ph=np.zeros((N,N,3),np.float32); ins=np.zeros((N,N),bool)
ox=oy=64*K; w=min(3584,N-ox); ph[oy:oy+w,ox:ox+w]=(P[:w,:w]/255.)**2.2; ins[oy:oy+w,ox:ox+w]=True
def normal(h,s=1.):
    gy,gx=np.gradient(h,G); n=np.stack([-gx*s,np.ones_like(h),-gy*s],-1); return n/np.linalg.norm(n,axis=-1,keepdims=True)  # x east, y up, z south
def shadow(h,d,steps=110,reach=2600.):
    s=np.ones_like(h); hor=np.hypot(d[0],d[2]); 
    for t in np.geomspace(2.,reach/G,steps):
        dx,dy=int(round(d[0]/hor*t)),int(round(d[2]/hor*t))
        o=np.roll(h,(-dy,-dx),(0,1)); s=np.minimum(s,np.clip(1-(o-h-t*G*d[1]/hor)/(6+t*G*.02),0,1))
    return s
def sundir(az,alt): a,e=np.radians(az),np.radians(alt); return np.array([np.sin(a)*np.cos(e),np.sin(e),-np.cos(a)*np.cos(e)])
n0=normal(gaussian_filter(H,1.5)); lum=ph@np.array([.3,.6,.1],np.float32)
sub=(slice(300,3600,6),slice(300,3600,6)); L=np.log(lum[sub]+.01)
best=max(((np.corrcoef(L.ravel(),np.sqrt(np.clip(n0[sub]@sundir(az,al),0,1)).ravel())[0,1],az,al) for az in range(90,271,15) for al in (30,40,50,60)))
print('photo sun',best); od=sundir(best[1],best[2])
osh=np.clip(n0@od,0,1)*shadow(H,od); light=.24+.76*osh/od[1]
alb=ph/np.clip(light,.3,1.35)[...,None]
del osh,light
slope=1-n0[...,1]; r,g,b=alb[...,0],alb[...,1],alb[...,2]; lum=alb@np.array([.3,.6,.1],np.float32)
veg=np.clip((g/np.maximum(np.maximum(r,b),.002)-1.03)*9,0,1)*np.clip((2550-H)/250,0,1); veg=gaussian_filter(veg,1)
forest=veg*np.clip((.085-gaussian_filter(lum,1.2))/.035,0,1)*np.clip((2000-H)/200,0,1)
rock=np.clip((slope-.16)/.2,0,1)*(1-veg*.8)
white=np.clip((lum-.36)/.2,0,1)*(1-veg)
# finer relief than the survey holds: ribs and gullies in rock, crowns in forest
f=np.zeros((N,N),np.float32); amp=1.
for c in (34,17,8.5,4.2,2.1): f+=amp*(1-2*np.abs(noise(c))/1.6); amp*=.52
craggy=gaussian_filter(np.clip((slope-.12)/.2,0,1)*np.clip((H-1900)/500,0,1),5); H2=H+f*np.maximum(rock,craggy)*17+forest*(3+np.abs(noise(2.2))*4.5)+noise(2.5)*.5
n=normal(H2); nd=np.clip(n@np.array([SUN[0],SUN[1],SUN[2]]),0,1)
# the sun of the scene, turned into survey directions (scene -z is azimuth A0)
a=np.radians(A0+np.degrees(np.arctan2(SUN[0],-SUN[2]))); hz=np.hypot(SUN[0],SUN[2]); d=np.array([np.sin(a)*hz,SUN[1],-np.cos(a)*hz]); print('sun az',np.degrees(a)%360)
nd=np.clip(n@d,0,1); sh=shadow(H2,d); ao=np.clip(1-(gaussian_filter(H2,14)-H2)/70,.45,1.1)
# materials
grey=lum[...,None]*np.array([1.02,1.,.97],np.float32)
streak=noise(3)*.5+noise(7)*.5
alb=np.where(rock[...,None]>0,alb*(1-rock[...,None]*.55)+grey*rock[...,None]*.55,alb)
rk=np.clip(alb*.5,.035,.2)*np.array([1.05,1.,.93])*(1+.22*streak[...,None]); alb=alb*(1-rock[...,None])+rk*rock[...,None]
bare=((1-veg)*(1-white*.5))[...,None]*.8; alb=alb*(1-bare)+(alb@np.array([.3,.6,.1]))[...,None]*np.array([1.05,1.,.92])*bare
alb=alb*(1-veg[...,None])+veg[...,None]*np.clip(alb,.012,.3)*np.array([1.,1.12,.72],np.float32)
if (~ins).any():
    k=np.clip((H-1900)/500+streak*.2,0,1)[...,None]; alb=np.where(ins[...,None],alb,np.array([.055,.085,.03])*(1-k)+np.array([.2,.19,.17])*k)
ns=n[...,1]+.05*noise(5)+.05*noise(16)
snow=np.clip((H-2750-190*noise(40)-120*noise(11)-60*noise(3))/200,0,1)*np.clip((ns-.62)/.13,0,1)
snow=np.maximum(snow,np.clip((H-2350)/600,0,1)*np.clip((noise(9)*.4+noise(2.5)*.7-1.5)/.25,0,1)*np.clip((slope-.2)/.2,0,1)*.6)
ice=white*np.clip((H-1500)/500,0,1)*(1-np.clip((H-3300)/400,0,1))*(1-snow)
# crevasses open across the way the ice flows, so they follow the contours
crev=np.clip(1-np.abs(((H+noise(14)*5+noise(5)*2)/9.)%1-.5)*5.5,0,1)*np.clip((slope-.02)/.08,0,1)*np.clip(noise(20)*.6+.6,0,1)
alb=alb*(1-ice[...,None])+ice[...,None]*(np.clip(lum*.8,.32,.62)[...,None]*np.array([.82,.95,1.04]))*(1-crev[...,None]*np.array([.62,.36,.2]))
alb=alb*(1-snow[...,None])+snow[...,None]*np.array([.74,.77,.81]); alb=np.clip(alb,.008,.92).astype(np.float32)
sky=(.55+.45*n[...,1])*ao
lit=alb*(sky[...,None]*np.array([.17,.25,.42])+(nd*sh)[...,None]*np.array([1.5,1.34,1.08])); lit+=alb*alb*np.array([.05,.06,.07])
lit=np.nan_to_num(lit).astype(np.float32); RK=(np.maximum(rock,craggy)*(1-snow*.75)*(1-ice*.5)).astype(np.float32); H2=H2.astype(np.float32)
print('lit',round(time.time()-t0),'s')
W=8192; SS=2; HALF=95.; TOP,BOT=20.,-7.; RH=int((TOP-BOT)/(2*HALF)*W)
x0,y0=px(46.594,7.948); eye=E[int(y0),int(x0)]+60; R=np.geomspace(1300,19000,2700)/G
rows=(TOP-(np.arange(RH*SS)+.5)/(RH*SS)*(TOP-BOT)); FOG=np.array([.50,.66,.88])
def grain(cy,cx,s):
    a=np.random.default_rng(s).standard_normal((int(RH*SS/cy)+4,int(W*SS/cx)+4)).astype(np.float32); z=zoom(a,(RH*SS/(a.shape[0]-3.),W*SS/(a.shape[1]-3.)),order=1)[:RH*SS,:W*SS]; return z/z.std()
fine=grain(26,9,1)*.4+grain(13,5,2)*.4+grain(5,3,3)*.4; fine=np.clip(-np.abs(fine)*1.5+.8+fine*.3,-1.6,1.2)
def strip(c0,c1):
    az=np.radians(A0-HALF+(np.arange(c0*SS,c1*SS)+.5)/(W*SS)*2*HALF); X=x0*K+np.outer(R,np.sin(az)); Y=y0*K-np.outer(R,np.cos(az))
    h=map_coordinates(H2,[Y,X],order=1,cval=-900); D=(R*G)[:,None]; m=np.maximum.accumulate(np.degrees(np.arctan2(h-eye-D*D/1.47e7,D)),0)
    out=np.zeros((len(rows),len(az),4),np.float32)
    for c in range(len(az)):
        k=np.searchsorted(m[:,c],rows); ok=k<len(R); k=np.clip(k,1,len(R)-1); lo,hi=m[k-1,c],m[k,c]; f=np.clip(np.nan_to_num((rows-lo)/np.maximum(hi-lo,1e-4)),0,1); q=k-1+f; i=q.astype(int); fr=q-i; j=np.minimum(i+1,len(R)-1)
        xs=X[i,c]*(1-fr)+X[j,c]*fr; ys=Y[i,c]*(1-fr)+Y[j,c]*fr; rr=(R[i]*(1-fr)+R[j]*fr)*G; alt=eye+rr*np.tan(np.radians(rows))
        col=np.stack([map_coordinates(lit[...,z],[ys,xs],order=1,mode='nearest') for z in range(3)],-1)
        rx=map_coordinates(RK,[ys,xs],order=1,mode='nearest'); col=col*(1+rx[:,None]*fine[:,c0*SS+c][:,None]*.42)
        # air: thicker in the valleys, bluer with distance
        thick=np.exp(-np.clip(alt-1200,0,4000)/1900); fog=1-np.exp(-rr[:,None]*np.array([.6,.85,1.25])*(.35+thick[:,None])/30000)
        col=col*(1-fog)+FOG*fog*.92
        out[:,c,:3]=col*ok[:,None]; out[:,c,3]=ok
    return out.reshape(RH,SS,c1-c0,SS,4).mean((1,3))
with ThreadPoolExecutor(6) as p: img=np.concatenate(list(p.map(lambda c:strip(c,c+256),range(0,W,256))),1)
a=img[...,3:]; rgb=np.clip(img[...,:3]/np.maximum(a,1e-3),0,1); x=np.clip(np.nan_to_num(img[...,:3]),0,None)/np.maximum(a,1e-3)*1.02; rgb=np.where(x<.55,x,.55+.45*np.tanh((x-.55)/.45)); rgb=np.where(a>.002,rgb,FOG)
o=(np.nan_to_num(np.concatenate([rgb**(1/2.2),a],-1))*255+.5).astype(np.uint8); im=Image.fromarray(o,'RGBA')
print(im.size,'eye',eye,round(time.time()-t0),'s')
im.save('alps.webp',quality=80,method=4,exact=False); im.resize((4096,RH//2),Image.LANCZOS).save('alps-small.webp',quality=78,method=4)
print(os.path.getsize('alps.webp'),os.path.getsize('alps-small.webp'))
