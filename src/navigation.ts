const nav=document.querySelector<HTMLElement>('#nav')!;
const menu=document.querySelector<HTMLButtonElement>('#menu')!;
const shortcuts=document.querySelector<HTMLElement>('#shortcuts')!;
const groups=Array.from(nav.querySelectorAll<HTMLDetailsElement>('details'));
const language=document.querySelector<HTMLAnchorElement>('#language')!;
let dismiss:number|undefined;
function cancelDismiss(){
  window.clearTimeout(dismiss);
}
function closeGroups(except?:HTMLDetailsElement){
  cancelDismiss();
  for(const group of groups)if(group!==except)group.open=false;
}
function toggle(open=false){
  closeGroups();
  shortcuts.hidden=!open;
  menu.setAttribute('aria-expanded',String(open));
}
function syncHash(){
  language.hash=location.hash;
  const research=document.getElementById('research');
  if(!research)return;
  const anchor=location.hash;
  const current=anchor==='#outputs'?'#outputs':
    research.contains(document.getElementById(anchor.slice(1)))?'#research':'';
  for(const a of shortcuts.querySelectorAll<HTMLAnchorElement>('a')){
    if(a.hash===current)a.setAttribute('aria-current',current?'location':'page');
    else a.removeAttribute('aria-current');
  }
}
syncHash();
window.addEventListener('hashchange',syncHash);
window.addEventListener('pageshow',syncHash);

// The summary is the hover target. The surrounding group bridges the gap
// to the wide panel, so moving down to a link keeps the same menu open.
for(const group of groups){
  const label=group.querySelector('summary')!;
  let pointerType='';
  let hovered=false;
  label.addEventListener('pointerenter',e=>{
    if(e.pointerType!=='mouse')return;
    if(groups.some(other=>other!==group&&other.querySelector('.sub :focus-visible')))return;
    cancelDismiss();
    if(!group.open){
      toggle();
      group.open=true;
      hovered=true;
    }
  });
  label.addEventListener('pointerdown',e=>{pointerType=e.pointerType});
  label.addEventListener('click',e=>{
    // A mouse click following hover must not immediately collapse the panel.
    if(e.detail>0&&pointerType==='mouse'&&hovered&&group.open)e.preventDefault();
    pointerType='';
  });
  group.addEventListener('pointerenter',e=>{
    if(e.pointerType==='mouse'&&group.open)cancelDismiss();
  });
  group.addEventListener('pointerleave',e=>{
    if(e.pointerType!=='mouse'||!group.open)return;
    cancelDismiss();
    dismiss=window.setTimeout(()=>{
      if(!group.querySelector('.sub :focus-visible'))group.open=false;
    },160);
  });
  group.addEventListener('toggle',()=>{
    if(!group.open){hovered=false;return}
    closeGroups(group);
    shortcuts.hidden=true;
    menu.setAttribute('aria-expanded','false');
  });
  group.addEventListener('keydown',e=>{
    if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
    e.preventDefault();
    group.open=true;
    const links=Array.from(group.querySelectorAll('a'));
    const index=links.indexOf(document.activeElement as HTMLAnchorElement);
    const move=e.key==='ArrowUp'?-1:1;
    const next=e.key==='Home'?0:e.key==='End'?links.length-1:
      index<0?(move===1?0:links.length-1):(index+move+links.length)%links.length;
    links[next].focus();
  });
}
menu.onclick=()=>{
  toggle(shortcuts.hidden);
  if(!shortcuts.hidden)shortcuts.querySelector('a')?.focus({preventScroll:true});
};
document.addEventListener('click',e=>{
  const el=e.target as Element;
  if(!el.closest('#nav details,#menu,#shortcuts')||el.closest('a'))toggle();
});
document.addEventListener('focusin',e=>{
  const el=e.target as Element;
  if(el.closest('#menu,#shortcuts'))closeGroups();
  else if(nav.contains(el))closeGroups(el.closest('details')??undefined);
  else toggle();
});
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return;
  const active=groups.find(g=>g.open);
  if(active){closeGroups();active.querySelector('summary')?.focus({preventScroll:true})}
  else if(!shortcuts.hidden){toggle();menu.focus({preventScroll:true})}
});
window.addEventListener('pagehide',()=>toggle());
nav.addEventListener('keydown',e=>{
  if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
  const current=(e.target as Element).closest<HTMLElement>('summary');
  if(!current)return;
  const list=Array.from(nav.querySelectorAll('summary'));
  const index=list.indexOf(current);
  e.preventDefault();
  closeGroups();
  list[(index+(e.key==='ArrowLeft'?-1:1)+list.length)%list.length].focus();
});

