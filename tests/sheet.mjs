import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright-core';
const files=fs.readdirSync('review');
const b=await chromium.launch({channel:'chrome'});
try{const p=await b.newPage();await p.goto(pathToFileURL(path.resolve('offline/index.html')).href);
for(let w of [320,390,768,1440]){
 const names=files.filter(n=>n.endsWith('-'+w+'-100.png'));
 const h=w<500?355:230;
 await p.setViewportSize({width:1260,height:Math.ceil(names.length/5)*(h+25)});
 await p.setContent('<body style="margin:0;display:grid;grid-template-columns: repeat(5,1fr);font:12px Arial;background:#ddd">'+names.map((n)=>'<div style="text-align:center;height:'+(h+25)+'px">'+n.split('-'+w)[0]+'<img style="object-fit:contain;object-position:top;display:block;width:245px;height:'+h+'px" src="../review/'+n+'"></div>').join('')+'</body>');
 await p.screenshot({path:'review/grid-'+w+'.png'})
}
}finally{await b.close()}
