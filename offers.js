'use strict';
// No credentials, external model, price or payment endpoint on this site.
function mountOffers(container,guide=false){
  const items=[
    ['Free','Database and worksheets','Download the public research and all nine six-step worksheets. No account needed. Credit the source when you reuse them.',
      '<a href="'+(guide?'../':'')+'#report">Get free downloads →</a>'],
    ['In development','Personalized report','An action list based on your device, mission, partners and jurisdictions. Preview a rule-based version now.',
      guide?'<button type="button" data-preview aria-haspopup="dialog">Preview your report →</button>':'<a href="requirements/">Choose a scenario →</a>'],
    ['By appointment','Talk to a physician','Ivan Kao, MD, who compiled this database, can go through your clinical evidence, provider options and gaps.',
      '<button type="button" data-ask aria-haspopup="dialog" aria-controls="analysis-dialog">Request an appointment →</button>']
  ];
  container.classList.add('offer-list');
  container.innerHTML=items.map(([label,title,description,action])=>`
    <article class="offer">
      <div class="offer-rate">${label}</div>
      <div class="offer-body"><h3>${title}</h3><p>${description}</p></div>
      <div class="offer-action">${action}</div>
    </article>`).join('');
}
