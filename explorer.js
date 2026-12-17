'use strict';
const NOTIFY=document.getElementById('notify-link').href;

// A comparison can draw on a separate publication without changing a v0.1 verdict.
const updates = {
  'A-05': {
    source: 'Radiology · July 2026',
    url: 'https://pubmed.ncbi.nlm.nih.gov/42446357/',
    text: 'After four hours of training, the crew took X-rays in orbit. Radiologists scored seven preflight and seven in-flight images. Overall image quality was similar. A post hoc analysis found lower positioning scores in flight for chest, abdominal and pelvic images. Only two participants underwent imaging in orbit.'
  },
  'H-10': {
    source: 'Polaris Program · April 30, 2025',
    url: 'https://polarisprogram.com/polaris-dawn-crew-meets-with-principal-investigators-of-science-and-research-experiments-to-discuss-initial-findings/',
    text: 'Polaris Dawn reported that the crew collected vital signs and ran a medical simulation. The interface and number of cables made the device difficult to use. The report gives no diagnostic accuracy or Starlink performance measurements.'
  }
};

const comparisons = [
  {
    title:'What can a crew do with limited training?',
    question:'Which steps in the procedure still need a specialist, and how could a crew check the result?',
    sides:[
      ['D-03','Ground simulation · ISS emergency kit','A revised cue card saved about three minutes in a drill.',
       'Across three ground studies, 34 people without medical training used the Respiratory Support Pack in simulations. The redesigned card put the steps in order and added pictures.', 'NASA study'],
      ['A-05','In orbit · Fram2','The crew took X-rays after four hours of training.',
       'Radiologists reviewed seven in-flight images and seven preflight images. A small subgroup analysis found lower positioning scores in orbit for chest, abdominal and pelvic X-rays.', 'Radiology study']
    ]
  },
  {
    title:'Can the crew capture an image and get it to a reader?',
    question:'How would a crew member verify image quality before the chance to repeat a scan has passed?',
    sides:[
      ['A-03','Ultrasound · ISS','The crew could scan without live coaching.',
       'Onboard instructions helped the crew capture the requested images. Without cloud access, the team used a different transfer procedure. The test covered a shortened imaging protocol.', 'NASA slides 4 & 9'],
      ['A-05','X-ray · Fram2','The images met quality thresholds, but positioning varied.',
       'Only two participants had X-rays in orbit. In a subset of images, radiologists scored positioning lower than on the ground. The study did not measure diagnostic accuracy across clinical conditions.', 'Radiology study']
    ]
  },
  {
    title:'Did the team change the instrument or the procedure?',
    question:'Which steps in sample handling would change in orbit, and which changes have actually been tested?',
    sides:[
      ['C-03','Hardware · ISS','Copper tape went inside the analyzer.',
       'The rHEALTH ONE team added copper tape inside the plastic housing to reduce electromagnetic interference. NASA also documented changes to fluid handling.', 'NASA report'],
      ['C-04','Sample handling · ISS','Kapton tape held the cuvette in place.',
       'During the HemoCue demonstration, the team temporarily fastened the cuvette to the tray. The slide documents a handling step. It cannot establish whether the analyzer itself was redesigned.', 'NASA slide 9']
    ]
  },
  {
    title:'Where did remote care become difficult?',
    question:'Which tasks require a live connection, and what work remains for the person beside the patient?',
    sides:[
      ['H-10','Monitoring · Polaris Dawn','Cables and controls complicated a medical simulation.',
       'The crew collected vital signs and tested Tempus Pro in a simulation. The mission update described usability problems but gave no measurements of diagnostic accuracy or link performance.', 'Polaris update'],
      ['D-09','Telerobotics · ISS','A command took roughly 0.7 seconds to arrive.',
       'The spaceMIRA team tested how movements at the ground console translated to robot motion. Surgeons worked with rubber bands as simulated tissue. The delay applies to this demonstration.', 'University report']
    ]
  }
];