const dialog=document.querySelector('dialog')!, input=dialog.querySelector('input')!;
const items=Array.from(dialog.querySelectorAll('a'));
const normalize=(s:string)=>s.normalize('NFKC').trim().toLowerCase();
const searchIndex=items.map(a=>normalize([a.querySelector('span')?.textContent,a.querySelector('small')?.textContent,a.dataset.terms].join(' ')));
const results=dialog.querySelector('.results')!;
let bodyText:Record<string,string>={};
let loading:Promise<void>|undefined;
let complete=false;
function loadText(){
  if(loading)return loading;
  results.setAttribute('aria-busy','true');
  loading=fetch(dialog.dataset.index!).then(response=>{
    if(!response.ok)throw Error('Search index unavailable');
    return response.json();
  }).then(index=>{bodyText=index;complete=true}).catch(()=>{
    // Navigation labels and topic keywords remain searchable offline.
    loading=undefined;
  }).finally(()=>{
    results.setAttribute('aria-busy','false');
    if(dialog.open)filter();
  });
  return loading;
}
function matches(){return Array.from(results.querySelectorAll<HTMLAnchorElement>('a:not([hidden])'))}
function filter(){
  const terms=normalize(input.value).split(/\s+/);
  const ranked=items.map((a,i)=>{
    const label=a.querySelector('span')!;
    const title=normalize(label.textContent||'');
    const text=bodyText[a.dataset.article||'']||'';
    const body=normalize(text);
    const gaps=terms.filter(term=>!searchIndex[i].includes(term));
    a.hidden=gaps.some(term=>!body.includes(term));
    let preview=a.querySelector('em');
    if(!a.hidden&&gaps.length){
      if(!preview){preview=document.createElement('em');a.append(preview)}
      const phrase=gaps[0];
      const line=text.split('\n').find(s=>normalize(s).includes(phrase))||text;
      const at=normalize(line).indexOf(phrase);
      const english=document.documentElement.lang==='en';
      const width=english?108:62;
      let from=at<width/2?0:at-Math.floor(width/3);
      if(english&&from>0)from=line.lastIndexOf(' ',from)+1;
      let end=Math.max(from+width,at+phrase.length);
      if(english&&end<line.length){
        const cut=line.lastIndexOf(' ',end);
        if(cut>at+phrase.length)end=cut;
      }
      const highlight=document.createElement('mark');
      highlight.textContent=line.slice(at,at+phrase.length);
      preview.replaceChildren((from?'…':'')+line.slice(from,at),highlight,
        line.slice(at+phrase.length,end)+(line.length>end?'…':''));
    }else preview?.remove();
    const rank=gaps.length?2:terms.every(term=>title.includes(term))?0:1;
    return {a,rank};
  });
  const ordered=ranked.sort((a,b)=>a.rank-b.rank);
  // Keep the original order within groups of equally relevant matches.
  ordered.forEach(({a},i)=>{
    if(results.children[i]!==a)results.insertBefore(a,results.children[i]);
  });
  if(input===document.activeElement)results.scrollTop=0;
  dialog.querySelector('p')!.hidden=items.some(a=>!a.hidden);
}
input.oninput=filter;
document.querySelector<HTMLButtonElement>('#search')!.onclick=()=>{
  toggle();dialog.showModal();input.focus();input.select();filter();void loadText();
};
dialog.onclick=e=>{if(e.target===dialog||(e.target as Element).closest('button,a'))dialog.close()};
input.onkeydown=e=>{
  if(e.isComposing)return;
  if(e.key==='Escape'){e.preventDefault();dialog.close();return}
  if(e.key==='Enter'){
    e.preventDefault();
    const first=matches()[0],query=input.value;
    if(first)first.click();
    else if(!complete)void loadText().then(()=>{
      if(dialog.open&&input===document.activeElement&&query===input.value)matches()[0]?.click();
    });
  }
  if(e.key==='ArrowDown'){
    e.preventDefault();
    matches()[0]?.focus();
  }
};
results.addEventListener('keydown',e=>{
  if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;
  const visible=matches();
  const index=visible.indexOf(document.activeElement as HTMLAnchorElement);
  if(index===-1)return;
  e.preventDefault();
  (visible[index+(e.key==='ArrowDown'?1:-1)]||input).focus();
});

document.documentElement.classList.add('enhanced');
