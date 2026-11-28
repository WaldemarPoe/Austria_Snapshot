import json, urllib.request, urllib.parse, sys
PRE='PREFIX wd: <http://www.wikidata.org/entity/> PREFIX wdt: <http://www.wikidata.org/prop/direct/> PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#> '
def q(name, body):
    sparql = PRE+'SELECT DISTINCT ?item ?itemLabel ?coord ?v WHERE { '+body+' ?item rdfs:label ?itemLabel . FILTER(LANG(?itemLabel)="de") }'
    req=urllib.request.Request('https://qlever.cs.uni-freiburg.de/api/wikidata?query='+urllib.parse.quote(sparql), headers={'User-Agent':'oesterreich-karte-research/0.1','Accept':'application/sparql-results+json'})
    d=json.load(urllib.request.urlopen(req,timeout=120))['results']['bindings']
    out=[]
    for b in d:
        c=b['coord']['value']; lon,lat=map(float,c[c.find('(')+1:c.find(')')].split())
        out.append(dict(id=b['item']['value'].split('/')[-1], name=b['itemLabel']['value'], lon=lon, lat=lat, v=b.get('v',{}).get('value')))
    json.dump(out,open(name+'.json','w'),ensure_ascii=False); print(name,len(out))
AT='?item wdt:P17 wd:Q40 . ?item wdt:P625 ?coord .'
Q={'hydro':'VALUES ?t {wd:Q15911738 wd:Q2425380 wd:Q1781024 wd:Q1366355} ?item wdt:P31 ?t . '+AT+' OPTIONAL{?item wdt:P2109 ?v}',
   'wind':'?item wdt:P31 wd:Q194356 . '+AT+' OPTIONAL{?item wdt:P2109 ?v}',
   'npark':'?item wdt:P31 wd:Q46169 . '+AT}
for k in sys.argv[1:]:
    try: q(k,Q[k])
    except Exception as e: print(k,'ERR',e)
