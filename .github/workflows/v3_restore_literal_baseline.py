"""Only reconstruct the original baseline under the *protected* restore pin.

This deliberately does NOT rehydrate the expired candidate or rely on the
frontend/proxy/account service still being healthy at the cutoff. It never
authorizes a Pages write; the existing independent watcher, owned-overlay,
actual live surface and restoration guards remain mandatory.
"""
import json
import re
from pathlib import Path
from materialize_frozen_test import load_helper
from v3_verify_dispatch_manifest import parse_exact,sha,require

REPO="lanzaihua/lanzaihua.github.io"
REPO_ID="1429997824"
REF="refs/heads/review/notebook-main-acceptance"
FIELDS=("batch","start","end","mainCommit","baselineReceipt","frontSourceSha256",
        "baselineManifest","candidateManifest","testIndexSha256","wiringContract",
        "baselineArchiveSha256","testArchiveSha256","reviewCommit","shareLedgerEnabled","wiringPins")

def restore_pin(raw,env,lease,actual_main,now):
    require(env.get("GITHUB_REPOSITORY")==REPO and env.get("GITHUB_REPOSITORY_ID")==REPO_ID and
            env.get("GITHUB_REF")==REF and env.get("GITHUB_EVENT_NAME")=="workflow_dispatch" and
            env.get("GITHUB_RUN_ATTEMPT")=="1" and re.fullmatch(r"[0-9a-f]{40}",env.get("GITHUB_SHA","")) and
            re.fullmatch(r"[1-9][0-9]*",env.get("GITHUB_RUN_ID","")) and
            re.fullmatch(r"[1-9][0-9]*",env.get("GITHUB_RUN_NUMBER","")),"wrong protected restore context")
    run=int(env["GITHUB_RUN_ID"]);number=int(env["GITHUB_RUN_NUMBER"])
    require(isinstance(lease,dict) and lease.get("mode")=="timed-dynamic-restore-only" and
            lease.get("commit")==env["GITHUB_SHA"] and lease.get("watchRun")==run and
            lease.get("watchNumber")==number and lease.get("publishNumber")==number+1 and
            isinstance(lease.get("actor"),str) and lease["actor"]==env.get("GITHUB_ACTOR")==env.get("GITHUB_TRIGGERING_ACTOR") and
            type(lease.get("inspectionRun")) is int and lease["inspectionRun"]>0 and lease["inspectionRun"]!=run,
            "wrong protected restore identity")
    require(isinstance(lease.get("manifestSha256"),str),"restore lease missing raw manifest digest")
    b=parse_exact(raw,lease["manifestSha256"],actual_main,lease.get("baselineReceipt"))
    require(b["reviewCommit"]==env["GITHUB_SHA"] and all(lease.get(k)==b[k] for k in FIELDS) and
            lease.get("baselineDeployment")==b["baselineReceipt"]["id"],"restore lease differs from full batch pin")
    require(type(now) is int and b["end"]<=now<=b["end"]+600,"outside bounded restoration period")
    return b

def restore_baseline(raw,env,lease,actual_main,source,output,now):
    b=restore_pin(raw,env,lease,actual_main,now)
    source=Path(source);output=Path(output)
    require(not output.exists(),"restore output must be new")
    paths={k:source/k for k in ("template-pin.json","rollback-pages.tar.gz","verify-package-source.py")}
    require(all(p.is_file() and not p.is_symlink() for p in paths.values()),"missing pinned rollback source")
    template=json.loads(paths["template-pin.json"].read_text())
    require(template.get("authorizesDeployment") is False and template.get("closedClocks") is True and
            template.get("baselineManifest")==b["baselineManifest"] and
            template.get("baselineArchiveSha256")==b["baselineArchiveSha256"],"immutable rollback pin mismatch")
    helper=load_helper(paths["verify-package-source.py"])
    helper.EXPECTED={"rollback-pages.tar.gz":b["baselineArchiveSha256"]}
    output.mkdir()
    dest=output/"baseline";dest.mkdir()
    helper.unpack(paths["rollback-pages.tar.gz"],dest,False)
    files=helper.files(dest)
    require(len(files)==15 and files.get("index.html")==helper.HOME and
            helper.manifest(files)==b["baselineManifest"] and not any(p.startswith("test/") for p in files),
            "original rollback file inventory differs")
    return {"batch":b["batch"],"manifestSha256":sha(raw),"originalFiles":len(files),
            "candidateReconstructed":False,"authorizesDeployment":False,"requiresOriginalLiveGates":True,
            "provesMainlandAcceptance":False}
