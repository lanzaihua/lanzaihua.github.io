const hex=/^[a-f0-9]{64}$/;
export const authMutationWindowPredicate=`(
 unixepoch()>=? AND unixepoch()<? AND EXISTS(
  SELECT 1 FROM notebook_lifecycle_attestation
  WHERE slot=1 AND scope='lifecycle-v1' AND role='auth'
  AND marker=? AND contract_hash=? AND ready=1
  AND typeof(expires)='integer' AND expires>unixepoch() AND expires<=?
 ))`;
export const isolatedLifecycleAttestationSchema=`
 CREATE TABLE notebook_lifecycle_attestation(
 slot INTEGER PRIMARY KEY CHECK(slot=1), scope TEXT NOT NULL CHECK(scope='lifecycle-v1'),
 role TEXT NOT NULL CHECK(role IN ('data','auth')),
 marker TEXT NOT NULL CHECK(length(marker)=64), contract_hash TEXT NOT NULL CHECK(length(contract_hash)=64),
 ready INTEGER NOT NULL CHECK(ready IN (0,1)), expires INTEGER NOT NULL
 );`;
export function buildAuthMutationWindowBindings(value){
 if(!value||typeof value.marker!=='string'||typeof value.contract!=='string'||!hex.test(value.marker)||!hex.test(value.contract)||
    !Number.isSafeInteger(value.start)||!Number.isSafeInteger(value.end)||value.start<0||value.end<=value.start||
    value.end-value.start>900)return null;
 return [value.start,value.end,value.marker,value.contract,value.end];
}


export const appMutationWindowPredicate=authMutationWindowPredicate.replace("role='auth'","role='data'");
