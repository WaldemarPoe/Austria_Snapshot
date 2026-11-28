import re, json, openpyxl, unicodedata
ws=openpyxl.load_workbook('raw/ams_polbez_2025.xlsx',read_only=True)['Jahr2025']
B={}; ATR=None
for r in ws.iter_rows(values_only=True):
    if r[1]=='Österreich': ATR=dict(alq=round(r[10]*100,2),al=r[9],besch=r[8])
    if r[0] and str(r[0]).isdigit():
        B[str(r[0])]=dict(name=r[1].replace('(',' (').replace('  ',' '), alq=round(r[10]*100,1), al=r[9], besch=r[8])
def norm(s):
    s=s.lower().replace('sankt','st.').replace('st ','st.').replace('ö','oe').replace('ü','ue').replace('ä','ae')
    s=s.replace('umgebung','land').replace('stadt','stadt').replace('südost','suedost')
    s=re.sub(r'pol\.bez\.|statutarstadt|bezirk','',s)
    return re.sub(r'[^a-z]','',s)
idx={norm(v['name']):k for k,v in B.items()}
alias={'stadtsalzburg':'501','salzburgstadt':'501','eisenstadtlandundrust':'101','eisenstadtlandurust':'101','eisenstadtstadtlandrust':'101',
 'kremsstadt':'301','kremsanderdonaustadt':'301','st.poeltenstadt':'302','waidhofenybbsstadt':'303','waidhofenadybbsstadt':'303',
 'wienerneustadt':'323','wienerneustadtland':'323','wienerneustadtstadt':'304','kremsland':'313','st.poeltenland':'319','waidhofenadthaya':'322','waidhofenanderthaya':'322',
 'bruckleitha':'307','bruckanderleitha':'307','brucklleitha':'307','innsbruckstadt':'701','innsbruckland':'703','grazstadt':'601','grazland':'606','suedoststeiermark':'623','steiermark':None,
 'kirchdorfkrems':'409','kirchdorfanderkrems':'409','ried':'412','riedimgeinnkreis':'412','braunau':'404','st.johannpongau':'504','st.johannimpongau':'504','zellamsee':'506','linzland':'410','steyrland':'415','welsland':'418','urfahrland':'416','salzburgland':'503',
 'st.veitglan':'205','st.veitanderglan':'205','spittaldrau':'206','spittalanderdrau':'206','villachland':'207','klagenfurtland':'204','neusiedlsee':'107','neusiedlamsee':'107','rohrbachimmuehlkreis':'413','kremsdonaustadt':'301','amstettenbezirkuwaidhofenybbs':'305','amstettenohnewady':'305','wr.neustadtstadt':'304','wr.neustadtland':'323','waidhofenthaya':'322','st.johannpongau':'504'}
alias={re.sub(r'[^a-z]','',k):v for k,v in alias.items()}
alias['amstettenuwaidhofenybbs']='305'
def lookup(name):
    n=norm(name)
    if n in alias: return alias[n]
    if n in idx: return idx[n]
    return None
def parse(fname, cols, firstnum=0):
    out={}; miss=[]
    for line in open(fname,encoding='utf-8'):
        m=re.match(r'^\s*(\d+\s*-)?\s*([A-ZÄÖÜa-zäöüß][^\d]*?)\s{2,}([\d\.\-,\s]+)$', line.rstrip())
        if not m: continue
        name=m.group(2).strip(); nums=[x for x in re.split(r'\s+',m.group(3).strip()) if x]
        def num(x):
            if x=='-': return 0
            return float(x.replace('.','').replace(',','.'))
        try: vals=[num(x) for x in nums]
        except: continue
        k=lookup(name)
        if k is None and 'neustadt' in name.lower() and name.lower().startswith('wr'): k='304' if 'stadt)' in name.lower() else '323'
        if name.lower().startswith('eisenstadt') and (',' in name or 'rust' in name.lower()): k='101'
        if k is None: miss.append(name); continue
        if k in out: continue
        out[k]=[vals[c] if c<len(vals) else None for c in cols]
    return out, miss
res={}
for key,(f,cols) in {'einkommen':('raw/aneinkommen-2024.txt',[2,7]),'arbst':('raw/arbeitsstaetten-2024.txt',[0,1,2]),'pendler':('raw/pendler-2024.txt',[0,3,4]),'gruend':('raw/neugruendungen2025.txt',[0,1,2])}.items():
    o,miss=parse(f,cols)
    for src,dsts in {'101':['102','103'],'305':['303']}.items():
        for d in dsts:
            if d not in o and src in o: o[d]=o[src]+['merged']
    res[key]=o
    print(key,len(o),'missing:',[m for m in miss if not re.search(r'(?i)österreich|burgenland|kärnten|niederöst|oberöst|salzburg$|steiermark|tirol|vorarlberg|wien \d|insgesamt|quelle|bundesland',m)][:30])
    print('  not found:',[k for k in B if k not in o])
json.dump(dict(B=B,AT=ATR,**res),open('/home/claude/build/bez.json','w'),ensure_ascii=False)
