import {readFileSync, readdirSync, existsSync} from 'node:fs';
import {join} from 'node:path';
const base = (process.env.SITE_BASE || '/hetero-science/').replace(/\/$/, '') + '/';
const pages = readdirSync('dist',{recursive:true}).filter(p=>p.endsWith('.html'));
if(pages.length<11) throw Error('Incomplete pages');
let n=0;
for(const page of pages){
  const html=readFileSync(join('dist',page),'utf8');
  if(!html.includes('<h1')||!html.includes('lang="zh-CN"')) throw Error(page);
  for(const [,attr] of html.matchAll(/\b(?:href|src)="([^"]+)"/g)){
    if(/^(https?:|mailto:|data:)/.test(attr))continue;
    const u=new URL(attr,'https://test.invalid'+base+page.replaceAll('\\','/'));
    let path=u.pathname.slice(base.length);
    if(!path||path.endsWith('/'))path+='index.html';
    const file=join('dist',path);
    if(!u.pathname.startsWith(base)||!existsSync(file)) throw Error(page+' → '+attr);
    if(u.hash&&!/^#figure-[123]$/.test(u.hash)&&!readFileSync(file,'utf8').includes('id="'+u.hash.slice(1)+'"'))throw Error(page+' → '+attr);
    n++;
  }
}
console.log('Checked '+pages.length+' HTML pages and '+n+' internal references');
