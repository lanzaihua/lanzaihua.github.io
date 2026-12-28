"""Future protected preflight GET-only bridge; no deploy action or token writes.

All API paths are constructed from exact numeric IDs and fixed repository.
The job must run inside the already separately approved protected environment.
"""
import json
import os
from pathlib import Path
import re
import selectors
import subprocess
import tempfile
import time
import importlib
proof_module=importlib.import_module('cross-run-v5')
MAX_BYTES,prove,need,job,step,inventory,check_artifact,ts=(getattr(proof_module,k) for k in ('MAX_BYTES','prove','need','job','step','inventory','check_artifact','ts'))
closed=importlib.import_module('closed-provider-v5')
readers=importlib.import_module('runner-readers-v5')
l=closed.l
from v4_preparation_timing import provider_preflight_completed

REPO="lanzaihua/lanzaihua.github.io"
REF="refs/heads/review/notebook-main-acceptance"
REPO_ID="1429997824"

def gh_get(path):
    return json.loads(subprocess.check_output(["gh","api","--method","GET","repos/"+REPO+"/"+path],timeout=15))

def num(value):
    need(type(value) is int and value>0,"invalid provider ID")
    return str(value)

def download_zip(artifact_id,dest,expected_size,*,timeout=45):
    need(type(expected_size) is int and 0<expected_size<=MAX_BYTES,"invalid download bound")
    endpoint="repos/"+REPO+"/actions/artifacts/"+num(artifact_id)+"/zip"
    deadline=time.monotonic()+timeout
    with dest.open("xb") as f,subprocess.Popen(
            ["gh","api","--method","GET",endpoint],stdout=subprocess.PIPE,stderr=subprocess.DEVNULL) as proc:
        length=0
        try:
            with selectors.DefaultSelector() as sel:
                sel.register(proc.stdout,selectors.EVENT_READ)
                while True:
                    remaining=deadline-time.monotonic()
                    need(remaining>0 and sel.select(remaining),"artifact GET timed out")
                    data=os.read(proc.stdout.fileno(),65536)
                    if not data:break
                    length+=len(data)
                    need(length<=expected_size,"artifact larger than provider declaration")
                    f.write(data)
            need(proc.wait(timeout=max(0.1,deadline-time.monotonic()))==0 and length==expected_size,
                 "artifact GET failed or incomplete")
        finally:
            if proc.poll() is None:
                proc.kill();proc.wait()

def scoped_artifact(rows,name):
    a=rows.get("artifacts")
    need(isinstance(a,list) and type(rows.get("total_count")) is int and
         len(a)==rows["total_count"]==2 and {x.get("name") for x in a}=={
             "scoped-notebook-preview","scoped-notebook-restore"},"invalid artifact inventory")
    r=next(x for x in a if x["name"]==name)
    num(r.get("id"))
    need(type(r.get("size_in_bytes")) is int and 0<r["size_in_bytes"]<=MAX_BYTES and
         r.get("expired") is False and re.fullmatch(r"sha256:[a-f0-9]{64}",r.get("digest","")),
         "invalid artifact metadata")
    return r

def runtime(env):
    require=(env.get("GITHUB_REPOSITORY")==REPO and env.get("GITHUB_REPOSITORY_ID")==REPO_ID and
             env.get("GITHUB_REF")==REF and env.get("GITHUB_EVENT_NAME")=="workflow_dispatch" and
             env.get("GITHUB_RUN_ATTEMPT")=="1" and
             re.fullmatch(r"[0-9a-f]{40}",env.get("GITHUB_SHA","")) and
             re.fullmatch(r"[1-9][0-9]*",env.get("GITHUB_RUN_ID","")) and
             re.fullmatch(r"[1-9][0-9]*",env.get("GITHUB_RUN_NUMBER","")) and
             env.get("GITHUB_ACTOR")==env.get("GITHUB_TRIGGERING_ACTOR"))
    need(require,"wrong protected publisher runtime")
    return int(env["GITHUB_RUN_ID"])

