"""Strict V4 scope adapter for the already provider-tested GET-only Pages helpers."""
import importlib
from v4_literal import SCOPE,PINS,require
old=importlib.import_module('authorize-pages-operation')
REPO,REF,BASE,HOME=old.REPO,old.REF,old.BASE,old.HOME
quote,need,api,public,deployments,verify_root_files,verify_live,deployment_status_run=old.quote,old.need,old.api,old.public,old.deployments,old.verify_root_files,old.verify_live,old.deployment_status_run
def baseline_urls(path,batch):
    require(batch.get('scope')==SCOPE and batch.get('pins')==PINS,'wrong V4 baseline scope')
    return old.baseline_urls(path,{'baselineManifest':PINS['baselineManifest']})