// Each question is an editorial prompt, kept separate from the study findings.
const questions = {
  'A-03':'Which parts of image capture, storage and review still work offline?',
  'A-05':'How could the crew recognize a positioning error while there is still time for another image?',
  'B-01':'Which readings must be visible live, and which can wait for a later downlink?',
  'B-11':'Which measurements would reveal interference during a monitoring session?',
  'C-03':'Which changes affected the analyzer, and which affected the crew’s sampling procedure?',
  'C-04':'At what point in sample handling does the crew need a free hand?',
  'D-01':'What evidence connects transport conditions to the device’s performance after launch?',
  'D-03':'Which setup steps cost the most time for someone who rarely uses the equipment?',
  'D-09':'Which operator tasks were tested under delay, and how were errors measured?',
  'D-12':'Do the mass estimates include the same supplies for the same clinical task?',
  'E-05':'Which parts of the device did the team test, and which risks did each test address?',
  'F-01':'Which positioning steps depend on gravity, and how was alignment checked?',
  'F-08':'Did changing the response control affect how reliably the crew completed the test?',
  'G-23':'Was the change in the hardware or in the timing of measurements?',
  'H-04':'How much of the result can be explained by storage conditions before use?',
  'H-06':'Which measurements have stability data under the reported storage conditions?',
  'H-10':'Which steps in a remote consultation still need hands-on help inside the cabin?',
  'H-13':'Which results came from orbit and which came from the earlier suborbital test?'
};
const keywords = {
  'C-01':'blood tests', 'C-05':'blood tests', 'C-07':'glucose CGM', 'B-02':'ECG wearable',
  'A-03':'offline imaging ultrasound cloud dicom guidance remote coaching', 'A-05':'X-ray xray crew training radiography imaging',
  'D-03':'emergency crew training cue card human factors respiratory kit instructions usability',
  'C-03':'blood tests lab equipment analyzer interference tape','C-04':'blood tests lab equipment sample handling tape',
  'H-10':'cables remote care telemedicine usability','D-09':'remote care telemedicine surgery delay latency',
  'B-01':'wearable offline data connectivity remote monitoring', 'H-04':'blood tests humidity storage', 'H-06':'blood tests sampling'
};
const highlights={
  'A-03':'Cloud access was unavailable during the ISS ultrasound demonstration.',
  'A-05':'After four hours of training, crew members acquired X-rays in orbit.',
  'B-01':'Live readings and later data transfer served different purposes.',
  'B-11':'The design used separate ground connections to limit interference.',
  'C-03':'The team added copper tape inside the housing to reduce interference.',
  'C-04':'Kapton tape held the cuvette in its tray during the demonstration.',
  'D-01':'A spring maintained pressure on the resin bed to limit gaps.',
  'D-03':'A redesigned cue card shortened a ground simulation by about three minutes.',
  'D-09':'The robot demonstration tested motion scaling under command delay.',
  'D-12':'The two mass estimates treated cables differently.',
  'E-05':'Safety work covered battery heating and broken glass.',
  'F-01':'The team changed the alignment stage for microgravity.',
  'F-08':'The computer’s space bar replaced a separate response button.',
  'G-23':'The study changed the recording schedule.',
  'H-04':'The authors linked test failures to moisture during storage.',
  'H-06':'The study describes packaging, with no stability result.',
  'H-10':'The crew reported problems with cables and controls.',
  'H-13':'The dose accuracy demonstration took place on a suborbital flight.'
};
const byId = new Map(DATA.map(r=>[r.id,r]));
const notes = new Map();
function el(tag, text, cls) {
  const e=document.createElement(tag);
  if(text!==undefined) e.textContent=text;
  if(cls) e.className=cls;
  return e;
}
function action(label, click, cls='text-btn'){
  const b=el('button',label,cls);
  b.type='button';
  b.addEventListener('click',click);
  return b;
}
function source(label, url){
  const a=el('a',label+' ↗','source');
  a.href=url; a.target='_blank'; a.rel='noopener noreferrer';
  return a;
}

