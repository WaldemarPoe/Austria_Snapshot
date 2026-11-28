import json, math, numpy as np, rasterio
from rasterio.windows import from_bounds
from rasterio.enums import Resampling
from pyproj import Transformer
G=json.load(open('grid.json')); T=Transformer.from_crs(4326,31287,always_xy=True)
R=G['R']; w=G['w']; h=G['h']; x0=G['x0']; y0=G['y0']
key={(hx['c'],hx['r']):i for i,hx in enumerate(G['hexes'])}
classes=[10,20,30,40,50,60,70,80,90]
counts=np.zeros((len(G['hexes']),len(classes)),np.int64)
def hexidx(X,Y):
    px=X-x0; py=y0-Y
    q=(math.sqrt(3)/3*px - py/3)/R; r=(2/3*py)/R
    # cube round
    x=q; z=r; y=-x-z
    rx=np.round(x); ry=np.round(y); rz=np.round(z)
    dx=np.abs(rx-x); dy=np.abs(ry-y); dz=np.abs(rz-z)
    m1=(dx>dy)&(dx>dz); rx[m1]=-ry[m1]-rz[m1]
    m2=~m1&(dy>dz); ry[m2]=-rx[m2]-rz[m2]
    m3=~m1&~m2; rz[m3]=-rx[m3]-ry[m3]
    rr=rz.astype(int); cc=(rx+(rr-(rr&1))//2).astype(int)
    return cc,rr
env=rasterio.Env(GDAL_CURL_CA_BUNDLE="/root/.ccr/ca-bundle.crt",CURL_CA_BUNDLE="/root/.ccr/ca-bundle.crt",GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR",GDAL_HTTP_PROXY="127.0.0.1:33763");env.__enter__()
for lat0 in (45,48):
  for lon0 in (9,12,15):
    url=f'/vsicurl/https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_N{lat0}E{lon0:03d}_Map.tif'
    with rasterio.open(url) as src:
        b=(max(lon0,9.4),max(lat0,46.3),min(lon0+3,17.3),min(lat0+3,49.1))
        win=from_bounds(*b,transform=src.transform)
        f=12  # ~120 m
        outh=int(win.height/f); outw=int(win.width/f)
        a=src.read(1,window=win,out_shape=(outh,outw),resampling=Resampling.nearest)
        tr=src.window_transform(win)
        jj,ii=np.meshgrid(np.arange(outw),np.arange(outh))
        lon=b[0]+(jj+0.5)*(b[2]-b[0])/outw; lat=b[3]-(ii+0.5)*(b[3]-b[1])/outh
        X,Y=T.transform(lon.ravel(),lat.ravel())
        cc,rr=hexidx(np.asarray(X),np.asarray(Y)); vals=a.ravel()
        for k,(c,r) in enumerate(zip(cc,rr)):
            pass
        ids=np.array([key.get((c,r),-1) for c,r in zip(cc.tolist(),rr.tolist())])
        ok=ids>=0
        for ci,cl in enumerate(classes):
            m=ok&(vals==cl); np.add.at(counts[:,ci], ids[m], 1)
        print(lat0,lon0,a.shape,ok.sum())
names=['wald','busch','gras','acker','bau','fels','eis','wasser','feucht']
for i,hx in enumerate(G['hexes']):
    tot=counts[i].sum()
    hx['lc']={n:round(float(counts[i,j])/tot,3) if tot else 0 for j,n in enumerate(names)}
json.dump(G,open('grid.json','w'))
import collections
dom=collections.Counter(max(hx['lc'],key=hx['lc'].get) for hx in G['hexes']); print(dom)
