"""Closed, reusable frontend template; pure local transformation, no network.

This is not an authorization or a Pages publish path. A template must have
zero-length clocks and no usable wiring contract. A subsequently approved
window binds the same reviewed bytes to an exact new batch and is reverified
by the existing independent package and deployment gates.
"""
import hashlib
import json
import re
from pathlib import Path

ZERO = '0' * 64
MAIN = 'https://lanzaihua.github.io'
PROXY = 'https://qa-main-site-acceptance.four-subject-notebook-accounts.pages.dev'
DBS = {'QA_AUTH': 'fe393d16-9cfa-4cb5-8508-1f14aeaceefa',
       'QA_NOTEBOOK': '5da24a1c-1e5a-431c-a8d6-f048f6512114'}
WIDGET = '0x4AAAAAAGwugM_xU7bd0dLP'
SCOPE = 'account-share-restore-v2'
ADAPTER = re.compile(rb'__NOTEBOOK_CLOUD_MIGRATION__=createPagesCloudAdapter\((\{[^\n]+\})\);')
AI_CLOCK = re.compile(rb'Date\.now\(\)>=(\d+)&&Date\.now\(\)<(\d+);')
HEX64 = re.compile(r'[a-f0-9]{64}')

def sha(data):
    return hashlib.sha256(data).hexdigest()

def packed(value):
    return json.dumps(value, ensure_ascii=False, separators=(',', ':')).encode()

def require(ok, reason):
    if not ok:
        raise ValueError(reason)

def exact_replace(data, old, new):
    require(data.count(old) == 1, 'ambiguous or absent exact field')
    return data.replace(old, new, 1)

def fields(data):
    matches = list(ADAPTER.finditer(data))
    require(len(matches) == 1, 'unique adapter required')
    cfg = json.loads(matches[0][1])
    require(cfg.get('mode') == 'main-lifecycle-acceptance' and
            cfg.get('frontendOrigin') == MAIN and cfg.get('authorizationUrl') == MAIN + '/test/' and
            cfg.get('backendOrigin') == PROXY and cfg.get('qaSiteKey') == WIDGET and
            cfg.get('qaFullScope') == SCOPE and cfg.get('trashEnabled') is True and
            all(cfg.get(k) is True for k in ('enabled','accountFlowsEnabled','registrationEnabled',
                  'rotationEnabled','onboardingEnabled','autosyncEnabled','offlineWorkspaces',
                  'shareHistoryEnabled','restoreEnabled')) and
            cfg.get('attachmentsEnabled') is False and cfg.get('accountDeletionEnabled') is False and
            cfg.get('maxSnapshotBytes') == 524288 and
            not set(cfg) & {'vaultBrokerOrigin','formalSignupCandidate','formalSignupSiteKey',
                            'localSignupFixture','legalConsentManifest','qaRemountScope','inlineRemountEnabled'},
            'not the restricted full-window frontend')
    w = cfg['qaWindow']
    require(set(w) == {'startMs','endMs'} and type(w['startMs']) is int and type(w['endMs']) is int,
            'invalid frontend clock')
    require(isinstance(cfg.get('qaWiringDigest'),str) and HEX64.fullmatch(cfg['qaWiringDigest']),
            'invalid frontend contract')
    clock = list(AI_CLOCK.finditer(data))
    require(len(clock) == 1 and tuple(int(x) for x in clock[0].groups()) == (w['startMs'],w['endMs']),
            'AI fixture clock must match exactly')
    return cfg

def set_fields(data, cfg, start, end, contract):
    old = cfg['qaWindow']
    data = exact_replace(data, b'"qaWindow":'+packed(old),
                         b'"qaWindow":'+packed({'startMs':start,'endMs':end}))
    data = exact_replace(data, b'"qaWiringDigest":'+packed(cfg['qaWiringDigest']),
                         b'"qaWiringDigest":'+packed(contract))
    old_clock = f"Date.now()>={old['startMs']}&&Date.now()<{old['endMs']};".encode()
    data = exact_replace(data, old_clock, f'Date.now()>={start}&&Date.now()<{end};'.encode())
    return data

def close_template(data, batch):
    cfg = fields(data)
    require(sha(data) == batch['testIndexSha256'] and cfg['qaWindow'] == {
        'startMs':batch['start']*1000,'endMs':batch['end']*1000
    } and cfg['qaWiringDigest'] == batch['wiringContract'] and
        cfg['rollout'] == batch['rollout'], 'source does not match reviewed batch')
    return set_fields(data,cfg,0,0,ZERO)

def contract_for(b):
    require(b.get('technicalSmokeOnly') is True and b.get('qaFullScope') == SCOPE and
            b.get('mainOrigin') == MAIN and b.get('proxyOrigin') == PROXY and b.get('qaPath') == '/test/' and
            b.get('trashEnabled') is True and re.fullmatch(r'[a-f0-9]{8}',b.get('batch','')) and
            type(b.get('start')) is int and type(b.get('end')) is int and b['end']-b['start'] == 3900 and
            HEX64.fullmatch(b.get('frontSourceSha256','')) and HEX64.fullmatch(b.get('baselineManifest','')) and
            b['rollout'] == 'main-pages-qa-'+b['frontSourceSha256'][:12], 'invalid new batch scope')
    parts=[MAIN+'/test/',PROXY,'four-subject-notebook-human-check',DBS,b['start']*1000,b['end']*1000,
           b['rollout'],b['batch'],WIDGET]
    routes=['GET /v1/notebook/restore','PUT /v1/notebook/restore','GET /v1/notebook/trash',
            'POST /v1/notebook/trash','POST /v1/notebook/trash/restore','POST /v1/notebook/trash/purge']
    return sha(packed([SCOPE,sha(packed(parts)),b['frontSourceSha256'],b['baselineManifest'],routes]))

def materialize(template, pin, batch, now, *, reconstruct_pinned=False):
    cfg = fields(template)
    require(sha(template) == pin['templateSha256'] and
            cfg['qaWindow'] == {'startMs':0,'endMs':0} and cfg['qaWiringDigest'] == ZERO,
            'only immutable closed template accepted')
    require(batch['frontSourceSha256'] == pin['frontSourceSha256'] and
            batch['baselineManifest'] == pin['baselineManifest'] and
            cfg['rollout'] == batch['rollout'],
            'window must use exact reviewed source and baseline')
    if reconstruct_pinned:
        require(isinstance(batch.get('testIndexSha256'),str) and HEX64.fullmatch(batch['testIndexSha256']),
                'pinned reconstruction requires exact index digest')
    else:
        require(300 <= batch['start']-now <=7200,'new window must be fresh')
    digest = contract_for(batch)
    require(digest == batch['wiringContract'], 'new exact wiring contract required')
    result = set_fields(template,cfg,batch['start']*1000,batch['end']*1000,digest)
    require(set_fields(result,fields(result),0,0,ZERO) == template,
            'materialization changed reviewed non-window bytes')
    if reconstruct_pinned:
        require(sha(result)==batch['testIndexSha256'],'pinned index differs')
    return result
