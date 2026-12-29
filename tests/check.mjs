import fs from 'node:fs';
import {chromium} from 'playwright-core';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {papers} from '../src/data.mjs';
const base=process.env.TEST_BASE||'http://127.0.0.1:4368/';
const pages=fs.readdirSync('dist',{recursive:true}).filter(f=>f.endsWith('index.html')).map(f=>f.replaceAll('\\','/').replace('index.html',''));
const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'});
const log={time:new Date(),browser:b.version(),base,checks:[],errors:[],axe:[],flows:[]};
fs.mkdirSync('review',{recursive:true});
let refs=new Set,external=new Set,links=0;
try{
const c=await b.newContext({permissions:['clipboard-write','clipboard-read'],reducedMotion:'reduce'});
c.setDefaultTimeout(4000);
c.on('page',p=>p.on('pageerror',e=>log.errors.push(e.message)));
const tasks=[...pages];
await Promise.all(Array.from({length:3},async()=>{
 const p=await c.newPage();
 while(tasks.length){
  const r=tasks.shift();
  const resp=await p.goto(base+r);
  if(!r||r==='en/')assert.equal(await p.locator('.intro a[href="#research"],.intro a[href$="resources/"]').count(),0);
  if(/^(en\/)?(research|results|people|contributions|resources|connect)\/$/.test(r)){
   assert.equal(await p.locator('article h1').count(),0);
   assert.equal(await p.locator('.crumb h1').innerText(),await p.locator('.strip [aria-current]').innerText());
  }
  const isEn=r.startsWith('en/');
  assert.equal(await p.locator('#language').evaluate(el=>el.href),base+(isEn?r.slice(3):'en/'+r));
  if(isEn)assert(!/[\u4e00-\u9fff]/.test(await p.evaluate(()=>document.body.innerText.replace('中文',''))),r);
  assert.equal(resp.status(),200);
  assert(await p.locator('.brand img').evaluate(img=>img.naturalWidth>0&&img.alt===''));
  for(const url of await p.locator('a,link[href],script[src],img[src]').evaluateAll(list=>list.map(el=>el.href||el.src))){
   if(url.startsWith(base)){refs.add(url);links++}else external.add(url);
  }
  await p.addScriptTag({path:createRequire(import.meta.url).resolve('axe-core/axe.min.js')});
  for(const [width,height] of [[320,568],[390,844],[768,1024],[1440,960]]){
   await p.setViewportSize({width,height});
   for(const zoom of [100,200]){
    const data=await p.evaluate(zoom=>{
     document.documentElement.style.fontSize=zoom+'%';
     const all=[...document.querySelectorAll('a,button,input')].filter(el=>el.checkVisibility()&&!el.matches('.skip'));
     const rect=el=>el.getBoundingClientRect();
     const small=all.filter(el=>rect(el).width<43.9||rect(el).height<43.9).map(el=>el.innerText||el.id);
     const over=all.filter(el=>rect(el).right>innerWidth+.1 ||rect(el).left<-.1).map(el=>el.innerText);
     return {overflow:document.documentElement.scrollWidth-innerWidth,small,over,lang:document.documentElement.lang,h1:document.querySelectorAll('h1').length};
    },zoom);
    log.checks.push({r,width,zoom,...data});
    if(data.overflow||data.over.length||data.lang!==(r.startsWith('en/')?'en':'zh-CN')||data.h1!==1)log.errors.push({r,width,zoom,...data});
    if(zoom===100&&width===390){
     const result=await p.evaluate(async()=>{let res=await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});
      return {passes:res.passes.length,incomplete:res.incomplete.map(v=>v.id),violations:res.violations.map(v=>[v.id,v.nodes.map(x=>x.target)])}});
     log.axe.push({r,...result});
    }
    if(zoom===100||width===320&&['','papers/fourier-neural-operator/'].includes(r))await p.screenshot({path:'review/'+(r.replaceAll('/','-')||'home-')+width+'-'+zoom+'.png',fullPage:true});
   }
  }
 }
 await p.close()
}));
log.links={count:links,unique:refs.size,external:[...external]};
for(const url of refs){
 const u=new URL(url), hash=u.hash.slice(1);u.hash='';
 const res=await c.request.get(u.href);
 if(!res.ok()||hash&&!(await res.text()).includes('id="'+hash+'"'))log.errors.push(url);
}
const p=await c.newPage();
await p.goto(base);await p.keyboard.press('Tab');assert(await p.locator('.skip:focus').count());await p.keyboard.press('Enter');assert(await p.locator('#main:focus').count());log.flows.push('skip');
await p.locator('#find').focus();await p.keyboard.press('Enter');await p.keyboard.type('not_a_match');assert(await p.locator('dialog p').innerText().then(t=>t.includes('没有')));
await p.keyboard.press('Escape');assert(await p.locator('#find:focus').count());log.flows.push('search-escape');
assert(await p.locator('main .papers').count()===0);
assert(await p.locator('.cover').evaluate(el=>el.naturalWidth>0));
for(const prefix of ['', 'en/']){
 await p.goto(base+prefix);
 assert.equal(await p.locator('main .members,main #members').count(),0);
 assert.equal(await p.locator('.reading h2').first().innerText(),prefix?'Recent Work':'近期成果展示');
 for(const path of ['people/','contributions/','connect/']){
  await p.locator('.strip a[href$="'+path+'"]').click();
  assert.equal(p.url(),base+prefix+path);
  assert.equal(await p.locator('.strip a[aria-current]').innerText(),await p.locator('h1').innerText());
  if(path==='people/')assert.equal(await p.locator('.members li').count(),2);
  if(path==='contributions/')assert.equal(await p.locator('.work li').count(),2);
 }
}
await p.goto(base);
for (const item of await p.locator('.work a').all()){
 assert.equal(await item.evaluate(el=>getComputedStyle(el).textDecorationLine),'none');
 await item.hover();
 assert.equal(await item.evaluate(el=>getComputedStyle(el).textDecorationLine),'underline');
}
log.flows.push('members-contribution-hover');
const first=p.locator('.areas a').first();
assert.equal(await first.evaluate(el=>getComputedStyle(el).textDecorationLine),'none');
await first.hover();
assert.equal(await first.evaluate(el=>getComputedStyle(el).textDecorationLine),'underline');
await first.click();
assert(p.url().endsWith('research/#heterogeneous'));
assert.equal(await p.locator('.direction svg').count(),6);
assert.equal(await p.locator('article a,article button').count(),0);
assert(!/[？?]/.test(await p.locator('article').innerText()));
await p.fill('#keywords','网格间距');await p.press('#keywords','Enter');
await p.waitForSelector('dialog[open]');await p.press('dialog input','Enter');
await p.waitForURL('**/research/#numerics');
await p.goto(base+'resources/');
assert.equal(await p.locator('a[href*="/issues"]').count(),1);
assert.equal(await p.locator('footer a[href*="/issues"]').count(),1);
log.flows.push('cover-hover-directions-search-footer');
await p.goto(base+'results/');
await p.locator('.papers h3 a[href*="sparse-matrix"]').click();assert(p.url().endsWith('papers/sparse-matrix/'));
await p.locator('[data-copy]').click();await p.getByText('已复制引用').first().waitFor();
const clip=await p.evaluate(()=>navigator.clipboard.readText());
assert(clip.includes(papers[0].doi)&&clip.includes(papers[0].title)&&clip.includes(papers[0].authors.join(', ')));
await p.locator('.detail a[href$="research/#heterogeneous"]').click();assert(p.url().endsWith('research/#heterogeneous'));await p.goBack();assert(p.url().endsWith('papers/sparse-matrix/'));log.flows.push('direction-paper-copy-direction-history');
await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:null,configurable:true}));await p.locator('[data-copy]').click();assert(await p.locator('textarea').isVisible());log.flows.push('clipboard-fallback');
await p.goto(base+'visual/');await p.locator('[data-pick]').nth(1).click();await p.locator('input[type=range]').focus();await p.keyboard.press('ArrowRight');
assert.equal(await p.locator('output').innerText(),'51%');
const download=p.waitForEvent('download');await p.click('#save-plot');assert.equal((await download).suggestedFilename(),'surface-2-51.png');
await p.reload();assert.equal(await p.locator('output').innerText(),'51%');await p.click('#reset');assert.equal(await p.locator('output').innerText(),'50%');log.flows.push('canvas-change-export-reload-reset');
await p.goto(base+'papers/fourier-neural-operator/');await p.setViewportSize({width:320,height:568});
const stress=await p.evaluate(()=>{
 document.documentElement.style.fontSize='200%';
 for(const sel of ['h1','.authors','.doi'])document.querySelector(sel).textContent+='X'.repeat(240);
 return document.documentElement.scrollWidth===320;
});
assert(stress);log.flows.push('long-unbroken-strings');
await p.goto(base);await p.setViewportSize({width:320,height:568});
await p.evaluate(()=>document.documentElement.style.fontSize='200%');await p.click('#find');
assert(await p.evaluate(()=>{const e=document.querySelector('dialog');return e.scrollWidth<=e.clientWidth+1}));log.flows.push('dialog-200');
await p.fill('dialog input','Kovachki');await p.keyboard.press('Enter');await p.waitForURL('**/papers/fourier-neural-operator/');log.flows.push('search-author');
await p.goto(base+'research/#ai');await p.click('#language');await p.waitForURL('**/en/research/#ai');
await p.goto(base+'en/');await p.fill('#keywords','grid spacing');await p.press('#keywords','Enter');await p.press('dialog input','Enter');await p.waitForURL('**/en/research/#numerics');
await p.goto(base+'en/papers/fourier-neural-operator/');await p.click('[data-copy]');await p.getByText('Citation copied').waitFor();
assert((await p.evaluate(()=>navigator.clipboard.readText())).includes('Preprint'));
await p.goto(base+'en/visual/?value=75#figure-2');await p.click('#language');await p.waitForURL(base+'visual/?value=75#figure-2');
assert.equal(await p.inputValue('#parameter'),'75');log.flows.push('bilingual-anchor-search-citation-plot');
}finally{
 await b.close();
 fs.writeFileSync('review/checks.json',JSON.stringify(log,null,2));
 console.log({count:log.checks.length,errors:log.errors.slice(0,3),exceptions:log.errors.length,small:[...new Set(log.checks.flatMap(x=>x.small))].slice(0,12),axe:log.axe.filter(x=>x.violations.length),links:log.links?.unique,flows:log.flows});
}
assert.equal(log.errors.length,0);assert(!log.axe.some(r=>r.violations.length));
