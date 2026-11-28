import json, math, numpy as np
from shapely.geometry import shape, Point
from shapely.strtree import STRtree
from shapely.ops import transform
from pyproj import Transformer
T = Transformer.from_crs(4326, 31287, always_xy=True)   # MGI / Austria Lambert
TI = Transformer.from_crs(31287, 4326, always_xy=True)
g = json.load(open('/home/claude/data/geo/2021/simplified-99.5/gemeinden_995_geo.json'))
feats=[]
for f in g['features']:
    iso=f['properties']['iso']
    if iso.startswith('9') and iso!='90001': continue   # Wien als eine Gemeinde
    geom = transform(lambda x,y,z=None: T.transform(x,y), shape(f['geometry']))
    feats.append((iso, f['properties']['name'], geom))
print('gemeinden', len(feats))
geoms=[x[2] for x in feats]; tree=STRtree(geoms)
from shapely.ops import unary_union
aut = unary_union(geoms)
minx,miny,maxx,maxy = aut.bounds; print(aut.bounds, aut.area/1e6)
R = 3000.0                       # Hex-Radius (Mitte→Ecke) in m
w = math.sqrt(3)*R; h = 1.5*R    # pointy-top
cols = int((maxx-minx)/w)+3; rows=int((maxy-miny)/h)+3
x0=minx-w; y0=maxy+R            # Zeile 0 oben
hexes=[]
for r in range(rows):
    for c in range(cols):
        cx = x0 + c*w + (w/2 if r%2 else 0); cy = y0 - r*h
        p=Point(cx,cy)
        idx = tree.query(p, predicate='within')
        if len(idx)==0: continue
        iso,name,_=feats[idx[0]]
        lon,lat=TI.transform(cx,cy)
        hexes.append(dict(c=c,r=r,x=cx,y=cy,lon=lon,lat=lat,g=iso))
print('hexes',len(hexes),'cols',cols,'rows',rows)
# Gemeinde-Zentren und Flächen
gem={}
for iso,name,geom in feats:
    rp=geom.representative_point(); lon,lat=TI.transform(rp.x,rp.y)
    gem[iso]=dict(name=name,area=geom.area/1e6,x=rp.x,y=rp.y,lon=lon,lat=lat)
json.dump(dict(R=R,w=w,h=h,x0=x0,y0=y0,cols=cols,rows=rows,hexes=hexes,gem=gem),open('grid.json','w'))
