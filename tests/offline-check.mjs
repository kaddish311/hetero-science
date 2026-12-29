import {chromium} from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const b=await chromium.launch({channel:'chrome'});
const errors=[];let count=0;
try{
const p=await b.newPage({viewport:{width:320,height:650}});
p.on('pageerror',e=>errors.push(e.message));p.on('requestfailed',r=>errors.push(r.url()));
for(const file of fs.readdirSync('offline',{recursive:true}).filter(f=>f.endsWith('index.html'))){
 await p.goto(pathToFileURL(path.resolve('offline',file)).href);
 for(const href of await p.locator('a').evaluateAll(nodes=>nodes.map(n=>n.href))){
  if(href.startsWith('file:')){assert(fs.existsSync(new URL(href)));count++}
 }
 assert(await p.locator('h1').isVisible());
}
await p.goto(pathToFileURL(path.resolve('offline/index.html')).href);
await p.addStyleTag({content:':root{font-size:200%}'});
await p.screenshot({path:'review/zoom.png'});
await p.click('#find');await p.fill('dialog input','Kovachki');await p.keyboard.press('Enter');await p.waitForURL('**/fourier-neural-operator/index.html');
await p.goto(pathToFileURL(path.resolve('offline/visual/index.html')).href);await p.locator('[data-pick]').last().click();assert(p.url().endsWith('#figure-3'));
console.log(count,errors);assert(!errors.length);
fs.writeFileSync('review/offline.json',JSON.stringify({count,errors,search:true,visual:true}));
}finally{await b.close()}
