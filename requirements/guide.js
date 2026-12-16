'use strict';
const guideBase='../skills/space-medtech-review/';
const preset={
  imaging:{device:'ultrasound',platform:'iss',activity:'research',market:'us'},
  lab:{device:'lab',platform:'commercial',activity:'research',market:'eu',study:'eu'},
  monitor:{device:'monitor',platform:'tiangong',activity:'research',market:'cn',study:'cn'}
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
  row.append(summary,create('p',r.scope),create('p',r.question,'question-line'),create('p','Discuss with · '+r.owner,'owner'),external(r.id==='ROS'?'Interview via TASS':'Official source',r.url));
  return row;
}
async function copy(text,node){
  try{await navigator.clipboard.writeText(text);node.textContent='Copied';}
  catch{window.prompt('Copy the text below',text)}
}
$('copy-command').onclick=()=>copy($('command').textContent,$('copy-command'));
function start(data){
  let plan,record;
  const options=SpaceReview.optionsFor(data);
  $('location-help').textContent='Search by name or country code. '+Object.keys(data.countrySources).length+' of '+Object.keys(data.countries).length+' locations have national sources. Check each role separately.';
  const aliases={us:'USA United States of America 美國',jp:'日本',tw:'台灣 臺灣',cn:'PRC 中國 中国',gb:'UK Britain 英國',in:'印度',kr:'Korea',eu:'EU 歐盟',ru:'Russia 俄羅斯',ca:'加拿大',de:'德國',fr:'法國',ch:'瑞士',iss:'International Space Station 國際太空站',tiangong:'China CMSA CSS 天宮 天宫',bas:'ISRO India',ros:'Roscosmos Russia',reef:'Blue Origin',haven1:'Vast',haven2:'Vast',jaxa:'Kibō'};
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
    const locationField=['market','study','manufacture'].includes(key);
    const rows=key==='device'?[]:Object.entries(options[key]);
    if(locationField){
      const rank=code=>code==='unknown'?0:data.countrySources[code]?.[key]?.length?1:code==='eu'?2:3;
      rows.sort(([a],[b])=>rank(a)-rank(b));
    }
    for(const [value,text] of rows){
      const item=new Option(text,value);
      item.dataset.alias=aliases[value]||'';
      if(locationField){
        const check=SpaceReview.jurisdiction(data,key,value);
        if(check) item.dataset.note=check.status;
      }
      select.add(item);
    }
    if(locationField) select.dataset.prompt='Country, territory or two-letter code';
    label.append(select);
    $(key==='device'?'task-field':['platform','partner','activity'].includes(key)?'mission-step':'market-step').append(label);
    limitChoices(select,title);
  }
  family.required=true;
  family.onchange=()=>populateDevice();
  for(const [key,title] of Object.entries(SpaceReview.flags)){
    const tick=create('input'), label=create('label',null,'check');
    tick.type='checkbox';tick.id=key;
    label.append(tick,' '+title);$('mission-step').append(label);
  }
  function missionFields(){
    const platform=$('platform').value;
    $('partner').parentElement.hidden=platform!=='iss';
    $('nasa').parentElement.hidden=platform==='iss'||platform==='nasa';
    if($('nasa').parentElement.hidden) $('nasa').checked=false;
    if(platform!=='iss'){
      $('partner').value='unknown';
      $('partner').dispatchEvent(new Event('refresh'));
    }
  }
  $('platform').addEventListener('change',missionFields);
  function load(input){
    const values=SpaceReview.build(data,input).chosen;
    record=values.record;
    const selected=record||Object.hasOwn(data.flow,input.device);
    family.value=selected?String(families.findIndex(ids=>ids.includes(values.device))):'';
    populateDevice(selected?values.device:'');
    for(const key in options){
      $(key).value=values[key]||'unknown';
      $(key).dispatchEvent(new Event('refresh'));
    }
    for(const key in SpaceReview.flags) $(key).checked=!!values[key];
    missionFields();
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
    const c=plan.chosen;
    const overview=[
      [plan.flow.label,options.platform[c.platform],options.activity[c.activity]].join(' · '),
      c.partner?('ISS partner: '+options.partner[c.partner]):c.nasa?'NASA involvement':'',
      ['market','study','manufacture'].map(k=>SpaceReview.fields[k]+': '+options[k][c[k]]).join(' · ')
    ];
    $('coverage').hidden=!plan.coverage;
    $('coverage').textContent=plan.coverage;
    const checks=plan.jurisdictionChecks;
    $('local-checks').hidden=!checks.length;
    const nationalCount=checks.filter(item=>item.national.length).length;
    $('country-title').textContent='National sources for '+nationalCount+' of '+checks.length+' selected '+(checks.length===1?'role':'roles');
    $('country-list').replaceChildren(...checks.map(check=>{
      const block=create('section');
      block.append(create('h3',check.label+' · '+check.name));
      if(check.level!=='national') block.append(create('small',check.status));
      for(const key of check.national){
        const r=plan.references.find(item=>item.id===key);
        block.append(create('p',r.scope),external(r.title,r.url));
      }
      if(check.level==='missing') block.append(create('p','Ask the local authority which rules cover this activity. This guide has no national reference for it.'));
      return block;
    }));
    const regional=checks.find(item=>item.regional.length);
    if(regional){
      const links=create('div',null,'regional');
      for(const key of regional.regional.filter(id=>id!=='EU')){
        const r=plan.references.find(item=>item.id===key);
        links.append(external({MDR:'EU MDR',IVDR:'EU IVDR',EUCONTACT:'EU national authorities'}[key],r.url));
      }
      $('country-list').append(links);
    }
    if(record) overview.unshift(plan.labels[0]);
    $('context').textContent=overview.filter(Boolean).join('\n');
    for(const el of document.querySelectorAll('#brief-panel details')) el.open=false;
    $('precedents').hidden=!plan.examples.length;
    document.querySelector('[data-ask]').textContent=example?'Ask a separate question':'Request an analysis';
    const topics=new Set(plan.references.map(r=>r.group));
    $('total').textContent=plan.references.length+' review items across '+topics.size+' topics';
    $('all-checks').open=false;
    $('first-check').replaceChildren(...plan.highlights.map((r,i)=>{
      const box=create('div',null,'review-item');
      box.append(create('strong',(i+1)+' · '+data.groups[r.group]),create('p',r.question),external(r.title,r.url));
      return box;
    }));
    $('station-index').hidden=!['iss','tiangong'].includes(c.platform);
    $('station-index').href='../?station='+c.platform+'#database';
    $('station-index').textContent='Browse all '+(c.platform==='iss'?'ISS':'Tiangong')+' records →';
    $('stamp').textContent='Sources checked '+plan.checked;
    $('task').textContent=plan.flow.question;
    $('prepare').textContent=plan.flow.prepare;
    $('disclaimer').textContent=plan.disclaimer;
    $('copied').textContent='';
    $('examples').replaceChildren();
    if(plan.examples.length){
      $('examples').append(create('small','Examples by clinical task. Missions and platforms may differ.'));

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

    const rows=[...plan.highlights,...plan.references.filter(r=>!plan.highlights.includes(r))];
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
  $('all-checks').ontoggle=()=>{
    $('toggle-text').textContent=$('all-checks').open?'Back to highlights':'View all';
  };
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