function ask(ids=[],question='',device=''){
  openInquiry(ids.map(id=>notes.get(id)?.name||id+' · '+byId.get(id).entry),question,device);
}
mountOffers($('pricing-options'));
document.querySelectorAll('[aria-controls="analysis-dialog"]').forEach(b=>b.addEventListener('click',()=>ask([], '', b.closest('#database')?$('q').value.trim():'')));
$('sample-request').addEventListener('click',()=>ask(['A-03','A-05'],comparisons[1].question));
$('record').querySelector('.dialog-close').addEventListener('click',()=>$('record').close());

function promptFor(id){
  const box=el('div',undefined,'question');
  box.append(el('div',questions[id]),action('Discuss this case →',()=>ask([id],questions[id])));
  return box;
}
function guideLink(id){
  const guide=el('a','Explore review questions for this record →','req-entry');
  guide.href='requirements/?record='+id;
  return guide;
}
function caseNote(id){
  const n=notes.get(id), update=updates[id], box=el('div',undefined,'note');
  if(update){
    box.append(el('h4','Supplemental evidence · outside v0.1'),el('p',update.text),source(update.source,update.url));
  }
  box.append(el('h4',update?'Original v0.1 finding':'Finding'),el('p',n.finding));
  n.sources.forEach(a=>box.append(source(a.textContent,a.href)));
  const review=el('details',undefined,'review');
  review.append(el('summary','Original claims and review notes'),n.original.cloneNode(true));
  box.append(promptFor(id),guideLink(id),review);
  return box;
}

for(const item of document.querySelectorAll('details.ev')){
  const id=item.id.slice(5), original=item.querySelector('.evb');
  const finding=original.querySelector('.lbl:last-of-type').nextElementSibling.textContent;
  const sources=[...original.querySelectorAll('a')];
  const name=item.querySelector('summary b').textContent;
  notes.set(id,{original,finding,sources,name});
  const summary=item.querySelector('summary');
  const badges=summary.querySelectorAll('.chip');
  if(badges.length>1){
    badges.forEach(b=>b.remove());
    summary.append(el('span',badges.length+' claims','chip'));
  }
  const panel=caseNote(id);
  panel.classList.add('evb');
  original.replaceWith(panel);
}
// Keep the home page and the individual research views mutually exclusive.
const caseList=[...document.querySelectorAll('#cases > .ev')];
let notePage=0;
function displayNotes(n){
  notePage=n;
  caseList.forEach((item,i)=>item.hidden=Math.floor(i/4)!==n);
  $('earlier').disabled=!n;
  $('later').disabled=(n+1)*4>=caseList.length;
  $('note-count').textContent=(n+1)+' / '+Math.ceil(caseList.length/4);
}
for(const id of ['earlier','later']) $(id).onclick=()=>{
  displayNotes(notePage+(id==='earlier'?-1:1));
  $('cases').scrollIntoView();
};
function revealHash(){
  const hash=location.hash.slice(1);
  const note=caseList.find(item=>item.id===hash);
  const views=['database','analyses','cases','contact','report','method','pricing'];
  const record=/^record-/.test(hash)&&byId.has(hash.slice(7))?hash.slice(7):'';
  const view=note?'cases':record?'database':hash==='sample'?'contact':views.includes(hash)?hash:'';
  document.body.classList.toggle('landing',!view);
  document.querySelector('.hero').hidden=!!view;
  document.querySelector('main').hidden=!view;
  document.querySelector('footer').hidden=!view;
  for(const name of views) $(name).hidden=view!==name;
  document.querySelector('.limits').hidden=view!=='method';
  $('note-pages').hidden=view!=='cases';
  const tabs=document.querySelector('.explore-tabs');
  tabs.hidden=!['database','analyses','cases'].includes(view);
  for(const a of tabs.children) a.setAttribute('aria-current',String(a.hash==='#'+view));
  for(const d of document.querySelectorAll('dialog[open]')) d.close();
  if(view==='cases'){
    displayNotes(note?Math.floor(caseList.indexOf(note)/4):notePage);
    if(note) note.open=true;
  }
  if(hash==='sample') $('sample').open=true;
  const target=note?.querySelector('summary')||document.querySelector(view?'#'+view+' h2, #'+view+' summary':'.hero h1');
  if(target){
    if(target.tagName!=='SUMMARY') target.tabIndex=-1;
    target.focus({preventScroll:true});
  }
  if(note) note.scrollIntoView({behavior:'instant'});
  else window.scrollTo({top:0,behavior:'instant'});
  if(record) showRecord(record);
}
window.addEventListener('hashchange',revealHash);
// An open record owns the address bar, so the link can be copied or shared.
let recordReturn='#database';
$('record').addEventListener('close',()=>{
  if(!$('record').open&&location.hash.startsWith('#record-')) history.replaceState(null,'',recordReturn);
});

