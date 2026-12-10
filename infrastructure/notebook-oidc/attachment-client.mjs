/* Large binary image fields only. Ordinary text and all non-private templates remain unchanged. */
export function createNotebookAttachmentCodec(r,options={}){
 const piece=262144,max=8*1024*1024,tag='notebook-d1-attachment-v1';
 const media=/^data:(image\/(?:png|jpeg|webp|gif));base64,([A-Za-z0-9+/]+={0,2})$/;
 const field=new Set(['data','src','thumb','cover','image','imageData','background','backgroundImage']);
 const hash=async data=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),x=>x.toString(16).padStart(2,'0')).join('');
 const count=n=>Math.ceil(n/piece);
 const base=d=>'/v1/notebook/attachments/'+d;
 const format=(ref)=>ref&&ref.kind===tag&&/^image\/(png|jpeg|webp|gif)$/.test(ref.mime)&&/^[0-9a-f]{64}$/.test(ref.digest)&&/^[0-9a-f-]{36}$/.test(ref.generation)&&Number.isSafeInteger(ref.bytes)&&ref.bytes>0&&ref.bytes<=max;
 const same=(d,digest,size)=>d&&d.digest===digest&&d.size===size&&d.partSize===piece&&d.parts===count(size)&&/^[0-9a-f-]{36}$/.test(d.generation)&&Array.isArray(d.received);
 const decode=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0));
 const encode=a=>{let out='';for(let i=0;i<a.length;i+=16384)out+=String.fromCharCode(...a.subarray(i,i+16384));return btoa(out);};
 async function putFile(m){
  const [,mime,b64]=m;if(b64.length>Math.ceil(max/3)*4)throw Object.assign(Error('attachment_too_large'),{status:413});
  const bytes=decode(b64);if(!bytes.length||bytes.length>max)throw Object.assign(Error('attachment_too_large'),{status:413});
  const digest=await hash(bytes);
  const info=await r(base(digest),{method:'POST',payload:{size:bytes.length},withAuth:true});
  if(!same(info,digest,bytes.length))throw Error('invalid_attachment_metadata');
  if(!info.complete){
   const got=new Set(info.received),root=base(digest)+'/'+info.generation;
   for(let i=0;i<info.parts;i++){
    if(got.has(i))continue;
    const result=await r(root+'/parts/'+i,{method:'PUT',binary:bytes.subarray(i*piece,Math.min((i+1)*piece,bytes.length)),withAuth:true});
    if(!result?.ok||result.index!==i)throw Error('unconfirmed_attachment_part');
   }
   const done=await r(root+'/finish',{method:'POST',payload:{},withAuth:true});
   if(!done?.complete||!same(done,digest,bytes.length)||done.generation!==info.generation)throw Error('unconfirmed_attachment');
  }
  return {kind:tag,digest,generation:info.generation,bytes:bytes.length,mime};
 }
 async function getFile(ref){
  if(!format(ref))throw Error('invalid_attachment_reference');
  const content=new Uint8Array(ref.bytes),root=base(ref.digest)+'/'+ref.generation;
  for(let i=0;i<count(ref.bytes);i++){
   const part=new Uint8Array(await r(root+'/parts/'+i,{withAuth:true,arrayBuffer:true}));
   if(part.length!==Math.min(piece,ref.bytes-i*piece))throw Error('invalid_attachment_size');
   content.set(part,i*piece);
  }
  if(await hash(content)!==ref.digest)throw Error('invalid_attachment_digest');
  return 'data:'+ref.mime+';base64,'+encode(content);
 }
 async function apply(state,mode){
  const seen=new Map();let refs=0;
  async function visit(x,k,level){
   if(level>48)throw Error('invalid_attachment_data');
   if(mode==='pack'&&field.has(k)&&typeof x==='string'&&x.length>65536&&x.startsWith('data:image/')){
    const match=media.exec(x);if(!match)return x;
    if(++refs>16)throw Object.assign(Error('too_many_attachments'),{status:413});
    if(!seen.has(x))seen.set(x,await putFile(match));return seen.get(x);
   }
   if(x&&typeof x==='object'&&x.kind===tag){
    if(mode!=='unpack'||!field.has(k)||!format(x)||++refs>16)throw Error('invalid_attachment_reference');
    const key=[x.digest,x.generation,x.bytes,x.mime].join(':');
    if(!seen.has(key))seen.set(key,await getFile(x));return seen.get(key);
   }
   if(Array.isArray(x)){const target=[];for(const item of x)target.push(await visit(item,k,level+1));return target;}
   if(x&&typeof x==='object'){
    const target=Object.create(null);for(const [key,item] of Object.entries(x))target[key]=await visit(item,key,level+1);return target;
   }
   return x;
  }
  return visit(state,'',0);
 }
 return Object.freeze({pack:state=>apply(state,'pack'),unpack:state=>apply(state,'unpack')});
}
