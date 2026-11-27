import importlib.util,json,unittest
from pathlib import Path
p=Path(__file__).resolve().parents[1]/'tools'/'catalog.py'
spec=importlib.util.spec_from_file_location('catalog',p)
cat=importlib.util.module_from_spec(spec);spec.loader.exec_module(cat)
class CatalogTest(unittest.TestCase):
 def test_catalog(self):
  c=cat.load();r=cat.validate(c)
  self.assertGreaterEqual(r['datasets'],27);self.assertGreaterEqual(r['events'],28)
  self.assertEqual(len(c['categories']),15)
 def test_expansion(self):
  c=cat.load()
  self.assertEqual(c['epoch'],'2026-01-01')
  rs=next(r for r in c['runs'] if r['id']=='backfill-2026-11-27-sept-expansion')
  self.assertEqual(rs['new_datasets'],35)
  self.assertEqual(rs['new_events'],41)
  self.assertEqual(rs['mode'],'retrospective')
  ev=[e for e in c['events'] if e['type']=='research_publication']
  self.assertGreaterEqual(len(ev),15)
  self.assertTrue(all(e['date_basis']=='paper_publication' and e['evidence_kind']=='research_paper' for e in ev))
  self.assertTrue(any(e.get('context_links') for e in c['events']))
  self.assertEqual({d['category'] for d in c['datasets']},{x['id'] for x in c['categories']})
 def test_january_and_japanese(self):
  c=cat.load();rs=next(r for r in c['runs'] if r['id']=='backfill-2026-11-27-jan-aug')
  self.assertEqual((rs['new_datasets'],rs['new_events']),(65,76))
  self.assertGreaterEqual(len(c['datasets']),140)
  self.assertGreaterEqual(len(c['events']),162)
  for d in c['datasets']: cat.validate_ja(d['ja'])
  self.assertTrue(all(any(e['date'].startswith('2026-%02d'%m) for e in c['events']) for m in range(1,9)))
 def test_duplicate_event(self):
  c=cat.read(cat.DATA/'catalog.json')
  sh={'schema_version':1,'month':'2026-11','datasets':[],'sources':[],'runs':[],'events':[c['events'][0]]}
  with self.assertRaises(AssertionError):cat.merge(c,[sh])
 def test_first_seen_immutable(self):
  c=cat.read(cat.DATA/'catalog.json');d=dict(c['datasets'][0],first_seen_at='2026-11-27T00:00+09:00')
  sh={'schema_version':1,'month':'2026-11','datasets':[d],'sources':[],'runs':[],'events':[]}
  with self.assertRaises(AssertionError):cat.merge(c,[sh])
if __name__=='__main__':unittest.main()
