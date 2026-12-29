// Orthographic projection of a sampled scalar field. One render per change.
(() => {
  const canvas = document.querySelector('canvas[data-field]');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  // Use the same tokens for the page, the canvas and exported PNGs.
  const style=getComputedStyle(canvas);
  const color=name=>style.getPropertyValue('--color-'+name).trim();
  const slate=color('slate'), accent=color('accent'), haze=color('haze');
  const rgb=hex=>hex.slice(1).match(/../g).map(pair=>parseInt(pair,16)).join(',');
  const slateRGB=rgb(slate), accentRGB=rgb(accent), hazeRGB=rgb(haze);
  const explorer=canvas.closest('.lab');
  if(explorer)explorer.querySelectorAll('button,input').forEach(el=>el.disabled=false);
  const slider = document.querySelector('#parameter');
  const slides = Array.from(document.querySelectorAll('[data-slide]'));
  let current = 0, frame, lastDraw;
  const {sin,cos,exp,hypot,PI} = Math;
  function draw(){
    const w=canvas.clientWidth, h=canvas.clientHeight;
    if (!w || !h) return;
    // Cap pixel cost on 4K and high-density displays.
    const d=Math.min(2,Math.max(1.35,window.devicePixelRatio || 1),Math.sqrt(4000000/(w*h)));
    // ResizeObserver can fire immediately after the initial paint.
    const key=[w,h,d,current,slider?.value].join(':');
    if(lastDraw===key)return;
    lastDraw=key;
    canvas.width=w*d;canvas.height=h*d;
    ctx.scale(d,d);
    const a = slider ? Number(slider.value)/100 : .5;
    const phase=(a-.5)*2*PI;
    const wave = (u,v)=>.70*cos(2.68*u+1.48*v+phase)+.39*sin(3.4*v-1.15*u+.62)+.19*cos(5.2*u-2.6*v+1.2)+.10*sin(5*u+4*v);
    const gaussian = (u,v)=>1.35*exp(-((u-.25)**2+(v+.32)**2)/(.13+a*.85))+.84*exp(-((u+1.15)**2+(v-.3)**2)/(.12+a*.45));
    const ripple = (u,v)=>cos((5+10*a)*hypot(u,v))*exp(-(u*u+v*v)/2);
    const f=[wave,gaussian,ripple][current];
    const lab=!!slider, mobile=w/h<1.1;
    const sx=h*(lab ? .405 : mobile ? .44 : .515), cx=w*(lab ? .5 : mobile ? .55 : .71);
    const sy=h*(current===0 ? .255 : .293);
    const mid=h*(current===0 ? .565 : .615);
    let seed=43;
    const rand=()=>((seed=seed*16807%2147483647)/2147483647);
    const dust=(n)=>{
      for(let i=0;i<n;i++){
        const x=rand()*w,y=rand()*h,s=rand()**4;
        ctx.fillStyle='rgba('+hazeRGB+','+(.15+s*.65)+')';
        ctx.beginPath();ctx.arc(x,y,.32+1.06*s,0,PI*2);ctx.fill();
        if(s>.9){
          ctx.fillStyle='rgba('+accentRGB+',.10)';ctx.beginPath();ctx.arc(x,y,3.6,0,PI*2);ctx.fill();
        }
      }
    };
    dust(w*h/1100);
    const rows=lab?105:90, step=Math.max(3.2,sx/58);
    let last=[];
    for(let i=0;i<=rows;i++){
      const t=i/rows, v=(t-.5)*4.65, row=[];
      for(let j=0;j<=(w+step)/step;j++){
        const x=j*step, u=(x-cx)/sx-.34*v, z=f(u,v);
        const y=mid+v*h*.173-z*sy-u*h*.038;
        row.push({x,y});
      }
      const line=new Path2D();
      const ink=ctx.createLinearGradient(0,0,0,h);
      const br=.15+.85*Math.sin(PI*t)**.62;
      ink.addColorStop(0,'rgba('+slateRGB+','+br+')');
      ink.addColorStop(.31,'rgba('+accentRGB+','+br+')');
      ink.addColorStop(.60,'rgba('+slateRGB+','+br*.85+')');
      ink.addColorStop(1,'rgba('+hazeRGB+','+br*.48+')');
      for(const p of row)line.lineTo(p.x,p.y);
      ctx.strokeStyle=ink;ctx.lineWidth=i%6===0?1.1:.56;
      ctx.stroke(line);
      if(last.length){
        ctx.beginPath();
        for(let j=0;j<row.length-1;j+=2){
          const p=row[j], q=last[j];
          ctx.moveTo(q.x,q.y);ctx.lineTo(p.x,p.y);
        }
        ctx.lineWidth=.35;ctx.globalAlpha=.68;ctx.stroke();ctx.globalAlpha=1;
      }
      for(let j=i%2;j<row.length;j+=2){
        const {x,y}=row[j], bright=rand();
        ctx.fillStyle=y<h*.44?slate:y<h*.68?accent:haze;
        ctx.globalAlpha=br*(.25+.75*bright);
        ctx.beginPath();ctx.arc(x,y,.52+.65*bright+(bright>.976?1.1:0),0,PI*2);ctx.fill();
      }
      ctx.globalAlpha=1;last=row;
    }
    dust(w*h/2200);
  }
  function queue(){
    if(frame !== undefined)return;
    frame=requestAnimationFrame(()=>{frame=undefined;draw()});
  }
  function save(){
    if(!slider)return;
    const url=new URL(location.href);
    url.hash='figure-'+(current+1);
    if(slider.value==='50')url.searchParams.delete('value');
    else url.searchParams.set('value',slider.value);
    const alternate=document.querySelector('#language');
    if(alternate){
      alternate.hash=url.hash;
      alternate.search=slider.value==='50'?'':'?value='+slider.value;
    }
    if(url.href!==location.href)history.replaceState(null,'',url);
  }
  function select(i,value='50'){
    if (!slides.length) { queue();return; }
    current=(i+slides.length)%slides.length;
    slides.forEach((el,j)=>el.hidden=j!==current);
    document.querySelectorAll('[data-pick]').forEach((el,j)=>el.setAttribute('aria-pressed',String(current===j)));
    if(slider){
      slider.value=value;
      document.querySelector('label[for=parameter]').textContent=slides[current].dataset.param;
      document.querySelector('output').textContent=slider.value+'%';
    }
    canvas.setAttribute('aria-label',slides[current].dataset.slide);
    const alternate=document.querySelector('#language');
    if(alternate)alternate.search=slider.value==='50'?'':'?value='+slider.value;
    queue();
  }
  document.querySelectorAll('[data-pick]').forEach((btn,i)=>btn.addEventListener('click',()=>{
    if(i===current)return;
    select(i);save();
  }));
  slider?.addEventListener('input',()=>{
    document.querySelector('output').textContent=slider.value+'%';queue();
  });
  slider?.addEventListener('change',save);
  document.querySelector('#reset')?.addEventListener('click',()=>{select(current);save()});
  document.querySelector('#save-plot')?.addEventListener('click',()=>{
    draw();
    const filename='surface-'+(current+1)+'-'+slider.value+'.png';
    canvas.toBlob(blob=>{
      if(!blob)return;
      const url=URL.createObjectURL(blob);
      const link=document.createElement('a');
      link.href=url;link.download=filename;
      link.click();
      setTimeout(()=>URL.revokeObjectURL(url),10000);
    });
  });
  const load=()=>{
    if(!slider){queue();return}
    if(location.hash&&!/^#figure-[123]$/.test(location.hash)){queue();return}
    const value=new URLSearchParams(location.search).get('value');
    select(location.hash?Number(location.hash.slice(-1))-1:0,value&&/^(100|[0-9]{1,2})$/.test(value)?value:'50');
  };
  if(slider) window.addEventListener('hashchange',load);
  load();
  if ('ResizeObserver' in window) new ResizeObserver(queue).observe(canvas);
  else window.addEventListener('resize',queue);
})();
