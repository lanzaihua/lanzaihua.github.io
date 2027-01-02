const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{parseHTML}=require('linkedom');
const {readmeGuide}=require('../tools/build-readme-guide');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),parse=s=>parseHTML(s).document;
test('README detailed guide preserves rendered content and exact input hash',()=>{
const raw=read('README.md'),guide=parse(read('dist-pages/guide.html')),expected=readmeGuide(raw,{asset:v=>'./'+v.replace(/^\.\//,'')});
assert.equal(guide.querySelector('meta[name=readme-sha256]').getAttribute('content'),crypto.createHash('sha256').update(raw).digest('hex'));
assert.equal(guide.querySelector('article').textContent,parse('<article>'+expected.body+'</article>').querySelector('article').textContent);
const links=[...guide.querySelectorAll('a[href]')].map(a=>a.getAttribute('href')).filter(h=>h.startsWith('https://github.com/'));
assert.deepEqual(links,[expected.source]);
for(const img of guide.querySelectorAll('img')) {const src=img.getAttribute('src');assert(src.startsWith('./assets/'));assert(fs.existsSync(path.join(root,'dist-pages',src)));}
assert(!parse(read('dist-pages/index.html')).querySelector('a[href*="/README.md"]'));
assert(read('src/js/30-library.js').includes('id="guide-details"'));assert(read('src/js/30-library.js').includes('href="./guide.html"'));
});
test('guide sanitizer blocks external tracking, scripts, navigation and untrusted links',()=>{let s=readmeGuide('<script>alert(1)</script>\n<img src="https://example.com/track" onerror="alert(1)" alt="safe text">\n<a href="javascript:alert(1)">bad</a>\n<a href="https://github.com/foo">repo</a>\n<a href="https://lanzaihua.github.io/">home</a>').body;
let d=parse(s);assert(!d.querySelector('script,img,[onerror]'));assert.equal(d.querySelectorAll('a[href]').length,1);assert.equal(d.querySelector('a[href]').getAttribute('href'),'https://lanzaihua.github.io/');assert(s.includes('safe text'));});

