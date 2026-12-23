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
from v4_literal import parse,BASELINE
from v4_materialize import reconstruct
from v4_stage_literal_job import raw_literal,source_paths

PAGES_WORKFLOW=393135586
REF="refs/heads/"+BRANCH

def require(ok, why):
    if not ok:
        raise ValueError(why)

def literal(env):return raw_literal(env)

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
    # V4-specific closed artifact inspection must also have passed on this
    # exact workflow revision, not only the earlier V3 source-quality job.
    v4=read(f"actions/workflows/464148415/runs?head_sha={sha}&event=push&per_page=30")
    vr=v4.get("workflow_runs")
    require(isinstance(vr,list) and len(vr)==v4.get("total_count")==1,"missing exact V4 closed quality run")
    r=vr[0];require(r.get("head_sha")==sha and r.get("head_branch")==BRANCH and r.get("status")=="completed" and r.get("conclusion")=="success" and r.get("run_attempt")==1 and r.get("workflow_id")==464148415,"V4 closed quality did not pass")
    jr=read("actions/runs/"+str(r["id"])+"/jobs?per_page=30")
    matches=[j for j in jr.get("jobs",[]) if j.get("name")=="inspect"]
    require(jr.get("total_count")==len(jr.get("jobs",[])) and len(matches)==1 and matches[0].get("run_id")==r["id"] and matches[0].get("conclusion")=="success" and all(any(x.get("name")==name and x.get("conclusion")=="success" for x in matches[0].get("steps",[])) for name in ("Verify closed V4 candidate and independently pinned old website","Verify V4 timed materialization and fail-closed orchestration","Verify exact closed product regressions and source overlay","Verify exact closed product browser layouts")),"V4 exact closed artifact step missing")
    return {"general":detail["id"],"v4":r["id"]}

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
    parse(raw,digest,current["head_sha"],main,pin,"prepare",int(time.time()))
    receipt=reconstruct(raw,digest,current["head_sha"],main,pin,source_paths(Path(source)),Path(output))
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
    gate=importlib.import_module("v4_pages_live_gate")
    watcher=importlib.import_module("v4_watch_timed_pages_overlay")
    queue=importlib.import_module("active-pages-operations")
    result=run(os.environ,gate,watcher,queue,Path(__file__).parent,
               Path(os.environ["RUNNER_TEMP"])/"notebook-literal-inspection")
    print(json.dumps(result,separators=(",",":")))