const documented=value=>value.replace(/^Not found/,'Not documented');
// Cited sources come first in the data, so their position is the number used in the findings.
function sourceList(id){
  const {facts,sources}=RECORD_NOTES[id], cited=Math.max(...facts.flatMap(([,refs])=>refs));
  const list=(tag,items)=>{
    const box=el(tag,undefined,'sources');
    for(const [label,url] of items){
      const item=el('li');
      item.append(source(label,url));
      box.append(item);
    }
    return box;
  };
  const box=el('div');
  box.append(el('h3','Sources'),list('ol',sources.slice(0,cited)));
  if(sources.length>cited){
    const more=el('details');
    more.append(el('summary','Further reading ('+(sources.length-cited)+')'),list('ul',sources.slice(cited)));
    box.append(more);
  }
  return box;
}
function findings(id){
  const {facts,gap}=RECORD_NOTES[id], box=el('div',undefined,'note'), list=el('ul',undefined,'findings');
  for(const [text,refs] of facts){
    const item=el('li',text);
    for(const n of refs){
      const [label,url]=RECORD_NOTES[id].sources[n-1], a=el('a','['+n+']','ref');
      a.href=url; a.target='_blank'; a.rel='noopener noreferrer';
      a.title=label; a.setAttribute('aria-label','Source '+n+': '+label);
      item.append(' ',a);
    }
    list.append(item);
  }
  box.append(el('h3','What the sources report'),list,el('h3','What they leave out'),el('p',gap));
  return box;
}
function reviewTotals(entry){
  if(!entry.claims_checked) return 'No design change claims were reviewed for this entry. ';
  const parts=VC.map(([key,label])=>[entry['claims_'+key],label.toLowerCase()]).filter(([n])=>n);
  return entry.claims_checked+(entry.claims_checked===1?' change claim':' change claims')+' reviewed: '+parts.map(([n,label])=>n+' '+label).join(', ')+'. ';
}
const citation=({id,entry})=>'Kao, Jui-Chang (2026). '+entry+' ['+id+']. Medical Devices in Spaceflight, version 0.1. CC BY 4.0. https://kaodb.github.io/medical-devices-in-spaceflight/#record-'+id;
async function copyText(text,status){
  try{
    await navigator.clipboard.writeText(text);
    status.textContent='Copied';
  }catch{status.textContent=text}
}
$('copy-credit').onclick=()=>copyText($('credit-line').textContent,$('credit-status'));
function showRecord(id){
  const entry=byId.get(id), note=RECORD_NOTES[id];
  const title=el('h2',entry.entry);
  title.id='record-title';
  const meta=el('dl',undefined,'record-meta');
  for(const [label,value] of [['Platform',entry.platform],['Years',entry.years],['Origin',entry.ground_device],['Status',entry.status]])
    meta.append(el('dt',label),el('dd',documented(value)));
  const box=$('record-body');
  box.replaceChildren(el('div',id+' · '+entry.section,'kicker'),title,el('p',note.use,'record-use'),meta,findings(id));
  if(notes.has(id)) box.append(caseNote(id));
  const totals=el('p',reviewTotals(entry),'small'), how=el('a','How we review');
  how.href='#method';
  totals.append(how);
  box.append(sourceList(id),totals);
  const actions=el('div',undefined,'more-actions');
  if(!notes.has(id)) actions.append(guideLink(id),action('Ask about this device →',()=>ask([id],'Which comparable devices have flight evidence for this task?')));
  const copied=el('span',undefined,'small');
  copied.setAttribute('role','status');
  actions.append(action('Copy citation',()=>copyText(citation(entry),copied)),copied);
  box.append(actions);
  if(!location.hash.startsWith('#record-')) recordReturn=location.hash||'#database';
  history.replaceState(null,'','#record-'+id);
  $('record').showModal();
  $('record').scrollTop=0;
}

