'use strict';
// Drafts stay in this page until it is reloaded. Only the visitor chooses a channel.
const analysisDialog=document.createElement('dialog');
analysisDialog.id='analysis-dialog';
analysisDialog.setAttribute('aria-labelledby','analysis-title');
analysisDialog.innerHTML=`
<form id="inquiry">
<button type="button" class="dialog-close" aria-label="Close">×</button>
<h2 id="analysis-title" tabindex="-1" autofocus>Request an appointment</h2>
<div id="compose">
<p>Ivan Kao, MD, compiled this database. Ivan can review clinical evidence and compare flight providers with you, and will reply with a proposed time and scope.</p>
<label>Device or product<input id="product" maxlength="120" placeholder="Wearable ECG monitor"></label>
<label>Who will use it, and for what?<input id="operator" maxlength="180" placeholder="A crew member tracking heart rhythm"></label>
<label>What would you like to know?<textarea id="brief" rows="3" maxlength="550" placeholder="Which validation steps would change if we switched flight providers?"></textarea></label>
<label>Preferred time and time zone (optional)<input id="availability" maxlength="100" placeholder="Tue or Thu, 9–11 am, New York"></label>
<p class="privacy">Leave out patient details and confidential information.</p>
<button type="submit" class="btn btn-blue">Review request →</button>
</div>
<div id="send" hidden>
<p>Send this request by email or LinkedIn. Your appointment is pending until you both confirm a time.</p>
<div id="message" role="region" tabindex="0" aria-label="Inquiry draft"></div>
<div class="draft-tools"><button type="button" class="text-btn" id="edit">← Edit</button><button type="button" class="text-btn" id="copy-draft">Copy message</button></div>
<div id="copy-result" class="small" role="status"></div>
<a class="contact-option" id="email"><span>Open email draft<small>ivankao890206@gmail.com</small></span><span aria-hidden="true">→</span></a>
<a class="contact-option" href="https://www.linkedin.com/in/ivankaomd/" target="_blank" rel="noopener noreferrer"><span>Open LinkedIn ↗<small>Copy above, then paste in a message to Jui-Chang Kao.</small></span></a>
</div>
</form>`;
document.body.append(analysisDialog);
const inquiryFields=['product','operator','brief','availability'].map($);
const drafts=new Map();
let draftKey,references;
function inquiryStage(preview){
  $('compose').hidden=preview;
  $('send').hidden=!preview;
  $('analysis-title').textContent=preview?'Review your message':'Request an appointment';
  $('copy-result').textContent='';
  $('analysis-title').focus({preventScroll:true});
  analysisDialog.scrollTop=0;
}
function openInquiry(refs=[],question='',device='',task=''){
  references=refs;
  draftKey=JSON.stringify([refs,question,device,task]);
  const values=drafts.get(draftKey)??[device,task,question,''];
  inquiryFields.forEach((field,i)=>field.value=values[i]);
  analysisDialog.showModal();
  inquiryStage(false);
}
$('inquiry').oninput=()=>drafts.set(draftKey,inquiryFields.map(field=>field.value));
$('inquiry').onsubmit=e=>{
  e.preventDefault();
  const [device,task,question,availability]=inquiryFields.map(field=>field.value.trim());
  const lines=['Could we schedule a consultation about a space medical device? Please suggest a time and outline the scope.',device&&'Device: '+device,task&&'User and task: '+task,
    question,availability&&'Preferred time and time zone: '+availability];
  if(references.length) lines.push('References\n'+references.join('\n'));
  const text=lines.filter(Boolean).join('\n\n');
  $('message').textContent=text;
  $('message').scrollTop=0;
  $('email').href='mailto:ivankao890206@gmail.com?subject=Appointment%20request%20for%20a%20space%20medical%20device%20consultation&body='+encodeURIComponent(text);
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
