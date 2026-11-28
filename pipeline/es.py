import json,urllib.request,itertools,sys
E='https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/'
codes=json.load(open('nuts3_codes.json'))
def get(ds, params, geos):
    q='&'.join(f'{k}={v}' for k,vs in params.items() for v in (vs if isinstance(vs,list) else [vs]))
    q+='&'+'&'.join('geo='+g for g in geos)
    d=json.load(urllib.request.urlopen(E+ds+'?'+q))
    ids=d['id']; dims=d['dimension']; size=d['size']
    labels={i:{v:k for k,v in dims[i]['category']['index'].items()} for i in ids}
    out=[]
    for flat,val in d['value'].items():
        flat=int(flat); idx=[]
        for s in reversed(size): idx.append(flat%s); flat//=s
        idx=list(reversed(idx))
        out.append({ids[j]:labels[ids[j]][idx[j]] for j in range(len(ids))}|{'value':val})
    return out, dims
res={}
res['gdp'],_=get('nama_10r_3gdp',{'unit':['EUR_HAB','MIO_EUR','PPS_EU27_2020_HAB'],'lastTimePeriod':'3'},codes+['AT1','AT2','AT3','AT'])
res['gva'],dg=get('nama_10r_3gva',{'unit':'MIO_EUR','lastTimePeriod':'2'},codes+['AT'])
res['age'],_=get('demo_r_pjanind3',{'indic_de':['MEDAGEPOP','OLDDEP1'],'lastTimePeriod':'1'},codes+['AT'])
res['tour'],dt=get('tour_occ_nin3',{'lastTimePeriod':'2'},codes+['AT'])
res['emp'],de=get('nama_10r_3empers',{'wstatus':'EMP','unit':'THS','lastTimePeriod':'2'},codes+['AT'])
json.dump(res,open('raw/eurostat.json','w'))
for k,v in res.items(): print(k,len(v),v[:2])
print({i:list(dt[i]['category']['index']) for i in dt if i!='geo'})
print(list(dg['nace_r2']['category']['label'].items()))
