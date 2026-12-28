"""Read-only preparation timing; never grants opening or extends a fixed window."""
FULL_WINDOW_SECONDS=3900
WATCH_ARRIVAL_LEAD=1800
WATCH_ARM_LEAD=1200
PUBLISH_PREFLIGHT_LEAD=1200
PUBLISH_PREFLIGHT_BUFFER=180

def full_window(batch):
    start,end=batch.get("start"),batch.get("end")
    return type(start) is int and type(end) is int and end-start==FULL_WINDOW_SECONDS

def arm_lead(batch):
    return WATCH_ARM_LEAD if full_window(batch) else 300

def arrival_lead(batch):
    return WATCH_ARRIVAL_LEAD if full_window(batch) else 900

def preflight_time(batch,now):
    return full_window(batch) and type(now) is int and batch["start"]-PUBLISH_PREFLIGHT_LEAD<=now<=batch["start"]-PUBLISH_PREFLIGHT_BUFFER

def publish_package_time(batch,now):
    return full_window(batch) and type(now) is int and batch["start"]-PUBLISH_PREFLIGHT_LEAD<=now<=batch["start"]+150

def provider_preflight_completed(batch, completed):
    return full_window(batch) and type(completed) in (int,float) and batch['start']-PUBLISH_PREFLIGHT_LEAD<=completed<=batch['start']-PUBLISH_PREFLIGHT_BUFFER

