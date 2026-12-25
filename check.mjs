import {readFileSync, readdirSync, existsSync} from 'node:fs';
import {join} from 'node:path';
const base = (process.env.SITE_BASE || '/hetero-science/').replace(/\/$/, '') + '/';
const pages = readdirSync('dist',{recursive:true}).filter(p=>p.endsWith('.html'));
const paths = pages.map(p=>p.replaceAll('\\','/'));
const chinese = paths.filter(path=>!path.startsWith('en/'));
if(chinese.length<27||pages.length!==chinese.length*2||chinese.some(p=>!paths.includes('en/'+p))) throw Error('Missing translated page');
let n=0;
for(const page of pages){
  const html=readFileSync(join('dist',page),'utf8');
  const pathName=page.replaceAll('\\','/').replace(/index\.html$/,'');
  const english=pathName.startsWith('en/');
  const alternate=base+(english?pathName.slice(3):'en/'+pathName);
  if((html.match(/<h1\b/g)||[]).length!==1 || !html.includes('<html lang="'+(english?'en':'zh-CN')+'"')) throw Error(page);
  if(!html.includes('id="language" href="'+alternate+'"')) throw Error('Language switch: '+page);
  if(english && /\p{Script=Han}/u.test(html)) throw Error('Untranslated text: '+page);
  if(['','en/','research/','en/research/'].includes(pathName)){
    const cards=[...html.matchAll(/class="topic-link" href="([^"]+)"[^>]*>\s*<svg[^>]*data-topic="([^"]+)"/g)];
    if(cards.length!==6 || new Set(cards.map(c=>c[2])).size!==6 || cards.some(([,link,id])=>!link.endsWith('/research/'+id+'/'))) throw Error('Topic icons: '+page);
  }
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
