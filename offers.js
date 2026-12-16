'use strict';
// Display these options only after the visitor follows a link to them.
function mountOffers(container){
  const items=[
    {
      title:'Public database',
      price:'Free',
      description:'Explore 136 records. Build a review brief and download all its questions and source links.',
      action:'<a href="requirements/">Build a free brief →</a>'
    },
    {
      title:'Spaceflight Preparation Kit',
      price:'US$5',
      description:'Get the PDF guide and editable CSV for all 136 records. Each of nine task groups has a six-step worksheet. Everyone receives the same files.',
      action:'<button type="button" data-preview aria-haspopup="dialog" aria-controls="kit-preview">Preview one task →</button>',
      status:'Coming soon'
    },
    {
      title:'Professional consultation',
      price:'By quote',
      description:'A physician compares flight providers for your device and identifies gaps in your clinical evidence and validation plan.',
      action:'<button type="button" data-ask aria-haspopup="dialog" aria-controls="analysis-dialog">Request an appointment →</button>'
    }
  ];
  container.classList.add('offer-list');
  container.innerHTML=items.map(item=>`
    <article class="offer">
      <div class="offer-rate">${item.price}${item.status?'<span>'+item.status+'</span>':''}</div>
      <div class="offer-body"><h3>${item.title}</h3><p>${item.description}</p></div>
      <div class="offer-action">${item.action}</div>
    </article>`).join('');
  container.querySelector('[data-preview]').onclick=()=>{
    kitPreview.showModal();
    kitPreview.scrollTop=0;
  };
}

const kitPreview=document.createElement('dialog');
kitPreview.id='kit-preview';
kitPreview.setAttribute('aria-labelledby','kit-title');
kitPreview.innerHTML=`
  <button class="dialog-close" aria-label="Close kit preview" type="button">×</button>
  <div class="kicker">Spaceflight Preparation Kit</div>
  <h2 id="kit-title" tabindex="-1" autofocus>Worksheet preview</h2>
  <p id="kit-context"></p>
  <select aria-label="Task group" id="kit-group"></select>
  <article aria-live="polite">
    <div class="kicker">Step 4 of 6</div>
    <h3 id="kit-task"></h3>
    <dl>
      <dt>Owner</dt><dd id="kit-owner"></dd>
      <dt>Task</dt><dd id="kit-action"></dd>
      <dt>Bring</dt><dd id="kit-evidence"></dd>
    </dl>
  </article>
  <p class="kit-status"><strong>US$5 · PDF and editable CSV · Coming soon</strong>Includes all nine groups. Individual reviews and provider comparisons require a separate appointment.</p>`;
document.body.append(kitPreview);
kitPreview.querySelector('button').onclick=()=>kitPreview.close();
kitPreview.addEventListener('click',event=>{if(event.target===kitPreview) kitPreview.close()});

// One example per task group. Changing the preview never edits a review.
const worksheetExamples={
  ultrasound:['Ultrasound','Rehearse a lost connection','Clinical workflow lead','Compare a simulated scan with and without live guidance. Who flags a missing view?','A log of repeat attempts, time spent and who checked image quality.'],
  imaging:['Other imaging','Review an incomplete image set','Imaging lead','Give the reviewer a sample set with one view missing. Record when the omission becomes apparent.','An annotated image list and the decision to repeat or accept each view.'],
  monitor:['Monitoring & wearables','Trace a gap in the recording','Data lead','Mark a gap in a synthetic recording. Ask the reviewer to distinguish missing data from a normal reading.','A timeline showing what the wearer and reviewer each saw.'],
  lab:['Lab tests & sample handling','Check the storage history','Lab lead','Compare the specimen log with the consumable log. Flag periods when either storage history is unknown.','Two annotated timelines and a list of unresolved intervals.'],
  care:['Treatment & emergency care','Find delays during setup','Training lead','Observe a simulated setup with training equipment. Mark every pause to search for an item or a reference.','A timed sequence with the cause of each delay.'],
  fluid:['Fluids & delivery systems','Check configuration changes','Systems lead','Compare the proposed layout with the configuration in the test report. Mark each changed connection or orientation.','Two versioned diagrams with the differences highlighted.'],
  human:['Crew equipment & human factors','Record where help is needed','Human factors lead','Have a representative user walk through a mock setup. Note where a second person is needed.','A task map with handoffs and the reason for each intervention.'],
  software:['Software & remote care','Review an interrupted session','Software lead','Walk through an offline session using synthetic data. Identify what stays visible locally and what waits for reconnection.','A screen sequence matched to a transfer log.'],
  other:['Other or not yet defined','Separate the functions','Project lead','List the decisions supported by each component. Choose one decision to review first.','A function list with the user, decision and output for each item.']
};
const kitGroup=$('kit-group');
for(const [key,[name]] of Object.entries(worksheetExamples)) kitGroup.add(new Option(name,key));
limitChoices(kitGroup,'Choose a task group');
function setPreview(task='monitor',record=''){
  kitGroup.value=task;
  kitGroup.dispatchEvent(new Event('refresh'));
  $('kit-context').textContent=record?'Starting record · '+record:'Choose a task group to see a sample step.';
  const [,title,owner,action,evidence]=worksheetExamples[task];
  $('kit-task').textContent=title;
  $('kit-owner').textContent=owner;
  $('kit-action').textContent=action;
  $('kit-evidence').textContent=evidence;
}
kitGroup.onchange=()=>setPreview(kitGroup.value);
setPreview();
