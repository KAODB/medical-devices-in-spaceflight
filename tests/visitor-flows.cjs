// Run with Playwright and Chrome available, e.g. node tests/visitor-flows.cjs http://127.0.0.1:8000/
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const engine=require('../skills/space-medtech-review/scripts/brief.js');
const data=require('../skills/space-medtech-review/references/guide.json');
const root=process.argv[2]||'http://127.0.0.1:8000/';

async function test(b){
  const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',permissions:['clipboard-read','clipboard-write']});
  const errors=[];
  p.on('pageerror',err=>errors.push(err.message));
  p.setDefaultTimeout(6000);
  const l=s=>p.locator(s), click=s=>l(s).first().click();
  const open=async path=>{await p.goto(root+path);await p.evaluate(()=>document.fonts.ready)};
  async function collect(selector,next,expected){
    const items=new Set();
    do{
      const labels=await l(selector).allTextContents();
      assert.ok(labels.length>0&&labels.length<=4);
      for(const label of labels) items.add(label);
      if(await l(next).isDisabled()) break;
      await click(next);
    }while(items.size<=expected);
    assert.equal(items.size,expected);
  }
  await open('');
  assert.equal(await l('.paths>*:visible').count(),3);
  await click('.paths button');
  assert.equal(await l('#compose label:visible').count(),3);
  await l('#product').fill('Device & study');
  await click('#compose button');
  assert.equal(new URL(await l('#email').getAttribute('href')).searchParams.get('body'),await l('#message').textContent());
  await click('#copy-draft');
  assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),await l('#message').textContent());
  await click('#edit');
  assert.equal(await l('#product').inputValue(),'Device & study');
  await p.keyboard.press('Escape');
  await click('.paths a');
  await l('#database').waitFor();
  await collect('#rows .id','#next',136);
  await click('#filters');
  await click('#filter-fields .choose-option');
  await collect('.pick-list button','.picker .pager button:last-child',9);
  await l('.picker input').fill('laboratory');
  await click('.pick-list button');
  assert.equal(await l('#sec').inputValue(),'Laboratory tests');
  await click('#clear');
  assert.equal(await l('#sec').inputValue(),'');
  await l('#q').fill('Butterfly');
  await click('#rows button');
  await click('#record .question button');
  await click('#compose button');
  assert.match(await l('#message').innerText(),/A-03/);
  await p.keyboard.press('Escape');
  assert.ok(await l('#record').isVisible());
  await p.keyboard.press('Escape');
  await click('[href="#analyses"]');
  await click('#choose-pair');
  await click('#custom .choose-option');
  await collect('.pick-list button','.picker .pager button:last-child',18);
  await l('.picker input').fill('H-04');
  await click('.pick-list button');
  assert.match(await l('#pair').innerText(),/H-04/);
  await click('[href="#cases"]');
  await l('#cases').waitFor();
  await collect('#cases .ev:visible summary b','#later',18);
  await open('#sample');
  assert.ok(await l('#sample[open]').isVisible());
  await open('#case-A-03');
  await click('#case-A-03 .req-entry');
  await l('#family').waitFor();
  assert.equal(await l('#device').inputValue(),'ultrasound');
  await click('#clear-plan');
  assert.equal(await l('#family').inputValue(),'');
  await click('#samples summary');
  await click('[data-example=imaging]');
  await click('[data-ask]');
  await click('#compose button');
  assert.doesNotMatch(await l('#message').innerText(),/ISS|ultrasound|platform=/i);
  await p.keyboard.press('Escape');
  await click('#edit-plan');
  for(let step=0;step<3;step++){
    assert.ok(await l('fieldset:visible label:visible').count()<=3);
    assert.ok(await l('fieldset:visible select:visible').evaluateAll(a=>a.every(s=>s.options.length<=4)));
    await click('#continue');
  }
  const plan=engine.build(data,{device:'ultrasound',platform:'iss',activity:'research',market:'us'});
  await click('#brief-panel > details:last-of-type > summary');
  await collect('#results details strong','#results .pager button:last-child',plan.references.length);
  const [file]=await Promise.all([p.waitForEvent('download'),click('#save')]);
  assert.equal(fs.readFileSync(await file.path(),'utf8'),engine.markdown(plan));
  await click('[data-ask]');await click('#compose button');
  assert.ok((await l('#message').innerText()).includes(plan.link));
  await p.keyboard.press('Escape');
  await open('requirements/?device=lab&platform=commercial&activity=research&market=eu&study=eu');
  await l('#brief-panel').waitFor();
  assert.match(await l('#first-check').innerText(),/MDCG/);
  await open('requirements/#library');
  await l('#library').waitFor();
  await collect('#all details strong','#library-next',23);
  await l('#search').fill('HRMRB');
  assert.equal(await l('#all details').count(),1);
  await open('requirements/#install');
  await l('#install').waitFor();
  assert.deepEqual(errors,[]);
  console.log('PASS: navigation, all records, case notes, picker, source library, sample isolation, review steps, downloads and contact preview.');
}
(async()=>{
  const b=await chromium.launch({channel:'chrome'});
  try{await test(b)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
