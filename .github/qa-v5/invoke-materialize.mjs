import {readFile} from 'node:fs/promises';
import {materializePinned} from './materialize-v5.mjs';
const [sourceDir,targetDir,batchFile,pinFile]=process.argv.slice(2);
if(!sourceDir||!targetDir||!batchFile||!pinFile)throw Error('missing inputs');
const b=JSON.parse(await readFile(batchFile,'utf8')),pins=JSON.parse(await readFile(pinFile,'utf8'));
const batch={scope:b.scope,contract:b.contract,startMs:b.start*1000,endMs:b.end*1000,accountNameDigests:b.accountNameDigests};
const receipt=await materializePinned({sourceDir,targetDir,batch,pins});
process.stdout.write(JSON.stringify(receipt));
