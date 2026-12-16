'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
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
  assert.ok(plan({market:'br'}).coverage.includes('Brazil'));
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
      if(programmes.includes(code)||code==='tw') {
        assert.equal(j.level,'national');
        assert.ok(j.national.length);
        assert.equal(p.coverage,'');
      } else {
        assert.equal(j.level,data.eu.includes(code)?'regional':'missing');
        assert.ok(p.coverage.includes(j.name));
      }
      assert.equal(j.regional.includes('MDR'),data.eu.includes(code));
      for(const id of [...j.national,...j.regional]){
        const ref=p.references.find(r=>r.id===id);
        assert.ok(ref,code+' '+role+' '+id);
        assert.ok(markdown(p).includes(ref.url));
      }
    }
    assert.deepEqual(counts,{national:21,regional:16,missing:212});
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
