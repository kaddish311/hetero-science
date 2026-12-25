import {solve,csv,matrix,defaults} from '../../heat';
export function getStaticPaths(){
  return ['heat.csv','heat.mtx'].map(file=>({params:{file}}));
}
export function GET({params}:{params:{file:string}}){
  const value=params.file==='heat.csv'?csv(solve(defaults)):matrix(defaults.n);
  return new Response(value,{headers:{'Content-Type':'text/plain;charset=UTF-8'}});
}
