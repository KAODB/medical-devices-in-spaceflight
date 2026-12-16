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
  row.append(summary,create('p',r.scope),create('p',r.question,'question-line'),create('p','Discuss with · '+r.owner,'owner'),external(r.group==='space'?'Source text':'Open source',r.url));
  return row;
}
async function copy(text,node){
  try{await navigator.clipboard.writeText(text);node.textContent='Copied';}
  catch{window.prompt('Copy the text below',text)}
}
$('copy-command').onclick=()=>copy($('command').textContent,$('copy-command'));
function start(data){
  let plan,record;
  mountOffers($('pricing-options'),true);
  const preview=$('pricing-options').querySelector('[data-preview]');
  const describe=$('describe-dialog'),report=$('mission-preview');
  let profile={};
  function resetConcept(){
    profile={};
    $('custom-info').hidden=$('related-tasks').hidden=true;
    $('custom-info').textContent='';
    $('related-tasks').replaceChildren();
    $('describe').textContent='Device missing? Find similar cases →';
  }
  for(const dialog of [describe,report]) dialog.querySelector('.dialog-close').onclick=()=>dialog.close();
  function describeDevice(name=''){
    $('concept').value=name||profile.name||'';
    $('features').value=profile.features||'';
    $('operator-role').value=profile.operator||'';
    describe.showModal();
    $('concept').focus();
  }
  $('describe').onclick=()=>describeDevice();
  function related(){
    if(!profile.name) return;
    const section=$('related-tasks');
    section.hidden=false;
    section.replaceChildren();
    const result=SpaceReview.build(data,{device:$('device').value},profile);
    const matches=result.examples;
    if(!matches.length){
      section.append(create('p','No supported comparison yet. Choose a clinical area and task, or edit the description to add a function.'));
      return;
    }
    section.append(create('h3','Related cases by feature or task'));
    for(const m of matches){
      const a=create('a',m.id+' · '+m.title);
      a.href='../#case-'+m.id;a.target='_blank';a.rel='noopener noreferrer';
      a.append(create('small',m.reason+' ↗'));
      section.append(a);
    }
  }
  $('describe-form').onsubmit=e=>{
    e.preventDefault();
    if(!$('concept').value.trim()) return $('concept').focus();
    profile=SpaceReview.cleanProfile({name:$('concept').value,features:$('features').value,operator:$('operator-role').value});
    record=undefined;
    assign('item','');
    $('record-name').hidden=true;
    $('describe').textContent='Edit device description →';
    $('custom-info').hidden=false;
    $('custom-info').textContent=profile.name+' · Check the suggested task before continuing.';
    const guess=SpaceReview.similar(profile.name+' '+profile.features+' '+profile.operator)[0]?.task||'other';
    family.value=String(families.findIndex(ids=>ids.includes(guess)));
    populateDevice(guess);
    related();
    $('clear-plan').hidden=false;
    describe.close();
    $('related-tasks').scrollIntoView({block:'nearest'});
  };
  preview.onclick=()=>{
    if(step!==3){location.hash='start';return}
    const r=plan.report;
    $('preview-name').textContent=r.name;
    const content=$('preview-content');
    content.replaceChildren();
    const context=create('details');
    context.append(create('summary','Review all selected conditions'),create('p',plan.labels.join('\n')));
    content.append(create('p',$('context').textContent),context);
    const match=plan.examples[0];
    if(match) content.append(create('h3','Related case · '+match.id),external(match.title,match.url),create('p',match.reason+' · '+match.finding));
    else content.append(create('p','No related case identified. Confirm the intended function before drawing comparisons.'));
    const env=plan.environment[0];
    content.append(create('h3','First review task · '+env.stage),create('strong',r.focus),create('p',env.request),create('p',plan.gaps[0]||plan.flow.prepare,'small'));
    report.showModal();report.scrollTop=0;
  };
  $('save-input').onclick=()=>{
    const payload={version:1,chosen:plan.chosen,profile:plan.report.profile};
    const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));
    const a=create('a');a.href=url;a.download='scenario-'+(record||plan.chosen.device)+'.json';a.click();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  };
  const options=SpaceReview.optionsFor(data);
  $('location-help').textContent='Search by name or country code. '+Object.keys(data.countrySources).length+' locations have at least one national device source. Coverage varies by role.';
  const aliases={us:'USA United States of America 美國',jp:'日本',tw:'台灣 臺灣',cn:'PRC 中國 中国',gb:'UK Britain 英國',in:'印度',kr:'Korea',eu:'EU 歐盟',ru:'Russia 俄羅斯',ca:'加拿大',de:'德國',fr:'法國',ch:'瑞士',iss:'International Space Station 國際太空站',tiangong:'China CMSA CSS 天宮 天宫',bas:'ISRO India',ros:'Roscosmos Russia',reef:'Blue Origin',haven1:'Vast',haven2:'Vast',jaxa:'Kibō'};
  const params=Object.fromEntries(new URLSearchParams(location.search));
  const families=[['ultrasound','imaging','monitor'],['lab','care','fluid'],['human','software','other']];
  const steps=['device-step','mission-step','market-step'];
  const shortcuts={
    kibo:['iss','jaxa','unknown','JAXA · Japan / Kibo (ISS)'],
    russian:['iss','roscosmos','unknown','Roscosmos · Russia / ISS segment'],
    columbus:['iss','esa','unknown','ESA · Columbus (ISS)'],
    american:['iss','nasa','unknown','NASA · United States (ISS)'],
    canadian:['iss','csa','unknown','CSA · Canada (ISS)'],
    ...Object.fromEntries(Object.entries(data.options.service).filter(([k])=>k!=='unknown').map(([k,v])=>['via_'+k,['iss','unknown',k,v+' (ISS)']]))
  };
  Object.assign(aliases,{kibo:'日本 宇宙航空研究開発機構 きぼう Kibō',russian:'俄羅斯 俄國 Роскосмос РС МКС',ros:'Russian Orbital Station 俄羅斯',shepard:'Blue Origin suborbital',ru:'Roscosmos Russia 俄羅斯 俄國',jp:'JAXA Japan 日本',kr:'Korea 韓國',in:'ISRO India 印度',us:'USA NASA United States 美國',cn:'China CMSA 中國 中国',via_spacebd:'JAXA external 日本',via_ice:'ESA Columbus'});
  let step=0, example=false;
  const family=$('family');
  const item=$('item');
  for(const [id,[task,name]] of Object.entries(data.records)){
    const option=new Option(id+' · '+name,id);
    option.dataset.alias=data.flow[task].label;
    item.add(option);
  }
  limitChoices(item,'Search device records');
  item.onMissing=describeDevice;
  item.onchange=()=>{
    resetConcept();
    record=item.value||undefined;
    $('record-name').hidden=!record;
    if(record){
      const task=data.records[record][0];
      family.value=String(families.findIndex(ids=>ids.includes(task)));
      populateDevice(task);
    }
  };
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
    if(key==='platform') rows.splice(2,0,...Object.entries(shortcuts).map(([id,v])=>[id,v[3]]));
    if(key==='space'){
      const rank=code=>code==='unknown'?0:data.spaceSources[code]?1:2;
      rows.sort(([a],[b])=>rank(a)-rank(b));
    }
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
      if(key==='space'&&value!=='unknown')
        item.dataset.note=data.references.find(r=>r.id===data.spaceSources[value])?.type||'No space source yet';
      select.add(item);
    }
    if(locationField||key==='space') select.dataset.prompt='Country, territory or two-letter code';
    if(key==='platform') select.dataset.prompt='ISS, JAXA, Russia, SpaceX, Vast…';
    label.append(select);
    $(['space','service'].includes(key)?'flight-options':key==='device'?'task-field':['platform','partner','activity'].includes(key)?'mission-step':'market-step').append(label);
    limitChoices(select,title);
  }
  family.required=true;
  family.onchange=()=>{populateDevice();related()};
  $('device').onchange=related;
  for(const [key,title] of Object.entries(SpaceReview.flags)){
    const tick=create('input'), label=create('label',null,'check');
    tick.type='checkbox';tick.id=key;
    label.append(tick,' '+title);$('mission-step').append(label);
  }
  $('mission-step').append($('flight-extra'));
  function assign(key,value){
    $(key).value=value;
    $(key).dispatchEvent(new Event('refresh'));
  }
  function flightSummary(){
    const selected=[$('service'),$('space')].filter(s=>s.value!=='unknown').map(s=>s.selectedOptions[0].textContent);
    const label=$('platform').value==='iss'?'ISS service & space jurisdiction':'Space activity jurisdiction';
    $('flight-toggle').textContent=$('flight-extra').open?'Back to mission details':selected.join(' · ')||label;
  }
  function missionFields(){
    const platform=$('platform').value;
    $('partner').parentElement.hidden=platform!=='iss';
    $('service').parentElement.hidden=platform!=='iss';
    if(platform!=='iss') assign('service','unknown');
    flightSummary();
    $('nasa').parentElement.hidden=platform==='iss'||platform==='nasa';
    if($('nasa').parentElement.hidden) $('nasa').checked=false;
    if(platform!=='iss'){
      $('partner').value='unknown';
      $('partner').dispatchEvent(new Event('refresh'));
    }
  }
  $('platform').addEventListener('change',()=>{
    const shortcut=shortcuts[$('platform').value];
    $('flight-extra').open=false;
    if(shortcut){
      assign('platform',shortcut[0]);
      assign('partner',shortcut[1]);
      assign('service',shortcut[2]);
    }
    missionFields();
  });
  function load(input){
    resetConcept();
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
    $('flight-extra').open=false;
    $('record-name').hidden=!record;
    assign('item',record||'');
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
    if(n===1&&$('flight-extra').open) $('continue').textContent='Done';
    $('back').hidden=n===0||(n===1&&$('flight-extra').open);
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
    plan=SpaceReview.build(data,input,profile);
    $('brief-heading').textContent=example?'Free sample brief':'Your free review brief';
    $('edit-plan').textContent=example?'Use or edit sample':'Edit scenario';
    const c=plan.chosen;
    const overview=[
      [plan.flow.label,options.platform[c.platform],options.activity[c.activity]].join(' · '),
      c.partner?('ISS partner: '+options.partner[c.partner]):c.nasa?'NASA involvement':'',
      ['market','study','manufacture'].map(k=>SpaceReview.fields[k]+': '+options[k][c[k]]).join(' · ')
    ];
    const flight=$('flight-details');
    $('flight-summary').textContent='Flight environment · '+plan.environment[0].stage+
      (plan.spaceCheck?.explicit?' · '+plan.spaceCheck.name:'');
    flight.replaceChildren(...plan.environment.map(env=>{
      const section=create('section'),r=plan.references.find(row=>row.id===env.source);
      section.append(create('h3',env.stage),create('p',env.change),create('p',env.request,'question-line'),external(r.title,r.url));
      const companion={VAST:'VASTOLD',PAUSE:'NS',KIBO:'JPSAFE',RSEG:'RORG',CUBES:'ICE',SPACEBD:'SEEP'}[r.id];
      const next=plan.references.find(row=>row.id===companion);
      if(next){
        const link=create('p');
        link.append(external(next.title,next.url));
        section.append(link);
      }
      return section;
    }));
    if(plan.spaceCheck){
      const {name,explicit,ref}=plan.spaceCheck,section=create('section');
      section.append(create('h3',name+' · '+(explicit?'Space jurisdiction':'Programme context only')));
      if(ref){
        section.append(create('small',ref.type),create('p',ref.scope),external(ref.title,ref.url));
        if(ref.catalogue&&ref.catalogue!==ref.url){
          const catalogue=create('p');
          catalogue.append(external('UN source index',ref.catalogue));
          section.append(catalogue);
        }
      }else section.append(create('p','No national space activity source in this guide.'));
      section.append(create('p','Confirm jurisdiction for launch, control and return separately. The device may be sold, studied and manufactured elsewhere.','owner'));
      flight.append(section);
    }
    const warning=c.platform==='shepard'||(c.platform==='rider'&&c.activity!=='bench')||(c.service==='spacebd'&&c.activity!=='bench');
    $('flight-alert').hidden=!warning;
    $('flight-alert').textContent=warning?plan.gaps.find(q=>/^(External exposure|Space Rider|New Shepard)/.test(q)):'';
    if(plan.spaceCheck?.explicit&&!plan.spaceCheck.ref){
      $('flight-alert').hidden=false;
      $('flight-alert').textContent=[$('flight-alert').textContent,'No national space activity source for '+plan.spaceCheck.name+' in this guide.'].filter(Boolean).join(' ');
    }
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
      if(check.background) block.append(external('WHO profile · 2022 background only',check.background));
      if(check.regional.length){
        const links=create('div',null,'regional');
        const labels={MDR:'EU MDR',IVDR:'EU IVDR',EUCONTACT:'EU authorities',EAEU:'EAEU rules',EUCST:'Study annexes'};
        for(const key of check.regional.filter(id=>id!=='EU')){
          const r=plan.references.find(item=>item.id===key);
          links.append(external(labels[key],r.url));
        }
        block.append(links);
      }
      return block;
    }));
    if(record) overview.unshift(plan.labels[0]);
    if(profile.name) overview.unshift(plan.report.intro.join(' · '));
    if(c.service) overview.push('ISS service · '+options.service[c.service]);
    if(c.space) overview.push('Space activity jurisdiction · '+options.space[c.space]);
    $('share').textContent=profile.name?'Copy link without description':'Copy scenario link';
    $('context').textContent=overview.filter(Boolean).join('\n');
    for(const el of document.querySelectorAll('#brief-panel details')) el.open=false;
    $('precedents').hidden=!plan.examples.length;
    $('precedents').querySelector('summary').textContent='Related cases ('+plan.examples.length+')';
    $('precedents').open=!!profile.name&&!!plan.examples.length;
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
    $('task').textContent=plan.report.focus;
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
        item.append(a,create('small',c.reason),create('p',c.finding),external('Study or mission report',c.url));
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
    if(step===1&&$('flight-extra').open){
      $('flight-extra').open=false;
      $('flight-toggle').focus();
      return;
    }
    if(step<3){example=false;show(step+1)}
  };
  $('back').onclick=()=>{
    if(step===1&&$('flight-extra').open) $('flight-extra').open=false;
    else show(Math.max(0,step-1));
  };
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
      if(example||step!==3) return openInquiry();
      const refs=plan.labels.filter(x=>!x.startsWith('Device or task')&&!/— (Undecided|Not yet identified|Not yet determined)$/.test(x)).concat(plan.link);
      openInquiry(refs,plan.report.focus,profile.name|| (record?data.records[record][1]:(plan.chosen.device==='other'?'':plan.flow.label)),profile.operator||'');
    };
  }
  for(const [key,label] of Object.entries(data.groups)) $('group').add(new Option(label,key));
  limitChoices($('group'),'Source topic');
  let libraryPage=0;
  function filter(){
    const terms=$('search').value.toLowerCase().trim().split(/\s+/);
    const rows=data.references.filter(r=>{
      const content=[data.groups[r.group],r.title,r.scope,r.question,r.owner,r.type,r.id].join(' ').toLowerCase();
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
  $('flight-extra').addEventListener('toggle',()=>{
    flightSummary();
    if(step===1){
      $('continue').textContent=$('flight-extra').open?'Done':'Next →';
      $('back').hidden=$('flight-extra').open;
    }
  });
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
    const views=['library','install','pricing'];
    for(const name of views) $(name).hidden=name!==id;
    $('workspace').hidden=views.includes(id);
    if(id==='pricing'){
      preview.textContent=step===3?'Preview your report →':'Build a brief first →';
      $('pricing').querySelector('h2').tabIndex=-1;
      $('pricing').querySelector('h2').focus({preventScroll:true});
    }
    for(const dialog of document.querySelectorAll('dialog[open]')) dialog.close();
    document.querySelector('.banner').hidden=$('workspace').hidden||step!==0;
    document.querySelector('footer').hidden=!$('workspace').hidden||id==='pricing';
    if(id==='start') show(step,true)
    if(id==='brief-panel'&&step===3) $('workspace').scrollIntoView();
    else window.scrollTo({top:0,behavior:'instant'});
  }
  window.addEventListener('hashchange',route);
  route();
  if(location.hash==='#describe'){
    let query='';
    try{query=sessionStorage.getItem('medtech-query')||'';sessionStorage.removeItem('medtech-query')}catch{}
    history.replaceState(null,'',location.pathname+location.search+'#start');
    describeDevice(query);
  }
}
fetch(guideBase+'references/guide.json').then(res=>{
  if(!res.ok) throw Error('Source file unavailable');
  return res.json();
}).then(start).catch(err=>{
  $('status').hidden=false;$('status').textContent='The source library could not load. Reload this page or use the offline skill below.';
  $('install').hidden=false;
  console.error(err);
});