for (const select of [$('first'),$('second')]){
  for(const id of [...notes.keys()].sort()) select.add(new Option(notes.get(id).name,id));
  select.addEventListener('change',()=>compare(4));
}
$('first').value='D-03';
$('second').value='A-05';
function customComparison(){
  const left=$('first'), right=$('second');
  for(const select of [left,right]){
    const other=select===left?right:left;
    for(const option of select.options) option.disabled=option.value===other.value;
  }
  return {
    title:'Evidence by device',
    question:'Which of these findings apply to the intended clinical task, and what still needs testing?',
    sides:[left.value,right.value].map(id=>{
      const note=notes.get(id), update=updates[id];
      return [id,id+' · '+(update?'Supplemental evidence':'v0.1 finding'),
        note.name.slice(7),update?.text||note.finding,update?.source||'Original source'];
    })
  };
}

const choices=[...document.querySelectorAll('.choices button')];
function compare(index){
  choices.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
  $('custom').hidden=index!==4;
  $('choose-pair').setAttribute('aria-expanded',String(index===4));
  $('choose-pair').textContent=index===4?'Back to topics ↑':'Choose your own pair ↓';
  document.querySelector('.choices').hidden=index===4;
  const pair=comparisons[index]||customComparison(), sides=el('div',undefined,'sides');
  for(const [id,context,title,detail,citation] of pair.sides){
    const side=el('article',undefined,'side');
    const links=el('div',undefined,'note-links');
    links.append(action('View case '+id+' →',()=>showRecord(id)),source(citation,updates[id]?.url||notes.get(id).sources[0].href));
    side.append(el('div',context,'kicker'),el('h4',title),el('p',detail),links);
    sides.append(side);
  }
  const row=el('div',undefined,'links-row');
  row.append(el('strong',pair.question),action('Ask about these cases →',()=>ask(pair.sides.map(a=>a[0]),pair.question),'btn'));
  const brief=el('a','See a sample brief ↓','text-btn sample-link');
  brief.href='#sample';
  brief.addEventListener('click',()=>{$('sample').open=true});
  const actions=el('div',undefined,'actions');
  actions.append(row.lastChild,brief);
  row.append(actions);
  $('pair').replaceChildren(el('h3',pair.title),sides,row);
}
choices.forEach((button,i)=>button.addEventListener('click',()=>compare(i)));
$('choose-pair').onclick=()=>compare($('custom').hidden?4:0);
compare(0);
limitChoices($('first'),'First case');
limitChoices($('second'),'Second case');
limitChoices($('sec'),'Section');
const requestedStation=new URLSearchParams(location.search).get('station');
if([...$('station').options].some(o=>o.value===requestedStation)){
  $('station').value=requestedStation;
  $('filter-fields').hidden=false;
  $('filters').setAttribute('aria-expanded','true');
}
limitChoices($('station'),'Space station');
limitChoices($('rel'),'Device origin');

