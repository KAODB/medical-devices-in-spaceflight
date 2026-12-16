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
  const a=create('a',title+' ↗');
  a.href=url;a.target='_blank';a.rel='noopener noreferrer';
  return a;
}
function entry(r){
  const row=create('details'), summary=create('summary');
  summary.append(create('small',r.type),create('strong',r.title));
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
  for(const [key,title] of Object.entries(SpaceReview.fields)){
    const label=create('label',title),select=create('select');
    const choices=key==='device'?Object.entries(data.flow).map(([k,v])=>[k,v.label]):Object.entries(data.options[key]);
    select.id=key;
    for(const [value,text] of choices) select.add(new Option(text,value));
    label.append(select);$('fields').append(label);
  }
  for(const [key,title] of Object.entries(SpaceReview.flags)){
    const tick=create('input'), label=create('label');
    tick.type='checkbox';tick.id=key;
    label.append(tick,' '+title);$('flags').append(label);
  }
  function load(input){
    const values=SpaceReview.build(data,input).chosen;
    record=values.record;
    for(const key in SpaceReview.fields) $(key).value=values[key];
    for(const key in SpaceReview.flags) $(key).checked=!!values[key];
    render();
  }
  function render(){
    const input={record};
    for(const key in SpaceReview.fields) input[key]=$(key).value;
    for(const key in SpaceReview.flags) if($(key).checked) input[key]='1';
    plan=SpaceReview.build(data,input);
    $('record-name').hidden=!record;
    if(record) $('record-name').textContent=plan.labels[0]+'. The suggested task is editable. Set your own mission context.';
    for(const b of document.querySelectorAll('[data-example]')){
      const expected=SpaceReview.build(data,preset[b.dataset.example]).link;
      b.setAttribute('aria-pressed',String(plan.link===expected));
    }
    const first=plan.first;
    $('first-check').replaceChildren(create('strong',first.owner),create('p',first.question),external(first.title,first.url));
    $('stamp').textContent='Sources checked '+plan.checked;
    $('task').textContent=plan.flow.question;
    $('prepare').textContent=plan.flow.prepare;
    $('disclaimer').textContent=plan.disclaimer;
    $('copied').textContent='';
    $('examples').replaceChildren();
    if(plan.examples.length){
      $('examples').append(create('h3','Related cases'));
      for(const c of plan.examples){
        const item=create('div',null,'example');
        const a=create('a',c.id+' · '+c.title);
        a.href='../#case-'+c.id;
        item.append(a,create('p',c.finding),external('Study or mission report',c.url));
        $('examples').append(item);
      }
      $('examples').append(create('small','Each case describes one setting. An earlier flight does not establish permission for yours.'));
    }
    $('gaps').replaceChildren(...(plan.gaps.length?plan.gaps:['Confirm the scope and owners below before scheduling reviews.']).map(x=>create('li',x)));
    $('total').textContent=plan.references.length+' references';
    $('results').replaceChildren();
    for(const [group,title] of Object.entries(data.groups)){
      const rows=plan.references.filter(r=>r.group===group);
      if(rows.length) $('results').append(create('h4',title),...rows.map(entry));
    }
  }
  $('inputs').onchange=render;
  $('clear-plan').onclick=()=>load({});
  for(const b of document.querySelectorAll('[data-example]')) b.onclick=()=>load(preset[b.dataset.example]);
  $('share').onclick=()=>copy(plan.link,$('copied'));
  $('save').onclick=()=>{
    const url=URL.createObjectURL(new Blob([SpaceReview.markdown(plan)],{type:'text/markdown;charset=utf-8'}));
    const a=create('a');a.download='review-'+plan.chosen.device+'-'+plan.chosen.platform+'.md';
    a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
  };
  for(const b of document.querySelectorAll('[data-ask]')){
    b.disabled=false;
    b.onclick=()=>openInquiry([...plan.labels.slice(record?2:1),plan.link],plan.flow.question,data.flow[plan.chosen.device].label);
  }
  for(const [key,label] of Object.entries(data.groups)) $('group').add(new Option(label,key));
  function filter(){
    const terms=$('search').value.toLowerCase().trim().split(/\s+/);
    const rows=data.references.filter(r=>{
      const content=[data.groups[r.group],r.title,r.scope,r.question,r.owner,r.type].join(' ').toLowerCase();
      return (!$('group').value||r.group===$('group').value)&&terms.every(t=>content.includes(t));
    });
    $('matches').textContent=rows.length+' of '+data.references.length;
    $('all').replaceChildren(...rows.map(entry));
    if(!rows.length) $('all').append(create('p','No matches. Clear the search or select all topics.'));
  }
  $('search').oninput=filter;$('group').onchange=filter;
  $('workspace').hidden=false;$('status').hidden=true;
  load(Object.keys(params).some(k=>Object.hasOwn(SpaceReview.fields,k)||k==='record'||Object.hasOwn(SpaceReview.flags,k))?params:preset.imaging);
  filter();
  if(['#library','#install','#brief-panel'].includes(location.hash)) $(location.hash.slice(1)).scrollIntoView();
}
fetch(guideBase+'references/guide.json').then(res=>{
  if(!res.ok) throw Error('Source file unavailable');
  return res.json();
}).then(start).catch(err=>{
  $('status').hidden=false;$('status').textContent='The source library could not load. Reload this page or use the offline skill below.';
  console.error(err);
});
