import {articles,profiles} from '../../collections';
import {translate} from '../../content';
import {solve,csv,matrix,defaults} from '../../heat';
export function getStaticPaths(){
  return ['heat.csv','heat.mtx','search-zh.json','search-en.json'].map(file=>({params:{file}}));
}
export function GET({params}:{params:{file:string}}){
  if(params.file.startsWith('search-')){
    const t=translate(params.file==='search-en.json'?'en':'zh');
    const entries=Object.entries(articles).map(([path,article])=>{
      const lines=[...(profiles[path]??[]),...article.rows].flatMap(row=>[
        t(row.title),t(row.text),row.action?t(row.action.label):''
      ]);
      return [path,[t(article.intro),...lines].filter(Boolean).join('\n')];
    });
    return Response.json(Object.fromEntries(entries));
  }
  const value=params.file==='heat.csv'?csv(solve(defaults)):matrix(defaults.n);
  return new Response(value,{headers:{'Content-Type':'text/plain;charset=UTF-8'}});
}
