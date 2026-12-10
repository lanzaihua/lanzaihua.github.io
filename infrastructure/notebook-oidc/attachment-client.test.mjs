import test from 'node:test';
import assert from 'node:assert/strict';
import {createNotebookAttachmentCodec} from './attachment-client.mjs';
const gen='f4e1ff98-6e3a-4c61-b8ad-b186013fa331',piece=262144;
const size=700000,orig=Uint8Array.from({length:size},(_,i)=>(i*17+93)&255);
const data='data:image/png;base64,'+Buffer.from(orig).toString('base64');
test('client resumes an interrupted upload, rehydrates only verified bytes, handles invalid payload',async()=>{
 const received=new Map(),tries=[];let ready=false,fail=true,damaged=false;
 const adapter=createNotebookAttachmentCodec(async(path,{method,payload,binary,arrayBuffer}={})=>{
  const digest=path.split('/')[4];
  const descriptor=()=>({digest,generation:gen,size,partSize:piece,parts:3,complete:ready,received:[...received.keys()]});
  if(!path.includes('/parts/')){
   if(path.endsWith('/finish')){assert.equal(received.size,3);ready=true;}else assert.equal(payload.size,size);
   return descriptor();
  }
  const no=Number(path.split('/').at(-1));
  if(method==='PUT'){tries.push(no);if(no===1&&fail){fail=false;throw Error('offline');}received.set(no,Uint8Array.from(binary));return {ok:true,index:no};}
  assert.ok(arrayBuffer);const bytes=Uint8Array.from(received.get(no));if(damaged&&no===1)bytes[0]^=255;return bytes.buffer;
 });
 const source={entries:{gaodai:[{attachments:[{data}],summary:'unchanged'}]}};
 await assert.rejects(adapter.pack(source),/offline/);
 const packed=await adapter.pack(source);assert.deepEqual(tries,[0,1,1,2]);
 assert.notEqual(typeof packed.entries.gaodai[0].attachments[0].data,'string');assert.equal(source.entries.gaodai[0].attachments[0].data,data);
 const hydrated=await adapter.unpack(packed);
 assert.equal(hydrated.entries.gaodai[0].attachments[0].data,data);
 assert.equal(hydrated.entries.gaodai[0].summary,'unchanged');
 damaged=true;await assert.rejects(adapter.unpack(packed),/digest/);
});
