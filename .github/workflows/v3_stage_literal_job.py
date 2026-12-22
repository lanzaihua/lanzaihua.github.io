"""Prepare the exact reviewed manifest in each *ephemeral checkout*.

No Git write, no deployment. Protected jobs still call the existing guards
and the new independent provider receipt bridge before an opening.
"""
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import time
from v3_inspect_dispatch_manifest import literal
from v3_verify_dispatch_manifest import parse_exact,rehydrate_exact,require
from v3_prepare_literal_window import phase_manifest
from v3_restore_literal_baseline import restore_baseline

REPO="lanzaihua/lanzaihua.github.io"
REF="refs/heads/review/notebook-main-acceptance"
REPO_ID="1429997824"
def runtime(e,sha):
    require(e.get("GITHUB_REPOSITORY")==REPO and e.get("GITHUB_REPOSITORY_ID")==REPO_ID and
            e.get("GITHUB_REF")==REF and e.get("GITHUB_EVENT_NAME")=="workflow_dispatch" and
            e.get("GITHUB_RUN_ATTEMPT")=="1" and re.fullmatch(r"[0-9a-f]{40}",sha) and
            e.get("GITHUB_SHA")==sha,"wrong literal job checkout/runtime")

def stage(e,source,out,actual_main,now,phase,checkout_sha):
    runtime(e,checkout_sha)
    raw,digest=literal(e)
    # Nonprotected jobs may only prepare bytes, never grant authority. Their
    # baseline pin is subsequently independently read by the protected gates.
    b=json.loads(raw)
    require(b.get("reviewCommit")==checkout_sha,"literal names a different review commit")
    source=Path(source);out=Path(out)
    target=source/"batch.json"
    require(target.is_file() and not target.is_symlink(),"missing ephemeral checkout manifest")
    if phase in ("watch-package","watch-arm","watch-observer"):
        b=phase_manifest(raw,digest,actual_main,b.get("baselineReceipt"),now,"restore-watch")
        result=rehydrate_exact(raw,digest,b,source,out)
    elif phase in ("publish-package","publish-preflight","publish-deploy"):
        if phase=="publish-package":
            b=phase_manifest(raw,digest,actual_main,b.get("baselineReceipt"),now,"publish")
        else:
            lease=json.loads(e["APPROVED_TIMED_PUBLISH_LEASE"])
            restore=json.loads(e["APPROVED_TIMED_RESTORE_LEASE"])
            require(lease.get("manifestSha256")==restore.get("manifestSha256")==digest and
                    lease.get("commit")==restore.get("commit")==checkout_sha and
                    lease.get("mode")=="timed-dynamic-publish-only" and restore.get("mode")=="timed-dynamic-restore-only",
                    "wrong protected manifest digest")
            b=phase_manifest(raw,digest,actual_main,lease.get("baselineReceipt"),now,"publish")
        result=rehydrate_exact(raw,digest,b,source,out)
    elif phase=="restore-deploy":
        lease=json.loads(e["APPROVED_TIMED_RESTORE_LEASE"])
        require(lease.get("manifestSha256")==digest,"wrong protected restore digest")
        result=restore_baseline(raw,e,lease,actual_main,source,out,now)
    elif phase=="restore-record":
        # Post-restore record is read-only and starts only after the protected
        # restore job succeeded. It may reverify old bytes after expiry.
        b=parse_exact(raw,digest,actual_main,b.get("baselineReceipt"))
        require(type(now) is int and b["end"]<=now<=b["end"]+900,"outside bounded record period")
        result=rehydrate_exact(raw,digest,b,source,out)
    else:
        raise ValueError("unknown literal job phase")
    # Existing guard scripts read this filename. Replace only the runner-local
    # checked-out file after strict verification; no Git commit or network write.
    tmp=source/".literal-manifest.staging"
    with tmp.open("xb") as f:f.write(raw)
    os.replace(tmp,target)
    return result

if __name__=="__main__":
    import importlib
    gate=importlib.import_module("authorize-pages-operation")
    e=os.environ
    source=Path(__file__).parent
    sha=subprocess.check_output(["git","rev-parse","HEAD"],cwd=source,text=True,timeout=5).strip()
    main=gate.api("git/ref/heads/main")["object"]["sha"]
    r=stage(e,source,Path(sys.argv[2]),main,int(time.time()),sys.argv[1],sha)
    print(json.dumps(r,separators=(",",":")))
