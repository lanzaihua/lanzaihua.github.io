'use strict';
const RELEASE_FRONTEND='https://lanzaihua.github.io';
const D1_MAX_STATE_BYTES=6*1024*1024-128;
function releaseConfig(env){
 const backend=env.NOTEBOOK_RELEASE_BACKEND;
 const accounts=env.NOTEBOOK_RELEASE_ACCOUNT_FLOWS==='1';
 const registration=accounts&&env.NOTEBOOK_RELEASE_REGISTRATION==='1';
 const accountDeletion=env.NOTEBOOK_RELEASE_ACCOUNT_DELETION==='1';
 if(accountDeletion&&!accounts)throw Error('release deletion requires native account flows');
 const autosync=env.NOTEBOOK_RELEASE_AUTOSYNC==='1';
 if(autosync&&!accounts)throw Error('release autosync requires scoped account flows');
 // Pin both labels as a single canonical origin. The service/account still
 // must be verified against the owner-approved deployment before publishing.
 if(typeof backend!=='string'||!/^https:\/\/[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.workers\.dev$/.test(backend)||
  /(?:^|[.\/-])(?:pilot|preview|test|staging|shortlink)(?:[.-]|$)/.test(backend))throw Error('release cloud backend must be the exact separate production Workers origin');
 if(Object.keys(env).some(k=>k.startsWith('NOTEBOOK_PREVIEW_')&&env[k]))throw Error('release cloud cannot use private preview settings');
 return Object.freeze({
  enabled:true,mode:'release-candidate',frontendOrigin:RELEASE_FRONTEND,backendOrigin:backend,
  authorizationUrl:backend+'/notebook-account/login',rollout:'release-candidate-v1',
  accountFlowsEnabled:accounts,accountDeletionEnabled:accountDeletion,onboardingEnabled:accounts,registrationEnabled:registration,rotationEnabled:accounts,autosyncEnabled:autosync,offlineWorkspaces:autosync,
  attachmentsEnabled:false,restoreEnabled:env.NOTEBOOK_RELEASE_RESTORE==='1',maxSnapshotBytes:D1_MAX_STATE_BYTES
 });
}
function formalReleaseConfig(env){
 const backend='https://four-subject-notebook-cloud-release.lanzaihua.workers.dev';
 if(env.NOTEBOOK_RELEASE_BACKEND!==backend)throw Error('formal cloud package must target the exact Cloudflare release Worker');
 if(['NOTEBOOK_RELEASE_REGISTRATION','NOTEBOOK_RELEASE_ACCOUNT_DELETION'].some(k=>env[k]&&env[k]!=='0'))
  throw Error('registration and deletion stay closed in formal existing-account acceptance');
 return Object.freeze({...releaseConfig({...env,NOTEBOOK_RELEASE_ACCOUNT_FLOWS:'1',NOTEBOOK_RELEASE_AUTOSYNC:'1',
  NOTEBOOK_RELEASE_RESTORE:'1',NOTEBOOK_RELEASE_REGISTRATION:'0',NOTEBOOK_RELEASE_ACCOUNT_DELETION:'0'}),mode:'formal-release',rollout:'release-candidate-v1'});
}
module.exports={releaseConfig,formalReleaseConfig,RELEASE_FRONTEND,D1_MAX_STATE_BYTES};
