"""Local proof proposal; never grants a lease or emits an action.

The future protected publish guard must obtain actual provider GET receipts
and compare *downloaded* artifact bytes with its own independently verified
candidate and rollback trees. A job display name alone is not authorization.
"""
from datetime import datetime
from pathlib import Path, PurePosixPath
import importlib.util
_s=importlib.util.spec_from_file_location('literal',Path(__file__).resolve().parent.parent/'literal-v5.py')
literal=importlib.util.module_from_spec(_s);_s.loader.exec_module(literal)
FIELDS=literal.FIELDS
from v4_preparation_timing import preflight_time
import hashlib
import json
import re
import stat
import tarfile
import zipfile

REPO_ID=1429997824
WORKFLOW=393135586
BRANCH="review/notebook-main-acceptance"
MAX_BYTES=256*1024*1024
MAX_MEMBERS=600
HEX=re.compile(r"[0-9a-f]{64}")
HEX40=re.compile(r"[0-9a-f]{40}")
PIN_FIELDS=tuple(sorted(FIELDS))

def need(value,message):
    if not value:
        raise ValueError(message)

def ts(value):
    need(isinstance(value,str) and re.fullmatch(r"\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})",value),
         "invalid provider timestamp")
    return datetime.fromisoformat(value.replace("Z","+00:00")).timestamp()

def ident(run,run_id,number,sha,actor,status):
    need(type(run_id) is int and run_id>0 and type(number) is int and number>0 and
         run.get("id")==run_id and run.get("run_number")==number and run.get("head_sha")==sha and
         run.get("head_branch")==BRANCH and run.get("workflow_id")==WORKFLOW and
         run.get("event")=="workflow_dispatch" and run.get("run_attempt")==1 and run.get("status")==status and
         run.get("repository",{}).get("id")==REPO_ID and run.get("head_repository",{}).get("id")==REPO_ID and
         run.get("actor",{}).get("login")==actor and run.get("triggering_actor",{}).get("login")==actor,
         "unexpected provider run identity")

def job(rows,run_id,name,status,conclusion):
    jobs=rows.get("jobs")
    need(isinstance(jobs,list) and type(rows.get("total_count")) is int and
         len(jobs)==rows["total_count"] and 0<len(jobs)<=30,"incomplete provider jobs")
    matches=[j for j in jobs if j.get("name")==name]
    need(len(matches)==1,"ambiguous exact job")
    j=matches[0]
    need(j.get("run_id")==run_id and j.get("status")==status and j.get("conclusion")==conclusion,
         "job ownership or outcome mismatch")
    return j

def step(j,name,status,conclusion):
    matches=[s for s in j.get("steps",[]) if s.get("name")==name]
    need(len(matches)==1 and matches[0].get("status")==status and
         matches[0].get("conclusion")==conclusion,"exact step not attested")
    return matches[0]

def verify_watch_closed_step(watch,wstep,seal,wait,digest,batch,inspected,now):
    closure=step(watch,"Verify same-run closed routes for literal "+digest,"completed","success")
    armed=ts(wstep.get("completed_at")); observed=ts(closure.get("completed_at"))
    need(inspected<=armed<=ts(closure.get("started_at"))<=observed<=ts(seal.get("completed_at"))<=ts(wait.get("started_at"))<=now,
         "watch not independently armed with same-run closure")
    need(batch["start"]-1200<=observed<=batch["start"]-180 and observed-armed<=180,
         "same-run closure is stale or outside arm window")

def inventory(root):
    root=Path(root)
    result={}
    for p in root.rglob("*"):
        need(not p.is_symlink(),"unexpected symlink")
        if p.is_file():
            with p.open("rb") as f:
                result[p.relative_to(root).as_posix()]=hashlib.file_digest(f,"sha256").hexdigest()
        else: need(p.is_dir(),"unexpected special file")
    need(0<len(result)<=MAX_MEMBERS,"invalid expected inventory")
    return result

def manifest(files):
    return hashlib.sha256(json.dumps(sorted(files.items()),ensure_ascii=False,separators=(",",":")).encode()).hexdigest()

