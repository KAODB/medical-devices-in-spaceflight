'use strict';
// Shared, offline decision logic for the static site and the bundled Node CLI.
const SpaceReview = (() => {
  const root = 'https://kaodb.github.io/medical-devices-in-spaceflight/';
  const flags = {nasa:'NASA involvement'};
  const fields = {device:'Device or task',platform:'Station or flight',partner:'ISS partner',activity:'Proposed activity',market:'Target market',study:'Study jurisdiction',manufacture:'Manufacturing location'};
  const disclaimer = 'Planning questions only. Confirm applicability and current revisions with the responsible authority and mission integrator. This brief cannot determine compliance, ethics approval or flight readiness.';
  function optionsFor(data){
    const countries={unknown:'Undecided',...data.countries};
    const jurisdictions={unknown:'Undecided',eu:'European Union',...data.countries};
    return {...data.options,market:jurisdictions,study:jurisdictions,manufacture:countries};
  }
  function build(data,input={}){
    const options={device:data.flow,...optionsFor(data)};
    const chosen={},labels=[],gaps=[];
    const record=Object.hasOwn(data.records,input.record)?input.record:null;
    if(record) labels.push('Starting record — '+record+' · '+data.records[record][1]);
    for(const [key,title] of Object.entries(fields)){
      if(key==='partner'&&chosen.platform!=='iss') continue;
      // Accept old links and CLI calls, but write the neutral location field.
      const value=key==='manufacture'&&input.taiwan==='1'&&!input.manufacture?'tw':input[key];
      const fallback=key==='device'?(record?data.records[record][0]:'other'):'unknown';
      chosen[key]=Object.hasOwn(options[key],value)?value:fallback;
      const option=options[key][chosen[key]];
      labels.push(title+' — '+(key==='device'?option.label:option));
    }
    if(input.nasa==='1'&&chosen.platform!=='iss'&&chosen.platform!=='nasa'){
      chosen.nasa='1';labels.push(flags.nasa);
    }
    if(record) chosen.record=record;
    const {device,platform,partner,activity,market,study,manufacture}=chosen;
    const iss=platform==='iss', nasa=platform==='nasa'||chosen.nasa==='1'||partner==='nasa';
    const selected=new Set(['QMS','RISK','HF']);
    function add(...ids){ids.forEach(id=>selected.add(id))}
    const station=data.stationRefs[platform],route=data.partnerRefs[partner];
    if(iss){
      add('ISS','REVIEW','PAYLOAD','ISSCOOP','NASA');
      if(route) add(route);
      else gaps.push('Identify the ISS partner and facility responsible for integrating the payload.');
    }else{
      if(station) add(station);
      if(platform==='tiangong') add('CSSUN');
      if(platform==='commercial'||platform==='nasa') add('PLATFORM');
      if(platform==='unknown') gaps.push('Identify the destination and integration partner before selecting vehicle requirements.');
      if(station&&platform!=='tiangong') gaps.push('Station project only. Confirm current status, access and supported configurations directly with the operator.');
      gaps.push('Ask the operator for the launch and operating environments, applicable tests and accepted evidence. The operator’s controlled documents are outside this library.');
    }
    if(nasa) add('NASA');
    if(platform==='nasa') add('GEVS');
    const eu=code=>code==='eu'||data.eu.includes(code);
    const sales={us:['FDA','QMSR','FDAHF'],tw:['TW','TWCLASS'],cn:['CN'],jp:['JP'],ca:['CA'],ru:['RU'],in:['IN'],gb:['GB'],no:['NO'],ch:['CH']};
    const studies={us:'IDE',tw:'TWSTUDY',cn:'CNETH',jp:'JP',ca:'CAINV',in:'IN',gb:'GBINV',no:'NOINV',ch:'CHINV'};
    const local=[];
    function missing(key,code){
      add('WHO');
      local.push(fields[key]+' — '+data.countries[code]);
    }
    if(eu(market)||eu(study)) add('EU','EUCONTACT');
    if(sales[market]) add(...sales[market]);
    else if(market==='unknown') gaps.push('Confirm the intended sales markets and medical claims for each product version.');
    else if(!eu(market)) missing('market',market);
    if(market==='us'&&manufacture!=='unknown'&&manufacture!=='us') add('IMPORT');
    if(market==='us'&&device==='ultrasound') add('USOUND');
    if(market==='cn'&&device==='lab') add('CNIVD');
    if(manufacture==='tw') add('TW','TWCLASS');
    else if(manufacture==='unknown') gaps.push('Identify the manufacturing site and any cross-border supply steps.');
    else {
      const sites={us:'QMSR',cn:'CNMAKE',jp:'JPMAKE',ca:'CAMAKE',no:'NOMAKE',ru:'RUMAKE',in:'IN',gb:'GB',ch:'CH'};
      if(sites[manufacture]) add(sites[manufacture]);
      else if(eu(manufacture)) add('EU','EUCONTACT');
      else missing('manufacture',manufacture);
      gaps.push('Confirm manufacturing and export rules with the authority in '+data.countries[manufacture]+'. A market reference alone cannot establish factory or export requirements.');
    }
    if(studies[study]) add(studies[study]);
    else if(study!=='unknown'&&!eu(study)) missing('study',study);
    if(eu(study)){
      if(device==='lab') add('IVD');
      gaps.push('Confirm the national investigation or performance study process with the competent authority. National procedures are outside this guide.');
    }
    if(activity==='research'||activity==='unknown'||study!=='unknown'){
      if(iss) add('HRMRB');
      if(nasa||iss) add('IRB');
      if(activity==='research'&&device!=='lab') add('GCP');
      if(activity==='research'&&device==='lab') gaps.push('Confirm whether the protocol is an IVD performance study or another investigation before choosing a study standard.');
      if(study==='unknown') gaps.push('Confirm the study jurisdictions and ethics review bodies with the sponsor, independently of the sales market.');
      if(activity==='bench'||activity==='care') gaps.push('A study jurisdiction was selected. Clarify whether the project also includes research.');
    }
    if(activity!=='research') gaps.push('Check activity classification with the sponsor if people, identifiable data or specimens are involved.');
    if(activity==='care') gaps.push('Identify the clinician responsible for acting on the result and any change to the intended use.');
    if(device==='other') gaps.push('Define the device function and intended user before selecting clinical precedents.');
    const coverage=local.length?'No local source in this guide for '+local.join(', ')+'. Verify with the relevant authority.':'';
    if(coverage) gaps.unshift(coverage);
    const flow=data.flow[device];
    const examples=flow.examples.map(id=>({id,title:data.cases[id][0],finding:data.cases[id][1],url:data.cases[id][2],record:root+'#case-'+id}));
    if(platform==='unknown'&&market==='unknown') add('WHO');
    const references=data.references.filter(r=>selected.has(r.id));
    // Select distinct topics for the opening view. Keep every matching entry in the library and export.
    const preferred=[route,station,'HRMRB','REVIEW','IVD',studies[study],'IMPORT','PLATFORM',...(sales[market]||[]),'EU','GCP','RISK','HF','WHO',...references.map(r=>r.id)];
    const highlights=[];
    for(const id of preferred){
      const ref=references.find(r=>r.id===id);
      if(ref&&!highlights.some(r=>r.group===ref.group)) highlights.push(ref);
      if(highlights.length===3) break;
    }
    return {chosen,labels,gaps,coverage,flow,examples,references,highlights,first:highlights[0],disclaimer,checked:data.checked,link:root+'requirements/?'+new URLSearchParams(chosen)};
  }
  function markdown(plan){
    const lines=['# Spaceflight device review','',...plan.labels.map(x=>'- '+x),'','Source check · '+plan.checked,'',plan.disclaimer,'',
      '## Three questions to start with','',
      ...plan.highlights.flatMap(r=>['**'+r.owner+'**','',r.question,'','['+r.title+']('+r.url+')','']),
      '## Clinical workflow','',plan.flow.question,'',plan.flow.prepare,'','## Confirm first','',
      ...plan.gaps.map(x=>'- '+x)];
    if(!plan.gaps.length) lines.push('Confirm the scope and owners below before scheduling reviews.');
    if(plan.examples.length) lines.push('','## Related examples','','These records illustrate specific circumstances. They do not establish a rule for another flight.','');
    for(const c of plan.examples) lines.push('- ['+c.id+' · '+c.title+']('+c.record+') — '+c.finding+' [Source]('+c.url+')');
    lines.push('','## All '+plan.references.length+' review items','');
    for(const r of plan.references) lines.push('### ['+r.title+']('+r.url+')','','*'+r.type+'* · '+r.owner,'',r.scope,'',r.question,'');
    lines.push('[Reopen this scenario]('+plan.link+')','');
    return lines.join('\n');
  }
  return {build,markdown,flags,fields,optionsFor};
})();
if(typeof module!=='undefined' && module.exports){
  module.exports=SpaceReview;
  if(require.main===module){
    const data=require('../references/guide.json');
    const args=process.argv.slice(2);
    const values={device:data.flow,...SpaceReview.optionsFor(data),record:data.records,taiwan:{1:true},nasa:{1:true}};
    if(!args.length||args.includes('--help')){
      console.log('node scripts/brief.js --device ultrasound --platform iss --activity research --market us');
      for(const [key,opts] of Object.entries(values)){
        if(key==='taiwan') continue;
        console.log('--'+key, key==='record'?'entry ID such as A-03':Object.keys(opts).length>100?'lowercase ISO alpha-2, unknown'+(key==='manufacture'?'':' or eu'):Object.keys(opts).join(' | '));
      }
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
