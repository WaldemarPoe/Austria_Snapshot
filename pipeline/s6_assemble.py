import json, math, os
from pyproj import Transformer
from shapely.geometry import shape, LineString, MultiLineString, Polygon, box, Point
from shapely.ops import unary_union
T=Transformer.from_crs(4326,31287,always_xy=True)
G=json.load(open('grid.json')); GM=json.load(open('gem.json')); BZ=json.load(open('bez.json'))
ES=json.load(open('/home/claude/data/raw/eurostat.json'))
R=G['R']; x0=G['x0']; y0=G['y0']
def P(x,y): return [round((x-x0)/R,3), round((y0-y)/R,3)]   # Weltkoordinaten in Hex-Radien, y nach unten
# --- Gemeinden
gk=sorted(GM['gem']); gi={k:i for i,k in enumerate(gk)}
bzc=sorted(BZ['B']); bi={k:i for i,k in enumerate(bzc)}
nuts=json.load(open('/home/claude/data/nuts3_codes.json')); ni={k:i for i,k in enumerate(nuts)}
OG=json.load(open('ogd.json'))
gem=[]
for k in gk:
    v=GM['gem'][k]; px=P(v['x'],v['y'])
    o=OG['aest'][k]
    gem.append([k,v['n'],v['p'],v['p20'],v['a'][0],v['a'][2],round(v['area'],2),v['el'],px[0],px[1],bi[v['bez']],ni[v['nuts']],
        o['AUSL_STAATSB'],o['EDU_15_TER'],o['EDU_15_SEK'],o['EWTQ_15BIS64'],o['ALQ_15PLUS'],o['AUSPENDLER'],o['HH_SIZE'],o['UNT'],o['AST'],o['BESCH_AST'],o['PHH'],o['BEV_ABSOLUT'],OG['hist'][k]])
# --- Hexes
hexes=[]
ord_=['wald','gras','acker','bau','fels','eis','wasser','busch','feucht']
for h in G['hexes']:
    lc=h['lc']
    hexes.append([h['c'],h['r'],gi[h['g']],h['el'],h['emax'],h['esd']]+[round(lc[n]*100) for n in ord_])
# --- Bezirke
nb=GM['bezname']; bez=[]
popb={}
for v in GM['gem'].values(): popb[v['bez']]=popb.get(v['bez'],0)+v['p']
def ff(x): return None if x is None else x
for k in bzc:
    b=BZ['B'][k]; e=BZ['einkommen'].get(k); a=BZ['arbst'].get(k); p=BZ['pendler'].get(k); g=BZ['gruend'].get(k)
    merged_e = e is not None and len(e)>2 and e[-1]=='merged'
    if k=='900': nb[k]='Wien'
    bez.append(dict(k=k,n=nb.get(k,b['name']).replace('(Stadt)',' (Stadt)').replace('  ',' ').replace('(Land)',' (Land)').replace('  ',' ').strip(),
        pop=popb[k], alq=b['alq'], al=b['al'], besch=b['besch'],
        brutto=e[0] if e else None, netto=e[1] if e else None,
        unt=a[0] if a else None, ast=a[1] if a else None, bao=a[2] if a else None,
        ausp=p[0] if p else None, auspBL=p[1] if p else None, auspAus=p[2] if p else None,
        gr=g[0] if g else None, grEw=g[1] if g else None, grI=g[2] if g else None,
        mergedEU = 'Eisenstadt, Eisenstadt-Umgebung und Rust gemeinsam' if k in ('101','102','103') else ('Amstetten und Waidhofen/Ybbs gemeinsam' if k in ('303','305') else None)))
# merged per-capita for jobs etc: ratios computed in frontend with merged pop
# --- NUTS3
nf={f['properties']['NUTS_ID']:f['properties']['NAME_LATN'] for f in json.load(open('/home/claude/data/raw/nuts3.geojson'))['features'] if f['properties']['CNTR_CODE']=='AT'}
def pick(rows, **flt):
    out={}
    for r in rows:
        if all(r.get(k)==v for k,v in flt.items()): out.setdefault(r['geo'],{})[r['time']]=r['value']
    return out
gdph=pick(ES['gdp'],unit='EUR_HAB'); gdpm=pick(ES['gdp'],unit='MIO_EUR'); pps=pick(ES['gdp'],unit='PPS_EU27_2020_HAB')
mage=pick(ES['age'],indic_de='MEDAGEPOP'); tn=pick(ES['tour'],c_resid='TOTAL',unit='NR',nace_r2='I551-I553'); tf=pick(ES['tour'],c_resid='FOR',unit='NR',nace_r2='I551-I553')
emp={}
for r in ES['emp']:
    if r['time']=='2024' or (r['time']=='2023' and r['geo'] not in emp): emp.setdefault(r['geo'],{})[r['nace_r2']]=r['value']
def last(d):
    if not d: return None,None
    y=max(d); return d[y],y
