'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {execFileSync} = require('node:child_process');
const dir = __dirname + '/../skills/space-medtech-review';
const data = require(dir + '/references/guide.json');
const {build,markdown} = require(dir + '/scripts/brief');
const plan = input => build(data,input);
const ids = input => plan(input).references.map(r=>r.id);

test('Each entry suggests a task without assuming a mission or approval', () => {
  const html = fs.readFileSync(__dirname+'/../index.html','utf8');
  const records = JSON.parse(html.match(/^const DATA = (.*);$/m)[1]);
  assert.equal(records.length,136);
  assert.equal(Object.keys(data.records).length,records.length);
  for(const {id,entry} of records) {
    assert.equal(data.records[id][1],entry);
    const review = plan({record:id});
    assert.ok(data.flow[review.chosen.device]);
    assert.equal(review.chosen.platform,'unknown');
    for(const c of review.examples) assert.ok(html.includes('id="case-'+c.id+'"'));
  }
});

test('Source metadata, decision coverage and share links', () => {
  const all = new Set(data.references.map(r=>r.id)), used = new Set();
  assert.equal(all.size,data.references.length);
  for(const r of data.references) {
    assert.ok(data.groups[r.group] && r.question && r.owner && r.type && r.scope && r.title);
    assert.equal(new URL(r.url).protocol,'https:');
  }
  function check(input){
    const review=plan(input);
    assert.equal(review.highlights.length,3);
    assert.equal(new Set(review.highlights.map(r=>r.group)).size,3);
    assert.deepEqual(Object.fromEntries(new URL(review.link).searchParams),review.chosen);
    assert.deepEqual(plan(review.chosen).chosen,review.chosen);
    review.references.forEach(r=>used.add(r.id));
  }
  for(const device in data.flow) for(const platform in data.options.platform)
    for(const activity in data.options.activity) check({device,platform,activity});
  for(const partner in data.options.partner) check({platform:'iss',partner});
  for(const service in data.options.service) check({platform:'iss',service});
  for(const space in data.countries) check({space});
  assert.equal(Object.keys(data.countries).length,249);
  for(const code of [...Object.keys(data.countries),'eu']){
    check({market:code,study:code,manufacture:code,device:'lab',activity:'research'});
    check({market:'us',device:'ultrasound',manufacture:code});
  }
  assert.deepEqual(used,all);
});

test('Trial jurisdiction, market access and flight reviews remain separate', () => {
  const base={device:'ultrasound',activity:'research',market:'us'};
  assert.equal(plan({...base,platform:'iss'}).first.id,'HRMRB');
  const offStation=plan({...base,platform:'commercial'});
  assert.equal(offStation.first.id,'PLATFORM');
  assert.ok(offStation.references.some(r=>r.id==='USOUND'));
  const iss=ids({...base,platform:'iss'});
  for(const id of ['HRMRB','IRB','ISS','USOUND','QMSR']) assert.ok(iss.includes(id));
  for(const id of ['IDE','IMPORT','TWSTUDY','GEVS']) assert.ok(!iss.includes(id));
  const commercial=ids({...base,platform:'commercial',taiwan:'1'});
  for(const id of ['HRMRB','IRB','ISS','REVIEW','NASA']) assert.ok(!commercial.includes(id));
  for(const id of ['IMPORT','TW','USOUND','PLATFORM']) assert.ok(commercial.includes(id));
  assert.ok(ids({...base,study:'us'}).includes('IDE'));
  assert.ok(ids({...base,platform:'commercial',nasa:'1'}).includes('IRB'));
  assert.ok(!ids({platform:'iss',activity:'bench'}).includes('HRMRB'));
  const lab=ids({study:'eu',device:'lab',activity:'research'});
  assert.ok(lab.includes('IVD') && !lab.includes('GCP'));
});

test('Offline command matches web export and rejects invalid flags', () => {
  const cli = args=>execFileSync(process.execPath,[dir+'/scripts/brief.js',...args],{encoding:'utf8',stdio:'pipe'});
  assert.equal(cli(['--record','H-04']),markdown(plan({record:'H-04'})));
  assert.throws(()=>cli(['--platform','ISS']),{status:2});
  assert.throws(()=>cli(['--market','us','--market','tw']),{status:2});
});