def verify_provider(raw,env,lease,restore,bdir,cdir,*,read=gh_get,download=download_zip,clock=time.time,cf=None):
    run=runtime(env)
    watch=lease.get("watchRun");inspection=lease.get("inspectionRun")
    need(all(type(x) is int and x>0 for x in (watch,inspection)) and len({run,watch,inspection})==3,
         "nonindependent protected run IDs")
    sha=env["GITHUB_SHA"]
    b=json.loads(raw)
    need(callable(cf),'independent provider reader absent')
    actual=closed.closed_actual(read,cf,sha,b['closedPreview'])
    need(read("git/ref/heads/"+REF.removeprefix("refs/heads/"))["object"]["sha"]==sha and
         read("git/ref/heads/main")["object"]["sha"]==b["mainCommit"],"source branch moved")
    def runrow(i):return read("actions/runs/"+num(i))
    def jobs(i):return read("actions/runs/"+num(i)+"/jobs?per_page=30")
    def artifacts(i):return read("actions/runs/"+num(i)+"/artifacts?per_page=30")
    wr1=artifacts(watch);pr1=artifacts(run)
    wa=scoped_artifact(wr1,"scoped-notebook-restore")
    pa=scoped_artifact(pr1,"scoped-notebook-preview")
    with tempfile.TemporaryDirectory() as t:
        wz=Path(t)/"independent-restore.zip";pz=Path(t)/"own-preview.zip"
        download(wa["id"],wz,wa["size_in_bytes"])
        download(pa["id"],pz,pa["size_in_bytes"])
        # Fresh receipts after download, never stale pre-download state alone.
        wr2=artifacts(watch);pr2=artifacts(run)
        need(wr1==wr2 and pr1==pr2,"artifact metadata changed during read")
        prow=runrow(run)
        need(prow.get("run_number")==int(env["GITHUB_RUN_NUMBER"]),"current publisher number differs")
        out=prove(batch=b,raw=raw,sha=sha,actor=env["GITHUB_ACTOR"],now=int(clock()),
                  publish_lease=lease,restore_lease=restore,inspect_run=runrow(inspection),
                  inspect_jobs=jobs(inspection),watch_run=runrow(watch),watch_jobs=jobs(watch),
                  watch_artifacts=wr2,publisher_run=prow,publisher_jobs=jobs(run),
                  publisher_artifacts=pr2,watch_restore_zip=wz,publisher_preview_zip=pz,
                  baseline_dir=bdir,candidate_dir=cdir,actual=actual)
    need(read("git/ref/heads/"+REF.removeprefix("refs/heads/"))["object"]["sha"]==sha and
         read("git/ref/heads/main")["object"]["sha"]==b["mainCommit"] and
         artifacts(watch)==wr2 and artifacts(run)==pr2 and closed.closed_actual(read,cf,sha,b['closedPreview'])==actual,"source or artifact drift after proof")
    return out


def final_pin(raw,env,lease,proof,*,read=gh_get):
    import hashlib
    rid=runtime(env);digest=hashlib.sha256(raw).hexdigest()
    FIELDS=l.FIELDS
    b=l.validate_shape(raw,digest,actual_review=env['GITHUB_SHA'],actual_main=read('git/ref/heads/main')['object']['sha'],now=int(time.time()),phase='verify')
    need(lease.get("mode")=="timed-v5-publish-only" and all(lease.get(k)==b[k] for k in FIELDS) and read("git/ref/heads/"+REF.removeprefix("refs/heads/"))["object"]["sha"]==b["reviewCommit"],"protected lease or branch drift")
    need(isinstance(proof,dict) and proof.get("manifestSha256")==lease.get("manifestSha256")==digest and
         proof.get("publisherRun")==rid and proof.get("watchRun")==lease.get("watchRun") and
         proof.get("inspectionRun")==lease.get("inspectionRun") and proof.get("scope")=="formal-product-mainland-v4" and proof.get("crossRunPackageBindingVerified") is True and
         proof.get("authorizesDeployment") is False and proof.get("requiresOriginalLiveGates") is True,
         "missing exact protected preflight package receipt")
    jobs=read("actions/runs/"+num(rid)+"/jobs?per_page=30")
    j=job(jobs,rid,"inspect-protected-lease-before-open","completed","success")
    step(j,"Check independent artifact bytes for manifest "+digest,"completed","success")
    protected=step(j,"Verify protected lease pins and independent watch before enabling isolated accounts","completed","success")
    need(provider_preflight_completed(b,ts(protected.get("completed_at"))),"protected preflight did not complete before safety buffer")
    step(j,"Wait for independent observer at immutable opening without publishing","completed","success")
    for run,name,prefix in ((rid,"scoped-notebook-preview","preview"),(lease["watchRun"],"scoped-notebook-restore","restore")):
        a=scoped_artifact(read("actions/runs/"+num(run)+"/artifacts?per_page=30"),name)
        w=a.get("workflow_run",{})
        need(a["id"]==proof.get(prefix+"ArtifactId") and a["digest"]=="sha256:"+proof.get(prefix+"ZipSha256","") and
             w.get("id")==run and w.get("repository_id")==int(REPO_ID) and
             w.get("head_repository_id")==int(REPO_ID) and w.get("head_branch")==REF.removeprefix("refs/heads/") and
             w.get("head_sha")==env["GITHUB_SHA"],"artifact changed after protected preflight")
    return {"sameProtectedPreflight":True,"authorizesDeployment":False}

