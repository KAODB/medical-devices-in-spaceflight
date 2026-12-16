'use strict';
// Drafts stay in this page until it is reloaded. Only the visitor chooses a channel.
const analysisDialog=document.createElement('dialog');
analysisDialog.id='analysis-dialog';
analysisDialog.setAttribute('aria-labelledby','analysis-title');
analysisDialog.innerHTML=`
<form id="inquiry">
<button type="button" class="dialog-close" aria-label="Close">×</button>
<h2 id="analysis-title" tabindex="-1" autofocus>Request a consultation quote</h2>
<div id="compose">
<p>A physician can compare flight providers and review evidence for your device. The inquiry is free. You decide after receiving a quote.</p>
<label>Device or product<input id="product" maxlength="120" placeholder="Handheld ultrasound"></label>
<label>Who will use it, and for what?<input id="operator" maxlength="180" placeholder="A crew member checking image quality"></label>
<label>What would you like to know?<textarea id="brief" rows="3" maxlength="550" placeholder="Which validation steps would change if we switched flight providers?"></textarea></label>
<p class="privacy">Leave out patient details and confidential information.</p>
<button type="submit" class="btn btn-blue">Review inquiry →</button>
</div>
<div id="send" hidden>
<p>Choose email or LinkedIn to send your inquiry. Requesting a quote is free.</p>
<div id="message" role="region" tabindex="0" aria-label="Inquiry draft"></div>
<div class="draft-tools"><button type="button" class="text-btn" id="edit">← Edit</button><button type="button" class="text-btn" id="copy-draft">Copy message</button></div>
<div id="copy-result" class="small" role="status"></div>
<a class="contact-option" id="email"><span>Open email draft<small>ivankao890206@gmail.com</small></span><span aria-hidden="true">→</span></a>
<a class="contact-option" href="https://www.linkedin.com/in/ivankaomd/" target="_blank" rel="noopener noreferrer"><span>Open LinkedIn ↗<small>Copy above, then paste in a message to Jui-Chang Kao.</small></span></a>
</div>
</form>`;
document.body.append(analysisDialog);
const inquiryFields=['product','operator','brief'].map($);
const drafts=new Map();
let draftKey,references;
function inquiryStage(preview){
  $('compose').hidden=preview;
  $('send').hidden=!preview;
  $('analysis-title').textContent=preview?'Review your message':'Request a consultation quote';
  $('copy-result').textContent='';
  $('analysis-title').focus({preventScroll:true});
  analysisDialog.scrollTop=0;
}
function openInquiry(refs=[],question='',device='',task=''){
  references=refs;
  draftKey=JSON.stringify([refs,question,device,task]);
  const values=drafts.get(draftKey)??[device,task,question];
  inquiryFields.forEach((field,i)=>field.value=values[i]);
  analysisDialog.showModal();
  inquiryStage(false);
}
$('inquiry').oninput=()=>drafts.set(draftKey,inquiryFields.map(field=>field.value));
$('inquiry').onsubmit=e=>{
  e.preventDefault();
  const [device,task,question]=inquiryFields.map(field=>field.value.trim());
  const lines=['Could you outline the scope and fee for a space medical device feasibility assessment?',device&&'Device: '+device,task&&'User and task: '+task,
    question];
  if(references.length) lines.push('References\n'+references.join('\n'));
  const text=lines.filter(Boolean).join('\n\n');
  $('message').textContent=text;
  $('message').scrollTop=0;
  $('email').href='mailto:ivankao890206@gmail.com?subject=Quote%20request%20for%20a%20space%20medical%20device%20assessment&body='+encodeURIComponent(text);
  inquiryStage(true);
};
$('edit').onclick=()=>inquiryStage(false);
analysisDialog.querySelector('.dialog-close').onclick=()=>analysisDialog.close();
$('copy-draft').onclick=async()=>{
  try{
    await navigator.clipboard.writeText($('message').textContent);
    $('copy-result').textContent='Copied. Paste into your email or LinkedIn message.';
  }catch{
    const range=document.createRange();
    range.selectNodeContents($('message'));
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    $('copy-result').textContent='Message selected. Use Copy.';
  }
};
for(const dialog of document.querySelectorAll('dialog')){
  dialog.addEventListener('click',e=>{if(e.target===dialog) dialog.close()});
}
for(const menu of document.querySelectorAll('.resources')){
  document.addEventListener('click',e=>{if(!menu.contains(e.target)||e.target.closest('a')) menu.open=false});
  document.addEventListener('keydown',e=>{
    if(menu.open&&e.key==='Escape'){menu.open=false;menu.querySelector('summary').focus()}
  });
}