function normalize(value){
  return value.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
}
const searchable=DATA.map(r=>{
  const note=notes.get(r.id), {use,facts,terms}=RECORD_NOTES[r.id];
  const name=normalize([r.id,r.entry].join(' '));
  const primary=normalize([name,r.platform,r.years,r.status,keywords[r.id],terms].join(' '));
  const extra=normalize([use,...facts.map(([text])=>text),note?.finding,questions[r.id],updates[r.id]?.text,highlights[r.id]].join(' '));
  return {r,name,primary,extra,note};
});
const programmes=[
  [/\b(jaxa|kibo|kibō|japan|japanese)\b|日本|きぼう/,'JAXA · Kibo','platform=iss&partner=jaxa'],
  [/\b(roscosmos|russia|russian)\b|роскосмос|俄羅斯/,'Roscosmos · Russian ISS segment','platform=iss&partner=roscosmos'],
  [/\b(tiangong|cmsa|china)\b|天宮|天宫/,'CMSA · Tiangong','platform=tiangong'],
  [/\b(esa|columbus)\b/,'ESA · Columbus','platform=iss&partner=esa'],
  [/\b(isro|india)\b/,'ISRO · BAS project','platform=bas'],
  [/\b(spacex|cargo dragon)\b/,'SpaceX · Cargo Dragon','platform=iss&service=dragon'],
  [/\b(ice cubes)\b/,'ICE Cubes · Columbus','platform=iss&service=ice'],
  [/\b(space bd)\b/,'Space BD · Kibo','platform=iss&service=spacebd'],
  [/\b(haven 1|vast)\b/,'Vast · Haven-1','platform=haven1'],
  [/\baxiom station\b/,'Axiom Station','platform=axiom'],
  [/\baxiom\b/,'Axiom Space · ISS','platform=iss&service=axiom']
];
// Terms match from the start of a word, so "ear" skips "wearable". Plural endings are optional.
function has(value,token){
  if(token==='iss') return /\biss\b/.test(value);
  const stem=token.length>3?token.replace(/([^s])s$/,'$1'):token;
  return (' '+value).includes(' '+stem);
}
const generic=new Set('a an and for in of on or the to with device devices equipment medical monitor space spaceflight study system test testing tests tool'.split(' '));
function closest(query){
  const tokens=query.split(' ').filter(t=>!generic.has(t));
  return searchable.map(item=>({...item,hits:tokens.filter(t=>has(item.primary+' '+item.extra,t))}))
    .filter(({hits})=>hits.length).sort((a,b)=>b.hits.length-a.hits.length).slice(0,3);
}
let shown=4;
const labels=[...document.querySelectorAll('th')].map(t=>t.textContent);
function render(){
  const query=normalize($('q').value), sec=$('sec').value, rel=$('rel').value;
  const station=$('station').value;
  const route=programmes.find(([pattern])=>pattern.test(query));
  $('programme-route').hidden=!route;
  if(route){
    const a=$('programme-route').firstElementChild;
    a.textContent='Check requirements for '+route[1]+' →';
    a.href='requirements/?'+route[2];
  }
  const tokens=query.split(' ');
  const exactId=/^[a-h] ?[0-9]{2}$/.test(query)?query.replace(' ',''):null;
  const matches=searchable.filter(({r,primary,extra,note})=>
    (!station||has(normalize(r.platform),station))&&(!sec||r.section===sec)&&(!rel||r.ground_device.startsWith(rel))&&
    (!$('has-notes').checked||note)&&(exactId?r.id.toLowerCase().replace('-','')===exactId:tokens.every(t=>has(primary+' '+extra,t))));
  function rank({name,primary,note}){
    return (query&&tokens.every(t=>has(name,t))?4:0)+(query&&tokens.every(t=>has(primary,t))?2:0)+(note?1:0);
  }
  matches.sort((a,b)=>rank(b)-rank(a));
  const total=matches.length, end=Math.min(total,shown);
  $('rows').replaceChildren(...matches.slice(0,end).map(({r,note})=>{
    const tr=el('tr'), entry=cell('');
    entry.append(action(r.entry,()=>showRecord(r.id),'record-link'));
    entry.firstChild.append(el('span',highlights[r.id]||RECORD_NOTES[r.id].use,'highlight'));
    if(note) entry.firstChild.append(el('span','Case notes →','flag'));
    if(r.see_also) entry.append(el('span','See also '+r.see_also,'see'));
    tr.append(cell(r.id,'id'),entry,cell(documented(r.platform)),cell(documented(r.years)));
    [...tr.cells].forEach((c,i)=>c.dataset.label=labels[i]);
    return tr;
  }));
  const active=station||sec||rel||$('has-notes').checked;
  $('filters').textContent=active?'Filters •':'Filters';
  document.querySelector('.try').hidden=!!(query||active||!$('filter-fields').hidden);
  $('clear').hidden=!(query||active);
  $('count').textContent=total?'Showing '+end+' of '+total+(query||active?' matching':'')+(total===1?' record':' records'):'0 matching records';
  $('more').hidden=end>=total;
  $('more').textContent='Show '+Math.min(20,total-end)+' more ↓';
  $('empty').hidden=!!total;
  window.visits?.missed(total||active?'':$('q').value);
  // Prefill the form's device field with the search, unless it looks like an email, link or phone number (same rule as visits.js).
  const term=$('q').value.trim().slice(0,60);
  $('notify-link').href=NOTIFY+(term&&!/@|:\/\/|www\.|\d(?:[\s().-]*\d){6}/.test(term)?'&entry.115737555='+encodeURIComponent(term):'');
  const related=$('related-search');
  related.replaceChildren();
  if(!total&&query){
    const hits=SpaceReview.similar(query);
    if(hits.length){
      related.append(el('h3','Related cases across the full index'));
      for(const {id,reason} of hits){
        const link=el('a',notes.get(id).name);
        link.href='#case-'+id;
        link.append(el('small','Shared feature · '+reason));
        related.append(link);
      }
      related.append(el('p','These cases share a feature. They cannot confirm flight history for your device.','small'));
    }else{
      const near=closest(query);
      if(near.length) related.append(el('h3','Closest records'));
      for(const {r,hits} of near){
        const link=el('a',r.id+' · '+r.entry);
        link.href='#record-'+r.id;
        link.append(el('small','Matches '+hits.join(', ')));
        related.append(link);
      }
      if(!near.length) related.append(el('p','Describe the function or choose a task to look for related cases.'));
    }
  }
  document.querySelector('.table-wrap').hidden=!total;
}
function fresh(){
  const url=new URL(location.href);
  if($('station').value) url.searchParams.set('station',$('station').value);
  else url.searchParams.delete('station');
  if(url.href!==location.href) history.replaceState(null,'',url);
  shown=4;render();
}
function search(value){
  $('q').value=value;
  $('has-notes').checked=false;
  for(const id of ['sec','rel','station']){
    $(id).value='';
    $(id).dispatchEvent(new Event('change'));
  }
  fresh();
  $('database').scrollIntoView();
  if(!matchMedia('(pointer: coarse)').matches) $('q').focus({preventScroll:true});
  else document.activeElement.blur();
}
$('filters').onclick=()=>{
  const box=$('filter-fields');
  box.hidden=!box.hidden;
  $('filters').setAttribute('aria-expanded',String(!box.hidden));
  render();
};
document.querySelectorAll('.try button').forEach(b=>b.addEventListener('click',()=>search(b.textContent)));
$('clear').addEventListener('click',()=>search(''));
$('unlisted').onclick=()=>{
  // Pass the search term to the next page in this tab, without putting it in a URL.
  try{sessionStorage.setItem('medtech-query',$('q').value.slice(0,120))}catch{}
};
$('ask-missing').addEventListener('click',()=>ask([], 'Which devices with a similar clinical use have flown?', $('q').value));
$('q').addEventListener('input',fresh);
for(const key of ['sec','rel','station','has-notes']) $(key).addEventListener('change',fresh);
$('more').onclick=()=>{
  const next=shown;
  shown+=20;
  render();
  $('rows').rows[next].querySelector('button').focus({preventScroll:true});
};
render();

revealHash();