def restore_artifact_pin(raw,env,lease,baseline,*,read=gh_get,download=download_zip,clock=time.time):
    rid=runtime(env); now=int(clock()); main=read('git/ref/heads/main')['object']['sha']
    digest=l.sha(raw)
    b=l.validate_shape(raw,digest,actual_review=env['GITHUB_SHA'],actual_main=main,now=now,phase='restore')
    need(lease.get('mode')=='timed-v5-restore-only' and lease.get('manifestSha256')==digest and lease.get('watchRun')==rid and lease.get('commit')==env['GITHUB_SHA'] and all(lease.get(k)==b[k] for k in l.FIELDS),'wrong restore lease')
    run=read("actions/runs/"+num(rid))
    need(run.get("id")==rid and run.get("head_sha")==env["GITHUB_SHA"] and run.get("status")=="in_progress",
         "wrong actual restore run")
    query="actions/runs/"+num(rid)+"/artifacts?per_page=30"
    before=read(query);a=scoped_artifact(before,"scoped-notebook-restore")
    with tempfile.TemporaryDirectory() as t:
        z=Path(t)/"own-restore.zip";download(a["id"],z,a["size_in_bytes"])
        need(read(query)==before,"restore artifact drift during download")
        checked=check_artifact(before,rid,env["GITHUB_SHA"],"scoped-notebook-restore",
                  z,inventory(baseline),int(clock()),ts(run["created_at"]),b["end"]+600)
    need(read(query)==before,"restore artifact drift after verification")
    return {"restoreArtifactId":checked[0],"restoreZipSha256":checked[1],"authorizesDeployment":False}

if __name__=="__main__":
    e=os.environ
    # This is the raw literal preserved in the job's private runner workspace;
    # the protected secrets, not its filename or a caller-supplied bool, pin it.
    raw=Path(e["VERIFIED_LITERAL_MANIFEST"]).read_bytes()
    import sys
    if sys.argv[1:]==["restore"]:
        result=restore_artifact_pin(raw,e,json.loads(e["APPROVED_TIMED_RESTORE_LEASE"]),Path(e["VERIFIED_BASELINE_DIR"]))
    else:
        lease=json.loads(e["APPROVED_TIMED_PUBLISH_LEASE"])
        if sys.argv[1:]==["final-pin"]:
            result=final_pin(raw,e,lease,json.loads(e["VERIFIED_CROSS_RUN_RECEIPT"]))
        else:
            need(sys.argv[1:]==[],"unknown provider verification mode")
            restore=json.loads(e["APPROVED_TIMED_RESTORE_LEASE"])
            cf,_=readers.cloud_reader(e['NOTEBOOK_QA_READ_ONLY_TOKEN'])
            result=verify_provider(raw,e,lease,restore,Path(e['VERIFIED_BASELINE_DIR']),Path(e['VERIFIED_CANDIDATE_DIR']),cf=cf)
            with open(e["GITHUB_OUTPUT"],"a") as f:
                f.write("receipt="+json.dumps(result,separators=(",",":"))+"\n")
    print(json.dumps(result,separators=(",",":")))

