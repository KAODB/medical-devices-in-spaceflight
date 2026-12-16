'use strict';
const analysisDialog=$('analysis-dialog');
const mail=analysisDialog.querySelector('a[href^="mailto:"]');
const mailBase=mail.href;
const draft=$('brief');
const drafts=new Map();
let draftKey;
function setMail(){
  mail.href=mailBase+'&body='+encodeURIComponent(draft.value);
  $('copy-result').textContent='';
}
function openInquiry(refs=[],question='',device='',task=''){
  draftKey=JSON.stringify([refs,question,device,task]);
  draft.value=drafts.get(draftKey)??[
    'Device or product type: '+device,
    'Intended user and task: '+task,
    'Review question: '+question,
    refs.length?'\nReference records:\n'+refs.join('\n'):''
  ].join('\n').trimEnd();
  setMail();
  draft.setSelectionRange(0,0);
  analysisDialog.showModal();
  draft.scrollTop=0;
}
draft.addEventListener('input',()=>{drafts.set(draftKey,draft.value);setMail()});
$('copy-draft').addEventListener('click',async()=>{
  try {
    await navigator.clipboard.writeText(draft.value);
    $('copy-result').textContent=' Copied';
  } catch {
    draft.focus();draft.select();
    $('copy-result').textContent=' Text selected. Use Copy.';
  }
});

for(const dialog of document.querySelectorAll('dialog')){
  dialog.addEventListener('click',e=>{if(e.target===dialog) dialog.close()});
}
