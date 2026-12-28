"""Adapters to the existing provider-tested read-only helper; no deploy authority."""
import importlib,importlib.util
from pathlib import Path
old=importlib.import_module('pages-provider-base')
s=importlib.util.spec_from_file_location('literal',Path(__file__).resolve().parent.parent/'literal-v5.py')
l=importlib.util.module_from_spec(s);s.loader.exec_module(l)
REPO,REF,BASE,HOME=old.REPO,old.REF,old.BASE,old.HOME
quote,need,api,public,deployments,verify_root_files,deployment_status_run=old.quote,old.need,old.api,old.public,old.deployments,old.verify_root_files,old.deployment_status_run
def baseline_urls(path,batch):
    need(batch.get('scope')=='formal-product-mainland-v4' and batch.get('schemaVersion')==5 and batch.get('pins')==l.PINNED,'wrong V5 baseline scope')
    return old.baseline_urls(path,{'baselineManifest':l.PINNED['baselineManifest']})
def verify_live(operation,batch,**kw):
    need(batch.get('schemaVersion')==5 and l.H64.fullmatch(batch.get('candidateIndexSha','')),'wrong V5 HTML pin')
    return old.verify_live(operation,{'testIndexSha256':batch['candidateIndexSha']},**kw)
