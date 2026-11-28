import json, urllib.request, urllib.parse, time, sys
def q(name, body):
    sparql = 'SELECT DISTINCT ?item ?itemLabel ?coord ?v WHERE { ' + body + ' SERVICE wikibase:label { bd:serviceParam wikibase:language "de,en". } }'
    req=urllib.request.Request('https://query.wikidata.org/sparql?format=json&query='+urllib.parse.quote(sparql), headers={'User-Agent':'oesterreich-karte-research/0.1','Accept':'application/sparql-results+json'})
    d=json.load(urllib.request.urlopen(req,timeout=120))['results']['bindings']
    out=[]
    for b in d:
        c=b['coord']['value']; lon,lat=map(float,c[c.find('(')+1:-1].split())
        out.append(dict(id=b['item']['value'].split('/')[-1], name=b['itemLabel']['value'], lon=lon, lat=lat, v=b.get('v',{}).get('value')))
    json.dump(out,open(name+'.json','w'),ensure_ascii=False); print(name,len(out)); time.sleep(130)
AT='?item wdt:P17 wd:Q40 . ?item wdt:P625 ?coord .'
Q={
 'ski': '?item wdt:P31/wdt:P279* wd:Q130003 . '+AT+' OPTIONAL{?item wdt:P2044 ?v}',
 'hydro': '?item wdt:P31/wdt:P279* wd:Q15911738 . '+AT+' OPTIONAL{?item wdt:P2109 ?v}',
 'wind': '?item wdt:P31/wdt:P279* wd:Q194356 . '+AT+' OPTIONAL{?item wdt:P2109 ?v}',
 'mine': '?item wdt:P31/wdt:P279* wd:Q820477 . '+AT+' OPTIONAL{?item wdt:P1056 ?p . ?p rdfs:label ?v . FILTER(lang(?v)="de")}',
 'uni': '?item wdt:P31/wdt:P279* wd:Q3918 . '+AT+' OPTIONAL{?item wdt:P2196 ?v}',
 'unesco': '?item wdt:P1435 wd:Q9259 . '+AT,
 'airport': '?item wdt:P31/wdt:P279* wd:Q644371 . '+AT,
 'abbey': '?item wdt:P31 wd:Q160742 . '+AT,
 'peak': '?item wdt:P31 wd:Q8502 . '+AT+' ?item wdt:P2044 ?v . FILTER(?v > 3300)',
 'npark': '?item wdt:P31 wd:Q46169 . '+AT,
 'castle': '?item wdt:P31 wd:Q23413 . '+AT+' ?item wdt:P1435 ?h .',
}
for k in (sys.argv[1:] or Q):
    try: q(k,Q[k])
    except Exception as e: print(k,"ERR",e); time.sleep(130)
