"""Read-only gate proposal for future, separately approved manifest-only quality.

A previous full quality run can transfer *source regression evidence* only if
both complete Git trees agree byte-for-byte (including file modes) outside the
one window-specific manifest. A new exact package verification and live
closed-baseline check are still mandatory. This helper cannot grant permission
to deploy or change the existing workflow; its input must be freshly obtained
from GitHub, not a user-supplied receipt.
"""
import re

REPO_ID=1429997824
REPO="lanzaihua/lanzaihua.github.io"
BRANCH="review/notebook-main-acceptance"
WORKFLOW_ID=412276684
BATCH=".github/workflows/batch.json"
FULL_STEPS=(
 "Verify new closed v3 patch and rollback bytes",
 "Verify protected window timing and unchanged opening boundaries",
 "Unit, data, QA and repo-language gates",
 "Install browser for real interaction tests",
 "Build single-file and static-site artifacts",
 "Verify shortlink injection before artifact comparison",
 "Committed artifacts must match this build",
 "Verify published files match source build",
 "Page weight and split-bank gate",
 "Split bank, IndexedDB cache and deep links",
 "Fresh browser must never overwrite cloud state",
 "Real browser core flows on six viewports",
 "Formula rendering regression",
 "WCAG accessibility regression",
 "Performance regression",
)
HEX=re.compile(r"[0-9a-f]{40}")

def require(ok,reason):
    if not ok: raise ValueError(reason)

def leaf_map(tree, expected_sha):
    require(tree.get("sha")==expected_sha and tree.get("truncated") is False,
            "Git provider tree incomplete or not the pinned tree")
    require(isinstance(tree.get("tree"),list),"missing recursive Git tree")
    all_paths=set(); leaves={}
    for e in tree["tree"]:
        p=e.get("path");kind=e.get("type");mode=e.get("mode");sha=e.get("sha")
        require(isinstance(p,str) and p and not p.startswith("/") and
                not any(s in ("",".","..") for s in p.split("/")) and p not in all_paths and
                isinstance(sha,str) and HEX.fullmatch(sha),"invalid or duplicate Git tree entry")
        all_paths.add(p)
        if kind=="tree":
            require(mode=="040000","invalid directory mode")
            continue
        require((kind=="blob" and mode in ("100644","100755","120000")) or
                (kind=="commit" and mode=="160000"),"unsupported tree entry")
        leaves[p]=(kind,mode,sha)
    require(leaves.get(BATCH, (None,None,None))[:2]==("blob","100644"),"batch manifest must be regular file")
    return leaves

def verified_full_quality(run, jobs, anchor_sha, anchor_tree):
    require(run.get("head_sha")==anchor_sha and run.get("head_commit",{}).get("tree_id")==anchor_tree and
            run.get("head_branch")==BRANCH and run.get("workflow_id")==WORKFLOW_ID and
            run.get("path")==".github/workflows/quality.yml" and run.get("event")=="push" and
            run.get("status")=="completed" and run.get("conclusion")=="success" and
            run.get("repository",{}).get("id")==REPO_ID and run.get("repository",{}).get("full_name")==REPO and
            run.get("head_repository",{}).get("id")==REPO_ID and run.get("run_attempt")==1 and
            type(run.get("id")) is int and run["id"]>0,"not the exact full quality push receipt")
    require(jobs.get("total_count")==len(jobs.get("jobs",[]))==1,"full job receipt missing or paginated")
    job=jobs["jobs"][0]
    require(job.get("name")=="regression" and job.get("run_id")==run["id"] and
            job.get("status")=="completed" and job.get("conclusion")=="success","wrong full regression job")
    steps=job.get("steps")
    require(isinstance(steps,list),"missing steps")
    for name in FULL_STEPS:
        matches=[x for x in steps if x.get("name")==name]
        require(len(matches)==1 and matches[0].get("status")=="completed" and
                matches[0].get("conclusion")=="success","full regression evidence missing: "+name)

def inspect(*,anchor_sha,anchor_tree_sha,anchor_tree,new_sha,new_tree_sha,new_tree,parent_sha,parent_tree_sha,parent_tree,
            new_parents,run,jobs,branch,main_sha,expected_main,now,batch):
    require(branch==BRANCH and main_sha==expected_main and HEX.fullmatch(main_sha) and
            all(isinstance(s,str) and HEX.fullmatch(s) for s in (anchor_sha,anchor_tree_sha,new_sha,new_tree_sha,parent_sha,parent_tree_sha)) and
            new_sha not in (anchor_sha,parent_sha) and new_parents==[parent_sha],"wrong branch, main, or single parent")
    verified_full_quality(run,jobs,anchor_sha,anchor_tree_sha)
    old=leaf_map(anchor_tree,anchor_tree_sha);parent=leaf_map(parent_tree,parent_tree_sha);new=leaf_map(new_tree,new_tree_sha)
    require(set(old)==set(parent)==set(new),"added/removed source files")
    require([p for p in sorted(new) if parent[p]!=new[p]]==[BATCH],"new commit is not manifest-only")
    require(all(old[p]==new[p] for p in new if p!=BATCH),"source differs from actual full regression")
    require(batch.get("mainCommit")==main_sha and batch.get("technicalSmokeOnly") is True and
            re.fullmatch(r"[a-f0-9]{8}",batch.get("batch","")) and
            type(now) is int and type(batch.get("start")) is int and type(batch.get("end")) is int and
            300<=batch["start"]-now<=7200 and batch["end"]-batch["start"]==3900,
            "batch not fresh, isolated and pinned")
    return {"sourceRegressionReusable":True,"fullQualityRun":run["id"],"qualityAnchor":anchor_sha,
            "newCommit":new_sha,"requiresFreshExactPackage":True,"requiresLiveClosedBaseline":True,
            "authorizesDeployment":False,"provesMainlandAcceptance":False}

