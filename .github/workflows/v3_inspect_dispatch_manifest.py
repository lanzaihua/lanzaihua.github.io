"""Read-only dispatch: verify literal package and current provider baseline.

No protected environment, secret lease, artifact upload, or deployment path.
The digest is a caller-provided comparison pin, not a deployment authorization.
"""
import base64
import importlib
import json
import os
import re
import time
from pathlib import Path

from v3_manifest_only_quality import REPO, REPO_ID, BRANCH, WORKFLOW_ID, verified_full_quality
from v3_verify_dispatch_manifest import verify_literal

PAGES_WORKFLOW=393135586
REF="refs/heads/"+BRANCH

def require(ok, why):
    if not ok:
        raise ValueError(why)

def literal(env):
    b64=env.get("LITERAL_MANIFEST_B64","")
    digest=env.get("APPROVED_MANIFEST_SHA256","")
    require(isinstance(b64,str) and 0<len(b64)<=5464 and
            isinstance(digest,str) and re.fullmatch(r"[0-9a-f]{64}",digest),
            "missing or invalid literal input")
    data=base64.b64decode(b64,validate=True)
    require(base64.b64encode(data).decode("ascii")==b64,"noncanonical base64")
    return data,digest

def check_context(env,read):
    sha=env.get("GITHUB_SHA","")
    run_id=env.get("GITHUB_RUN_ID","")
    require(env.get("GITHUB_REPOSITORY")==REPO and env.get("GITHUB_REPOSITORY_ID")==str(REPO_ID)
            and env.get("GITHUB_REF")==REF and env.get("GITHUB_EVENT_NAME")=="workflow_dispatch"
            and env.get("GITHUB_RUN_ATTEMPT")=="1" and
            re.fullmatch(r"[0-9a-f]{40}",sha) and re.fullmatch(r"[1-9][0-9]*",run_id),
            "wrong dispatch context")
    current=read("actions/runs/"+run_id)
    require(current.get("id")==int(run_id) and current.get("workflow_id")==PAGES_WORKFLOW
            and current.get("event")=="workflow_dispatch" and current.get("head_sha")==sha
            and current.get("head_branch")==BRANCH and current.get("run_attempt")==1
            and current.get("status")=="in_progress" and current.get("repository",{}).get("id")==REPO_ID
            and current.get("head_repository",{}).get("id")==REPO_ID,
            "wrong actual current run")
    require(read("git/ref/heads/"+BRANCH)["object"]["sha"]==sha,"review branch moved")
    commit=read("git/commits/"+sha)
    require(commit.get("sha")==sha and re.fullmatch(r"[0-9a-f]{40}",commit.get("tree",{}).get("sha","")),
            "missing exact source tree")
    return current,commit["tree"]["sha"]

def check_quality(read,current,tree_sha):
    sha=current["head_sha"]
    q=read(f"actions/workflows/{WORKFLOW_ID}/runs?head_sha={sha}&event=push&per_page=30")
    rows=q.get("workflow_runs")
    require(isinstance(rows,list) and q.get("total_count")==len(rows)==1,"no unique full quality push")
    run=rows[0]
    require(type(run.get("id")) is int and run["id"]>0,"invalid quality run id")
    detail=read("actions/runs/"+str(run["id"]))
    jobs=read("actions/runs/"+str(run["id"])+"/jobs?per_page=30")
    verified_full_quality(detail,jobs,sha,tree_sha)
    require(detail["id"]==run["id"],"wrong quality provider receipt")
    return detail["id"]

def run(env,gate,watcher,queue,source,output):
    raw,digest=literal(env)
    current,tree=check_context(env,gate.api)
    quality=check_quality(gate.api,current,tree)
    queue.no_other_active_actions(gate.api,current)
    main=gate.api("git/ref/heads/main")["object"]["sha"]
    first=gate.deployments()
    require(first.get("pending")==[],"pending Pages deployment")
    pin={k:first[k] for k in ("id","sha","releaseRun")}
    batch=json.loads(raw)
    require(batch.get("reviewCommit")==current["head_sha"],"literal names a different review commit")
    receipt=verify_literal(raw,digest,main,pin,source,output,int(time.time()))
    watcher.verify_batch_baseline(batch,first)
    watcher.require_latest_baseline_receipt(first["id"],first,batch=batch)
    roots=gate.baseline_urls(Path(output)/"baseline",batch)
    gate.verify_live("restore",batch,expected_root=roots)
    queue.no_other_active_actions(gate.api,current)
    require(gate.api("git/ref/heads/main")["object"]["sha"]==main and
            gate.api("git/ref/heads/"+BRANCH)["object"]["sha"]==current["head_sha"] and
            gate.deployments()==first,"branch or live baseline changed")
    require(int(time.time()) < batch["start"]-120,"insufficient time after verification")
    return {**receipt,"run":current["id"],"headSha":current["head_sha"],
            "qualityRun":quality,"liveBaseline":first,"originalFiles":len(roots),
            "aliasesClosed":True,"opensNothing":True}

if __name__=="__main__":
    gate=importlib.import_module("authorize-pages-operation")
    watcher=importlib.import_module("watch-timed-pages-overlay")
    queue=importlib.import_module("active-pages-operations")
    result=run(os.environ,gate,watcher,queue,Path(__file__).parent,
               Path(os.environ["RUNNER_TEMP"])/"notebook-literal-inspection")
    print(json.dumps(result,separators=(",",":")))
