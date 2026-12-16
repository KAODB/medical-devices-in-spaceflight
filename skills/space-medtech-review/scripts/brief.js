'use strict';
// Shared, offline decision logic for the static site and the bundled Node CLI.
const SpaceReview = (() => {
  const root = 'https://kaodb.github.io/medical-devices-in-spaceflight/';
  const flags = {taiwan:'Manufacturing in Taiwan', nasa:'NASA involvement'};
  const fields = {device:'Device or task', platform:'Flight platform', activity:'Proposed activity', market:'Target market', study:'Study jurisdiction'};
  const disclaimer = 'Planning questions only. Confirm applicability and current revisions with the responsible authority and mission integrator. This brief cannot determine compliance, ethics approval or flight readiness.';
  function build(data, input = {}) {
    const options = {device:Object.fromEntries(Object.entries(data.flow).map(([k,v])=>[k,v.label])), ...data.options};
    const record = input.record && Object.hasOwn(data.records,input.record) ? input.record : null;
    const chosen = {}, labels = [];
    for (const [key,label] of Object.entries(fields)) {
      const fallback = key==='device' ? (record ? data.records[record][0] : 'other') : 'unknown';
      chosen[key] = Object.hasOwn(options[key],input[key]) ? input[key] : fallback;
      labels.push(label+' — '+options[key][chosen[key]]);
    }
    for(const [key,label] of Object.entries(flags)) {
      if(input[key]==='1') {chosen[key]='1';labels.push(label)}
    }
    if(record) {
      chosen.record=record;
      labels.unshift('Starting record — '+record+' · '+data.records[record][1]);
    }
    const {device,platform,activity,market,study}=chosen;
    const iss=platform==='iss', nasa=platform==='nasa'||chosen.nasa==='1';
    const selected = new Set(['QMS','RISK','HF']);
    const gaps=[];
    function add(...ids){ids.forEach(id=>selected.add(id))}
    if(iss) add('ISS','REVIEW','PAYLOAD');
    else {
      add('PLATFORM');
      if(platform==='unknown') gaps.push('Identify the destination and integration partner before selecting vehicle requirements.');
      gaps.push('Ask the operator for the launch and operating environments, applicable tests and accepted evidence. The operator’s controlled documents are outside this library.');
    }
    if(nasa||iss) add('NASA');
    if(platform==='nasa') add('GEVS');
    if(market==='us') add('FDA','QMSR','FDAHF');
    if(market==='us'&&chosen.taiwan) add('IMPORT');
    if(market==='us'&&device==='ultrasound') add('USOUND');
    if(study==='eu'&&device==='lab') add('IVD');
    if(market==='eu'||study==='eu') add('EU');
    if(market==='tw'||chosen.taiwan) add('TW','TWCLASS');
    if(market==='unknown') gaps.push('Identify the intended markets, manufacturing sites and the device claims made in each jurisdiction.');
    if(study==='us') add('IDE');
    if(study==='tw') add('TWSTUDY');
    if(study==='eu') gaps.push('Ask the sponsor which member state handles the investigation or performance study. National procedures are outside this guide.');
    if(!iss&&!nasa) gaps.push('Check whether NASA, its astronauts, identifiable data or specimens are involved before ruling out NASA oversight.');
    if(activity==='research'||activity==='unknown'||study!=='unknown'){
      if(iss) add('HRMRB');
      if(nasa||iss) add('IRB');
      if(activity==='research'&&device!=='lab') add('GCP');
      if(activity==='research'&&device==='lab') gaps.push('Confirm whether the protocol is an IVD performance study or another type of investigation before choosing a study standard.');
      if(study==='unknown') gaps.push('Confirm the study jurisdictions and ethics review bodies with the sponsor, independently of the sales market.');
      if(activity==='bench'||activity==='care') gaps.push('A study jurisdiction was selected. Clarify whether the project also includes a research activity.');
    }
    if(activity!=='research') gaps.push('Confirm the activity classification with the sponsor if people, identifiable data or specimens are involved. A device demonstration can include research.');
    if(activity==='care') gaps.push('Identify the clinician responsible for acting on the result and any change to the intended use.');
    if(device==='other') gaps.push('Define the device function and intended user before selecting clinical precedents.');
    const flow=data.flow[device];
    const examples=flow.examples.map(id=>({id,title:data.cases[id][0],finding:data.cases[id][1],url:data.cases[id][2],record:root+'#case-'+id}));
    const references=data.references.filter(r=>selected.has(r.id));
    // Editorial ordering for the opening question. All applicable prompts stay in the brief.
    const first=['HRMRB','REVIEW','IVD','IDE','TWSTUDY','IMPORT','PLATFORM']
      .map(id=>references.find(r=>r.id===id)).find(Boolean);
    return {chosen,labels,gaps,flow,examples,references,first,disclaimer,checked:data.checked,link:root+'requirements/?'+new URLSearchParams(chosen)};
  }
  function markdown(plan){
    const lines=['# Spaceflight device review','',...plan.labels.map(x=>'- '+x),'','Source check · '+plan.checked,'',plan.disclaimer,'',
      '## First question','','**'+plan.first.owner+'**','',plan.first.question,'','['+plan.first.title+']('+plan.first.url+')','','## Clinical workflow','',plan.flow.question,'',plan.flow.prepare,'','## Confirm first','',
      ...plan.gaps.map(x=>'- '+x)];
    if(!plan.gaps.length) lines.push('Confirm the scope and owners below before scheduling reviews.');
    if(plan.examples.length) lines.push('','## Related examples','','These records illustrate specific circumstances. They do not establish a rule for another flight.','');
    for(const c of plan.examples) lines.push('- ['+c.id+' · '+c.title+']('+c.record+') — '+c.finding+' [Source]('+c.url+')');
    lines.push('','## References to check','');
    for(const r of plan.references) lines.push('### ['+r.title+']('+r.url+')','','*'+r.type+'* · '+r.owner,'',r.scope,'',r.question,'');
    lines.push('[Reopen this scenario]('+plan.link+')','');
    return lines.join('\n');
  }
  return {build,markdown,flags,fields};
})();
if(typeof module!=='undefined' && module.exports){
  module.exports=SpaceReview;
  if(require.main===module){
    const data=require('../references/guide.json');
    const args=process.argv.slice(2);
    const values={device:data.flow,...data.options,record:data.records,taiwan:{1:true},nasa:{1:true}};
    if(!args.length||args.includes('--help')){
      console.log('node scripts/brief.js --device ultrasound --platform iss --activity research --market us');
      for(const [key,opts] of Object.entries(values)) console.log('--'+key, key==='record'?'entry ID such as A-03':Object.keys(opts).join(' | '));
    }else{
      const input={};
      for(let i=0;i<args.length;i+=2){
        const key=args[i].slice(2),value=args[i+1];
        if(!args[i].startsWith('--')||!Object.hasOwn(values,key)||!Object.hasOwn(values[key],value)||Object.hasOwn(input,key)){
          console.error('Unknown, repeated or incomplete option. Run with --help.'); process.exit(2);
        }
        input[key]=value;
      }
      process.stdout.write(SpaceReview.markdown(SpaceReview.build(data,input)));
    }
  }
}
