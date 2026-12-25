import {readFileSync, readdirSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';

const base = (process.env.SITE_BASE || '/hetero-science/').replace(/\/$/, '') + '/';
const site = process.env.SITE_ORIGIN || 'https://kaddish311.github.io';
const files = new Set(readdirSync('dist',{recursive:true}).map(p=>p.replaceAll('\\','/')));
const pages = new Map([...files].filter(p=>p.endsWith('.html')).map(p=>[p,readFileSync(join('dist',p),'utf8')]));
const slugs = ['systems','parallel','models'];
const outputPaths = {papers:'', projects:'projects/', package:'software/', patents:'patents/', awards:'awards/'};
let references=0, redirects=0;
assert(pages.size>=54, 'Missing site routes');
for(const [page,html] of pages){
  const route=page.replace(/index\.html$/,'');
  const en=route.startsWith('en/');
  const root=base+(en?'en/':'');
  const local=en?route.slice(3):route;
  const alternate=base+(en?'':'en/')+local;
  assert(pages.has(alternate.slice(base.length)+'index.html'),'Missing translation: '+page);
  assert(html.includes('<html lang="'+(en?'en':'zh-CN')+'"'),page);
  if(en)assert(!/\p{Script=Han}/u.test(html),'Unexpected Chinese text: '+page);
  if(local==='research/'){
    redirects++;
    assert(html.includes('location.replace(')&&html.includes('0;url='+root+'#research"'),page);
    for(const slug of slugs)assert(html.includes('"#'+slug+'"'),page);
  }else{
    assert.equal((html.match(/<h1\b/g)||[]).length,1,page);
    assert(html.includes('id="language" href="'+alternate+'"'),page);
    const langSwitch = html.match(/<a id="language"[^>]*aria-label="([^"]+)"/)?.[1];
    assert(langSwitch?.startsWith(en?'ZH':'EN'),'Language switch name: '+page);
    const searchField = html.match(/<input type="search"[^>]*>/)?.[0];
    assert.equal(searchField?.match(/aria-label="[^"]+"/g)?.length,1,'Search input name: '+page);
    if(local)assert(html.includes('<nav class="crumbs" aria-label="'),'Breadcrumb: '+page);
    assert(!html.includes('研究总览')&&!html.includes('Research overview'),page);
    const footer=html.match(/<footer>([\s\S]*?)<\/footer>/)?.[1] || '';
    assert(!/tablist|tabpanel|bottom-nav|<nav|<details/.test(footer),'Footer contains a menu: '+page);
    const header=html.match(/<header>([\s\S]*?)<\/header>/)?.[1]||'';
    const menus=[...header.matchAll(/<details class="menu-group" name="top-menu">([\s\S]*?)<\/details>/g)];
    assert.equal(menus.length,4,'Four closed disclosure menus: '+page);
    assert.deepEqual(menus.map(m=>m[1].match(/<a href=/g)?.length),[4,3,3,4],page);
    if(local && local!=='people/')assert(/class="lead"[^>]*>[^<]+<\/p>/.test(html),'Missing copy: '+page);
    assert(!footer.includes(root+'research/')&&!footer.includes(root+'results/'),page);
    assert(footer.includes('id="registration"'),page);
    const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(new Set(ids).size,ids.length,'Duplicate ID: '+page);
    for(const [,id] of html.matchAll(/aria-(?:controls|labelledby)="([^"]+)"/g))assert(ids.includes(id),'Missing ID: '+id);
  }
  if(local===''){
    const cards=[...html.matchAll(/class="(topic|output)-link" href="([^"]+)"[^>]*>\s*<svg[^>]*data-topic="([^"]+)"/g)];
    assert.equal(cards.filter(m=>m[1]==='topic').length,6,page);
    assert.equal(cards.filter(m=>m[1]==='output').length,5,page);
    assert.equal(new Set(cards.map(m=>m[3])).size,11,page);
    for(const [,type,path,id] of cards){
      const expected=type==='topic'?'research/'+id+'/':'results/'+outputPaths[id];
      assert.equal(path,root+expected);
      assert(pages.get(path.slice(base.length)+'index.html')?.includes('data-topic="'+id+'"'),path);
    }
  }
  for(const [,attr] of html.matchAll(/\b(?:href|src)="([^"]+)"/g)){
    if(/^(mailto:|data:)/.test(attr))continue;
    const u=new URL(attr,site+base+page);
    if(u.origin!==new URL(site).origin)continue;
    assert(u.pathname.startsWith(base),page+' → '+attr);
    let path=u.pathname.slice(base.length);
    if(!path||path.endsWith('/'))path+='index.html';
    assert(files.has(path),page+' → '+attr);
    assert(!/^(en\/)?research\/index\.html$/.test(path),'Obsolete overview link: '+page);
    if(u.hash)assert(pages.get(path)?.includes('id="'+u.hash.slice(1)+'"'),page+' → '+attr);
    references++;
  }
}
for(const lang of ['zh','en']){
  const data=JSON.parse(readFileSync('dist/files/search-'+lang+'.json','utf8'));
  assert.equal(Object.keys(data).length,pages.size/2-2);
  assert(data['research/numerics/'].includes(lang==='zh'?'中心差分':'centered differences'));
  if(lang==='en')assert(!/\p{Script=Han}/u.test(JSON.stringify(data)));
}
const csv = readFileSync('dist/files/heat.csv','utf8').trim().split(/\r?\n/).slice(1).map(s=>s.split(',').map(Number));
const mtx = readFileSync('dist/files/heat.mtx','utf8').trim().split(/\r?\n/).filter(s=>!s.startsWith('%')).map(s=>s.split(' ').map(Number));
assert.deepEqual(mtx.shift(),[256,256,1216]);
assert.equal(csv.length,256);
assert.equal(mtx.length,1216);
const residual=csv.map(s=>s[3]);
for(const [i,j,a] of mtx)residual[i-1]-=a*csv[j-1][4];
csv.forEach(([id,x,y,b,u,r],i)=>{
  assert.equal(id,i+1);assert(u>0 && u<0.08 && b>0 && x>0 && x<1 && y>0 && y<1);
  assert(Math.abs(residual[i]-r)<1e-12,'Inconsistent sample: '+id);
});
assert.equal(redirects,2);
console.log('Verified '+(pages.size-redirects)+' pages, '+redirects+' legacy redirects and '+references+' internal references');
