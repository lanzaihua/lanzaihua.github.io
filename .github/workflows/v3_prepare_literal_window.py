"""Pure per-job package preparation for separately authorized technical runs.

Preparation is not a grant. Protected publisher and watcher guards must
independently verify the actual runtime, lease, current baseline and evidence.
"""
from v3_verify_dispatch_manifest import parse_exact, rehydrate_exact, require

def phase_manifest(raw,digest,main,baseline,now,operation):
    b=parse_exact(raw,digest,main,baseline)
    require(type(now) is int,"invalid clock")
    if operation=="restore-watch":
        require(b["start"]-7200<=now<=b["start"]-300,"watch package is outside preparation window")
    elif operation=="publish":
        # Deployment still requires original protected arm/open/observer
        # verification. Packing may happen closer to opening than the
        # five-minute fresh inspection, without relaxing either guard.
        require(b["start"]-300<=now<=b["start"]+150,"publisher package is outside bounded window")
    else:
        raise ValueError("only isolated watch/publish packing")
    return b

def prepare(raw,digest,main,baseline,now,operation,source,output):
    b=phase_manifest(raw,digest,main,baseline,now,operation)
    return {**rehydrate_exact(raw,digest,b,source,output),"operation":operation,
            "requiresProtectedLease":True,"requiresOriginalLiveGates":True}
