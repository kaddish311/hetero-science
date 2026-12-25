const menu=document.querySelector<HTMLButtonElement>('#menu')!;
const nav=document.querySelector<HTMLElement>('#nav')!;
const triggers=Array.from(nav.querySelectorAll<HTMLButtonElement>('.expand'));
const language=document.querySelector<HTMLAnchorElement>('#language')!;
const panel=(el:HTMLElement)=>document.getElementById(el.getAttribute('aria-controls')!)!;
const narrow=matchMedia('(max-width: 990px)');
const pointer=matchMedia('(hover: hover) and (pointer: fine)');
let pending:number|undefined;
let active:HTMLButtonElement|undefined;
let locked=false;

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

function expand(next?:HTMLButtonElement,pin=false){
  clearTimeout(pending);
  active=next;
  locked=pin;
  for(const trigger of triggers){
    trigger.setAttribute('aria-expanded',String(trigger===next));
    panel(trigger).hidden=trigger!==next;
  }
}
function toggle(open=false){
  expand();
  menu.setAttribute('aria-expanded',String(open));
  nav.classList.toggle('open',open);
}
for(const button of triggers){
  const group=button.parentElement!;
  group.addEventListener('pointerenter',e=>{
    if(!pointer.matches || narrow.matches || e.pointerType!=='mouse')return;
    if(active && panel(active).contains(document.activeElement))return;
    clearTimeout(pending);
    if(button!==active) pending=window.setTimeout(()=>expand(button),85);
  });
  group.addEventListener('pointerleave',e=>{
    if(narrow.matches||e.pointerType!=='mouse')return;
    clearTimeout(pending);
    if(active===button&&!panel(button).contains(document.activeElement))
      pending=window.setTimeout(()=>expand(),160);
  });
  button.addEventListener('click',e=>{
    if(active===button&&(locked||e.detail===0))expand();
    else expand(button,true);
  });
  group.addEventListener('keydown',e=>{
    if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
    e.preventDefault();
    expand(button,true);
    const links=Array.from(panel(button).querySelectorAll('a'));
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
});
document.addEventListener('focusin',e=>{
  const el=e.target as Element;
  if(!el.closest('#nav,#menu'))toggle();
  else if(active&&!active.parentElement?.contains(el))expand();
});
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return;
  if(active){const button=active;expand();button.focus()}
  else if(nav.classList.contains('open')){toggle();menu.focus()}
});
narrow.addEventListener('change',()=>toggle());
window.addEventListener('pagehide',()=>toggle());
nav.addEventListener('keydown',e=>{
  if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
  const current=(e.target as Element).closest<HTMLElement>('.primary');
  if(!current || narrow.matches)return;
  const list=Array.from(nav.querySelectorAll<HTMLElement>('.primary:not(.plain-link)'));
  const index=list.indexOf(current);
  if(index<0)return;
  e.preventDefault();
  const next=list[(index+(e.key==='ArrowLeft'?-1:1)+list.length)%list.length];
  expand();
  next.focus();
});

// Footer tabs never change page until a child link is selected.
const tabs=Array.from(document.querySelectorAll<HTMLButtonElement>('.text-tabs [role=tab]'));
function switchTab(next:HTMLButtonElement){
  for(const tab of tabs){
    tab.tabIndex=tab===next?0:-1;
    tab.setAttribute('aria-selected',String(tab===next));
    panel(tab).hidden=tab!==next;
  }
}
tabs.forEach((tab,i)=>{
  tab.onclick=()=>switchTab(tab);
  tab.onpointerenter=e=>{
    if(e.pointerType==='mouse'&&pointer.matches&&!document.activeElement?.closest('.bottom-nav :focus-visible'))switchTab(tab);
  };
  tab.onkeydown=e=>{
    const keys:Record<string,number>={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:tabs.length-1};
    if(!Object.hasOwn(keys,e.key))return;
    e.preventDefault();
    const next=tabs[(keys[e.key]+tabs.length)%tabs.length];
    switchTab(next);next.focus();
  };
});

const dialog=document.querySelector('dialog')!, input=dialog.querySelector('input')!;
const items=Array.from(dialog.querySelectorAll('a'));
const normalize=(s:string)=>s.normalize('NFKC').trim().toLowerCase();
const searchIndex=items.map(a=>normalize(a.textContent||''));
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
