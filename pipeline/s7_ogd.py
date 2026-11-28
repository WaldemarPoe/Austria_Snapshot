import csv, json, collections
O='/home/claude/data/ogd/'
gem=json.load(open('/home/claude/build/gem.json'))['gem']
remap={'62252':'62280','62267':'62280','70327':'70370','70330':'70370','70341':'70370'}
def key(c): 
    if c.startswith('9') and len(c)==5: return '90001'
    return remap.get(c,c)
num=lambda s: float(s.replace(',','.')) if s not in ('','-') else None
pct=['BEV_UNTER15','BEV_UEBER65','AUSL_STAATSB','EWTQ_15BIS64','ALQ_15PLUS','EDU_15_SEK','EDU_15_TER','AUSPENDLER','HH_SIZE']
cnt=['BEV_ABSOLUT','PHH','FAMILIEN','UNT','AST','BESCH_AST']
acc=collections.defaultdict(lambda: collections.defaultdict(float))
for r in csv.DictReader(open(O+'OGDEXT_AEST_GEMTAB_1.csv',encoding='utf-8-sig'),delimiter=';'):
    if r['JAHR']!='2024': continue
    k=key(r['GCD']); a=acc[k]; w=num(r['BEV_ABSOLUT']) or 0
    for c in cnt: a[c]+=num(r[c]) or 0
    for c in pct:
        v=num(r[c])
        if v is not None: a[c+'_w']+=v*w; a[c+'_n']+=w
out={}
for k,a in acc.items():
    d={c:int(a[c]) for c in cnt}
    for c in pct: d[c]=round(a[c+'_w']/a[c+'_n'],2) if a[c+'_n'] else None
    out[k]=d
# Bevölkerung seit 1869
years=['1869','1880','1890','1900','1910','1923','1934','1939','1951','1961','1971','1981','1991','2001','2011','2021']
lab={}
for x in list(csv.reader(open(O+'OGD_f0743_VZ_HIS_GEM_3_C-H88-0.csv',encoding='utf-8-sig'),delimiter=';'))[1:]:
    lab[x[0]]=x[1][:4]
hist=collections.defaultdict(dict)
for r in csv.DictReader(open(O+'OGD_f0743_VZ_HIS_GEM_3.csv',encoding='utf-8-sig'),delimiter=';'):
    c=r['C-GRGEMAKT-0'].split('-')[1]; y=lab[r['C-H88-0']]
    k=key(c); hist[k][y]=hist[k].get(y,0)+int(float(r['F-ISIS-1']))
ys=sorted({y for h in hist.values() for y in h})
print('jahre',ys)
miss=[k for k in gem if k not in out]; missh=[k for k in gem if k not in hist]
print('AEST fehlt',miss,'Hist fehlt',missh[:10],len(missh))
json.dump(dict(aest=out,hist={k:[h.get(y) for y in ys] for k,h in hist.items()},histYears=ys),open('/home/claude/build/ogd.json','w'))
print(out['90001'], hist['90001'])
