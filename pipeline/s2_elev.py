import json, math, os, numpy as np, io, concurrent.futures as cf, urllib.request
from PIL import Image
from pyproj import Transformer
G=json.load(open('grid.json')); TI=Transformer.from_crs(31287,4326,always_xy=True)
Z=10
def tile_xy(lon,lat):
    n=2**Z; x=(lon+180)/360*n; y=(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n; return x,y
os.makedirs('/home/claude/data/dem',exist_ok=True)
xs=range(int(tile_xy(9.4,0)[0]), int(tile_xy(17.3,0)[0])+1); ys=range(int(tile_xy(0,49.1)[1]), int(tile_xy(0,46.3)[1])+1)
def dl(t):
    x,y=t; p=f'/home/claude/data/dem/{Z}_{x}_{y}.png'
    if not os.path.exists(p):
        urllib.request.urlretrieve(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{x}/{y}.png',p)
    return p
with cf.ThreadPoolExecutor(16) as ex: list(ex.map(dl,[(x,y) for x in xs for y in ys]))
cache={}
def elev(lon,lat):
    fx,fy=tile_xy(lon,lat); x,y=int(fx),int(fy)
    if (x,y) not in cache:
        a=np.asarray(Image.open(f'/home/claude/data/dem/{Z}_{x}_{y}.png').convert('RGB')).astype(np.float64)
        cache[(x,y)]=a[:,:,0]*256+a[:,:,1]+a[:,:,2]/256-32768
    px=min(255,int((fx-x)*256)); py=min(255,int((fy-y)*256)); return cache[(x,y)][py,px]
R=G['R']; pts=[]
for i in range(-4,5):
    for j in range(-4,5):
        dx,dy=i*R/4.5, j*R/4.5
        # innerhalb Hex (pointy-top): |dx|<=w/2 und Kante
        if abs(dx)<=math.sqrt(3)/2*R and abs(dy)+abs(dx)/math.sqrt(3)<=R: pts.append((dx,dy))
print('samples/hex',len(pts))
for hx in G['hexes']:
    vals=[elev(*TI.transform(hx['x']+dx,hx['y']+dy)) for dx,dy in pts]
    v=np.array(vals); hx['el']=round(float(v.mean())); hx['emax']=round(float(v.max())); hx['emin']=round(float(v.min())); hx['esd']=round(float(v.std()))
for k,gm in G['gem'].items(): gm['el']=round(float(elev(gm['lon'],gm['lat'])))
json.dump(G,open('grid.json','w'))
e=[h['el'] for h in G['hexes']]; print('elev min/mean/max',min(e),np.mean(e),max(e), 'max peak', max(h['emax'] for h in G['hexes']))
