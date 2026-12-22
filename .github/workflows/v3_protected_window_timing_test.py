"""Network-free CI checks for timing, not genuine network acceptance."""
import unittest
from unittest.mock import patch
import importlib
import json
import hashlib
from datetime import datetime,timezone
from pathlib import Path
from urllib.parse import unquote
import v3_preparation_timing as timing
import v3_prepare_literal_window as packing
import v3_authorize_timed_pages_publish as publish
import v3_provider_cross_run_gate as provider
import v3_observe_full_window as observer
watch=importlib.import_module('watch-timed-pages-overlay')
S=2_000_000_000
B={'start':S,'end':S+3900,'batch':'a1b2c3d4','qaFullScope':'account-share-trash-ledger-v3','wiringContract':'1'*64,'trashEnabled':True,'shareLedgerEnabled':True,'reviewCommit':'2'*40}
RAW=json.dumps(B,separators=(',',':')).encode();DIGEST=hashlib.sha256(RAW).hexdigest()
def stamp(t):return datetime.fromtimestamp(t,timezone.utc).isoformat()
class Clock:
 def __init__(self,t):self.t=t
 def __call__(self):return self.t
 def sleep(self,s):self.t+=s
class Timing(unittest.TestCase):
 def test_preflight_boundaries(self):
  for t in [S-1200,S-900,S-300,S-180]:self.assertTrue(timing.preflight_time(B,t))
  for t in [S-1201,S-179,S-30,S,S+3900]:self.assertFalse(timing.preflight_time(B,t))
  self.assertTrue(timing.provider_preflight_completed(B,S-180))
  self.assertFalse(timing.provider_preflight_completed(B,S-179.999))
 def test_watch_early_and_legacy(self):
  c=Clock(S-1500);watch.await_arming_slot(B,B['end'],c,c.sleep);self.assertEqual(c(),S-1200)
  watch.validate_window(B,c(),B['end'],arming=False)
  with self.assertRaises(ValueError):watch.await_arming_slot(B,B['end'],Clock(S-1801),lambda x:None)
  legacy={**B,'end':S+900};c=Clock(S-600);watch.await_arming_slot(legacy,legacy['end'],c,c.sleep);self.assertEqual(c(),S-300)
  self.assertFalse(timing.preflight_time(legacy,S-200))
 def test_exact_publisher_lookup_margin(self):
  self.assertIn(stamp(S-1800),unquote(watch.publisher_query(B,'review/notebook-main-acceptance')))
  self.assertIn(stamp(S-900),unquote(watch.publisher_query({**B,'end':S+900},'review/notebook-main-acceptance')))
 def test_packing_boundaries_after_existing_manifest_validation(self):
  with patch.object(packing,'parse_exact',return_value=B):
   self.assertEqual(packing.phase_manifest(RAW,DIGEST,'fixture','fixture',S-900,'publish'),B)
   for t in [S-1201,S+151]:
    with self.assertRaises(ValueError):packing.phase_manifest(RAW,DIGEST,'fixture','fixture',t,'publish')
 def test_observer_not_before_window_only_one_post(self):
  c=Clock(S-1500);checks=[];posts=[]
  def inspect(route):checks.append(c());return {'path':route[0],'method':route[1],'status':204,'verified':True}
  def proof(batch,key,clock):posts.append(clock());return True
  with patch.object(observer,'pinned_site_key',return_value='synthetic-not-real'):
   r=observer.observe(B,b'synthetic, no browser content',inspect,proof,c,c.sleep)
  self.assertTrue(r['verified']);self.assertEqual(len(checks),16);self.assertEqual(posts,[S]);self.assertTrue(all(x>=S for x in checks));self.assertFalse(r['authorizesDeployment'])
 def test_actual_final_pin_never_accepts_late_success(self):
  sha=B['reviewCommit'];rid=12345;wr=12344;ir=12343
  e={'GITHUB_REPOSITORY':'lanzaihua/lanzaihua.github.io','GITHUB_REPOSITORY_ID':'1429997824','GITHUB_REF':'refs/heads/review/notebook-main-acceptance','GITHUB_EVENT_NAME':'workflow_dispatch','GITHUB_RUN_ATTEMPT':'1','GITHUB_SHA':sha,'GITHUB_RUN_ID':str(rid),'GITHUB_RUN_NUMBER':'31','GITHUB_ACTOR':'fixture','GITHUB_TRIGGERING_ACTOR':'fixture'}
  lease={'manifestSha256':DIGEST,'watchRun':wr,'inspectionRun':ir}
  receipt={'manifestSha256':DIGEST,'watchRun':wr,'inspectionRun':ir,'publisherRun':rid,'crossRunPackageBindingVerified':True,'authorizesDeployment':False,'requiresOriginalLiveGates':True}
  names=['Check independent artifact bytes for manifest '+DIGEST,'Verify protected lease pins and independent watch before enabling isolated accounts','Wait for independent observer at immutable opening without publishing']
  def read(path):
   self.assertIn('/jobs?',path)
   return {'total_count':1,'jobs':[{'name':'inspect-protected-lease-before-open','run_id':rid,'status':'completed','conclusion':'success','steps':[{'name':n,'status':'completed','conclusion':'success','completed_at':stamp(S-179.999 if i==1 else S)} for i,n in enumerate(names)]}]}
  with self.assertRaisesRegex(ValueError,'preflight did not complete before safety buffer'):provider.final_pin(RAW,e,lease,receipt,read=read)
 def test_final_open_still_bounded_and_identity_not_relaxed(self):
  e={'GITHUB_RUN_NUMBER':'161','GITHUB_ACTOR':'fixture','GITHUB_SHA':B['reviewCommit'],'GITHUB_TRIGGERING_ACTOR':'fixture','GITHUB_RUN_ID':'42'}
  b={**B,'baselineManifest':'3'*64,'candidateManifest':'4'*64,'testIndexSha256':'5'*64}
  for t in [S-1,S+151,S+3900]:self.assertIn('publish-time',publish.watch_arm_faults(e,{},[],{}, {},b,t))
  for t in [S,S+150]:
   self.assertNotIn('publish-time',publish.watch_arm_faults(e,{},[],{}, {},b,t));self.assertIn('watch-run-pin',publish.watch_arm_faults(e,{},[],{}, {},b,t))
 def test_job_timeout_and_environment_read_only(self):
  y=(Path(__file__).parent/'pages.yml').read_text()
  for name,timeout in [('observe-isolated-account-window',40),('rollback-watch',115),('inspect-protected-lease-before-open',35)]:
   j=y[y.index('\n  '+name+':'):]
   self.assertIn('timeout-minutes: '+str(timeout),j[:1300])
  pre=y.split('\n  inspect-protected-lease-before-open:',1)[1].split('\n  publish-timed-overlay:',1)[0]
  self.assertIn('deployment: false',pre);self.assertNotIn('\n      pages: write',pre);self.assertNotIn('\n      id-token: write',pre);self.assertNotIn('uses: actions/deploy-pages',pre)
if __name__=='__main__':unittest.main(verbosity=2)