test('Station, local device jurisdiction and manufacturing remain independent',()=>{
  const t=ids({platform:'tiangong',activity:'research',partner:'nasa'});
  for(const id of ['CSS','CSSUN']) assert.ok(t.includes(id));
  for(const id of ['NASA','HRMRB','ISS','IRB','CN','CNETH','TW','PLATFORM']) assert.ok(!t.includes(id));
  assert.ok(ids({study:'cn'}).includes('CNETH'));
  assert.ok(ids({market:'cn'}).includes('CN'));
  assert.ok(ids({platform:'iss',partner:'jaxa'}).includes('JAXA'));
  assert.ok(!ids({platform:'iss',partner:'jaxa'}).includes('JP'));
  assert.ok(ids({market:'de'}).includes('EU'));
  const japan=ids({market:'us',manufacture:'jp'});
  assert.ok(japan.includes('IMPORT')&&japan.includes('JPMAKE')&&!japan.includes('JP'));
  assert.ok(ids({manufacture:'cn'}).includes('CNMAKE'));
  assert.ok(!ids({manufacture:'cn'}).includes('CN'));
  assert.ok(!ids({market:'us',manufacture:'us'}).includes('IMPORT'));
  assert.equal(plan({taiwan:'1'}).chosen.manufacture,'tw');
  assert.ok(ids({market:'br'}).includes('MD_BR_M'));
  assert.ok(!ids({market:'br'}).includes('FDA'));
  for(const platform in data.stationRefs){
    const p=plan({platform});
    assert.ok(!p.references.some(r=>r.id==='ISS'||r.id==='HRMRB'));
    assert.equal(p.first.id,data.stationRefs[platform]);
  }
});

test('Each role independently resolves all 249 locations and the 20 programme countries',()=>{
  const programmes=Object.values(data.stationCountries).flat();
  assert.deepEqual([...programmes].sort(),'us ca jp ru be dk fr de it nl no es se ch gb hu lu si cn in'.split(' ').sort());
  for(const role of ['market','study','manufacture']){
    const counts={national:0,regional:0,missing:0};
    for(const code of Object.keys(data.countries)){
      const p=plan({[role]:code});
      assert.equal(p.jurisdictionChecks.length,1);
      const [j]=p.jurisdictionChecks;
      assert.equal(j.role,role);
      assert.equal(j.code,code);
      counts[j.level]++;
      if(programmes.includes(code)||code==='tw'||data.countrySources[code]?.[role].length) {
        assert.equal(j.level,'national');
        assert.ok(j.national.length);
        assert.equal(p.coverage,'');
      } else {
        assert.equal(j.level,(data.eu.includes(code)||data.eaeu.includes(code))?'regional':'missing');
        assert.ok(p.coverage.includes(j.name));
      }
      assert.equal(j.regional.includes('MDR'),data.eu.includes(code));
      for(const id of [...j.national,...j.regional]){
        const ref=p.references.find(r=>r.id===id);
        assert.ok(ref,code+' '+role+' '+id);
        assert.ok(markdown(p).includes(ref.url));
      }
    }
    assert.deepEqual(counts,{
      market:{national:73,regional:2,missing:174},
      study:{national:69,regional:2,missing:178},
      manufacture:{national:70,regional:3,missing:176}
    }[role]);
  }
});

test('Cross-border role selection keeps station and national routes separate',()=>{
  const selected=ids({platform:'iss',partner:'jaxa',market:'de',study:'ru',manufacture:'jp'});
  for(const id of ['JAXA','DE_MARKET','MDR','RU_STUDY','JPMAKE']) assert.ok(selected.includes(id));
  for(const id of ['DE_STUDY','DE_MANUFACTURE','RU','JP_MARKET','JP_STUDY','IVDR']) assert.ok(!selected.includes(id));
  assert.ok(ids({study:'at',device:'lab'}).includes('IVDR'));
  assert.deepEqual(plan({platform:'tiangong'}).jurisdictionChecks,[]);
  assert.equal(plan({study:'eu'}).jurisdictionChecks[0].level,'regional');
});

