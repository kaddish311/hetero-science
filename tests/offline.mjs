import fs from 'node:fs';
import path from 'node:path';
const root='offline';
for(const f of fs.readdirSync('dist',{recursive:true})){
 const file=path.join('dist',f),out=path.join(root,f);
 if(!fs.statSync(file).isFile())continue;
 fs.mkdirSync(path.dirname(out),{recursive:true});
 if(!file.endsWith('.html')){fs.copyFileSync(file,out);continue}
 const doc=fs.readFileSync(file,'utf8').replace(/(href|src)="\/([^"]*)"/g,(_,attr,ref)=>{
  const [p,hash]=ref.split('#'),dest=path.join(root,p,!p||p.endsWith('/')?'index.html':'');
  if(!fs.existsSync(path.join('dist',path.relative(root,dest))))throw Error('Build without SITE_BASE before offline export');
  return attr+'="'+path.relative(path.dirname(out),dest).replaceAll('\\','/')+(hash?'#'+hash:'')+'"';
 });
 fs.writeFileSync(out,doc);
}
console.log('offline/index.html');
