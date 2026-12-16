'use strict';
// No credentials, external model or payment endpoint on this site.
function mountOffers(container,guide=false){
  const items=[
    ['Free','Database and worksheets','Download the public research and all nine six-step worksheets. No account needed.',
      '<a href="'+(guide?'../':'')+'#report">Get free downloads →</a>'],
    ['US$5','Device & mission report','A PDF and editable action list based on your device, mission, partners and jurisdictions. Generated from the reference library using rules.',
      guide?'<button type="button" data-preview aria-haspopup="dialog">Preview your report →</button>':'<a href="requirements/">Choose a scenario →</a>'],
    ['By quote','Professional consultation','A physician reviews your clinical evidence, compares providers and helps plan how to address gaps.',
      '<button type="button" data-ask aria-haspopup="dialog" aria-controls="analysis-dialog">Request an appointment →</button>']
  ];
  container.classList.add('offer-list');
  container.innerHTML=items.map(([price,title,description,action],i)=>`
    <article class="offer">
      <div class="offer-rate">${price}${i===1?'<span>Coming soon</span>':''}</div>
      <div class="offer-body"><h3>${title}</h3><p>${description}</p></div>
      <div class="offer-action">${action}</div>
    </article>`).join('');
}