def archive_files(zip_path):
    """Bounded, non-extracting reader of the official Pages artifact ZIP/TAR."""
    need(Path(zip_path).stat().st_size<=MAX_BYTES,"oversized Pages artifact ZIP")
    with zipfile.ZipFile(zip_path) as z:
        entries=z.infolist()
        need(len(entries)==1 and entries[0].filename=="artifact.tar" and not entries[0].is_dir()
             and 0<entries[0].file_size<=MAX_BYTES and not stat.S_ISLNK(entries[0].external_attr>>16),
             "unexpected ZIP member")
        with z.open(entries[0]) as stream,tarfile.open(fileobj=stream,mode="r|") as tar:
            result={}
            names=set()
            count=total=0
            for member in tar:
                count+=1
                need(count<=MAX_MEMBERS and member.size>=0,"too many or malformed TAR members")
                n=member.name.removeprefix("./")
                if n in (".","") and member.isdir(): continue
                need(n not in names and not n.startswith("/") and
                     all(part not in ("",".","..") for part in n.split("/")) and "\\" not in n and
                     PurePosixPath(n).as_posix()==n,"unsafe or duplicate TAR path")
                names.add(n)
                if member.isdir(): continue
                need(member.isfile() and not member.issparse() and member.size<=MAX_BYTES,
                     "nonregular TAR member")
                total+=member.size
                need(total<=MAX_BYTES,"TAR content exceeds bound")
                f=tar.extractfile(member)
                need(f is not None,"missing TAR member bytes")
                with f: result[n]=hashlib.file_digest(f,"sha256").hexdigest()
            need(result,"empty Pages artifact")
            return result

def check_artifact(rows,run_id,sha,name,zip_path,expected,now,created_after,expiry_after):
    artifacts=rows.get("artifacts")
    need(isinstance(artifacts,list) and type(rows.get("total_count")) is int and
         len(artifacts)==rows["total_count"]==2,"unexpected package artifact inventory")
    need({x.get("name") for x in artifacts}=={"scoped-notebook-preview","scoped-notebook-restore"} and
         len({x.get("id") for x in artifacts})==2,"duplicate or wrong artifact names")
    a=next(x for x in artifacts if x["name"]==name)
    w=a.get("workflow_run",{})
    size=Path(zip_path).stat().st_size
    need(type(a.get("id")) is int and a["id"]>0 and a.get("expired") is False and
         w.get("id")==run_id and w.get("repository_id")==REPO_ID and w.get("head_repository_id")==REPO_ID and
         w.get("head_branch")==BRANCH and w.get("head_sha")==sha and
         type(a.get("size_in_bytes")) is int and a["size_in_bytes"]==size and 0<size<=MAX_BYTES and
         created_after<=ts(a.get("created_at"))<=now and ts(a.get("expires_at"))>expiry_after,
         "artifact provider identity, freshness or size mismatch")
    with Path(zip_path).open("rb") as f:
        digest=hashlib.file_digest(f,"sha256").hexdigest()
    need(a.get("digest")=="sha256:"+digest,"provider ZIP digest mismatch")
    actual=archive_files(zip_path)
    need(actual==expected,"downloaded artifact file inventory differs from exact package")
    return a["id"],digest

def verify_reconstructed_inventory(batch, baseline, candidate):
    # The caller has already strictly parsed the literal against the immutable
    # resourceCount pin. Count the original and test inventories independently;
    # never use an obsolete total from an earlier candidate.
    count=batch["resourceCount"]
    test={k for k in candidate if k.startswith("test/")}
    need(type(count) is int and 0<count<=MAX_MEMBERS and
         len(baseline)==15 and len(candidate)==15+count and len(test)==count and
         not any(k.startswith("test/") for k in baseline) and
         all(candidate.get(k)==v for k,v in baseline.items()) and
         {k for k in candidate if k not in baseline}==test and
         manifest(baseline)==batch["pins"]["baselineManifest"] and manifest(candidate)==batch["candidateManifest"] and
         candidate.get("test/index.html")==batch["candidateIndexSha"],"reconstructed inventories differ")
    return True

