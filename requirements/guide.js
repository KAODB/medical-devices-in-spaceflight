'use strict';
const guideBase='../skills/space-medtech-review/';
const preset={
  imaging:{device:'ultrasound',platform:'iss',activity:'research',market:'us'},
  lab:{device:'lab',platform:'commercial',activity:'research',market:'eu',study:'eu'},
  monitor:{device:'monitor',platform:'commercial',activity:'unknown',market:'us',taiwan:'1'}
};
function create(tag,text,cls){
  const node=document.createElement(tag);
  if(text) node.textContent=text;
  if(cls) node.className=cls;
  return node;
}
function external(title,url){
  const a=create('a',title+'\u00a0↗');
  a.href=url;a.target='_blank';a.rel='noopener noreferrer';
  return a;
}
function entry(r,topic=''){
  const row=create('details'), summary=create('summary');
  summary.append(create('small',topic?topic+' · '+r.type:r.type),create('strong',r.title));
  row.append(summary,create('p',r.scope),create('p',r.question,'question-line'),create('p','Discuss with · '+r.owner,'owner'),external('Official source',r.url));
  return row;
}
async function copy(text,node){
  try{await navigator.clipboard.writeText(text);node.textContent='Copied';}
  catch{window.prompt('Copy the text below',text)}
}
$('copy-command').onclick=()=>copy($('command').textContent,$('copy-command'));
function start(data){
  let plan,record;
  const params=Object.fromEntries(new URLSearchParams(location.search));
  const families=[['ultrasound','imaging','monitor'],['lab','care','fluid'],['human','software','other']];
  const steps=['device-step','mission-step','market-step'];
  let step=0, example=false;
  const family=$('family');
  function populateDevice(value){
    const select=$('device');
    select.replaceChildren(new Option('Choose a task',''));
    for(const id of families[family.value]||[]) select.add(new Option(data.flow[id].label,id));
    select.value=value||'';
    $('task-field').hidden=!family.value;
    select.required=!!family.value;
  }
  for(const [key,title] of Object.entries(SpaceReview.fields)){
    const label=create('label',title),select=create('select');
    select.id=key;
    if(key!=='device') for(const [value,text] of Object.entries(data.options[key])) select.add(new Option(text,value));
    label.append(select);
    $(key==='device'?'task-field':['platform','activity'].includes(key)?'mission-step':'market-step').append(label);
  }
  family.required=true;
  family.onchange=()=>populateDevice();
  for(const [key,title] of Object.entries(SpaceReview.flags)){
    const tick=create('input'), label=create('label',null,'check');
    tick.type='checkbox';tick.id=key;
    label.append(tick,' '+title);$(key==='nasa'?'mission-step':'market-step').append(label);
  }
  function load(input){
    const values=SpaceReview.build(data,input).chosen;
    record=values.record;
    const selected=record||Object.hasOwn(data.flow,input.device);
    family.value=selected?String(families.findIndex(ids=>ids.includes(values.device))):'';
    populateDevice(selected?values.device:'');
    for(const key in data.options) $(key).value=values[key];
    for(const key in SpaceReview.flags) $(key).checked=!!values[key];
    $('record-name').hidden=!record;
    if(record) $('record-name').textContent=record+' · '+data.records[record][1]+'. Change the suggested task if needed.';
  }
  function show(n,focus=true){
    step=n;
    $('inputs').hidden=n===3;
    $('samples').hidden=n!==0;
    $('samples').open=false;
    $('brief-panel').hidden=n!==3;
    steps.forEach((key,i)=>{
      $(key).disabled=$(key).hidden=i!==n;
      document.querySelectorAll('.progress i')[i].classList.toggle('done',i<=n);
    });
    $('stage').textContent='Step '+(n+1)+' of 3';
    $('continue').textContent=n===2?'Build brief →':'Next →';
    $('back').hidden=n===0;
    $('clear-plan').hidden=n!==0||(!record&&!family.value);
    document.querySelector('.banner').hidden=n!==0;
    if(n===3) render();
    if(focus){
      const heading=n===3?$('brief-heading'):$(steps[n]).querySelector('legend');
      heading.tabIndex=-1;
      heading.focus({preventScroll:true});
      window.scrollTo({top:0,behavior:'instant'});
    }
  }
  function render(){
    const input={record};
    for(const key in SpaceReview.fields) input[key]=$(key).value;
    for(const key in SpaceReview.flags) if($(key).checked) input[key]='1';
    plan=SpaceReview.build(data,input);
    $('brief-heading').textContent=example?'Sample review brief':'Your review brief';
    $('edit-plan').textContent=example?'Use or edit sample':'Edit scenario';
    const parts=plan.labels.filter(x=>!x.startsWith('Starting record'));
    const overview=[
      parts.slice(0,3).map(x=>x.split(' — ').pop()).join(' · '),
      'Market: '+plan.chosen.market.toUpperCase().replace('UNKNOWN','undecided')+' · Study: '+plan.chosen.study.toUpperCase().replace('UNKNOWN','undecided'),
      parts.slice(5).join(' · ')
    ];
    if(record) overview.unshift(plan.labels[0]);
    $('context').textContent=overview.filter(Boolean).join('\n');
    for(const el of document.querySelectorAll('#brief-panel details')) el.open=false;
    $('precedents').hidden=!plan.examples.length;
    document.querySelector('[data-ask]').textContent=example?'Ask a separate question':'Request an analysis';
    const first=plan.first;
    $('first-check').replaceChildren(create('strong',first.owner),create('p',first.question),external(first.title,first.url));
    $('stamp').textContent='Sources checked '+plan.checked;
    $('task').textContent=plan.flow.question;
    $('prepare').textContent=plan.flow.prepare;
    $('disclaimer').textContent=plan.disclaimer;
    $('copied').textContent='';
    $('examples').replaceChildren();
    if(plan.examples.length){

      for(const c of plan.examples){
        const item=create('div',null,'example');
        const a=create('a',c.id+' · '+c.title);
        a.href='../#case-'+c.id;
        item.append(a,create('p',c.finding),external('Study or mission report',c.url));
        $('examples').append(item);
      }
      $('examples').append(create('small','Each case describes one setting. An earlier flight does not establish permission for yours.'));
    }
    const gaps=plan.gaps.length?plan.gaps:['Confirm the scope and owners below before scheduling reviews.'];
    $('gaps').replaceChildren(...gaps.slice(0,3).map(x=>create('li',x)));
    if(gaps.length>3){
      const more=create('details'),rest=create('ul');
      rest.append(...gaps.slice(3).map(x=>create('li',x)));
      more.append(create('summary','More questions'),rest);
      const item=create('li');
      item.append(more);$('gaps').append(item);
    }
    $('total').textContent=plan.references.length+' references';
    const rows=Object.keys(data.groups).flatMap(key=>plan.references.filter(r=>r.group===key));
    const list=$('results');
    const pager=create('div',null,'pager');
    const prev=create('button','← Previous'),next=create('button','Next →'),count=create('span');
    count.setAttribute('aria-live','polite');
    pager.append(prev,count,next);
    pager.hidden=rows.length<=4;
    let page=0;
    function display(){
      const items=rows.slice(page*4,page*4+4).map(row=>entry(row,data.groups[row.group]));
      prev.disabled=!page;
      next.disabled=(page+1)*4>=rows.length;
      count.textContent=(page+1)+' / '+Math.ceil(rows.length/4);
      list.replaceChildren(...items,pager);
    }
    function turn(delta){
      page+=delta;display();list.scrollIntoView();
      list.querySelector('summary').focus({preventScroll:true});
    }
    prev.onclick=()=>turn(-1);
    next.onclick=()=>turn(1);
    display();
  }
  $('inputs').onsubmit=e=>{
    e.preventDefault();
    if(step<3){example=false;show(step+1)}
  };
  $('back').onclick=()=>show(Math.max(0,step-1));
  $('edit-plan').onclick=()=>show(0);
  $('clear-plan').onclick=()=>{example=false;load({});show(0)};
  $('inputs').onchange=()=>{$('clear-plan').hidden=step!==0||(!record&&!family.value)};
  for(const b of document.querySelectorAll('[data-example]')) b.onclick=()=>{
    example=true;load(preset[b.dataset.example]);show(3);
  };
  $('share').onclick=()=>copy(plan.link,$('copied'));
  $('save').onclick=()=>{
    const url=URL.createObjectURL(new Blob([SpaceReview.markdown(plan)],{type:'text/markdown;charset=utf-8'}));
    const a=create('a');a.download='review-'+plan.chosen.device+'-'+plan.chosen.platform+'.md';
    a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
  };
  for(const b of document.querySelectorAll('[data-ask]')){
    b.disabled=false;
    b.onclick=()=>{
      if(example) return openInquiry();
      const refs=plan.labels.filter(x=>!x.startsWith('Device or task')).concat(plan.link);
      openInquiry(refs,plan.flow.question,plan.chosen.device==='other'?'':plan.flow.label);
    };
  }
  for(const [key,label] of Object.entries(data.groups)) $('group').add(new Option(label,key));
  limitChoices($('group'),'Source topic');
  let libraryPage=0;
  function filter(){
    const terms=$('search').value.toLowerCase().trim().split(/\s+/);
    const rows=data.references.filter(r=>{
      const content=[data.groups[r.group],r.title,r.scope,r.question,r.owner,r.type].join(' ').toLowerCase();
      return (!$('group').value||r.group===$('group').value)&&terms.every(t=>content.includes(t));
    });
    $('matches').textContent=rows.length+' of '+data.references.length;
    $('all').replaceChildren(...rows.slice(libraryPage*4,libraryPage*4+4).map(row=>entry(row)));
    $('library-page').textContent=(libraryPage+1)+' / '+Math.ceil(rows.length/4);
    $('library-prev').disabled=!libraryPage;
    $('library-next').disabled=(libraryPage+1)*4>=rows.length;
    $('library-page').parentElement.hidden=rows.length<=4;
    if(!rows.length) $('all').append(create('p','No matches. Clear the search or select all topics.'));
  }
  $('search').oninput=$('group').onchange=()=>{libraryPage=0;filter()};
  for(const id of ['library-prev','library-next']) $(id).onclick=()=>{
    libraryPage+=id==='library-next'?1:-1;
    filter();$('library').scrollIntoView();
  };
  $('status').hidden=true;
  filter();
  load(params);
  const shared=Object.keys(params).some(k=>Object.hasOwn(SpaceReview.fields,k)||Object.hasOwn(SpaceReview.flags,k));
  if(shared&&!family.value){
    family.value='2';
    populateDevice('other');
  }
  show(shared?3:0,false);
  function route(){
    const id=location.hash.slice(1);
    for(const name of ['library','install']) $(name).hidden=name!==id;
    $('workspace').hidden=['library','install'].includes(id);
    document.querySelector('.banner').hidden=$('workspace').hidden||step!==0;
    document.querySelector('footer').hidden=!$('workspace').hidden;
    if(id==='start') show(step,false)
    if(id==='brief-panel'&&step===3) $('workspace').scrollIntoView();
    else window.scrollTo({top:0,behavior:'instant'});
  }
  window.addEventListener('hashchange',route);
  route();
}
fetch(guideBase+'references/guide.json').then(res=>{
  if(!res.ok) throw Error('Source file unavailable');
  return res.json();
}).then(start).catch(err=>{
  $('status').hidden=false;$('status').textContent='The source library could not load. Reload this page or use the offline skill below.';
  $('install').hidden=false;
  console.error(err);
});
