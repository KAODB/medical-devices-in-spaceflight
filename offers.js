'use strict';
// The same offers appear on the pricing page and alongside a completed brief.
function mountOffers(container, hasBrief=false){
  const items=[
    {
      title:hasBrief?'Your review brief':'Public database',
      price:'Free',
      description:hasBrief?'Save all the review questions and source links for this scenario in a Markdown file.':'Explore 136 records. Build a review brief and download all its questions and source links.',
      action:hasBrief?'<button type="button" id="save">Download brief ↓</button>':'<a href="requirements/">Build a free brief →</a>'
    },
    {
      title:'Spaceflight Preparation Kit',
      price:'US$5',
      description:'Assign six tasks and track evidence for a sample ISS ultrasound study in Germany. Includes a two-page PDF and editable CSV.',
      action:'<button type="button" data-preview aria-haspopup="dialog" aria-controls="kit-preview">Preview one task →</button>',
      status:'Coming soon'
    },
    {
      title:'Professional consultation',
      price:'By quote',
      description:'A physician compares flight providers for your device and identifies gaps in your clinical evidence and validation plan.',
      action:'<button type="button" data-ask aria-haspopup="dialog" aria-controls="analysis-dialog">Request a quote →</button>'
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
  <h2 id="kit-title" tabindex="-1" autofocus>ISS ultrasound study</h2>
  <p>This example assumes a German market, study site and manufacturer. Every buyer gets the same six tasks in a PDF and editable CSV.</p>
  <article>
    <div class="kicker">Sample task 4 of 6</div>
    <h3>Rehearse a lost connection</h3>
    <dl>
      <dt>Owner</dt><dd>Clinical workflow lead</dd>
      <dt>Task</dt><dd>Use a training phantom to repeat the same scan with and without ground support.</dd>
      <dt>Bring</dt><dd>A log of repeat attempts, time spent and who checked image quality.</dd>
    </dl>
  </article>
  <p class="kit-status"><strong>US$5 one-time purchase · Coming soon</strong> Device reviews and provider comparisons require a separate quote.</p>`;
document.body.append(kitPreview);
kitPreview.querySelector('button').onclick=()=>kitPreview.close();
kitPreview.addEventListener('click',event=>{if(event.target===kitPreview) kitPreview.close()});
