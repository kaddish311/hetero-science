// Temporary synthetic site, outside the public build. Never use for publication.
import {build} from 'astro';
import {chromium} from 'playwright-core';
import fs from 'node:fs';

import path from 'node:path';

import assert from 'node:assert/strict';
const temp=fs.mkdtempSync(path.join(process.cwd(),'astro-lab-test-'));

const fake='https://example.invalid/';
const call={title:'测试通知',year:2099,deadline:'2099-03-01',conditions:'测试条件',materials:'测试材料',source:fake,channel:fake+'apply'};
const person={id:'demo',name:'测试角色',role:'测试岗位',lead:true,active:true,contact:fake+'contact',source:fake,topics:['heterogeneous']};
const extra={scope:'team',title:'测试文献',authors:['测试作者'],lang:'zh-CN',status:'已接收',year:2099,venue:'测试出处',featured:true,id:'test',topics:person.topics,source:fake,attribution:fake};
const replace={people:[person,{...person,id:'alumni',active:false,name:'归档角色'}],calls:[call,{...call,year:2000,deadline:'2000-01-01'}],news:[{title:'测试新闻',date:'2000-01-01',source:fake}]};
await build({outDir:temp,logLevel:'error',vite:{plugins:[{name:'isolated-fixtures',enforce:'pre',transform(code,id){
 if(!id.endsWith('/src/data.mjs'))return;
 for(const [key,val] of Object.entries(replace))code=code.replace('export const '+key+' = [];','export const '+key+' = '+JSON.stringify(val)+';');
 return code+'\npapers.unshift('+JSON.stringify(extra)+');';
}}]}});
const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'});
try{
const p=await b.newPage({viewport:{width:320,height:568}});p.setDefaultTimeout(3000);
await p.route('**/*',r=>{
 const u=new URL(r.request().url());
 if(u.origin!=='https://fixture.invalid')return r.abort();
 const f=path.join(temp,u.pathname.slice(1),u.pathname.endsWith('/')?'index.html':'');
 return fs.existsSync(f)?r.fulfill({path:f}):r.fulfill({status:404,body:''})
});
const base='https://fixture.invalid/';
await p.goto(base);
assert(await p.getByText('测试新闻').isVisible());
await p.locator('.strip a[href$="publications/"]').click();const paperLink=p.getByRole('link',{name:'测试文献'});assert.equal(await paperLink.evaluate(e=>getComputedStyle(e).textDecorationLine),'underline');await paperLink.click();
assert.equal(await p.locator('.doi').count(),0);assert.equal(await p.locator('.detail .inline a').count(),2);
assert(await p.getByText('（方向负责人）',{exact:false}).first().isVisible());
assert(await p.getByRole('link',{name:'联系测试角色'}).isVisible());
assert.equal(await p.getByRole('link',{name:'联系归档角色'}).count(),0);
await p.locator('.next').click();
assert.equal(await p.locator('[data-channel]').count(),1);
assert.equal(await p.locator('[data-old=true] [data-channel]').count(),0);
assert(await p.getByText('测试条件').first().isVisible());
assert(await p.getByText('测试材料').first().isVisible());
await p.evaluate(()=>{document.querySelector('[data-old=false] [data-deadline]').dataset.deadline='2000-03-01';window.dispatchEvent(new Event('pageshow'))});
assert.equal(await p.locator('[data-channel]').count(),0);
assert.equal(await p.locator('[data-old=true] [data-deadline]').count(),2);
await p.goto(base+'people/');assert(await p.getByText('校友',{exact:true}).isVisible());
for(const page of ['','people/','papers/test/','connect/']){
 await p.goto(base+page);
 for(const width of [320,390,768,1440]){
  await p.setViewportSize({width,height:800});
  for(const zoom of [100,200])assert(await p.evaluate(z=>{
   document.documentElement.style.fontSize=z+'%';return document.documentElement.scrollWidth===innerWidth
  },zoom),page+' '+width+' '+zoom)
 }
}
const msg='PASS · synthetic records only · featured paper / accepted / absent DOI and optional resources / direction lead / public contact / alumni / active admissions / archived admissions / simulated expiry / news / 32 reflows';
console.log(msg);fs.mkdirSync('review',{recursive:true});fs.writeFileSync('review/fixture.txt',new Date().toISOString()+'\n'+msg);
}finally{await b.close();fs.rmSync(temp,{recursive:true,force:true})}