def prove(*,batch,raw,sha,actor,now,publish_lease,restore_lease,
          inspect_run,inspect_jobs,watch_run,watch_jobs,watch_artifacts,
          publisher_run,publisher_jobs,publisher_artifacts,watch_restore_zip,
          publisher_preview_zip,baseline_dir,candidate_dir,actual):
    digest=hashlib.sha256(raw).hexdigest()
    need(literal.parse(raw,digest,**actual,now=now,phase="preflight")["validated"] and literal.canon(batch)==raw and actual["actual_review"]==sha and HEX.fullmatch(digest) and HEX40.fullmatch(sha)
         and type(now) is int and re.fullmatch(r"[a-f0-9]{64}",batch["batch"])
         and preflight_time(batch,now),
         "literal or pre-arm time differs")
    wr=publish_lease.get("watchRun"); ir=publish_lease.get("inspectionRun")
    pn=publish_lease.get("publishNumber"); pr=publisher_run.get("id")
    need(all(type(n) is int and n>0 for n in (wr,ir,pn,pr)) and len({wr,ir,pr})==3,
         "must use independent inspection, watcher and publisher")
    for lease,mode in ((publish_lease,"timed-v5-publish-only"),(restore_lease,"timed-v5-restore-only")):
        need(lease.get("mode")==mode and lease.get("manifestSha256")==digest and lease.get("commit")==sha and
             lease.get("actor")==actor and lease.get("watchRun")==wr and lease.get("inspectionRun")==ir and
             lease.get("watchNumber")==pn-1 and lease.get("publishNumber")==pn and
             lease.get("baselineDeployment")==batch["baselineReceipt"]["id"] and
             all(lease.get(k)==batch[k] for k in PIN_FIELDS),"protected lease does not match exact literal pin")
    inum=inspect_run.get("run_number")
    need(type(inum) is int and inum<pn-1,"inspection did not precede watch")
    ident(inspect_run,ir,inum,sha,actor,"completed")
    need(inspect_run.get("conclusion")=="success","inspection did not succeed")
    ij=job(inspect_jobs,ir,"inspect-dispatch-manifest-only","completed","success")
    ist=step(ij,"Verify literal manifest "+digest+" and exact current closed baseline","completed","success")
    inspected=ts(ist.get("completed_at"))
    need(batch["start"]-7200<=inspected<=now,"inspection not fresh")
    ident(watch_run,wr,pn-1,sha,actor,"in_progress")
    ident(publisher_run,pr,pn,sha,actor,"in_progress")
    need(ts(watch_run.get("created_at"))>=inspected and ts(publisher_run.get("created_at"))>=ts(watch_run.get("created_at")),
         "independent run chronology differs")
    watch=job(watch_jobs,wr,"rollback-watch","in_progress",None)
    wstep=step(watch,f"Arm exact timed overlay recovery for Pages {batch['baselineReceipt']['id']} and cutoff {batch['end']}","completed","success")
    seal=step(watch,"Seal armed literal manifest "+digest,"completed","success")
    wait=step(watch,"Wait for owned release to reach terminal state","in_progress",None)
    verify_watch_closed_step(watch,wstep,seal,wait,digest,batch,inspected,now)
    for rows,rid in ((watch_jobs,wr),(publisher_jobs,pr)):
        pack=job(rows,rid,"package","completed","success")
        verify=step(pack,"Verify and rehydrate exact literal manifest "+digest,"completed","success")
        need(inspected<=ts(verify.get("completed_at"))<=now,"package is not the fresh literal")
    baseline=inventory(baseline_dir); candidate=inventory(candidate_dir)
    verify_reconstructed_inventory(batch,baseline,candidate)
    wa=check_artifact(watch_artifacts,wr,sha,"scoped-notebook-restore",watch_restore_zip,baseline,now,inspected,batch["end"]+600)
    pa=check_artifact(publisher_artifacts,pr,sha,"scoped-notebook-preview",publisher_preview_zip,candidate,now,inspected,batch["end"]+600)
    need(wa[0]!=pa[0],"artifact IDs overlap")
    return {"manifestSha256":digest,"inspectionRun":ir,"watchRun":wr,"publisherRun":pr,
            "restoreArtifactId":wa[0],"previewArtifactId":pa[0],
            "restoreZipSha256":wa[1],"previewZipSha256":pa[1],
            "scope":"formal-product-mainland-v4","crossRunPackageBindingVerified":True,"authorizesDeployment":False,
            "requiresOriginalLiveGates":True,"provesMainlandAcceptance":False}

