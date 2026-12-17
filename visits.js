'use strict';
// Visit counts with Google Analytics. privacy.html tells visitors what this sends.
(()=>{
  const ID=''; // Measurement ID, G-XXXXXXXXXX. Empty means nothing loads and nothing is counted.
  const KEY='medtech-visits', HOME='/medical-devices-in-spaceflight/', DAYS=180;
  if(!/^G-[A-Z0-9]+$/.test(ID)||location.hostname!=='kaodb.github.io') return;

  let choice=null;
  try{choice=localStorage.getItem(KEY)}catch{}
  // ponytail: the time zone stands in for the country. Travel or a VPN can fool it, so privacy.html has a switch for everyone.
  const zone=Intl.DateTimeFormat().resolvedOptions().timeZone||'Europe/';
  const ask=/^(Europe|Atlantic|Arctic)\/|^Asia\/(Nicosia|Famagusta)$|^America\/(Martinique|Guadeloupe|Cayenne|Miquelon|Marigot|St_Barthelemy)$|^Indian\/(Reunion|Mayotte)$/.test(zone);
  const allowed=()=>choice?choice==='on':!ask&&!navigator.globalPrivacyControl;

  function gtag(){dataLayer.push(arguments)}
  let started=false;
  function start(){
    window['ga-disable-'+ID]=false;
    if(started) return;
    started=true;
    window.dataLayer=window.dataLayer||[];
    gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'});
    gtag('js',new Date());
    // Planning choices sit in the query string, so only campaign tags are kept.
    const tags=new URLSearchParams([...new URLSearchParams(location.search)].filter(([k])=>/^utm_[a-z]+$/.test(k))).toString();
    gtag('config',ID,{
      page_location:location.origin+location.pathname+(tags&&'?'+tags),
      page_referrer:document.referrer.split(/[?#]/)[0],
      allow_google_signals:false,allow_ad_personalization_signals:false,
      cookie_path:HOME,cookie_expires:DAYS*86400
    });
    const s=document.createElement('script');
    s.async=true;
    s.src='https://www.googletagmanager.com/gtag/js?id='+ID;
    document.head.append(s);
  }
  function stop(){
    window['ga-disable-'+ID]=true;
    for(const name of document.cookie.split('; ').map(c=>c.split('=')[0]).filter(n=>/^_ga(_|$)/.test(n)))
      for(const domain of ['','; domain='+location.hostname]) document.cookie=name+'=; max-age=0; path='+HOME+domain;
  }
  function choose(on){
    choice=on?'on':'off';
    try{localStorage.setItem(KEY,choice)}catch{}
    if(on) start(); else stop();
  }

  // Email addresses, links and long numbers could identify someone, so those searches are never sent.
  const personal=/@|:\/\/|www\.|\d(?:[\s().-]*\d){6}/;
  const sent=new Set();
  let timer;
  window.visits={
    allowed,choose,
    // Call with the text of a search that found nothing, or '' to cancel.
    missed(text){
      clearTimeout(timer);
      const term=text.trim().toLowerCase().replace(/\s+/g,' ');
      if(!allowed()||term.length<3||term.length>60||personal.test(term)||sent.has(term)) return;
      timer=setTimeout(()=>{sent.add(term);gtag('event','search',{search_term:term})},1500);
    }
  };

  if(allowed()) start();
  else if(ask&&!choice&&!navigator.globalPrivacyControl&&!document.getElementById('visit-switch')){
    const bar=document.createElement('section');
    bar.className='visit-ask';
    bar.setAttribute('aria-label','Visit counts');
    bar.innerHTML='<p>May we count your visit with Google Analytics? It uses cookies. <a href="'+HOME+'privacy.html">Privacy</a></p><button type="button">No</button><button type="button">Yes</button>';
    const [no,yes]=bar.querySelectorAll('button');
    no.onclick=()=>{choose(false);bar.remove()};
    yes.onclick=()=>{choose(true);bar.remove()};
    document.body.append(bar);
  }
})();