test('Space activity sources retain their legal status independently of device roles',()=>{
  assert.equal(new Set(data.catalogueCountries).size,50);
  assert.equal(new Set(data.esaCountries).size,23);
  assert.equal(Object.keys(data.spaceSources).length,77);
  for(const code of [...data.catalogueCountries,...data.esaCountries,'in','ae','cn','us','ru','jp','tw']){
    const p=plan({space:code});
    assert.ok(p.spaceCheck.explicit);
    assert.equal(p.spaceCheck.ref.group,'space');
    assert.ok(p.spaceCheck.ref.title.includes(data.countries[code]));
    assert.equal(p.jurisdictionChecks.length,0);
    assert.ok(markdown(p).includes(p.spaceCheck.ref.url));
  }
  assert.equal(plan({space:'sa'}).spaceCheck.ref.type,'Proposal or consultation');
  assert.equal(plan({space:'al'}).spaceCheck.ref,undefined);
  assert.equal(Object.keys(data.atlasPages).length,194);
  assert.equal(plan({market:'ir'}).jurisdictionChecks[0].level,'missing');
  assert.match(markdown(plan({market:'ir'})),/pdf#page=178/);
  assert.match(markdown(plan({market:'by'})),/EAEU sources only/);
});

test('Provider, segment and mission phase determine the operating assumptions',()=>{
  const p=plan({platform:'iss',partner:'jaxa',market:'us',study:'de',activity:'research',service:'dragon'});
  assert.deepEqual(p.environment.map(e=>e.source),['DRAGON','KIBO']);
  assert.equal(p.spaceCheck.country,'jp');
  assert.equal(p.spaceCheck.explicit,false);
  for(const id of ['JPETH','JPSAFE','US_STUDY','DE_STUDY','DRAGON','JP_MARKET','IRB','HRMRB'])
    assert.equal(p.references.some(r=>r.id===id),!['US_STUDY','JP_MARKET','IRB'].includes(id),id);
  const rus=ids({platform:'iss',partner:'roscosmos',activity:'research'});
  for(const id of ['RSEG','RORG','HRMRB','SPACE_RU']) assert.ok(rus.includes(id));
  for(const id of ['ISS','NASA','REVIEW','IRB','ROS','JPETH']) assert.ok(!rus.includes(id));
  assert.equal(plan({platform:'iss',service:'spacebd',activity:'care'}).gaps[0].startsWith('External'),true);
  assert.match(markdown(plan({platform:'haven1'})),/100 W/);
  assert.match(markdown(plan({platform:'shepard'})),/paused/);
  assert.ok(!ids({platform:'tiangong',service:'dragon'}).includes('DRAGON'));
  assert.ok(!ids({platform:'axiom'}).includes('AXISS'));
});

test('Inventory units, case sources and record prompts are auditable',()=>{
  const units=Object.values(data.inventory);
  assert.equal(units.length,136);
  assert.equal(new Set(units.map(r=>r[3]).filter(Boolean)).size,118);
  assert.equal(Object.keys(data.cases).length,18);
  assert.deepEqual(Object.keys(data.records),Object.keys(data.focus));
  assert.equal(new Set(Object.values(data.focus)).size,136);
  for(const id of Object.keys(data.records)){
    const p=plan({record:id});
    assert.ok(!p.examples.some(c=>c.id===id));
    assert.ok(p.examples.length<=3);
    assert.ok(p.report.focus.includes(data.focus[id]));
  }
});

test('Record, route, activity and regulatory roles alter report tasks',()=>{
  const first={record:'B-01',platform:'iss',activity:'research',partner:'jaxa',service:'dragon',space:'jp',market:'us',study:'de',manufacture:'ca'};
  const original=plan(first);
  for(const [field,value] of Object.entries({record:'B-02',activity:'bench',partner:'esa',platform:'tiangong',service:'ice',space:'us',market:'ca',study:'jp',manufacture:'jp'})){
    assert.notDeepEqual(plan({...first,[field]:value}).report.questions,original.report.questions,field);
  }
  const item=build(data,{device:'fluid'},{name:'wearable dialysis',features:'fluid pump',operator:'crew member'});
  assert.deepEqual(item.examples.map(x=>x.id),['D-01','C-03','B-01']);
  assert.doesNotMatch(item.link,/wearable|dialysis|pump|crew/);
  assert.equal(build(data,{device:'other'},{name:'xxqxn'}).examples.length,0);
});

test('Every record states findings and cites numbered https sources',()=>{
  const read=file=>fs.readFileSync(__dirname+'/../'+file,'utf8');
  const records=JSON.parse(read('index.html').match(/^const DATA = (.*);$/m)[1]);
  const notes=JSON.parse(read('records.js').match(/const RECORD_NOTES = ([\s\S]*);/)[1]);
  assert.deepEqual(Object.keys(notes).sort(),records.map(r=>r.id).sort());
  for(const [id,{use,facts,gap,terms,sources}] of Object.entries(notes)){
    assert.ok(use&&gap&&terms&&facts.length&&facts.length<=4,id);
    for(const [label,url] of sources) assert.ok(label&&new URL(url).protocol==='https:',id);
    for(const [text,refs] of facts) assert.ok(text&&refs.length&&refs.every(n=>sources[n-1]),id+' · '+text);
  }
});

test('Downloads name the author and license',()=>{
  const read=file=>fs.readFileSync(__dirname+'/../'+file,'utf8');
  const credit=/Jui-Chang Kao, \[?CC BY 4\.0/;
  assert.match(markdown(plan({record:'H-04'})),credit);
  for(const file of fs.readdirSync(__dirname+'/../examples')) assert.match(read('examples/'+file),credit,file);
  const rows=read('worksheets/Spaceflight-worksheets.csv').trim().split('\r\n');
  assert.equal(rows.length,817);
  assert.ok(rows.slice(1).every(row=>credit.test(row)));
  assert.match(read('LICENSE'),/^Attribution 4\.0 International/);
  assert.match(read('README.md'),credit);
});

test('Visit counts need an ID, the public site and consent in Europe',()=>{
  const code=fs.readFileSync(__dirname+'/../visits.js','utf8').replace(/const ID='[^']*'/,"const ID='G-TEST123'");
  const load=({zone='Asia/Taipei',host='kaodb.github.io',saved=null,gpc=false,source=code,search=''}={})=>{
    const scripts=[],bars=[];
    const button=()=>({});
    const window={};
    const context=vm.createContext({
      window,URLSearchParams,Date,Set,setTimeout:fn=>fn(),clearTimeout(){},
      Intl:{DateTimeFormat:()=>({resolvedOptions:()=>({timeZone:zone})})},
      navigator:{globalPrivacyControl:gpc},
      location:{hostname:host,origin:'https://'+host,pathname:'/medical-devices-in-spaceflight/',search},
      localStorage:{getItem:()=>saved,setItem:(k,v)=>{saved=v}},
      document:{getElementById:()=>null,referrer:'https://example.org/a?name=x#y',cookie:'',head:{append:s=>scripts.push(s.src)},body:{append:b=>bars.push(b)},
        createElement:()=>({setAttribute(){},remove(){},buttons:[button(),button()],querySelectorAll(){return this.buttons}})}
    });
    Object.defineProperty(context,'dataLayer',{get:()=>window.dataLayer});
    vm.runInContext(source,context);
    const events=()=>Array.from(window.dataLayer||[],a=>a[0]==='event'&&a[2].search_term).filter(Boolean);
    return {window,scripts,bars,events};
  };
  const live=fs.readFileSync(__dirname+'/../visits.js','utf8');
  assert.match(live,/const ID='(G-[A-Z0-9]+)?';/);
  assert.equal(load({source:live.replace(/const ID='[^']*'/,"const ID=''")}).scripts.length,0);
  assert.equal(load({host:'127.0.0.1'}).scripts.length,0);
  assert.equal(load({gpc:true}).scripts.length,0);
  assert.equal(load({saved:'off'}).scripts.length,0);

  const taipei=load({search:'?device=ultrasound&market=us&utm_source=linkedin'});
  assert.equal(taipei.scripts.length,1);
  assert.equal(taipei.bars.length,0);
  const config=Array.from(taipei.window.dataLayer.find(a=>a[0]==='config'))[2];
  assert.equal(config.page_location,'https://kaodb.github.io/medical-devices-in-spaceflight/?utm_source=linkedin');
  assert.equal(config.page_referrer,'https://example.org/a');
  assert.equal(config.allow_google_signals,false);
  for(const text of ['Insulin  Pump','insulin pump','ab','jo@example.org','0912-345-678','https://x.org/a','LIFEPAK 2000','']) taipei.window.visits.missed(text);
  assert.deepEqual(taipei.events(),['insulin pump','lifepak 2000']);

  const berlin=load({zone:'Europe/Berlin'});
  assert.equal(berlin.scripts.length,0);
  assert.equal(berlin.bars.length,1);
  berlin.window.visits.missed('insulin pump');
  assert.deepEqual(berlin.events(),[]);
  berlin.bars[0].buttons[1].onclick();
  assert.equal(berlin.scripts.length,1);
  berlin.window.visits.choose(false);
  assert.equal(berlin.window['ga-disable-G-TEST123'],true);
});
