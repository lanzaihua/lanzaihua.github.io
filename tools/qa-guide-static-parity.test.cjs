const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{parseHTML}=require('linkedom');
const {readmeGuide,buildReadmeGuideData}=require('./build-readme-guide');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),parse=s=>parseHTML(s).document,hash=s=>crypto.createHash('sha256').update(s).digest('hex');
test('ten in-app guide datasets preserve exact README source and no standalone guide pages',()=>{
const locales=require('./guide-locales.json'),expected=buildReadmeGuideData(root).pages,pin=hash(JSON.stringify(expected));
for(const l of Object.keys(locales)){
 const md=l==='zh-CN'?'README.md':'README.'+l+'.md',file='readme/'+l+'.json';
 const payload=JSON.parse(read(file)),old=l==='zh-CN'?'guide.html':'guide-'+l+'.html';
 assert.equal(payload.pin,pin);assert.deepEqual(payload.page,expected[l]);
 assert.equal(payload.page.sha256,hash(read(md)));assert.equal(read(file),read('dist-pages/'+file));
 const d=parse('<article>'+payload.page.body+'</article>');assert(!d.querySelector('a[href^="https://github.com/"]'));
 for(const image of d.querySelectorAll('img'))assert(fs.existsSync(path.join(root,'dist-pages',image.getAttribute('src'))));
 for(const dir of ['','dist/','dist-pages/'])assert(!fs.existsSync(path.join(root,dir+old)));
}
const html=read('index.html');assert(html.includes('BUILTIN_README_PIN="'+pin+'"'));assert(html.includes('BUILTIN_README={}'));assert(read('dist/index.html').includes('BUILTIN_README='+JSON.stringify(expected)));
assert.equal(parse(html).querySelector('.home-foot .home-repo-link').getAttribute('data-act'),'open-readme-guide');assert(!parse(html).querySelector('a[href*="/README.md"]'));
assert(read('src/js/30-library.js').includes('id="guide-details"'));assert(read('src/js/30-library.js').includes('data-act="open-readme-guide"'));
});
test('guide sanitizer blocks external tracking, scripts, navigation and untrusted links',()=>{let s=readmeGuide('<script>alert(1)</script>\n<img src="https://example.com/track" onerror="alert(1)" alt="safe text">\n<a href="javascript:alert(1)">bad</a>\n<a href="https://github.com/foo">repo</a>\n<a href="https://lanzaihua.github.io/">home</a>').body;
let d=parse(s);assert(!d.querySelector('script,img,[onerror]'));assert.equal(d.querySelectorAll('a[href]').length,1);assert.equal(d.querySelector('a[href]').getAttribute('href'),'https://lanzaihua.github.io/');assert(s.includes('safe text'));});
