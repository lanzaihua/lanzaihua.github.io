'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const read = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('shortlink frontend keeps local-first data and explicit cloud consent', () => {
  const src = read('src/js/06-shortlink.js');
  assert.match(src, /sanke-shortlink-v1/);
  assert.match(src, /SHORTLINK_STORE = 'shares'/);
  assert.match(src, /shortlinkDbPut/);
  assert.match(src, /indexedDB\.open\(SHORTLINK_DB/);
  assert.doesNotMatch(src, /localStorage\.setItem|localStorage\.getItem/, 'owner tokens must not be stored in localStorage');
  assert.match(src, /生成短链接需要将本次分享内容上传至 Cloudflare 云端存储/);
  assert.match(src, /id="shortlinkCloudConsent"/);
  assert.match(src, /shortlinkCreate\(s\.token/);
  assert.match(src, /SHORTLINK_MAX_BYTES = 256 \* 1024/);
  assert.match(src, /tokenBytes/);
  assert.match(src, /tooLarge/);
  assert.match(src, /#\/s\//);
  assert.match(src, /shortlinkRevoke\(rec\.code, rec\.ownerToken\)/);
  assert.match(src, /shortlinkDbDelete/);
  assert.match(src, /shareValidatePayload\(raw, raw\.kind\)/);
  assert.match(src, /shortlinkRefreshStatuses/);
  assert.match(src, /shortlinkDbPromise\.catch/);
  assert.match(src, /function shortlinkSafeUrl/);
  assert.match(src, /shortlinkSafeUrl\(rec\.shortUrl, rec\.code\)/);
  assert.ok(src.includes('/^https?:\\/\\//i'), 'shortlinkSafeUrl must allow only http(s)');
});

test('share title renders only explicit math and escapes the other text', () => {
  const src = read('src/js/05-share.js');
  const start = src.indexOf('function shareTitleHtml');
  const end = src.indexOf('\nfunction viewShare', start);
  assert.ok(start > 0 && end > start, 'shareTitleHtml must exist before viewShare');
  const vm = require('node:vm');
  const context = {
    esc: value => String(value).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch])),
    renderMath: tex => '<math>' + tex + '</math>'
  };
  vm.runInNewContext(src.slice(start, end) + '\nthis.__shareTitleHtml = shareTitleHtml;', context);
  const html = context.__shareTitleHtml('E-010 · $U=\\sqrt{x}+3M$ 与 $x=\\frac{1}{36p^2}$。');
  assert.match(html, /^E-010 · /);
  assert.match(html, /<span class="math-inline-scroll"><math>U=\\sqrt\{x\}\+3M<\/math><\/span>/);
  assert.match(html, /<math>x=\\frac\{1\}\{36p\^2\}<\/math>/);
  assert.doesNotMatch(html, /\$/);
  assert.equal(context.__shareTitleHtml('A & B < 2'), 'A &amp; B &lt; 2');
  assert.equal(context.__shareTitleHtml('未闭合 $x+1'), '未闭合 $x+1');
});

test('shortlink expiry timestamps accept legacy milliseconds without misreading them', () => {
  const src = read('src/js/06-shortlink.js');
  const start = src.indexOf('function shortlinkEpochSeconds');
  const end = src.indexOf('\nfunction shortlinkDate', start);
  assert.ok(start > 0 && end > start, 'shortlinkEpochSeconds must exist');
  const vm = require('node:vm');
  const context = {};
  vm.runInNewContext(src.slice(start, end) + '\nthis.__toSeconds = shortlinkEpochSeconds;', context);
  assert.equal(context.__toSeconds(1795919471), 1795919471);
  assert.equal(context.__toSeconds(1795919471000), 1795919471);
  assert.equal(context.__toSeconds('1795919471000'), 1795919471);
  assert.equal(context.__toSeconds(0), null);
  assert.equal(context.__toSeconds(null), null);
});

test('status refresh rechecks cached expired links and never turns errors into expiry', () => {
  const src = read('src/js/06-shortlink.js');
  const start = src.indexOf('async function shortlinkRefreshStatuses');
  const end = src.indexOf('\nfunction ', start + 10);
  assert.ok(start > 0 && end > start, 'shortlinkRefreshStatuses must exist');
  const block = src.slice(start, end);
  assert.match(block, /rec\.status === 'revoked'\) continue/, 'only revoked links are terminal');
  assert.doesNotMatch(block, /rec\.status !== 'active' && rec\.status !== 'not_found'/, 'cached expired links must be rechecked');
  const catches = block.match(/catch \(e\) \{[^}]*\}/g) || [];
  assert.ok(catches.length >= 1, 'offline errors must be caught');
  for (const item of catches) assert.doesNotMatch(item, /rec\.status\s*=/, 'a network error must not mark a link expired');
});

test('shortlink expiry offers presets plus validated custom duration', () => {
  const src = read('src/js/06-shortlink.js');
  for (const seconds of ['10', '30', '60', '300', '600', '1800', '3600', '21600', '43200', '86400', '259200', '432000', '604800', '1209600', '2592000', '7776000', '15552000', '31536000', '94608000']) {
    assert.ok(src.includes("value: '" + seconds + "'"), 'missing expiry preset ' + seconds);
  }
  assert.match(src, /value: '', label: '永久'/);
  assert.match(src, /value: 'custom', label: '自定义'/);
  assert.match(src, /id="shortlinkExpiryAmount"/);
  assert.match(src, /id="shortlinkExpiryUnit"/);
  assert.match(src, /id="shortlinkExpiryHint"/);
  assert.match(src, /SHORTLINK_EXPIRY_MIN = 10/);
  assert.match(src, /SHORTLINK_EXPIRY_MAX = 3 \* 365 \* 24 \* 60 \* 60/);
  assert.match(src, /有效期需在 10 秒到 3 年之间/);
  assert.match(src, /label: '10 秒'/);
  assert.match(src, /label: '30 秒'/);
  assert.match(src, /label: '1 分钟'/);
  assert.match(src, /label: '5 分钟'/);
  assert.match(src, /shortlinkPreciseDate/);
  assert.match(src, /shortlinkTurnstileHost === host/);
  assert.match(src, /btn\.disabled = true; btn\.textContent = '正在生成…'/);
});

