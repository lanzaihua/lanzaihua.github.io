import {collectAttachmentReferences,validObjectKey,validState} from './notebook-store.mjs';

export const ATTACHMENT_GRACE_SECONDS=48*60*60;
const hex=/^[a-f0-9]{64}$/;
const seconds=()=>Math.floor(Date.now()/1000);

// Only the private D1 pilot invokes this, for the authenticated owner's account.
// Completed expiry = first-observed-unreferenced grace deadline, not upload age.
// Incomplete expiry is maintained by the existing resumable-upload machinery.
export async function sweepUnreferencedAttachments(dbh,account,now=seconds()){
 if(!hex.test(account||'')||!Number.isSafeInteger(now)||now<1)throw Error('invalid sweep scope');
 const db=dbh.withSession('first-primary');
 const row=await db.prepare('SELECT object_key,revision,previous_object_key,previous_revision FROM notebook_accounts WHERE account_key=?').bind(account).first();
 const previous=row?.previous_object_key??null,current=row?.object_key??null;
 const keep=new Set();
 if(row){
  if(!validObjectKey(account,current)||(previous===null)!==(row.previous_revision===null)||
     (previous!==null&&(!validObjectKey(account,previous)||current===previous)))return {status:'blocked_snapshot',deleted:0};
  for(const [key,rev] of [[current,row.revision],[previous,row.previous_revision]]){
   if(key===null)continue;
   const content=await db.prepare('SELECT content FROM notebook_pilot_snapshots WHERE object_key=?').bind(key).first('content');
   if(typeof content!=='string')return {status:'blocked_snapshot',deleted:0};
   try{
    const {rev:embeddedRev,updatedAt,...state}=JSON.parse(content);
    const refs=embeddedRev===rev&&validState(state)&&collectAttachmentReferences(state,true);
    if(!refs)return {status:'blocked_snapshot',deleted:0};
    for(const ref of refs)keep.add(ref.digest);
   }catch{return {status:'blocked_snapshot',deleted:0};}
  }
 }
 // Object IDs are immutable and never reused for different content.
 // Compare pointers inside the same D1 transaction as the removal. If
 // a write/restore made any older read stale, this sweep becomes a no-op.
 const guard=row?'EXISTS (SELECT 1 FROM notebook_accounts WHERE account_key=? AND object_key=? AND previous_object_key IS ? AND revision=?)'
  :'NOT EXISTS (SELECT 1 FROM notebook_accounts WHERE account_key=?)';
 const guardParams=row?[account,current,previous,row.revision]:[account];
 const protectedIds=[...keep], list=protectedIds.map(()=>'?').join(',');
 const exclusion=protectedIds.length?' AND digest NOT IN ('+list+')':'';
 const prefix=' WHERE account_key=? AND completed=1';
 const suffix=' AND '+guard;
 const clear=protectedIds.length?db.prepare('UPDATE notebook_attachment_files SET expires=0'+prefix+' AND expires<>0 AND digest IN ('+list+')'+suffix)
  .bind(account,...protectedIds,...guardParams):null;
 const expire=db.prepare('DELETE FROM notebook_attachment_files'+prefix+' AND expires>0 AND expires<=?'+exclusion+suffix+' RETURNING digest')
  .bind(account,now,...protectedIds,...guardParams);
 const mark=db.prepare('UPDATE notebook_attachment_files SET expires=?'+prefix+' AND expires=0'+exclusion+suffix)
  .bind(now+ATTACHMENT_GRACE_SECONDS,account,...protectedIds,...guardParams);
 const result=await db.batch([expire,mark,...(clear?[clear]:[])]);
 return {status:'checked',deleted:result[0].results.length,quarantined:result[1].meta.changes};
}
