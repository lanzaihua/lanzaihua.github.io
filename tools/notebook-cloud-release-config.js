'use strict';
const RELEASE_FRONTEND='https://lanzaihua.github.io';
const D1_MAX_STATE_BYTES=6*1024*1024-128;
function releaseConfig(env){
 const backend=env.NOTEBOOK_RELEASE_BACKEND;
 // Pin both labels as a single canonical origin. The service/account still
 // must be verified against the owner-approved deployment before publishing.
 if(typeof backend!=='string'||!/^https:\/\/[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.workers\.dev$/.test(backend)||
  /(?:^|[.\/-])(?:pilot|preview|test|staging|shortlink)(?:[.-]|$)/.test(backend))throw Error('release cloud backend must be the exact separate production Workers origin');
 if(Object.keys(env).some(k=>k.startsWith('NOTEBOOK_PREVIEW_')&&env[k]))throw Error('release cloud cannot use private preview settings');
 return Object.freeze({
  enabled:true,mode:'release-candidate',frontendOrigin:RELEASE_FRONTEND,backendOrigin:backend,
  authorizationUrl:backend+'/notebook-account/login',rollout:'release-candidate-v1',
  onboardingEnabled:false,registrationEnabled:false,rotationEnabled:false,autosyncEnabled:false,
  attachmentsEnabled:false,maxSnapshotBytes:D1_MAX_STATE_BYTES
 });
}
module.exports={releaseConfig,RELEASE_FRONTEND,D1_MAX_STATE_BYTES};
