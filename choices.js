'use strict';
// Native selects work for short lists. Longer lists share a searchable four-row picker.
const picker=document.createElement('dialog');
picker.className='picker';
picker.setAttribute('aria-labelledby','pick-title');
picker.innerHTML=`
  <button type="button" aria-label="Close" class="dialog-close">×</button>
  <h2 id="pick-title"></h2>
  <input type="search" aria-label="Filter choices" placeholder="Search choices">
  <div class="pick-list"></div>
  <div class="pager"><button>← Previous</button><span role="status"></span><button>Next →</button></div>`;
document.body.append(picker);
picker.querySelector('.dialog-close').onclick=()=>picker.close();
picker.onclick=e=>{if(e.target===picker) picker.close()};
function limitChoices(select,title){
  if(select.options.length<=4) return;
  const trigger=document.createElement('button');
  trigger.type='button';
  trigger.className='choose-option';
  trigger.setAttribute('aria-haspopup','dialog');
  function label(button,option){
    button.textContent=option.textContent;
    if(option.dataset.note){
      const note=document.createElement('small');
      note.textContent=option.dataset.note;
      note.className='source-status';
      button.append(' ',note);
    }
  }
  const sync=()=>{
    label(trigger,select.selectedOptions[0]);
    trigger.setAttribute('aria-label',title+' · '+trigger.textContent);
  };
  select.hidden=true;
  select.after(trigger);
  sync();
  select.addEventListener('change',sync);
  select.addEventListener('refresh',sync);
  trigger.onclick=()=>{
    const [previous,next]=picker.querySelectorAll('.pager button');
    const search=picker.querySelector('input');
    const list=picker.querySelector('.pick-list');
    $('pick-title').textContent=title;
    search.value='';
    search.placeholder=select.dataset.prompt||'Search choices';
    let page=0;
    function draw(){
      const term=search.value.trim().toLowerCase();
      const options=[...select.options];
      const rows=options.filter(o=>[o.textContent,o.value,o.dataset.alias||''].join(' ').toLowerCase().includes(term));
      if(term) rows.sort((a,b)=>Number(b.value===term)-Number(a.value===term));
      list.replaceChildren();
      for(const o of rows.slice(page*4,page*4+4)){
        const b=document.createElement('button');
        label(b,o);
        b.disabled=o.disabled;
        b.setAttribute('aria-pressed',String(o.selected));
        b.onclick=()=>{
          select.value=o.value;
          select.dispatchEvent(new Event('change',{bubbles:true}));
          picker.close();
        };
        list.append(b);
      }
      if(!rows.length){
        list.textContent='No matches. Try a shorter term.';
        if(select.onMissing){
          const button=document.createElement('button');
          button.textContent='Find similar cases for this device →';
          button.onclick=()=>{picker.close();select.onMissing(search.value)};
          list.append(button);
        }
      }
      previous.disabled=page===0;
      next.disabled=page*4+4>=rows.length;
      previous.parentElement.hidden=rows.length<=4;
      picker.querySelector('.pager span').textContent=(page+1)+' / '+Math.ceil(rows.length/4);
      picker.scrollTop=0;
    }
    previous.onclick=()=>{page--;draw()};
    next.onclick=()=>{page++;draw()};
    search.oninput=()=>{page=0;draw()};
    draw();
    picker.showModal();
    search.focus();
  };
}
