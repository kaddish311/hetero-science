// Interior points of the unit square. First row starts at the bottom left.
export type Setup={n:number; steps:number; local:boolean};
export const defaults:Setup={n:16,steps:200,local:false};
export function solve({n,steps,local}:Setup) {
  const stride=n+2, h=1/(n+1);
  let u=new Float64Array(stride**2), next=new Float64Array(u.length);
  const b=new Float64Array(u.length);
  for(let j=1;j<=n;j++)for(let i=1;i<=n;i++){
    b[j*stride+i]=(!local||(i<=n/2&&j>n/2))?h*h:0;
  }
  for(let k=0;k<steps;k++){
    for(let j=1;j<=n;j++)for(let p=j*stride+1;p<=j*stride+n;p++){
      next[p]=(u[p-1]+u[p+1]+u[p-stride]+u[p+stride]+b[p])/4;
    }
    const tmp=u;u=next;next=tmp;
  }
  let residual=0,norm=0,peak=0;
  const samples=[];const colors=[];
  for(let j=1;j<=n;j++)for(let i=1;i<=n;i++){
    const p=j*stride+i;
    const r=b[p]-(4*u[p]-u[p-1]-u[p+1]-u[p-stride]-u[p+stride]);
    peak=Math.max(peak,u[p]);
    norm+=b[p]**2;residual+=r*r;
    samples.push([samples.length+1,i*h,j*h,b[p],u[p],r]);
    colors[(n-j)*n+i-1]=palette(u[p]);
  }
  return {samples,colors,peak,relative:Math.sqrt(residual/norm),nnz:5*n*n-4*n};
}
const stops=[[12,35,86],[25,95,207],[16,184,195],[142,235,180],[255,213,95]];
export function palette(v:number){
  const x=Math.max(0,Math.min(4,v/.02));
  const k=Math.min(3,Math.floor(x));
  return 'rgb('+stops[k].map((a,i)=>Math.round(a+(x-k)*(stops[k+1][i]-a))).join(',')+')';
}
export function csv(field:ReturnType<typeof solve>){
  return ['id,x,y,b,u,residual',...field.samples.map(arr=>arr.join(','))].join('\n')+'\n';
}
export function matrix(n:number){
  const rows=['%%MatrixMarket matrix coordinate real general','% Interior nodes, x changes fastest. Zero Dirichlet boundary.',[n*n,n*n,5*n*n-4*n].join(' ')];
  for(let p=1;p<=n*n;p++){
    if(p>n)rows.push([p,p-n,-1].join(' '));
    if((p-1)%n)rows.push([p,p-1,-1].join(' '));
    rows.push([p,p,4].join(' '));
    if(p%n)rows.push([p,p+1,-1].join(' '));
    if(p<=n*n-n)rows.push([p,p+n,-1].join(' '));
  }
  return rows.join('\n')+'\n';
}