nutsl=[]
for k in nuts+['AT']:
    e=emp.get(k,{})
    nutsl.append(dict(k=k,n=nf.get(k,'Österreich'),gdph=last(gdph.get(k))[0],gdpy=last(gdph.get(k))[1],gdpm=last(gdpm.get(k))[0],pps=last(pps.get(k))[0],
        mage=last(mage.get(k))[0],nights=last(tn.get(k))[0],nightsY=last(tn.get(k))[1],nights24=tn.get(k,{}).get('2024'),nightsFor=last(tf.get(k))[0],
        emp={s:e.get(s) for s in ['TOTAL','A','B-E','C','F','G-I','J','K','L','M_N','O-Q','R-U']}))
# --- Linien (Natural Earth)
aut=box(*[0,0,1,1])
gm=json.load(open('/home/claude/data/geo/2021/simplified-99.9/laender_999_geo.json'))
from shapely.ops import transform as tf_
autll=unary_union([shape(f['geometry']) for f in gm['features']])
bufll=autll.buffer(0.15)
def lines(fname, filt, simp=400):
    out=[]
    for f in json.load(open('/home/claude/data/ne/'+fname))['features']:
        if not f['geometry'] or not filt(f['properties']): continue
        g=shape(f['geometry']).intersection(bufll)
        if g.is_empty: continue
        gs=getattr(g,'geoms',[g])
        for s in gs:
            if s.geom_type!='LineString': continue
            c=[T.transform(x,y) for x,y in s.coords]
            ls=LineString(c).simplify(simp)
            if ls.length<3000: continue
            out.append([f['properties'].get('name') or f['properties'].get('name_de') or '', [P(x,y) for x,y in ls.coords]])
    return out
rivers=lines('ne_10m_rivers_lake_centerlines.geojson',lambda p:True)+lines('ne_10m_rivers_europe.geojson',lambda p:True)
for r in rivers:
    if r[0]=='Danube': r[0]='Donau'
    if r[0]=='Morava': r[0]='March'
    if r[0]=='Dyje': r[0]='Thaya'
    if r[0]=='Rhein': r[0]='Rhein'
rails=lines('ne_10m_railroads.geojson',lambda p:True,300)
roads=lines('ne_10m_roads.geojson',lambda p:p.get('type') in ('Major Highway',) or p.get('expressway')==1,300)
lakes=[]
for fn in ['ne_10m_lakes.geojson','ne_10m_lakes_europe.geojson']:
    for f in json.load(open('/home/claude/data/ne/'+fn))['features']:
        g=shape(f['geometry'])
        if not g.intersects(bufll): continue
        for s in getattr(g,'geoms',[g]):
            c=[P(*T.transform(x,y)) for x,y in Polygon(s.exterior).simplify(0.002).exterior.coords]
            lakes.append([f['properties'].get('name') or '',c])
# --- Bundesland-Umriss (für Rahmen) und Nachbarländer-Labels
outline=[]
for f in gm['features']:
    g=shape(f['geometry'])
    for s in getattr(g,'geoms',[g]):
        outline.append([P(*T.transform(x,y)) for x,y in s.simplify(0.003).exterior.coords])
neigh=[['DEUTSCHLAND',11.6,48.6],['TSCHECHIEN',15.0,49.15],['SLOWAKEI',17.35,48.55],['UNGARN',17.0,47.1],['SLOWENIEN',15.3,46.42],['ITALIEN',12.0,46.48],['SCHWEIZ',9.55,46.75],['LIECHT.',9.52,47.16]]
neigh=[[n]+P(*T.transform(lo,la)) for n,lo,la in neigh]
# --- POIs (Wikidata)
pois=[]
lab={'ski':'Skigebiet','hydro':'Wasserkraftwerk','wind':'Windpark','mine':'Bergbau','uni':'Universität','unesco':'UNESCO-Welterbe','airport':'Flughafen','abbey':'Stift / Abtei','peak':'Gipfel','npark':'Nationalpark'}
for k in lab:
    f=f'/home/claude/data/wd/{k}.json'
    if not os.path.exists(f): print('fehlt',k); continue
    seen=set()
    for p in json.load(open(f)):
        if p['id'] in seen: continue
        seen.add(p['id'])
        if not autll.buffer(0.01).contains(Point(p['lon'],p['lat'])): continue
        if p['name'].startswith('Q') and p['name'][1:].isdigit(): continue
        x,y=T.transform(p['lon'],p['lat'])
        pois.append([k,p['name'],*P(x,y),p['v'],p['id']])
print('pois',len(pois))
D=dict(histYears=OG['histYears'],amsAT=BZ['AT'],meta=dict(cols=G['cols'],rows=G['rows'],hexKm=R*2/1000,stand='2026-11-28'),gem=gem,hex=hexes,bez=bez,nuts=nutsl,rivers=rivers,rails=rails,roads=roads,lakes=lakes,outline=outline,neigh=neigh,pois=pois,lcOrder=ord_)
s=json.dumps(D,ensure_ascii=False,separators=(',',':'))
os.makedirs('/home/claude/site',exist_ok=True)
open('/home/claude/site/data.js','w').write('window.AT_DATA='+s+';')
print('size',len(s)//1024,'KB','rivers',len(rivers),'rails',len(rails),'roads',len(roads),'lakes',len(lakes))
