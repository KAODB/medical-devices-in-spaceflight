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
  for(const device in data.flow) for(const platform in data.options.platform)
    for(const activity in data.options.activity) for(const study in data.options.study)
      for(const market in data.options.market) {
        const input={device,platform,activity,study,market,taiwan:'1'};
        const review=plan(input);
        assert.ok(review.references.includes(review.first));
        assert.deepEqual(Object.fromEntries(new URL(review.link).searchParams),input);
        review.references.forEach(r=>used.add(r.id));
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
