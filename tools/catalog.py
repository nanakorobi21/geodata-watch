#!/usr/bin/env python3
"""Check local catalog consistency and export the merged metadata. Standard library only."""
import argparse, copy, datetime as dt, json
from pathlib import Path
from urllib.parse import urlparse
DATA=Path(__file__).resolve().parent.parent/'docs'/'data'
KINDS={'new_dataset','new_version','catalog_added','data_update','format_update','access_update','correction','research_publication','research_announcement'}
ACCESS={'public','registration','public_metadata','restricted','unknown'}
def read(p): return json.loads(p.read_text(encoding='utf-8'))
def write(p,v): p.write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
def keyed(xs):
 out={}
 for x in xs:
  assert x['id'] not in out, 'duplicate: '+x['id'];out[x['id']]=x
 return out
def stamp(t):
 v=dt.datetime.fromisoformat(t.replace('Z','+00:00'));assert v.tzinfo is not None,t;return v
def day(d): assert dt.date.fromisoformat(d).isoformat()==d;return d
def url(u):
 p=urlparse(u);assert p.scheme in ('http','https') and p.netloc and not p.username and not p.password,u
def merge(seed,shards):
 result=copy.deepcopy(seed);d=keyed(result['datasets']);e=keyed(result['events']);s=keyed(result['sources']);r=keyed(result['runs'])
 for sh in shards:
  assert sh['schema_version']==1
  for x in sh['datasets']:
   if x['id'] in d: assert x['first_seen_at']==d[x['id']]['first_seen_at'],'first_seen changed'
   d[x['id']]=copy.deepcopy(x)
  for x in sh['events']: assert x['id'] not in e,'duplicate event';e[x['id']]=x
  for x in sh['sources']: s[x['id']]=copy.deepcopy(x)
  for x in sh['runs']:
   assert x['day'].startswith(sh['month']) and x['id'] not in r;r[x['id']]=x
   for sid in x['sources_checked']:
    assert sid in s,'unknown source';s[sid].update(status='checked',last_checked_at=x['observed_at'])
   if stamp(x['observed_at'])>stamp(result['updated_at']):result['updated_at']=x['observed_at']
 result.update(datasets=list(d.values()),events=list(e.values()),sources=list(s.values()),runs=list(r.values()));return result
def validate_ja(a):
 assert all(isinstance(a.get(k),str) and a[k].strip() for k in ('title','coverage','resolution','period','format','caution'))
 assert isinstance(a.get('tags'),list) and a['tags'] and all(isinstance(t,str) and t.strip() for t in a['tags'])
def annotations(c,data):
 p=data/'annotations-ja.json'
 if not p.exists(): return c
 a=read(p);assert a['schema_version']==1
 ds=keyed(c['datasets']);ss=keyed(c['sources'])
 assert set(a['datasets'])<=set(ds) and set(a['sources'])<=set(ss),'unknown annotation ID'
 for i,v in a['datasets'].items():
  validate_ja(v);d=ds[i];d['ja']={**v,**d.get('ja',{})}
 for i,v in a['sources'].items():
  assert isinstance(v,str) and v.strip();ss[i].setdefault('name_ja',v)
 return c
def validate(c):
 assert c['schema_version']==1;epoch=day(c['epoch']);day(c['backfill_end']);stamp(c['updated_at'])
 cs=keyed(c['categories']);ds=keyed(c['datasets']);ss=keyed(c['sources']);es=keyed(c['events']);rs=keyed(c['runs'])
 for s in ss.values():
  assert s['status'] in {'checked','planned'} and all(x in cs for x in s['topics']);url(s['url'])
  if s['status']=='checked':stamp(s['last_checked_at'])
 fields='title publisher provider region spatial_coverage resolution temporal_coverage format license summary_ja use_ja'.split()
 for d in ds.values():
  assert all(isinstance(d.get(k),str) and d[k].strip() for k in fields),d['id']
  assert d['category'] in cs and d['source_id'] in ss and d['access_status'] in ACCESS and d['status'] in {'active','reference','retired','deprecated'}
  assert isinstance(d['tags'],list) and all(isinstance(x,str) for x in d['tags']);url(d['access_url'])
  assert stamp(d['last_verified_at'])>=stamp(d['first_seen_at'])
  if 'ja' in d:validate_ja(d['ja'])
 for e in es.values():
  assert e['dataset_id'] in ds and e['type'] in KINDS
  assert e['mode'] in {'retrospective','live'} and e['date_basis'] in {'official_release','catalog_entry','access_change','official_posting','paper_publication','announcement'}
  assert e.get('evidence_kind','unspecified') in {'unspecified','research_paper','press_release','news','release_notes','catalog','official_statistics','official_research_data'}
  if e['type']=='research_publication': assert e['date_basis']=='paper_publication' and e.get('evidence_kind')=='research_paper'
  if e['type']=='research_announcement': assert e['date_basis']=='announcement'
  for ctx in e.get('context_links',[]):
   assert ctx['label'] and ctx['kind'] in {'news','research_paper','press_release','catalog','release_notes'};url(ctx['url'])
  assert epoch<=day(e['date'])<=stamp(e['observed_at']).date().isoformat()
  assert e['id']==e['dataset_id']+'--'+e['date']+'--'+e['type'];assert e['title'] and e['summary_ja'];url(e['evidence_url'])
 for r in rs.values():
  assert day(r['day'])==stamp(r['observed_at']).date().isoformat()
  assert r['mode'] in {'retrospective','live'} and r['status'] in {'completed','completed_partial','partial','failed'}
  assert all(s in ss for s in r['sources_checked'])
  assert all(isinstance(r[k],int) and r[k]>=0 for k in ('new_datasets','new_events'))
 return dict(datasets=len(ds),events=len(es),sources=len(ss),runs=len(rs))
def make_index(c,months):
 return dict(schema_version=1,months=sorted(months),updated_at=c['updated_at'],datasets=[{k:d[k] for k in ['id','title','publisher','category','identifier','access_url']} for d in sorted(c['datasets'],key=lambda d:d['id'])],event_ids=sorted(e['id'] for e in c['events']),run_ids=sorted(r['id'] for r in c['runs']))
def load(data=DATA):
 seed=read(data/'catalog.json');idx=read(data/'index.json');ms=idx['months']
 assert ms==sorted(set(ms));shards=[]
 for m in ms:
  assert dt.date.fromisoformat(m+'-01')
  sh=read(data/'months'/(m+'.json'));assert sh['month']==m;shards.append(sh)
 c=merge(seed,shards);assert idx==make_index(c,ms),'index mismatch';return annotations(c,data)
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('command',choices=['validate','export','reindex']);p.add_argument('--output',type=Path);p.add_argument('--data-dir',type=Path,default=DATA);a=p.parse_args()
 if a.command=='reindex':
  months=sorted(x.stem for x in (a.data_dir/'months').glob('*.json'))
  c=merge(read(a.data_dir/'catalog.json'),[read(a.data_dir/'months'/f'{m}.json') for m in months]);print(validate(annotations(c,a.data_dir)));write(a.data_dir/'index.json',make_index(c,months))
 else:
  c=load(a.data_dir);print(validate(c))
  if a.command=='export':assert a.output;write(a.output,c)
