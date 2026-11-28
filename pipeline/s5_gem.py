import json, openpyxl
def isg(x): return (isinstance(x,int) and x>10000) or (isinstance(x,str) and re.fullmatch(r'\d{5}',x.strip() or ''))
import re
def sheet(f,name):
    wb=openpyxl.load_workbook(f,read_only=True); return list(wb[name].iter_rows(values_only=True))
pop25={}; names={}
for r in sheet('/home/claude/data/raw/bmf1.xlsx','Gemeindetabelle'):
    if isg(r[0]): pop25[str(r[0]).strip()]=r[2]; names[str(r[0]).strip()]=r[1]
pop20={str(r[0]).strip():r[2] for r in sheet('/home/claude/data/raw/bmf2.xlsx','Gemeindetabelle(2020)') if isg(r[0])}
age={}
for r in sheet('/home/claude/data/raw/bmf1.xlsx','Alter(Gruppen)'):
    if isinstance(r[0],int) and r[0]>10000: age[str(r[0])]=r[3:6]
    elif isinstance(r[0],str) and r[0].isdigit() and len(r[0])==5: age[r[0]]=r[3:6]
G=json.load(open('grid.json'))
geo=set(G['gem']); data=set(pop25)
print('pop25',len(pop25),'sum',sum(pop25.values()),'age',len(age),'pop20',len(pop20))
print('geo not in data:',sorted(geo-data)); print('data not in geo:',sorted(data-geo))
remap={'62252':'62280','62267':'62280','70327':'70370','70330':'70370','70341':'70370'}
bez=json.load(open('bez.json'))
B=bez['B']
pref=set(k[:3] for k in pop25); print('bez prefixes not in AMS:',sorted(pref-set(B)))
# Bezirks- und Landesnamen aus BMF Altersblatt
bezname={}
for r in sheet('/home/claude/data/raw/bmf1.xlsx','Alter(Gruppen)'):
    if (isinstance(r[0],int) and 100<=r[0]<1000) or (isinstance(r[0],str) and re.fullmatch(r'\d{3}',r[0].strip())): bezname[str(r[0]).strip()]=r[1]
print(len(bezname), list(bezname.items())[:5])
# NUTS3
from shapely.geometry import shape, Point
from shapely.strtree import STRtree
nf=[f for f in json.load(open('/home/claude/data/raw/nuts3.geojson'))['features'] if f['properties']['CNTR_CODE']=='AT']
ng=[shape(f['geometry']) for f in nf]; nt=STRtree(ng)
gem={}
for iso,g in G['gem'].items():
    k=remap.get(iso,iso)
    if k not in gem:
        gem[k]=dict(n=names[k].strip(),p=pop25[k],p20=pop20.get(k),a=[int(x or 0) for x in age[k]],area=0,el=g['el'],x=g['x'],y=g['y'],lon=g['lon'],lat=g['lat'])
    gem[k]['area']+=g['area']
    if k!=iso and iso in ('62252','70341'): pass
for k,v in gem.items():
    i=nt.query(Point(v['lon'],v['lat']),predicate='within')
    if len(i)==0: i=[nt.nearest(Point(v['lon'],v['lat']))]
    v['nuts']=nf[i[0]]['properties']['NUTS_ID']; v['bez']=k[:3]
for hx in G['hexes']: hx['g']=remap.get(hx['g'],hx['g'])
print('gem',len(gem),'pop',sum(v['p'] for v in gem.values()))
json.dump(dict(gem=gem,bezname=bezname),open('gem.json','w'),ensure_ascii=False)
json.dump(G,open('grid.json','w'))
