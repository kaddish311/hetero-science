import {lab,people,calls,news,papers,topics,materials} from './data.mjs';
export {lab,people,news,papers,topics};
export const link=(path='')=>import.meta.env.BASE_URL.replace(/\/$/,'')+'/'+path;
export const topicURL=t=>link('research/#'+t.id);
export const paperURL=p=>link('papers/'+p.id+'/');
export const citation=(p,tr=x=>x)=>[p.authors.join(', ')+'.',p.title+'.',p.venue+', '+p.year+'.',p.status==='正式发表'?'':'('+tr(p.status)+')',p.doi?'https://doi.org/'+p.doi:''].filter(Boolean).join(' ');
export const team=papers.filter(p=>p.scope==='team');
export const external=papers.filter(p=>p.scope==='external');
export const related=ids=>topics.filter(t=>ids.includes(t.id));
export const members=ids=>people.filter(m=>m.topics.some(id=>ids.includes(id)));
export const day=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Shanghai'});
export const archive=c=>c.deadline<day();
export const canJoin=!!(calls.length||lab.contact||people.some(m=>m.active&&m.contact));
export const listLabel=team.length?'研究成果':'参考文献';
export const joinLabel=calls.length?'加入我们':'联系团队';
export const nav=[
  ['','首页'],['research/','研究方向'],['people/','团队成员'],
  ['contributions/','团队贡献'],...(papers.length?[['results/',listLabel]]:[]),
  ['resources/','学术资源'],['connect/','联系我们']
];
function requireData(ok,id){if(!ok)throw Error('缺项或关联无效：'+id)}
function url(v){return /^https:\/\/[^\s]+$/.test(v)}
const topicIds=new Set(topics.map(t=>t.id));
for (const group of [papers,topics,people]){
 let seen=new Set();
 for(const v of group){
  requireData(/^[a-z0-9-]+$/.test(v.id)&&!seen.has(v.id),v.id);seen.add(v.id);
  if(group!==topics)requireData(v.topics.length&&v.topics.every(id=>topicIds.has(id)),v.id);
 }
}
for(const p of papers){
 requireData(['预印本','已接收','正式发表'].includes(p.status)&&['team','external'].includes(p.scope)&&p.title&&p.authors.length&&p.authors.every(Boolean)&&p.venue&&Number.isInteger(p.year)&&url(p.source)&&(!p.doi||/^10\.\d{4,9}\/\S+$/.test(p.doi)),p.id);
 if(p.scope==='team')requireData(url(p.attribution),p.id+' 团队归属');
}
const contact=v=>!v||url(v)||/^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
for(const m of people)requireData(m.name&&m.role&&typeof m.active==='boolean'&&url(m.source)&&contact(m.contact),m.id);
for(const c of calls)requireData(c.year&&c.title&&c.conditions&&c.materials&&url(c.channel)&&url(c.source)&&/^\d{4}-\d{2}-\d{2}$/.test(c.deadline)&&new Date(c.deadline).toISOString().slice(0,10)===c.deadline,c.title);
for(const n of news)requireData(n.title&&n.date&&url(n.source),n.title);
requireData((!lab.institution||url(lab.institutionUrl))&&(!lab.contact||contact(lab.contact)&&url(lab.contactSource)),'机构或联系来源');
for(const [name,v] of [...Object.values(materials),...papers.flatMap(p=>p.resources||[])])requireData(name&&url(v),name);
