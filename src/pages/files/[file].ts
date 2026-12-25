import {articles,profiles} from '../../collections';
import {translate} from '../../content';
export function getStaticPaths(){
  return ['search-zh.json','search-en.json'].map(file=>({params:{file}}));
}
export function GET({params}:{params:{file:string}}){
  const t=translate(params.file==='search-en.json'?'en':'zh');
  const entries=Object.entries(articles).map(([path,article])=>{
    const lines=[...(profiles[path]??[]),...article.rows].flatMap(row=>[
      t(row.title),t(row.text),row.action?t(row.action.label):''
    ]);
    return [path,[t(article.intro),...lines].filter(Boolean).join('\n')];
  });
  return Response.json(Object.fromEntries(entries));
}
