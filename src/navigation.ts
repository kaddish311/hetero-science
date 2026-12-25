const menu=document.querySelector<HTMLButtonElement>('#menu')!;
const nav=document.querySelector<HTMLElement>('#nav')!;
const groups=Array.from(nav.querySelectorAll<HTMLDetailsElement>('details'));
const language=document.querySelector<HTMLAnchorElement>('#language')!;
const narrow=matchMedia('(max-width: 990px)');
const closeGroups=(except?:HTMLDetailsElement)=>{
  for(const group of groups)if(group!==except)group.open=false;
};
function syncHash(){
  language.hash=location.hash;
  const research=document.getElementById('research');
  if (!research)return;
  const anchor=location.hash;
  const current=anchor==='#outputs'?'#outputs':
    research.contains(document.getElementById(anchor.slice(1)))?'#research':'';
  for(const a of nav.querySelectorAll<HTMLAnchorElement>('a.primary')){
    if(a.hash===current)a.setAttribute('aria-current',current?'location':'page');
    else a.removeAttribute('aria-current');
  }
}
syncHash();
window.addEventListener('hashchange',syncHash);
window.addEventListener('pageshow',syncHash);

function toggle(open=false){
  closeGroups();
  menu.setAttribute('aria-expanded',String(open));
  nav.classList.toggle('open',open);
}
// Opening is left to native summary activation. Hover and focus never open a menu.
for(const group of groups){
  group.addEventListener('toggle',()=>{
    if(!group.open)return;
    closeGroups(group);
    if(narrow.matches){
      const area=nav.getBoundingClientRect(), bounds=group.getBoundingClientRect();
      if(bounds.bottom>area.bottom)nav.scrollTop+=Math.min(bounds.top-area.top,bounds.bottom-area.bottom);
    }
  });
  group.addEventListener('keydown',e=>{
    if(!group.open||!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
    e.preventDefault();
    const links=Array.from(group.querySelectorAll('a'));
    const index=links.indexOf(document.activeElement as HTMLAnchorElement);
    const move=e.key==='ArrowUp'?-1:1;
    const next=e.key==='Home'?0:e.key==='End'?links.length-1:
      index<0?(move===1?0:links.length-1):(index+move+links.length)%links.length;
    links[next].focus();
  });
}
menu.onclick=()=>{
  const open=!nav.classList.contains('open');
  toggle(open);
  if(open){
    nav.scrollTop=0;
    nav.querySelector<HTMLElement>('.primary')?.focus({preventScroll:true});
  }
};
document.addEventListener('click',e=>{
  const el=e.target as Element;
  if(!el.closest('#nav,#menu')||el.closest('a'))toggle();
  else if(!el.closest('details'))closeGroups();
});
document.addEventListener('focusin',e=>{
  const el=e.target as Element;
  if(!el.closest('#nav,#menu'))toggle();
  else closeGroups(el.closest('details')??undefined);
});
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return;
  const active=groups.find(g=>g.open);
  if(active){closeGroups();active.querySelector('summary')?.focus()}
  else if(nav.classList.contains('open')){toggle();menu.focus()}
});
narrow.addEventListener('change',()=>toggle());
window.addEventListener('pagehide',()=>toggle());
nav.addEventListener('keydown',e=>{
  if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
  const current=(e.target as Element).closest<HTMLElement>('.primary');
  if(!current || narrow.matches)return;
  const list=Array.from(nav.querySelectorAll<HTMLElement>('.primary'));
  const index=list.indexOf(current);
  if(index<0)return;
  e.preventDefault();
  const next=list[(index+(e.key==='ArrowLeft'?-1:1)+list.length)%list.length];
  closeGroups();
  next.focus();
});

const dialog=document.querySelector('dialog')!, input=dialog.querySelector('input')!;
const items=Array.from(dialog.querySelectorAll('a'));
const normalize=(s:string)=>s.normalize('NFKC').trim().toLowerCase();
const searchIndex=items.map(a=>normalize([a.querySelector('span')?.textContent,a.querySelector('small')?.textContent,a.dataset.terms].join(' ')));
const results=dialog.querySelector('.results')!;
function filter(){
  const terms=normalize(input.value).split(/\s+/);
  items.forEach((a,i)=>{a.hidden=!terms.every(term=>searchIndex[i].includes(term))});
  results.scrollTop=0;
  dialog.querySelector('p')!.hidden=items.some(a=>!a.hidden);
}
input.oninput=filter;
document.querySelector<HTMLButtonElement>('#search')!.onclick=()=>{
  toggle();dialog.showModal();input.focus();input.select();filter();
};
dialog.onclick=e=>{if(e.target===dialog||(e.target as Element).closest('button,a'))dialog.close()};
input.onkeydown=e=>{
  if(e.isComposing)return;
  if(e.key==='Enter')items.find(a=>!a.hidden)?.click();
  if(e.key==='ArrowDown'){
    e.preventDefault();
    items.find(a=>!a.hidden)?.focus();
  }
};
results.addEventListener('keydown',e=>{
  if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;
  const visible=items.filter(a=>!a.hidden);
  const index=visible.indexOf(document.activeElement as HTMLAnchorElement);
  if(index===-1)return;
  e.preventDefault();
  (visible[index+(e.key==='ArrowDown'?1:-1)]||input).focus();
});

document.documentElement.classList.add('enhanced');
