"""Local proof of read-only package reconstruction without another Git write.

The future dispatch's literal input is data, never a shell interpolation or
a source file change. A separately checked immutable SHA and exact provider
baseline are mandatory. This is only package inspection; it cannot enable
accounts, grant permissions or authorize any Pages deployment.
"""
import argparse
import hashlib
import json
import re
import shutil
import tempfile
import time
from pathlib import Path
from verify_frozen_batch_package import run

FIELDS={
 "technicalSmokeOnly","mainCommit","batch","start","end","mainOrigin","qaPath",
 "proxyOrigin","rollout","qaFullScope","baselineReceipt","frontSourceSha256",
 "baselineArchiveSha256","baselineManifest","accountNameDigests","trashEnabled",
 "closedFailedPublisher","wiringContract","testArchiveSha256","testIndexSha256","candidateManifest"
}
SOURCE_FILES=("template-pin.json","frozen-test-template.tar.gz","rollback-pages.tar.gz","verify-package-source.py")
HEX64=re.compile(r"[a-f0-9]{64}")
HEX40=re.compile(r"[a-f0-9]{40}")

def require(ok,message):
    if not ok:raise ValueError(message)

def sha(data):
    return hashlib.sha256(data).hexdigest()

def no_duplicates(pairs):
    d={}
    for k,v in pairs:
        require(k not in d,"duplicate JSON key")
        d[k]=v
    return d

def parse_exact(raw,expected_sha,expected_main,baseline_receipt):
    require(isinstance(raw,bytes) and 0<len(raw)<=4096 and HEX64.fullmatch(expected_sha) and
            sha(raw)==expected_sha,"literal manifest digest or size mismatch")
    def invalid(_):raise ValueError("non-JSON number")
    b=json.loads(raw.decode('utf-8'),object_pairs_hook=no_duplicates,parse_constant=invalid)
    require(isinstance(b,dict) and set(b)==FIELDS,"unexpected manifest fields")
    require(b.get("technicalSmokeOnly") is True and b.get("trashEnabled") is True and
            b.get("qaFullScope")=="account-share-restore-v2" and
            b.get("mainCommit")==expected_main and HEX40.fullmatch(expected_main) and
            b.get("baselineReceipt")==baseline_receipt and isinstance(baseline_receipt,dict) and
            set(baseline_receipt)=={"id","sha","releaseRun"} and HEX40.fullmatch(baseline_receipt["sha"]) and
            type(baseline_receipt["id"]) is int and baseline_receipt["id"]>0 and
            type(baseline_receipt["releaseRun"]) is int and baseline_receipt["releaseRun"]>0,
            "wrong approved main or restored baseline")
    require(isinstance(b.get("batch"),str) and re.fullmatch(r"[a-f0-9]{8}",b["batch"]) and
            type(b["start"]) is int and type(b["end"]) is int and
            b["start"]>0 and b["end"]-b["start"]==3900,
            "invalid technical window")
    names=sorted(sha(("qa-smoke-"+b["batch"]+"-"+x).encode()) for x in ("a","b"))
    require(isinstance(b["accountNameDigests"],list) and all(isinstance(x,str) for x in b["accountNameDigests"]) and
            sorted(b["accountNameDigests"])==names,"wrong synthetic account scope")
    for k in ("frontSourceSha256","baselineArchiveSha256","baselineManifest","wiringContract",
              "testArchiveSha256","testIndexSha256","candidateManifest"):
        require(isinstance(b[k],str) and HEX64.fullmatch(b[k]),"invalid digest")
    return b

def parse(raw,expected_sha,expected_main,baseline_receipt,now):
    b=parse_exact(raw,expected_sha,expected_main,baseline_receipt)
    require(type(now) is int and 300<=b["start"]-now<=7200,"new technical window is stale")
    return b

def verify_literal(raw,expected_sha,expected_main,baseline_receipt,source,output,now):
    b=parse(raw,expected_sha,expected_main,baseline_receipt,now)
    return rehydrate_exact(raw,expected_sha,b,source,output)

def rehydrate_exact(raw,expected_sha,b,source,output):
    # Call only after context-specific parse/clock/lease checks. Rehydration
    # itself cannot authorize use of the reconstructed overlay.
    require(sha(raw)==expected_sha and json.loads(raw)==b,"literal changed before reconstruction")
    source=Path(source)
    require(not Path(output).exists(),"output must be new")
    with tempfile.TemporaryDirectory() as d:
        stage=Path(d)
        for f in SOURCE_FILES:
            p=source/f
            require(p.is_file() and not p.is_symlink(),"missing pinned source")
            shutil.copyfile(p,stage/f)
        (stage/"batch.json").write_bytes(raw)
        run(stage,Path(output))
    root=Path(output)
    baseline_count=sum(p.is_file() for p in (root/"baseline").rglob("*"))
    test_count=sum(p.is_file() for p in (root/"candidate"/"test").rglob("*"))
    require(baseline_count==15 and test_count==221,"unexpected verified file inventory")
    return {"batch":b["batch"],"literalManifestSha256":expected_sha,
            "baselineFiles":baseline_count,"templateFiles":test_count,"authorizesDeployment":False,
            "requiresLiveClosedBaseline":True,"provesMainlandAcceptance":False}

if __name__=="__main__":
    p=argparse.ArgumentParser()
    p.add_argument("manifest",type=Path);p.add_argument("sha");p.add_argument("main")
    p.add_argument("baseline_receipt",type=Path);p.add_argument("source",type=Path);p.add_argument("output",type=Path)
    a=p.parse_args()
    print(json.dumps(verify_literal(a.manifest.read_bytes(),a.sha,a.main,
        json.loads(a.baseline_receipt.read_text()),a.source,a.output,int(time.time())),separators=(',',':')))