test('worker allows the same ten-second minimum and three-year maximum as the UI', () => {
  const app = read('infrastructure/shortlink-worker/src/app.js');
  assert.match(app, /MIN_EXPIRES_SECONDS = 10/);
  assert.match(app, /MAX_EXPIRES_SECONDS = 3 \* 365 \* 24 \* 60 \* 60/);
  assert.match(app, /expiresInSeconds < MIN_EXPIRES_SECONDS/);
});

test('share-home button returns to the notebook overview or my shares instead of leaving the share view active', () => {
  const init = read('src/js/90-init.js');
  assert.match(init, /case 'share-go-home': \{[\s\S]*?shareReturnTarget\(\)[\s\S]*?setHash\(shareBack\);\s*parseHash\(\);\s*render\(\);/, 'share-home must honour the my-shares return route and render immediately');
  assert.match(init, /if \(!parts\.length\) \{\s*state\.activeView = 'overview';/, 'root hash must leave the share view');
  const shorts = read('src/js/06-shortlink.js');
  assert.match(shorts, /sessionStorage\.setItem\(SHARE_RETURN_KEY, '#\/shares'\)/);
  assert.match(shorts, /function shareClearReturn/);
  const share = read('src/js/05-share.js');
  assert.match(share, /function shareHomeLabel/);
});

test('my shares records long links alongside short links with filters and a return path', () => {
  const src = read('src/js/06-shortlink.js');
  assert.match(src, /SHORTLINK_LONG_STORE = 'longlinks'/);
  assert.match(src, /SHORTLINK_DB_VERSION = 2/);
  assert.match(src, /function longlinkDbAll/);
  assert.match(src, /shortlinkRememberLong\(s\.kind, s\.payload, s\.longUrl\)/, 'copying a long link must register it locally');
  assert.match(src, /shortlinkManager\.longItems/);
  assert.match(src, /data-act="shortlink-filter" data-filter="' \+ d\.key/);
  assert.match(src, /\{ key: 'short', label: '短链接'/);
  assert.match(src, /\{ key: 'long', label: '长链接'/);
  assert.match(src, /data-act="shortlink-copy-long-record"/);
  assert.match(src, /data-act="shortlink-open-long-record"/);
  assert.match(src, /function shortlinkDeleteLongRecord/);
  const init = read('src/js/90-init.js');
  assert.match(init, /case 'shortlink-filter': shortlinkManager\.filter = el\.getAttribute\('data-filter'\)/);
  assert.match(init, /case 'shortlink-open-long-record': shortlinkOpenLongRecord/);
});

test('shortlink routing is additive and legacy share routes stay intact', () => {
  const init = read('src/js/90-init.js');
  assert.match(init, /parts\[0\] === 's'/);
  assert.match(init, /shortlinkLoad\(parts\[1\]/);
  assert.match(init, /parts\[0\] === 'shares'/);
  assert.match(init, /parts\[0\] === 'share'/);
  assert.match(init, /shareLoad\(parts\[1\]/);
  assert.match(init, /shortlinkOpenShare\('entry'/);
  const shell = read('src/js/15-shell.js');
  assert.match(shell, /view === 'shares'.*shortlinkManagerHtml/s);
  const share = read('src/js/05-share.js');
  assert.match(share, /shareView\.retryCode/);
  assert.match(share, /share-shortlink-tag/);
});

test('shortlink build config is injected without hardcoding a worker URL', () => {
  const build = read('build.js');
  assert.match(build, /SHORTLINK_API_BASE/);
  assert.match(build, /SHORTLINK_TURNSTILE_SITE_KEY/);
  assert.match(build, /__SHORTLINK_API_BASE_JSON__/);
  const template = read('src/index.template.html');
  assert.match(template, /__SHORTLINK_API_BASE_JSON__/);
  assert.match(template, /__SHORTLINK_TURNSTILE_SITE_KEY_JSON__/);
  assert.doesNotMatch(build, /four-subject-shortlink\.[A-Za-z0-9.-]+\.workers\.dev/);
});

test('GitHub Pages workflow publishes a shortlink-capable artifact', () => {
  const workflowDir = path.join(ROOT, '.github/workflows');
  const wf = read('.github/workflows/pages.yml');
  if (/^name: Notebook V5 isolated timed acceptance with independent recovery\r?$/m.test(wf)) {
    const {spawnSync}=require('node:child_process');
    const qa=path.join(ROOT,'.github/qa-v5');
    const tmp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'shortlink-v5-'));
    try {
      // Lock the reviewed dispatch-only workflow (read-only inspection, scoped preview
      // and independent rollback). test-workflow-v5.py checks its semantics in V5 CI.
      assert.equal(require('node:crypto').createHash('sha256').update(wf).digest('hex'),
        '4171d16a6a37029539166f0e84601a979ff46bfecc2c45d960dc7db3b5cab1cd');
      const py=String.raw`
import json, sys
from pathlib import Path
import reconstruct as r
out=Path(sys.argv[1])
b=json.loads(Path('compile-fixture.json').read_bytes())
assert b['purpose']=='technical-only'
actual=dict(actual_review=b['reviewCommit'],actual_main=b['mainCommit'],actual_baseline=b['baselineReceipt'],actual_versions=b['cloudVersions'],actual_preview=b['closedPreview'])
def build(data,name,verify=True):
 raw=r.canon(data)
 return r.reconstruct(raw,r.sha(raw),actual,Path('closed-main-template-v5.tar.gz'),Path('rollback-pages.tar.gz'),out/name,now=b['start']-1000,verify=verify)
for key,value,reason in [('purpose','human-acceptance','contract digest'),('reviewCommit','0'*40,'repo drift'),('closedPreview','00000000-0000-0000-0000-000000000000','preview drift')]:
 try: build({**b,key:value},'invalid')
 except ValueError as err: assert str(err)==reason,str(err)
 else: raise AssertionError('accepted altered '+key)
proof=build(b,'draft',False)
for key in ('candidateIndexSha','overlaySha','candidateManifest'): b[key]=proof[key]
assert build(b,'verified')==proof and proof['authorizesDeployment'] is False
pins=json.loads(Path('static-pins.json').read_bytes())
r.extract(Path('closed-main-template-v5.tar.gz'),pins['files'],out/'closed','formal',b['pins']['templateSha'])
`;
      const checked=spawnSync('python3',['-B','-c',py,tmp],{cwd:qa,encoding:'utf8',timeout:90000,env:{...process.env,PYTHONOPTIMIZE:'0'}});
      assert.equal(checked.status,0,checked.error?.message||checked.stderr);
      for(const folder of ['verified/baseline','closed','verified/candidate/test']){
        const index=path.join(tmp,folder,'index.html'),html=fs.readFileSync(index,'utf8');
        const check=spawnSync(process.execPath,[path.join(ROOT,'tools/verify-shortlink-build.js')],{env:{...process.env,PAGES_INDEX:index},encoding:'utf8',timeout:10000});
        assert.doesNotMatch(html,/__SHORTLINK_API_BASE__[^\n]*workers\.dev/);
        if(folder==='verified/baseline'){
          assert.equal(check.status,0,check.stderr);
          assert.match(html,/window\.__SHORTLINK_API_BASE__ = window\.__SHORTLINK_API_BASE__ \|\| "https:\/\/four-subject-notebook\.pages\.dev\/api";/);
          assert.match(check.stdout,/api=https:\/\/four-subject-notebook\.pages\.dev\/api,/);
          continue;
        }
        // No production fallback in either the closed template or the test overlay.
        assert.equal(check.status,1);
        assert.deepEqual(check.stderr.split('\n').filter(s=>s.startsWith(' - ')).map(s=>s.split(' ')[2]),
          ['SHORTLINK_API_BASE','SHORTLINK_TURNSTILE_SITE_KEY']);
        assert.match(check.stderr,/SHORTLINK_API_BASE 为空/);
        assert.match(check.stderr,/SHORTLINK_TURNSTILE_SITE_KEY 为空/);
        assert.match(html,/window\.__SHORTLINK_API_BASE__ = window\.__SHORTLINK_API_BASE__ \|\| "";/);
        assert.match(html,/window\.__SHORTLINK_TURNSTILE_SITE_KEY__ = window\.__SHORTLINK_TURNSTILE_SITE_KEY__ \|\| "";/);
        if(folder==='closed'){
          assert.doesNotMatch(html,/window\.__NOTEBOOK_MAIN_QA__=true/);
          continue;
        }
        const cfg=JSON.parse(html.match(/^const qaConfig=(.+);$/m)[1]);
        const fixture=JSON.parse(read('.github/qa-v5/compile-fixture.json'));
        assert.equal(cfg.qaWiringDigest,fixture.contract);
        assert.equal(cfg.qaShortlinkWiringDigest,fixture.contract);
        assert.deepEqual(cfg.qaWindow,{startMs:fixture.start*1000,endMs:fixture.end*1000});
        const {startMs,endMs}=cfg.qaWindow;
        const origin='https://lanzaihua.github.io',location={origin,pathname:'/test/',hash:''};
        const window={location,performance,__SHORTLINK_API_BASE__:'https://fallback.invalid'};
        const vm=require('node:vm');
        const ctx=vm.createContext({window,URL,URLSearchParams,Date:{now:()=>startMs}});
        for(const name of ['createNotebookAttachmentCodec','createPagesCloudAdapter','shortlinkApiBase']){
          const body=html.match(new RegExp('^function '+name+'\\([^]*?^}', 'm'))[0];
          vm.runInContext(body,ctx);
        }
        const bootstrap=html.match(/^window\.__NOTEBOOK_MAIN_QA__=true;.*\nwindow\.__NOTEBOOK_CLOUD_MIGRATION__=createPagesCloudAdapter\(qaConfig,.*$/m)[0];
        const adapter=config=>{
          ctx.qaConfig=config;
          vm.runInContext(bootstrap,ctx);
          return window.__NOTEBOOK_CLOUD_MIGRATION__;
        };
        const active=adapter(cfg);
        assert.equal(ctx.shortlinkApiBase(),'https://qa-main-site-acceptance.four-subject-notebook-accounts.pages.dev/test/api/shortlink');
        for(const now of [startMs-1,endMs]){
          ctx.Date.now=()=>now;
          assert.equal(ctx.shortlinkApiBase(),'');
        }
        ctx.Date.now=()=>startMs;
        for(const overrides of [{qaShortlinkEnabled:false},{qaShortlinkWiringDigest:'0'.repeat(64)}]){
          adapter({...cfg,...overrides});
          assert.equal(ctx.shortlinkApiBase(),'');
        }
        window.__NOTEBOOK_CLOUD_MIGRATION__=active;
        location.pathname='/';assert.equal(ctx.shortlinkApiBase(),'');
        location.pathname='/test/';location.origin='https://wrong.invalid';assert.equal(ctx.shortlinkApiBase(),'');
        location.origin=origin;
        window.__NOTEBOOK_CLOUD_MIGRATION__={qaWindowExpired:()=>false,qaShortlinkBase:()=>'https://wrong.invalid'};
        assert.equal(ctx.shortlinkApiBase(),'');
      }
    } finally { fs.rmSync(tmp,{recursive:true,force:true}); }
    return;
  }
  // V4 keeps the immutable rollback and the closed review template separate.
  // Only an explicitly scoped timed materialization may inject the public shortlink config.
  if (/^name: Notebook V4 isolated timed acceptance with independent recovery\r?$/m.test(wf)) {
    const v4Dir = path.join(ROOT, '.github/qa-v4');
    const inspectJob = wf.match(/  inspect-closed-template:\n([\s\S]*?)\n  package:/)?.[1];
    assert.ok(inspectJob && /inputs\.operation == 'template-only'/.test(inspectJob));
    assert.match(inspectJob, /permissions:\s*contents: read/);
    assert.doesNotMatch(inspectJob,/pages: write|id-token: write|environment:|deploy-pages/);
    assert.match(inspectJob,/python3 \.github\/qa-v4\/verify_closed_v4\.py/);
    const packageJob = wf.match(/  package:\n([\s\S]*?)\n  observe-isolated-account-window:/)?.[1];
    assert.ok(packageJob && /inputs\.operation == 'restore-watch'/.test(packageJob) && /inputs\.operation == 'publish'/.test(packageJob));
    assert.match(packageJob,/python3 \.github\/workflows\/v4_stage_literal_job\.py "\$LITERAL_PHASE" "\$RUNNER_TEMP\/notebook-pages"/);
    assert.match(packageJob,/name: scoped-notebook-preview\s+path: \$\{\{ runner\.temp \}\}\/notebook-pages\/candidate/);
    assert.match(packageJob,/name: scoped-notebook-restore\s+path: \$\{\{ runner\.temp \}\}\/notebook-pages\/baseline/);
    const {spawnSync} = require('node:child_process');
    const tmp = fs.mkdtempSync(path.join(require('node:os').tmpdir(),'shortlink-closed-v4-'));
    try {
      const py = [
        'import sys,json,ast',
        'from pathlib import Path',
        'work,qa,out=map(Path,sys.argv[1:4])',
        'sys.path[:0]=[str(work),str(qa)]',
        'from verify_closed_v4 import verify,files',
        'from v4_literal import *',
        'from v4_materialize import prepare_index',
        'template=qa/"closed-formal-template.tar.gz"; baseline=work/"rollback-pages.tar.gz"',
        'receipt=verify(template,baseline,qa/"closed-worker.bundle.mjs",qa/"closed-proxy.bundle.mjs")',
        'old=files(baseline)["index.html"][1]; closed=files(template,"formal")["index.html"][1]',
        '(out/"baseline.html").write_bytes(old); (out/"closed.html").write_bytes(closed)',
        '# Read the independent expired fixture pin, not the parser predicate; repinning must update both checks.',
        'fixture_ast=ast.parse((qa/"verify_v4_workflow_readonly.py").read_text())',
        'fixture_dicts=[n.value for n in fixture_ast.body if isinstance(n,ast.Assign) and any(isinstance(t,ast.Name) and t.id=="b" for t in n.targets) and isinstance(n.value,ast.Dict)]',
        'assert len(fixture_dicts)==1',
        'closed_versions=[ast.literal_eval(v) for k,v in zip(fixture_dicts[0].keys,fixture_dicts[0].values) if isinstance(k,ast.Constant) and k.value=="closedVersion"]',
        'assert len(closed_versions)==1 and re.fullmatch("[a-f0-9-]{36}",closed_versions[0])',
        'b={"schemaVersion":4,"scope":SCOPE,"purpose":"isolated-v4-technical-preflight","batch":"a0b1c2d3","start":10000,"end":13900,"reviewCommit":"c"*40,"mainCommit":MAIN,"baselineReceipt":BASELINE,"mainOrigin":"https://lanzaihua.github.io","qaPath":"/test/","proxyOrigin":"https://qa-main-site-acceptance.four-subject-notebook-accounts.pages.dev","accountNameDigests":expected_names("a0b1c2d3"),"routes":ROUTES,"guardCounts":{"auth":27,"data":42},"resourceCount":receipt["closedTemplateFiles"],"pins":PINS,"closedVersion":closed_versions[0],"qualityCommit":"c"*40,**{k:"a"*64 for k in ARTIFACTS}}',
        'for approved,label in [(False,"unapproved"),(True,"approved")]:',
        ' b["purpose"]="mainland-human-acceptance" if approved else "isolated-v4-technical-preflight"',
        ' b["shortlinkScopeApproved"]=approved; b["wiringContract"]=contract(b)',
        ' mismatched={**b,"shortlinkScopeApproved":not approved}; mismatched["wiringContract"]=contract(mismatched); wrong=canonical(mismatched)',
        ' try: parse(wrong,sha(wrong),b["reviewCommit"],MAIN,BASELINE)',
        ' except ValueError as exc: assert str(exc)=="share creation requires distinct human-purpose scope"',
        ' else: raise AssertionError("accepted share authorization inconsistent with purpose")',
        ' if approved:',
        '  for old_batch in ["c2eff135","019d6b9c","cdbc18cd"]:',
        '   bad={**b,"batch":old_batch,"accountNameDigests":expected_names(old_batch)}; bad["wiringContract"]=contract(bad); raw_bad=canonical(bad)',
        '   try: parse(raw_bad,sha(raw_bad),b["reviewCommit"],MAIN,BASELINE)',
        '   except ValueError as exc: assert str(exc)=="historical technical-only batch cannot be reused as human scope"',
        '   else: raise AssertionError("reused technical-only batch for human scope")',
        ' raw=canonical(b); parsed=parse(raw,sha(raw),b["reviewCommit"],MAIN,BASELINE)',
        ' assert parsed["end"]==13900',
        ' for key,value in [("closedVersion","00000000-0000-0000-0000-000000000000"),("qualityCommit","d"*40)]:',
        '  bad={**b,key:value}; bad["wiringContract"]=contract(bad); badraw=canonical(bad)',
        '  try: parse(badraw,sha(badraw),b["reviewCommit"],MAIN,BASELINE)',
        '  except ValueError as exc: assert str(exc)=="wrong immutable closed evidence"',
        '  else: raise AssertionError("accepted mismatched closed evidence")',
        ' (out/(label+".html")).write_bytes(prepare_index(closed.decode("utf8"),parsed)[0])',
        'print(json.dumps(receipt))'
      ].join('\n');
      const checked=spawnSync('python3',['-c',py,workflowDir,v4Dir,tmp],{encoding:'utf8',timeout:60000});
      assert.equal(checked.status,0,checked.error?.message||checked.stderr);
      assert.deepEqual(JSON.parse(checked.stdout),{scope:'formal-product-mainland-v4',originalFiles:15,closedTemplateFiles:Object.keys(JSON.parse(fs.readFileSync(path.join(v4Dir,'formal-template-pins.json'),'utf8')).resources).length,workerProxyClosed:true,authorizesDeployment:false,provesMainlandAcceptance:false});
      for(const label of ['baseline','closed','unapproved','approved']){
        const index=path.join(tmp,label+'.html');
        const html=fs.readFileSync(index,'utf8');
        assert.doesNotMatch(html,/__SHORTLINK_API_BASE__[^\n]*workers\.dev/);
        const check=spawnSync(process.execPath,[path.join(ROOT,'tools/verify-shortlink-build.js')],{env:{...process.env,PAGES_INDEX:index},encoding:'utf8',timeout:10000});
        if(label==='closed'||label==='unapproved'){
          assert.match(html,/window\.__SHORTLINK_API_BASE__ = window\.__SHORTLINK_API_BASE__ \|\| "";/);
          assert.match(html,/window\.__SHORTLINK_TURNSTILE_SITE_KEY__ = window\.__SHORTLINK_TURNSTILE_SITE_KEY__ \|\| "";/);
          assert.equal(check.status,1,label+' must remain closed');
          const problems=check.stderr.split('\n').filter(s=>s.startsWith(' - '));
          assert.equal(problems.length,2,label+': '+check.stderr);
          assert.match(problems[0],/SHORTLINK_API_BASE 为空/);
          assert.match(problems[1],/SHORTLINK_TURNSTILE_SITE_KEY 为空/);
        } else {
          assert.equal(check.status,0,label+': '+(check.error?.message||check.stderr));
          assert.match(html,/window\.__SHORTLINK_API_BASE__ = window\.__SHORTLINK_API_BASE__ \|\| "https:\/\/four-subject-notebook\.pages\.dev\/api";/);
        }
      }
    } finally { fs.rmSync(tmp,{recursive:true,force:true}); }
    return;
  }
  if (!/^name: Notebook isolated timed acceptance with independent recovery\r?$/m.test(wf)) {
    assert.match(wf, /SHORTLINK_API_BASE: https:\/\/[^\s]+/);
    assert.doesNotMatch(wf, /workers.dev/, 'GitHub Pages must not point at an unreachable workers.dev API');
    assert.match(wf, /verify:shortlink-build/);
    return;
  }
  // Scoped workflows rehydrate pinned bytes rather than rebuild Pages.
  const usesV3 = /python3 \.github\/workflows\/v3_verify_closed_template\.py \.github\/workflows/.test(wf);
  if (usesV3) {
    const job=wf.match(/  inspect-closed-template:\n([\s\S]*?)\n  package:/)?.[1];
    assert.ok(job && /inputs\.operation == 'template-only'/.test(job));
    assert.match(job, /permissions:\s*contents: read/);
    assert.doesNotMatch(job,/pages: write|id-token: write|environment:|deploy-pages/);
    assert.match(job,/python3 \.github\/workflows\/v3_verify_closed_template\.py \.github\/workflows/);
    const packageJob=wf.match(/  package:\n([\s\S]*?)\n  observe-isolated-account-window:/)?.[1];
    assert.ok(packageJob && /inputs\.operation == 'restore-watch'/.test(packageJob) && /inputs\.operation == 'publish'/.test(packageJob));
    assert.match(packageJob,/python3 \.github\/workflows\/v3_stage_literal_job\.py "\$LITERAL_PHASE" "\$RUNNER_TEMP\/notebook-pages"/);
    assert.match(packageJob,/name: scoped-notebook-preview\s+path: \$\{\{ runner\.temp \}\}\/notebook-pages\/candidate/);
    assert.match(packageJob,/name: scoped-notebook-restore\s+path: \$\{\{ runner\.temp \}\}\/notebook-pages\/baseline/);
    const {spawnSync}=require('node:child_process');
    const tmp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'shortlink-closed-v3-'));
    try {
      // Invoke the exact new closed verifier, then reconstruct the verified
      // archive to run the original shortlink build check on each index.
      // No timed manifest, provider call, or deployment is involved.
      const py=[
        'import sys,json,tarfile',
        'from pathlib import Path',
        'src,out=map(Path,sys.argv[1:3])',
        'sys.path.insert(0,str(src))',
        'from v3_verify_closed_template import verify',
        'from rebuild_v3_closed_from_patch import build',
        'result=verify(src)',
        'receipt=json.loads((src/"package-receipt.json").read_text())',
        'candidate=out/"candidate.tar.gz"',
        'build(src/"frozen-test-template.tar.gz",src/"closed-v3-index.patch.b64",candidate,receipt)',
        'for archive,member,dest in [(src/"rollback-pages.tar.gz","index.html","baseline.html"),(candidate,"test/index.html","candidate.html")]:',
        ' with tarfile.open(archive,"r:gz") as handle:',
        '  file=handle.getmember(member)',
        '  assert file.isfile() and not file.linkname',
        '  (out/dest).write_bytes(handle.extractfile(file).read())',
        'print(json.dumps(result))'
      ].join('\n');
      const checked=spawnSync('python3',['-c',py,workflowDir,tmp],{encoding:'utf8',timeout:60000});
      assert.equal(checked.status,0,checked.error?.message||checked.stderr);
      const receipt=JSON.parse(checked.stdout);
      assert.deepEqual(receipt,{baselineFiles:15,templateFiles:221,closedClocks:true,authorizesDeployment:false,provesMainlandAcceptance:false});
      for(const rel of ['baseline.html','candidate.html']){
        const index=path.join(tmp,rel);
        const check=spawnSync(process.execPath,[path.join(ROOT,'tools/verify-shortlink-build.js')],{env:{...process.env,PAGES_INDEX:index},encoding:'utf8',timeout:10000});
        assert.equal(check.status,0,rel+': '+(check.error?.message||check.stderr));
        assert.doesNotMatch(fs.readFileSync(index,'utf8'),/__SHORTLINK_API_BASE__[^\n]*workers\.dev/,rel+': shortlink API must not point at workers.dev');
      }
    } finally { fs.rmSync(tmp,{recursive:true,force:true}); }
    return;
  }
  const usesTemplate = /options: \[template-only,/.test(wf);
  if (usesTemplate) {
    assert.match(wf, /python3 \.github\/workflows\/verify_frozen_batch_package\.py \.github\/workflows "\$RUNNER_TEMP\/notebook-pages"/);
    const job=wf.match(/  inspect-closed-template:\n([\s\S]*?)\n  package:/)?.[1];
    assert.ok(job && /inputs\.operation == 'template-only'/.test(job));
    assert.match(job, /permissions:\s*contents: read/);
    assert.doesNotMatch(job,/pages: write|id-token: write|environment:|deploy-pages/);
    assert.match(job,/python3 \.github\/workflows\/verify_closed_template\.py \.github\/workflows/);
    const bridge=read('.github/workflows/verify_frozen_batch_package.py');
    assert.match(bridge,/verify-timed-pages-package\.py/);
    assert.match(bridge,/reconstruct_pinned=True/);
  } else {
    assert.match(wf, /python3 \.github\/workflows\/verify-timed-pages-package\.py \.github\/workflows "\$RUNNER_TEMP\/notebook-pages"/);
  }
  assert.match(wf, /name: scoped-notebook-preview\s+path: \$\{\{ runner\.temp \}\}\/notebook-pages\/candidate/);
  assert.match(wf, /name: scoped-notebook-restore\s+path: \$\{\{ runner\.temp \}\}\/notebook-pages\/baseline/);
  const {spawnSync} = require('node:child_process');
  const tmp = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'shortlink-timed-pages-'));
  const output = path.join(tmp, 'verified');
  function inspect(index, label) {
    const check = spawnSync(process.execPath, [path.join(ROOT, 'tools/verify-shortlink-build.js')], {
      env: {...process.env, PAGES_INDEX: index}, encoding: 'utf8', timeout: 10000
    });
    assert.equal(check.status, 0, label + ': ' + (check.error?.message || check.stderr));
    assert.doesNotMatch(fs.readFileSync(index, 'utf8'), /__SHORTLINK_API_BASE__[^\n]*workers\.dev/,
      label + ': shortlink API must not point at workers.dev');
  }
  try {
    let verifier='verify-timed-pages-package.py';
    if (usesTemplate) {
      const closed=path.join(tmp,'closed-template');
      const verified=spawnSync('python3',[path.join(workflowDir,'verify_closed_template.py'),workflowDir,
        '--inspection-output',closed],{encoding:'utf8',timeout:30000});
      assert.equal(verified.status,0,verified.error?.message||verified.stderr);
      const receipt=JSON.parse(verified.stdout);
      assert.equal(receipt.closedClocks,true);
      assert.equal(receipt.authorizesDeployment,false);
      inspect(path.join(closed,'baseline/index.html'),'closed immutable baseline');
      inspect(path.join(closed,'test/index.html'),'closed immutable template');
      const pin=JSON.parse(read('.github/workflows/template-pin.json')),batch=JSON.parse(read('.github/workflows/batch.json'));
      // Before the first new batch, the legacy archive remains independently
      // checked. Once a batch pins the new template, rehydrate it via the same
      // production-independent bridge used by the scoped workflow.
      if (batch.frontSourceSha256===pin.frontSourceSha256) verifier='verify_frozen_batch_package.py';
    }
    const unpack = spawnSync('python3', [path.join(workflowDir, verifier), workflowDir, output],
      {encoding: 'utf8', timeout: 30000});
    assert.equal(unpack.status, 0, unpack.error?.message || unpack.stderr);
    for (const rel of ['baseline/index.html', 'candidate/index.html', 'candidate/test/index.html']) {
      inspect(path.join(output, rel),rel);
    }
  } finally {
    fs.rmSync(tmp, {recursive: true, force: true});
  }
});

test('artifact guard rejects a Pages build with empty shortlink config', () => {
  const os = require('node:os');
  const { spawnSync } = require('node:child_process');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'shortlink-guard-'));
  const page = path.join(dir, 'index.html');
  fs.writeFileSync(page, '<html><head><meta name="description" content="x"></head><body></body></html>');
  const run = spawnSync(process.execPath, [path.join(ROOT, 'tools/verify-shortlink-build.js')], {
    env: Object.assign({}, process.env, { PAGES_INDEX: page }),
    encoding: 'utf8'
  });
  assert.notEqual(run.status, 0, 'empty config must fail the guard');
  assert.match(run.stderr, /SHORTLINK_API_BASE 为空/);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('shortlink security headers allow Turnstile but keep frame ancestors closed', () => {
  const server = read('server.js');
  assert.match(server, /script-src[^\n]*https:\/\/challenges\.cloudflare\.com/);
  assert.match(server, /frame-src https:\/\/challenges\.cloudflare\.com/);
  assert.match(server, /frame-ancestors 'none'/);
  const headers = read('_headers');
  assert.match(headers, /challenges\.cloudflare\.com/);
});

test('worker contract enforces the v1 API rules', () => {
  const app = read('infrastructure/shortlink-worker/src/app.js');
  assert.match(app, /MAX_PAYLOAD_BYTES = 256 \* 1024/);
  assert.match(app, /CODE_LENGTH = 9/);
  assert.match(app, /PAYLOAD_VERSION = 1/);
  assert.match(app, /TextEncoder/);
  assert.match(app, /crypto\.getRandomValues/);
  assert.match(app, /hmacHex/);
  assert.match(app, /constantTimeEqual/);
  assert.match(app, /TURNSTILE_SECRET_KEY/);
  assert.match(app, /'Cache-Control': 'no-store'/);
  assert.match(app, /'X-Robots-Tag': 'noindex, nofollow'/);
  assert.doesNotMatch(app, /Access-Control-Allow-Origin': '\*'/);
  assert.match(app, /PAYLOAD_TOO_LARGE/);
  assert.match(app, /SHARE_REVOKED/);
  assert.match(app, /RATE_LIMITED/);
});

test('D1 migration and queries are parameterized', () => {
  const sql = read('infrastructure/shortlink-worker/migrations/0001_create_share_links.sql');
  assert.match(sql, /CREATE TABLE IF NOT EXISTS share_links/);
  assert.match(sql, /code TEXT PRIMARY KEY/);
  assert.match(sql, /owner_token_hash TEXT NOT NULL/);
  assert.match(sql, /idx_share_links_status_expires/);
  const store = read('infrastructure/shortlink-worker/src/store.js');
  assert.match(store, /INSERT INTO share_links/);
  assert.match(store, /\.bind\(/);
  assert.doesNotMatch(store, /prepare\(\s*`/);
});

test('deployment workflow is opt-in and never prints secrets', () => {
  const quality = read('.github/workflows/quality.yml') + '\n' + read('tools/ci-browser-flows.sh');
  assert.match(quality, /npm run qa:shortlink/);
  const pkg = JSON.parse(read('package.json'));
  assert.equal(pkg.scripts['qa:shortlink'], 'node tools/qa-shortlink.js');
  const wf = read('.github/workflows/deploy-shortlink.yml');
  assert.match(wf, /SHORTLINK_DEPLOY_ENABLED/);
  assert.match(wf, /CLOUDFLARE_API_TOKEN/);
  assert.match(wf, /wrangler/);
  assert.match(wf, /migrations apply/);
  assert.doesNotMatch(wf, /echo .*SECRET/);
});
test('share dialog explains the real upload checks and never contradicts long links', () => {
  const src = read('src/js/06-shortlink.js');
  assert.match(src, /function shortlinkVerifyFactsHtml/);
  assert.match(src, /服务器申请一次性挑战，5 分钟内有效/);
  assert.match(src, /校验挑战签名、时效与来源白名单/);
  assert.match(src, /每 10 分钟最多 10 条/);
  assert.match(src, /撤销即清空云端载荷/);
  assert.match(src, /当前构建号|shortlink-verify-build/);
  assert.match(src, /上传前校验已完成，可以生成/);
  assert.match(src, /链接可跨设备打开/);
  assert.match(src, /生成时不需要上传/);
  assert.match(src, /只管理这台浏览器创建的分享记录/);
  assert.doesNotMatch(src, /完全离线/);
  assert.doesNotMatch(src, /人机验证没有通过/);
  const settings = read('src/js/40-editor.js');
  assert.match(settings, /我的分享 · 长短链接/);
  assert.match(settings, /长链接、短链接与撤销密钥/);
  const styles = read('src/styles.css');
  assert.match(styles, /\.shortlink-verify\s*\{[^}]*display:\s*grid/s);
  assert.match(styles, /\.shortlink-verify-list\s*\{[^}]*display:\s*grid/s);
  assert.match(styles, /\.shortlink-verify-build\s*\{[^}]*overflow-wrap:\s*anywhere/s);
  assert.match(styles, /\.shortlink-pow-wait\.shortlink-spinner|.shortlink-pow-wait \.shortlink-spinner/s);
  assert.match(src, /is-error[\s\S]*shortlink-pow-retry/);
});

test('shortlink timeout remains active while reading the response body', async () => {
  const vm = require('node:vm');
  const src = read('src/js/06-shortlink.js');
  const context = {
    AbortController, setTimeout, clearTimeout,
    shortlinkApiBase: () => 'https://example.test',
    shortlinkError: (code, message) => Object.assign(new Error(message), { code }),
    fetch: async (url, { signal }) => ({
      ok: true,
      json: () => new Promise((resolve, reject) => {
        signal.addEventListener('abort', () => reject(signal.reason), { once: true });
      })
    })
  };
  vm.runInNewContext(src.slice(src.indexOf('async function shortlinkRequest'), src.indexOf('async function shortlinkCreate(')), context);
  await assert.rejects(context.shortlinkRequest('/test', {}, 15), { code: 'NETWORK_ERROR', message: '请求超时' });
});

test('copy failure offers the link for manual copying and cannot add a history item', async () => {
  const vm = require('node:vm');
  const init = read('src/js/90-init.js');
  const shorts = read('src/js/06-shortlink.js');
  const notices = [];
  const url = 'https://example.test/#/share/bank/token';
  const input = { focus() {}, select() {} };
  const field = { hidden: true, querySelector: () => input };
  let saved = 0;
  let fallback = false;
  const context = {
    navigator: { clipboard: { writeText: async () => { throw new Error('clipboard permission'); } } },
    document: {
      activeElement: null, body: { appendChild() {} }, querySelector: () => null,
      createElement: () => ({ style: {}, focus() {}, select() {}, remove() {} }),
      execCommand: () => fallback
    },
    shortlinkShare: { longUrl: url },
    shortlinkRememberLong: async () => { saved++; return {}; },
    qs: () => field,
    toast: message => notices.push(message)
  };
  vm.runInNewContext(init.slice(init.indexOf('async function copyPlain'), init.indexOf('\nfunction copyLink')) +
    init.slice(init.indexOf('function fallbackCopy'), init.indexOf('\n}', init.indexOf('function fallbackCopy')) + 2) +
    shorts.slice(shorts.indexOf('async function shortlinkCopyLong'), shorts.indexOf('async function shortlinkCreateCurrent')), context);
  await context.shortlinkCopyLong();
  assert.equal(saved, 0);
  assert.equal(field.hidden, false);
  assert.equal(input.value, url);
  assert.match(notices.join(' '), /复制失败/);
  assert.doesNotMatch(notices.join(' '), /已复制/);
  fallback = true;
  await context.shortlinkCopyLong();
  assert.equal(saved, 1);
  assert.equal(field.hidden, true);
  assert.match(notices.at(-1), /已记入我的分享/);
});

test('malformed entry parameters cannot crash navigation or startup scrolling', () => {
  const vm = require('node:vm');
  const src = read('src/js/90-init.js');
  const notices = [];
  const scrolled = [];
  const context = {
    location: { hash: '#/gaodai/entries?e=%E0%A4%A' },
    document: { getElementById: id => ({ scrollIntoView: () => scrolled.push(id) }) },
    toast: message => notices.push(message)
  };
  vm.runInNewContext(src.slice(src.indexOf('function linkedEntryId'), src.indexOf('function parseHash')), context);
  assert.equal(context.linkedEntryId(context.location.hash, true), '');
  assert.doesNotThrow(() => context.scrollToLinkedEntry());
  assert.equal(notices.length, 1);
  assert.deepEqual(scrolled, []);
  context.location.hash = '#/gaodai/entries?e=entry%20id';
  context.scrollToLinkedEntry();
  assert.deepEqual(scrolled, ['entry-entry id']);
});

// The closed archive alone cannot prove that the timed observer accepts the
// exact v3 route inventory. Exercise the actual Python observer offline with
// all 16 synthetic results (including the new share-history ledger) and an
// injected clock; no network, account credentials or deployment.
test('full v3 observer requires all sixteen routes and exactly one signup proof', () => {
  const workflowDir = path.join(ROOT, '.github/workflows');
  const wf = read('.github/workflows/pages.yml');
  if (!/v3_observe_full_window\.py/.test(wf)) return;
  const {spawnSync} = require('node:child_process');
  const py = [
    'import sys, json, hashlib',
    'sys.path.insert(0,sys.argv[1])',
    'import v3_observe_full_window as obs',
    'start=2000000000',
    'batch=dict(batch="deadbeef",start=start,end=start+3900,qaFullScope="account-share-trash-ledger-v3",wiringContract="1"*64,trashEnabled=True,shareLedgerEnabled=True,mainOrigin=obs.MAIN_ORIGIN,qaPath="/test/",proxyOrigin=obs.PROXY,rollout="main-pages-qa-0123456789ab")',
    'cfg=dict(qaSiteKey="0x4AAAAAAGwugM_xU7bd0dLP",qaWiringDigest=batch["wiringContract"],qaWindow=dict(startMs=start*1000,endMs=(start+3900)*1000),rollout=batch["rollout"],mode="main-lifecycle-acceptance",frontendOrigin=obs.MAIN_ORIGIN,authorizationUrl=obs.MAIN_ORIGIN+"/test/",backendOrigin=obs.PROXY,qaFullScope=batch["qaFullScope"],accountDeletionEnabled=False,attachmentsEnabled=False,maxSnapshotBytes=512*1024)',
    'cfg.update({k:True for k in ("enabled","accountFlowsEnabled","registrationEnabled","rotationEnabled","onboardingEnabled","autosyncEnabled","offlineWorkspaces","shareHistoryEnabled","restoreEnabled","trashEnabled","shareHistoryLedgerEnabled")})',
    'html=("__NOTEBOOK_CLOUD_MIGRATION__=createPagesCloudAdapter("+json.dumps(cfg)+");").encode()',
    'batch["testIndexSha256"]=hashlib.sha256(html).hexdigest()',
    'routes=obs.routes_for(batch); ledger=("notebook/share-history/check","POST","authorization,content-type")',
    'assert len(routes)==len(set(routes))==16 and ledger in routes',
    'calls=[]; proofs=[]',
    'def good(r):',
    ' calls.append(r); return dict(path=r[0],method=r[1],status=204,verified=True)',
    'def proof(*a,**k):',
    ' proofs.append(1); return True',
    'res=obs.observe(batch,html,examine=good,proof=proof,now=lambda:start,sleep=lambda _:None)',
    'assert res["verified"] and res["routeChecks"]==16 and len(calls)==16 and set(calls)==set(routes) and proofs==[1]',
    'calls.clear(); proofs.clear()',
    'def bad(r):',
    ' return dict(path=r[0],method=r[1],status=404 if r==ledger else 204,verified=r!=ledger)',
    'res=obs.observe(batch,html,examine=bad,proof=proof,now=lambda:start,sleep=lambda _:None)',
    'assert not res["verified"] and not res["signupProofPostAttempted"] and proofs==[]',
    'original=obs.routes_for',
    'for modified in (routes[:-1],routes[:-1]+(routes[0],),routes+(("extra","GET","authorization"),)):',
    ' obs.routes_for=lambda _:modified',
    ' try:',
    '  obs.observe(batch,html,examine=good,proof=proof,now=lambda:start,sleep=lambda _:None)',
    ' except ValueError as e: assert "route inventory" in str(e)',
    ' else: raise AssertionError("invalid inventory accepted")',
    'obs.routes_for=original',
    'assert proofs==[]',
    'print("16 witnessed routes; one proof; missing, duplicate, extra and closed ledger refused")'
  ].join('\n');
  const result = spawnSync('python3',['-c',py,workflowDir],{encoding:'utf8',timeout:10000});
  assert.equal(result.status,0,result.error?.message||result.stderr);
  assert.match(result.stdout,/16 witnessed routes; one proof; missing, duplicate, extra and closed ledger refused/);
});
