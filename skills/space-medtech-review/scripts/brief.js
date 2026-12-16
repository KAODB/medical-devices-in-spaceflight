'use strict';
// Shared, offline decision logic for the static site and the bundled Node CLI.
const SpaceReview = (() => {
  const root = 'https://kaodb.github.io/medical-devices-in-spaceflight/';
  const flags = {nasa:'NASA involvement'};
  const fields = {device:'Device or task',platform:'Station or flight',partner:'ISS partner',service:'ISS service',space:'Space activity jurisdiction',activity:'Proposed activity',market:'Target market',study:'Study jurisdiction',manufacture:'Manufacturing location'};
  const disclaimer = 'Planning questions only. Confirm applicability and current revisions with the responsible authority and mission integrator. This brief cannot determine compliance, ethics approval or flight readiness.';
  function optionsFor(data){
    const countries={unknown:'Undecided',...data.countries};
    const jurisdictions={unknown:'Undecided',eu:'European Union',...data.countries};
    return {...data.options,space:countries,market:jurisdictions,study:jurisdictions,manufacture:countries};
  }
  function jurisdiction(data,role,code,device){
    if(code==='unknown') return null;
    const national=data.countrySources[code]?.[role]||[];
    const regional=code==='eu'||data.eu.includes(code)
      ? ['EU','EUCONTACT','MDR',...(device==='lab'?['IVDR']:[]),...(role==='study'?['EUCST']:[])]
      : data.eaeu.includes(code)?['EAEU']:[];
    const level=national.length?'national':regional.length?'regional':'missing';
    const status={national:'National sources',regional:regional.includes('EAEU')?'EAEU sources only':'EU sources only',missing:'No local source yet'}[level];
    const name=code==='eu'?'European Union':data.countries[code];
    const page=data.atlasPages[code];
    const background=!national.length&&page?data.atlasUrl+'#page='+page:null;
    return {role,label:fields[role],code,name,level,status,national,regional,background};
  }
  function build(data,input={}){
    const options={device:data.flow,...optionsFor(data)};
    const chosen={},labels=[],gaps=[];
    const record=Object.hasOwn(data.records,input.record)?input.record:null;
    if(record) labels.push('Starting record — '+record+' · '+data.records[record][1]);
    for(const [key,title] of Object.entries(fields)){
      if(['partner','service'].includes(key)&&chosen.platform!=='iss') continue;
      if(['service','space'].includes(key)&&(!input[key]||input[key]==='unknown'||!Object.hasOwn(options[key],input[key]))) continue;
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
    const {device,platform,partner,service,space,activity,market,study,manufacture}=chosen;
    const iss=platform==='iss', nasa=platform==='nasa'||chosen.nasa==='1'||partner==='nasa';
    if(!iss&&input.service&&input.service!=='unknown')
      gaps.push('The selected ISS service was excluded because this scenario is outside the ISS.');
    const selected=new Set(['QMS','RISK','HF']);
    function add(...ids){ids.forEach(id=>selected.add(id))}
    const station=data.stationRefs[platform],route=data.partnerRefs[partner];
    if(iss){
      add('ISSCOOP');
      // Partner-specific reviews must not automatically inherit the US segment process.
      if(nasa||(!route&&!['ice','spacebd'].includes(service))) add('ISS','REVIEW','PAYLOAD','NASA');
      else gaps.push('Confirm partner and station safety reviews with the integrator. Ask which NASA or segment documents are contractually applicable.');
      if(route) add(route);
      else gaps.push('Identify the ISS partner and facility responsible for integrating the payload.');
    }else{
      if(station) add(station);
      if(platform==='tiangong') add('CSSUN');
      if(platform==='commercial'||platform==='nasa') add('PLATFORM');
      if(platform==='unknown') gaps.push('Identify the destination and integration partner before selecting vehicle requirements.');
      if(station&&!['tiangong','shepard'].includes(platform)) gaps.push('Station project only. Confirm current status, access and supported configurations directly with the operator.');
      gaps.push('Ask the operator for the launch and operating environments, applicable tests and accepted evidence. The operator’s controlled documents are outside this library.');
    }
    const context=iss&&!route&&service==='spacebd'?'jaxa':iss&&!route&&service==='ice'?'esa':iss&&route?partner:platform==='nasa'?'otherNASA':platform;
    const environment=[data.environments[context]];
    add(...(data.facilities[context]||[]));
    if(service){
      add(...data.services[service]);
      environment.unshift(data.environments['service_'+service]);
      if(service==='ice'&&partner!=='esa') gaps.unshift('ICE Cubes uses Columbus. Confirm the sponsoring partner and the host module separately.');
      if(service==='spacebd'&&partner!=='jaxa') gaps.unshift('Space BD i-SEEP uses Kibo. Confirm the sponsoring partner and the host module separately.');
      if(service==='spacebd'&&activity!=='bench')
        gaps.unshift('External exposure only. Select a pressurized facility for any work involving people.');
    }
    if(platform==='shepard') gaps.unshift('New Shepard flights are paused under the published notice. Verify availability before planning a mission.');
    if(platform==='rider'&&activity!=='bench') gaps.unshift('Space Rider is uncrewed. Separate any onboard crew procedure from the autonomous experiment.');
    for(const env of environment) add(env.source);
    // A partner provides context, never a determination of legal applicability.
    const suggested=({jaxa:'jp',roscosmos:'ru',nasa:'us',csa:'ca',ros:'ru',tiangong:'cn',bas:'in',otherNASA:'us'})[context];
    const country=space||suggested;
    const spaceRef=data.references.find(r=>r.id===data.spaceSources[country]);
    const spaceCheck=country?{country,name:data.countries[country],explicit:!!space,ref:spaceRef}:null;
    if(spaceRef) add(spaceRef.id);
    if(space&&!spaceRef) gaps.unshift('No space activity reference here for '+data.countries[space]+'. Obtain national guidance from the operator.');
    if(nasa) add('NASA');
    if(platform==='nasa') add('GEVS');
    const jurisdictionChecks=['market','study','manufacture']
      .map(role=>jurisdiction(data,role,chosen[role],device)).filter(Boolean);
    const local=[],primary={};
    for(const check of jurisdictionChecks){
      const {role,label,name,national,regional,status}=check;
      add(...national,...regional);
      if(national.length) primary[role]=national[0];
      else {
        local.push(label+' · '+name+' — '+status);
        if(!regional.length) add('WHO');
      }
      if(role==='study'&&regional.length&&device==='lab') add('IVD');
    }
    if(market==='unknown') gaps.push('Confirm the intended sales markets and medical claims for each product version.');
    if(market==='us'&&manufacture!=='unknown'&&manufacture!=='us') add('IMPORT');
    if(market==='us'&&device==='ultrasound') add('USOUND');
    if(market==='cn'&&device==='lab') add('CNIVD');
    if(manufacture==='unknown') gaps.push('Identify the manufacturing site and any cross-border supply steps.');
    else gaps.push('Confirm the role of the site in '+data.countries[manufacture]+', the legal manufacturer and any export obligations. These can involve different authorities.');
    if(activity==='research'||activity==='unknown'||study!=='unknown'){
      if(iss) add('HRMRB');
      if(nasa||(iss&&!route&&!['ice','spacebd'].includes(service))) add('IRB');
      if(partner==='jaxa') add('JPETH');
      if(activity==='research'&&device!=='lab') add('GCP');
      if(activity==='research'&&device==='lab') gaps.push('Confirm whether the protocol is an IVD performance study or another investigation before choosing a study standard.');
      if(study==='unknown') gaps.push('Confirm the study jurisdictions and ethics review bodies with the sponsor, independently of the sales market.');
      if(activity==='bench'||activity==='care') gaps.push('A study jurisdiction was selected. Clarify whether the project also includes research.');
    }
    if(activity!=='research') gaps.push('Check activity classification with the sponsor if people, identifiable data or specimens are involved.');
    if(activity==='care') gaps.push('Identify the clinician responsible for acting on the result and any change to the intended use.');
    if(device==='other') gaps.push('Define the device function and intended user before selecting clinical precedents.');
    const coverage=local.length?local.join('. ')+'. Verify national rules with the local authority.':'';
    if(coverage) gaps.unshift(coverage);
    const flow=data.flow[device];
    const examples=flow.examples.map(id=>({id,title:data.cases[id][0],finding:data.cases[id][1],url:data.cases[id][2],record:root+'#case-'+id}));
    if(platform==='unknown'&&market==='unknown') add('WHO');
    const references=data.references.filter(r=>selected.has(r.id));
    // Select distinct topics for the opening view. Keep every matching entry in the library and export.
    const preferred=[data.services[service]?.[0],route,station,'HRMRB','REVIEW','IVD',primary.study,'IMPORT','PLATFORM',primary.market,spaceRef?.id,primary.manufacture,'EU','GCP','RISK','HF','WHO',...references.map(r=>r.id)];
    const highlights=[];
    for(const id of preferred){
      const ref=references.find(r=>r.id===id);
      if(ref&&!highlights.some(r=>r.group===ref.group)) highlights.push(ref);
      if(highlights.length===3) break;
    }
    return {chosen,labels,gaps,coverage,environment,spaceCheck,jurisdictionChecks,flow,examples,references,highlights,first:highlights[0],disclaimer,checked:data.checked,link:root+'requirements/?'+new URLSearchParams(chosen)};
  }
  function markdown(plan){
    const lines=['# Spaceflight device review','',...plan.labels.map(x=>'- '+x),'','Source check · '+plan.checked,'',plan.disclaimer,'',
      '## Three questions to start with','',
      ...plan.highlights.flatMap(r=>['**'+r.owner+'**','',r.question,'','['+r.title+']('+r.url+')','']),
      '## Clinical workflow','',plan.flow.question,'',plan.flow.prepare,'','## Confirm first','',
      ...plan.gaps.map(x=>'- '+x)];
    if(!plan.gaps.length) lines.push('Confirm the scope and owners below before scheduling reviews.');
    lines.push('','## Flight environment','');
    for(const env of plan.environment){
      const src=plan.references.find(r=>r.id===env.source);
      lines.push('### '+env.stage,'',env.change,'',env.request,'','['+src.title+']('+src.url+')','');
    }
    if(plan.spaceCheck){
      const {name,explicit,ref}=plan.spaceCheck;
      lines.push('### '+name+' · '+(explicit?'Selected space jurisdiction':'Programme context only'),'',
        'Confirm jurisdiction separately for the operator, launch and return. Device market and study rules are assessed independently.','',
        ...(ref?[ref.type+' · ['+ref.title+']('+ref.url+')','',ref.scope]:['No space activity reference in this guide.']),'');
    }
    if(plan.jurisdictionChecks.length) lines.push('','## Sources by location','','Check scope, current amendments and applicability for each role.');
    for(const check of plan.jurisdictionChecks){
      lines.push('','### '+check.label+' · '+check.name,'',check.status,'');
      if(check.background) lines.push('- [WHO country profile · 2022 background only]('+check.background+')');
      for(const id of [...check.national,...check.regional]){
        const r=plan.references.find(item=>item.id===id);
        lines.push('- ['+r.title+']('+r.url+')');
      }
    }
    if(plan.examples.length) lines.push('','## Related examples','','These records illustrate specific circumstances. They do not establish a rule for another flight.','');
    for(const c of plan.examples) lines.push('- ['+c.id+' · '+c.title+']('+c.record+') — '+c.finding+' [Source]('+c.url+')');
    lines.push('','## All '+plan.references.length+' review items','');
    for(const r of plan.references) lines.push('### ['+r.title+']('+r.url+')','','*'+r.type+'* · '+r.owner,'',r.scope,'',r.question,'');
    lines.push('[Reopen this scenario]('+plan.link+')','');
    return lines.join('\n');
  }
  return {build,markdown,flags,fields,optionsFor,jurisdiction};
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
        console.log('--'+key, key==='record'?'entry ID such as A-03':Object.keys(opts).length>100?'lowercase ISO alpha-2, unknown'+(['manufacture','space'].includes(key)?'':' or eu'):Object.keys(opts).join(' | '));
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
