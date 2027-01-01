'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync('src/js/00-core.js','utf8');
const block=src.slice(src.indexOf('function pad(n, w)'),src.indexOf('function normalizeEntryDates(st)'));
const date=src.slice(src.indexOf('function formatDate(iso)'),src.indexOf('function stars(n)'));
for(const TZ of ['Asia/Shanghai','America/Los_Angeles','Europe/Berlin'])test(TZ+' date-only and ISO time stay semantically distinct',()=>{
 const payload=block+'\n'+date+`\nvar datesMigrated=false;\n
 const assert=require('node:assert/strict');
 assert.equal(formatEntryDate('2027-01-01'),'2027-01-01');
 assert.equal(formatDate('2027-01-01'),'2027-01-01');
 assert.equal(timeAgo('2027-01-01'),'2027-01-01');
 assert.equal(canonicalEntryDate('2027-01-01'),'2027-01-01');
 assert.throws(()=>canonicalEntryDate('2027-02-30'));
 assert.throws(()=>canonicalEntryDate('2027-01-01 24:10'));
 let e={date:'2027-01-01',createdAt:'2026-12-31T16:00:00Z'};normalizeEntryDate(e);assert.equal(e.date,'2027-01-01');
 e={date:'2026-12-31T16:00:00.000Z'};normalizeEntryDate(e);assert.equal(e.date,'2026-12-31T16:00:00.000Z');
 assert.equal(canonicalEntryDate(formatEntryDate(e.date),e.date),e.date);
 assert.equal(canonicalEntryDate('2027-01-01T00:00:00+08:00'),'2026-12-31T16:00:00.000Z');
 assert.equal(formatDate(e.date),process.env.TZ==='Asia/Shanghai'?'2027-01-01 00:00':process.env.TZ==='America/Los_Angeles'?'2026-12-31 08:00':'2026-12-31 17:00');
 `;
 execFileSync(process.execPath,['-e',payload],{env:{...process.env,TZ}});
});
