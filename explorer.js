(() => {
 const {stocks,tax}=window.explorerData;
 const root=document.getElementById('research-watchlist'), $=id=>document.getElementById(id);
 const directory=window.marketDirectory;
 const tracked=new Map(stocks.map(x=>[x.s,x]));
 const universe=new Map(directory.map(([s,n,t,c,b])=>[s,{s,n,t,c,b}]));
 for(const x of stocks)if(!universe.has(x.s))universe.set(x.s,{s:x.s,n:x.n,t:x.t,c:x.c});
 function mark(x){
  const node=el('span',''),i=stocks.indexOf(x);
  node.className='brand-tile';node.setAttribute('aria-hidden','true');
  node.style.backgroundPosition=(i%10)*100/9+'% '+Math.floor(i/10)*100/9+'%';
  return node;
 }
 function guide(x){
  const [kind,question,metrics]=[8,6,4].map(n=>window.studyGuide[x.k.slice(2,2+n)]).find(Boolean);
  const box=el('div','');box.className='metric-box';
  box.append(el('strong','Metrics to check'),el('p',metrics),el('strong','Moat to test · '+kind),el('p',question));
  return box
 }
 function source(s){
  const a=el('a',s+' on NSE ↗');a.target='_blank';a.rel='noopener noreferrer';
  a.href='https://www.nseindia.com/get-quotes/equity?symbol='+encodeURIComponent(s);return a
 }
 function filings(s){
  const row=el('div','');row.className='ex-links';
  for(const [label,section] of [['Quarterly results','quarters'],['Announcements','documents']]){
   const a=el('a',label+' ↗');a.href='https://www.screener.in/company/'+encodeURIComponent(s)+'/#'+section;
   a.target='_blank';a.rel='noopener noreferrer';a.title=label+' on Screener';row.append(a)
  }
  return row
 }
 function launch(name){tab(name);root.querySelector('.ex-tabs').scrollIntoView({block:'start'})}
 const market=$('market-panel'),marketData=$('market-data');
 let marketNames=[],view='price',timer;
 function closeMarket(){
  clearInterval(timer);marketData.replaceChildren();market.hidden=true;marketNames=[]
 }
 function showMarket(symbols){
  marketNames=symbols;view='price';market.hidden=false;loadMarket();
  market.scrollIntoView({block:'start',behavior:'instant'})
 }
 function priceButton(s){const b=btn('Price & financials',()=>showMarket([s]));b.className='market-button';return b}
 function loadMarket(){
  clearInterval(timer);
  const terms=view==='financials',news=view==='news';
  $('market-news').setAttribute('aria-pressed',String(news));
  $('market-price').setAttribute('aria-pressed',String(view==='price'));
  $('market-fund').setAttribute('aria-pressed',String(terms));
  marketData.replaceChildren();marketData.classList.toggle('dual',marketNames.length>1&&!news);
  const now=new Intl.DateTimeFormat('en-IN',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kolkata'}).format(new Date());
  $('market-time').textContent='Panel requested '+now+' IST. Check the chart date for the actual trading session.';
  for(const s of marketNames){
   const v=universe.get(s),box=el('article','');
   box.append(el('h3',v.n),filings(s));marketData.append(box);
   if(news){
    if(v.b!==null){
     const link=el('a','Company news on TradingView ↗');link.target='_blank';link.rel='noopener noreferrer';
     link.href='https://www.tradingview.com/symbols/BSE-'+s.replace(/[&-]/g,'_')+'/news/';box.append(link)
    }else box.append(source(s));
    continue
   }
   if(v.b===null){
    box.append(el('p','No BSE listing in this directory. Check the NSE quote for this company.'),source(s));continue
   }
   const symbol=s.replace(/[&-]/g,'_');
   const frame=document.createElement('iframe');frame.title=s+' · BSE '+(terms?'fundamentals':'price history');
   frame.src='market-widget.html?v=8&s='+encodeURIComponent(symbol)+'&mode='+view;
   frame.height=terms?'605':'405';frame.width='100%';
   const a=el('a',terms?'Financial statements ↗':'TradingView chart ↗');a.target='_blank';a.rel='noopener noreferrer';
   a.href='https://www.tradingview.com/symbols/BSE-'+symbol+'/'+(terms?'financials-overview/':'');
   const links=el('div','');links.className='ex-links';
   links.append(a,source(s));
   box.append(el('p','BSE · '+symbol),frame,links)
  }
  if(news){
   const box=el('article',''),frame=document.createElement('iframe');
   frame.src='market-widget.html?v=8&mode=news&s=GLOBAL';frame.title='Global market news';frame.height='605';frame.width='100%';
   box.append(el('h3','Global market news'),el('p','These headlines cover all markets. For company updates use the links above.'),frame);marketData.append(box)
  }
  timer=setInterval(()=>{if(!document.hidden&&!market.hidden)loadMarket()},3600000)
 }
 $('market-price').onclick=()=>{view='price';loadMarket()};
 $('market-fund').onclick=()=>{view='financials';loadMarket()};
 $('market-news').onclick=()=>{view='news';loadMarket()};
 $('market-refresh').onclick=loadMarket;
 $('market-close').onclick=()=>{closeMarket();root.querySelector('.ex-tabs').scrollIntoView({block:'start'})};
 $('market-pair').onclick=()=>showMarket([peerA.value,peerB.value]);

 function browse(){
  if(!market.hidden)closeMarket();
  const q=$('dir-search').value.trim().toLowerCase(),size=$('dir-cap').value;
  const matches=directory.filter(([s,n,t,c])=>(!size||size===c)&&[s,n,t].join(' ').toLowerCase().includes(q));
  const out=$('dir-results'),box=$('dir-card');
  $('dir-count').textContent=matches.length+' of 500 companies';
  out.replaceChildren();box.replaceChildren();out.scrollTop=0;
  function pick(s,focus){
   if(focus)closeMarket();
   const v=universe.get(s),x=tracked.get(s);
   for(const b of out.children)b.setAttribute('aria-pressed',b.value===s);
   box.replaceChildren(el('h3',v.n),el('p',v.s+' · '+v.c),el('p',v.t),source(s));
   if(x)box.append(el('p',x.q),btn('Open saved profile',()=>{reset();current=x;launch('watch');render();detail(x,true)}));
   else box.append(el('p','Index directory only. This company has no saved research profile.'));
   box.append(filings(s),priceButton(s),btn('Compare peers',()=>compare(s)));
   if(focus&&matchMedia('(max-width:44rem)').matches)box.scrollIntoView({block:'center'})
  }
  for(const [s,n] of matches){
   const b=btn(n,()=>pick(s,true));b.value=s;b.append(el('small',s));out.append(b)
  }
  if(matches.length)pick(matches[0][0]);else out.textContent='No matches. Try another name or clear the filters.'
 }
 const peerA=$('peer-a'),peerB=$('peer-b');
 const byName=(a,b)=>a.n.localeCompare(b.n);
 const option=x=>[x.s,x.n+' ('+x.s+')'];
 function related(a,b){
  const x=tracked.get(a.s),y=tracked.get(b.s);
  if(x&&y&&x.k===y.k)return 3;
  if(a.t===b.t&&a.t!=='Unclassified')return 2;
  return x&&y&&x.k.slice(0,6)===y.k.slice(0,6)?1:0
 }
 function compare(s){peerA.value=s;pickPeer();launch('peers')}
 function pickPeer(){
  const a=universe.get(peerA.value),other=[...universe.values()].filter(b=>b!==a);
  other.sort((b,c)=>related(a,c)-related(a,b)||byName(b,c));
  options(peerB,other.map(option));renderPair()
 }
 function renderPair(){
  if(!market.hidden)closeMarket();
  const a=universe.get(peerA.value),b=universe.get(peerB.value);
  $('peer-match').textContent=['Different activities. Treat this as a cross-sector comparison.','Same broad sector. Check whether the products are comparable.','Same directory industry. Check business mix before comparing.','Same saved basic industry. Check reporting periods and segments.'][related(a,b)];
  const pair=$('peer-cards');pair.replaceChildren();
  for(const v of [a,b]){
   const box=el('article',''),x=tracked.get(v.s);
   if(x)box.append(mark(x));
   box.append(el('h3',v.n),el('p',v.t+' · '+v.c),source(v.s),filings(v.s));
   if(x)box.append(el('p',x.m+' · '+x.r),guide(x));
   else box.append(el('p','What is the main revenue driver? Check segment reporting and how sales convert to cash.'));
   pair.append(box)
  }
  for(const side of ['a','b']){$('peer-name-'+side).textContent=$( 'peer-'+side).value;$('peer-v'+side).value=''}
  difference()
 }
 function difference(){
  const a=$('peer-va').valueAsNumber,b=$('peer-vb').valueAsNumber,unit=$('peer-unit').value.trim();
  $('peer-diff').textContent=Number.isFinite(a-b)?[unit,$('peer-period').value.trim(),'A − B = '+(a-b).toLocaleString('en-IN',{maximumFractionDigits:6})+(/%|percent/i.test(unit)?' percentage points':'')].filter(Boolean).join(' · '):'Enter both figures to calculate A − B.'
 }
 function startTools(){
  options($('dir-cap'),['Large Cap','Mid Cap','Small Cap','Not matched'],'All sizes');
  $('dir-search').oninput=$('dir-cap').onchange=browse;
  $('dir-reset').onclick=()=>{$('dir-search').value=$('dir-cap').value='';browse()};
  options(peerA,[...universe.values()].sort(byName).map(option));
  peerA.onchange=pickPeer;peerB.onchange=renderPair;
  for(const f of ['unit','period','va','vb'])$('peer-'+f).oninput=difference;
  peerA.value='ASIANPAINT';pickPeer();browse();initNotes()
 }
 const ns=$('note-stock'),pass=$('note-pass'),editor=$('note-editor'),body=$('note-text'),msg=$('note-message'),file=$('note-import');
 const keyName=()=> 'rg-v1-notes-'+ns.value;
 const enc=new TextEncoder(),rand=n=>crypto.getRandomValues(new Uint8Array(n));
 const pack=bytes=>btoa(Array.from(bytes,b=>String.fromCharCode(b)).join(''));
 const unpack=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 let pendingBackup='';
 function reveal(on){
  pass.type=on?'text':'password';
  $('note-visible').textContent=on?'Hide passphrase':'Show passphrase';
  $('note-visible').setAttribute('aria-pressed',String(on))
 }
 let secret,salt,version=0,dirty=false;
 function closeNote(){
  version++;pendingBackup='';reveal(false);secret=null;pass.value=body.value=file.value='';editor.hidden=true;dirty=false;
  msg.textContent='Choose a backup or select a company with an earlier note on this browser.';
  try{$('note-open').hidden=!localStorage.getItem(keyName());$('note-open').textContent='Unlock earlier note'}catch{msg.textContent='Enable browser storage to save notes.'}
 }
 function openNotes(symbol){
  if(dirty&&!confirm('Discard unsaved changes?'))return;
  closeNote();ns.value=symbol;closeNote();tab('progress');$('my-notes').open=true;ns.scrollIntoView({block:'center'})
 }
 async function unlock(backup){
  if(!crypto.subtle){msg.textContent='Use a secure HTTPS connection.';return}
  if(pass.value.length<12){msg.textContent='Use at least 12 characters.';return}
  const token=++version,sym=ns.value;
  try{
   const saved=backup||localStorage.getItem(keyName()),data=saved?JSON.parse(saved):null;
   if(data&&data.symbol!==sym)throw Error();
   const raw=enc.encode(pass.value);pass.value='';reveal(false);
   const base=await crypto.subtle.importKey('raw',raw,'PBKDF2',false,['deriveKey']);
   const seed=data?unpack(data.salt):rand(16);
   const k=await crypto.subtle.deriveKey({name:'PBKDF2',salt:seed,iterations:600000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
   const plain=data?new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:unpack(data.iv),additionalData:enc.encode(sym)},k,unpack(data.cipher))):'';
   if(token!==version)return;
   secret=k;salt=seed;body.value=plain;editor.hidden=false;dirty=Boolean(backup);msg.textContent=backup?'Backup opened. Save to replace this device’s note.':'Unlocked. Save before locking or leaving.'
  }catch{if(token===version)msg.textContent='Could not unlock. Check capitals and spaces in the original passphrase and try again. The saved note is unchanged.'}
 }
 async function save(){
  const token=version,iv=rand(12),symbol=ns.value,plain=body.value;
  try{
   const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode(symbol)},secret,enc.encode(plain));
   if(token!==version)return;
   localStorage.setItem(keyName(),JSON.stringify({symbol,salt:pack(salt),iv:pack(iv),cipher:pack(new Uint8Array(cipher))}));
   pendingBackup='';$('note-open').textContent='Unlock earlier note';dirty=plain!==body.value;msg.textContent=dirty?'New changes need saving.':'Encrypted note saved in this browser.'
  }catch{msg.textContent='Could not save. Check browser storage.'}
 }
 function initNotes(){
  options(ns,names);closeNote();let prev=ns.value;
  ns.onfocus=()=>{prev=ns.value};
  ns.onchange=()=>{if(dirty&&!confirm('Discard unsaved changes?')){ns.value=prev;return}prev=ns.value;closeNote()};
  body.oninput=()=>dirty=true;
  $('note-lock').onclick=()=>{if(!dirty||confirm('Discard unsaved changes?'))closeNote()};
  $('note-visible').onclick=()=>reveal(pass.type==='password');
  pass.onkeydown=e=>{if(e.key==='Enter'&&!$('note-open').hidden)$('note-open').click()};
  $('note-open').onclick=()=>{if(!dirty||confirm('Discard unsaved changes?'))unlock(pendingBackup)};
  $('note-save').onclick=save;
  $('note-backup').onclick=()=>{
   const saved=localStorage.getItem(keyName());
   if(!saved||dirty){msg.textContent='Save the note before exporting.';return}
   const a=el('a','');a.href=URL.createObjectURL(new Blob([saved],{type:'application/json'}));a.download=ns.value+'-encrypted.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
  };
  file.onchange=async()=>{
   const f=file.files[0];if(!f)return;
   file.value='';
   if(dirty&&!confirm('Discard unsaved changes?'))return;
   const token=++version;
   try{
    if(f.size>5000000)throw Error();
    const raw=await f.text(),d=JSON.parse(raw);
    if(token!==version)return;
    if(!tracked.has(d.symbol)||!['salt','iv','cipher'].every(k=>typeof d[k]==='string'&&d[k]))throw Error();
    const phrase=pass.value;closeNote();ns.value=prev=d.symbol;pendingBackup=raw;pass.value=phrase;
    $('note-open').hidden=false;$('note-open').textContent='Unlock backup';
    msg.textContent=d.symbol+' backup selected. Enter the original passphrase and choose Unlock backup.';pass.focus()
   }catch{if(token===version)msg.textContent='Invalid backup. Select the original encrypted JSON file.'}
  };
  window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});
  window.addEventListener('pagehide',closeNote)
 }

 const statuses=['Not started','In progress','Under review','Completed'];
 const tasks=['Business model','Industry analysis','Competition','Economic moat','Financial statements','Ratios','Management','Valuation','Risk analysis','Final conclusion'];
 const codes=n=>Object.keys(tax).filter(k=>k.length===n).sort((a,b)=>tax[a].localeCompare(tax[b]));
 const tabs=[...root.querySelectorAll('[data-view]')];
 const el=(tag,text)=>{const node=document.createElement(tag);node.textContent=text;return node};
 function btn(label,fn){const b=el('button',label);b.type='button';b.onclick=fn;return b}
 function options(field,items,first=''){
  field.replaceChildren();
  if(first)field.add(new Option(first,''));
  for(const row of items){const [value,label]=typeof row==='string'?[row,row]:row;field.add(new Option(label,value))}
 }
 let progress={},current=stocks[60],branch='',daily=stocks[Math.floor((Date.now()+19800000)/86400000)%stocks.length];
 const state=x=>statuses.includes(progress[x.s])?progress[x.s]:statuses[0];
 function tab(name){
  closeMarket();
  for(const b of tabs){const on=b.dataset.view===name;b.setAttribute('aria-pressed',on);$('ex-'+b.dataset.view).hidden=!on}
  $('desk-feature').hidden=name!=='watch'||card.hidden;
  root.querySelector('.ex-foot').hidden=name==='learn';
 }
 tabs.forEach(b=>b.onclick=()=>{tab(b.dataset.view);root.querySelector('.ex-tabs').scrollIntoView({block:'start',behavior:'instant'})});
 document.querySelectorAll('a[href="#research-watchlist"]').forEach(a=>a.addEventListener('click',()=>tab('watch')));
 const q=$('ex-query'),sector=$('ex-sector'),model=$('ex-model'),cap=$('ex-cap'),status=$('ex-status'),results=$('ex-results'),card=$('ex-company');
 options(sector,codes(6).map(k=>[k,tax[k]]),'All sectors');
 options(model,['B2B','B2C','Hybrid','B2G'],'All models');
 options(cap,['Large Cap','Mid Cap','Small Cap'],'All sizes');
 options(status,statuses,'All statuses');
 const challenges=new Map(`Network coverage|A rival reaches the same customers at a lower cost per connection.
Long-term contracts|Renewals come with price cuts or customers can cancel cheaply.
Operating expertise|Plants open but operations contracts go to other firms.
Capital allocation|New investment earns less than comparable peers over a full cycle.
Product differentiation|Customers switch when competitors cut prices slightly.
Freight advantage|Competitors open nearby capacity and delivered costs converge.
Resource access|Peers secure comparable inputs at similar costs.
Supply network|More suppliers fail to reduce shortages or inventory days.
Service network|New service centres do not improve retention or repair times.
Supplier qualification|A second supplier earns approval and quickly wins orders.
Brand and distribution|Competitors match availability while spending less on dealer incentives.
Trust|Customers leave when a competitor offers a small discount.
Sourcing and scale|Purchasing savings disappear into higher delivery costs.
Exclusive content|Rights fees rise faster than revenue from viewers.
Location and approvals|A nearby competitor wins approval and attracts customers.
Repeat demand|Repeat purchases fall when promotions end.
Location and repeat orders|New locations attract trial visits but few returning customers.
Network effects|Users routinely use several platforms and move to the cheapest.
Infrastructure scale|Capacity expands while utilisation and returns decline.
Shelf space and brand|The brand loses shelf space as soon as discounts end.
Funding advantage|Borrowing costs converge with peers after adjusting for loan tenure.
Deposit franchise|Low-cost deposits leave unless the bank matches higher rates.
Regulatory expertise|New entrants secure the same approvals in less time.
Clinical network|Patients follow individual doctors when they leave.
Collection network|More collection centres fail to reduce cost per test.
Research relationships|Repeat projects decline despite higher research spending.
Execution record|Projects are delayed or receivables grow faster than sales.
Installed base|Customers use third-party parts and maintenance providers.
Dealer reach|Adding dealers reduces sales per outlet without lifting market share.
Switching costs|Clients move work to other providers without major disruption.
Process integration|A new vendor takes over at renewal without disrupting service.
Network density|A larger network fails to improve cost per shipment.
Route density|More routes bring lower vehicle utilisation or higher cost per delivery.
Specialist expertise|Rivals deliver similar quality with shorter lead times.`.split('\n').map(row=>row.split('|')));
 const spot={
  ASIANPAINT:['Compare delivery times for the same shade at three dealers. Check stockouts and inventory days against Berger Paints.','Berger delivers just as fast with fewer stockouts and similar dealer incentives.'],
  WABAG:['Find the operating term, payment terms and customer for two completed water projects.','The client awards operations to another firm or repeatedly delays payments.'],
  DBL:['Check site handover dates, appointed dates and cash collections for the largest projects.','The order book rises while site handovers stall and cash collection slows.'],
  PROTEAN:['Read tender terms and compare transaction fees before and after renewal.','A new vendor wins the tender or the fee falls enough to offset volume growth.'],
  WIPRO:['Compare deal wins with revenue growth and client retention over four quarters. Separate renewals from new work.','Large renewals replace old contracts at lower rates while clients shift work to peers.']
 };
 function moat(x){
  const [kind,question,metrics]=[8,6,4].map(n=>window.studyGuide[x.k.slice(2,2+n)]).find(Boolean);
  const [test,against]=spot[x.s]||['Compare the last three years with a close peer. Check '+metrics.toLowerCase()+'.',challenges.get(kind)];
  const area=el('div','');area.className='moat';
  const label=el('div','Moat Check  /  '+kind);label.className='ex-label';
  area.append(label,el('h4',x.q),el('strong','Evidence to look for'),el('p',test));
  const reveal=el('details','');
  reveal.append(el('summary','What would weaken the case?'),el('p',against));
  area.append(reveal);
  const copy=btn('Copy study prompt',async()=>{
   const prompt=[x.n+' · '+kind,x.q,question,'Evidence to check: '+test,'Counterexample to test: '+against,'Source and date:','My conclusion:'].join('\n\n');
   try{await navigator.clipboard.writeText(prompt);copy.textContent='Copied · Paste into My notes'}catch{
    let a=area.querySelector('textarea');if(!a){a=el('textarea','');a.readOnly=true;a.setAttribute('aria-label','Study prompt');area.append(a)}
    a.value=prompt;a.focus();a.select();copy.textContent='Select and copy the prompt'
   }
  });
  area.append(copy,btn('My notes ↗',()=>window.open('https://rajesh-gautom-research-notebook.goutamrajesh12345.chatgpt.site/?s='+encodeURIComponent(x.s),'_blank','noopener,noreferrer')));
  return area
 }
 function jump(){card.focus({preventScroll:true});card.scrollIntoView({block:'start'})}
 $('open-study').onclick=jump;
 $('desk-compare').onclick=()=>compare(current.s);
 const mix=$('desk-models');
 for(const m of ['B2B','B2C','Hybrid','B2G']){
  const n=stocks.filter(x=>x.m===m).length;
  const b=btn(m,()=>{const clear=model.value===m;reset();model.value=clear?'':m;render();results.scrollIntoView({block:'center'})});
  b.value=m;b.append(el('b',String(n)));mix.append(b)
 }

 function detail(x,focus=false){
  for(const b of mix.children)b.setAttribute('aria-pressed',String(model.value===b.value));
  $('desk-feature').hidden=!x||$('ex-watch').hidden;
  if(x){
   $('ex-title').textContent=x.n;
   $('desk-label').textContent='Moat Check   /   '+x.s+'   ·   '+x.m;
   $('desk-question').textContent=x.q;
  }
  if(focus)closeMarket();
  card.replaceChildren();card.hidden=!x;
  if(!x)return;
  current=x;
  for(const b of results.children)b.setAttribute('aria-pressed',b.value===x.s);
  const head=el('div',x.s+' · '+x.m+' · '+x.c);head.className='ex-label';

  const trail=el('p',[6,8,11].map(n=>tax[x.k.slice(0,n)]).join(' › '));trail.className='ex-note';
  const links=el('div','');links.className='ex-links';
  const sc='https://www.screener.in/company/'+x.s+'/';
  const find=terms=>'https://www.google.com/search?q='+encodeURIComponent(x.n+' '+terms);
  for(const [label,url] of [[x.w?'Website':'Find website',x.w||find('official website')],[x.ir?'Investor relations':'Find investor relations',x.ir||find('investor relations annual reports')],['NSE','https://www.nseindia.com/get-quotes/equity?symbol='+x.s],[x.b?'BSE':'Find on BSE',x.b||find('site:bseindia.com/stock-share-price/')],['Screener',sc],[x.a?'Annual report':'Reports & filings',x.a||sc+'#documents']]){
   if(!url||!url.startsWith('https://'))continue;
   const a=el('a',label+' ↗');a.href=url;a.target='_blank';a.rel='noopener noreferrer';links.append(a)
  }
  card.append(mark(x),head,el('h3',x.n),trail,priceButton(x.s),btn('Compare peers',()=>compare(x.s)),moat(x),el('p','Revenue model · '+x.r),el('p','Watchlist status · '+state(x)),guide(x),links,filings(x.s),btn('Study checklist →',()=>{tab('progress');study.value=x.s;practice();study.closest('details').open=true;study.focus()}));
  if(focus&&matchMedia('(max-width:44rem)').matches){card.focus({preventScroll:true});card.scrollIntoView({block:'start'})}
 }
 function render(){
  if(!market.hidden&&marketNames.length===1&&marketNames[0]!==current?.s)closeMarket();
  const term=q.value.toLowerCase().trim(),rows=stocks.filter(x=>
   [x.n,x.s,x.t,x.r,tax[x.k]].join(' ').toLowerCase().includes(term)&&x.k.startsWith(branch||sector.value)&&(!model.value||model.value===x.m)&&(!cap.value||cap.value===x.c)&&(!status.value||state(x)===status.value));
  $('ex-summary').textContent=rows.length+' of 100 companies'+(branch?' · '+tax[branch]:'');
  results.replaceChildren();results.scrollTop=0;
  for(const x of rows){
   const b=btn(x.n,()=>detail(x,true));b.value=x.s;b.prepend(mark(x));b.append(el('span',x.s+' · '+x.m+' · '+x.c));results.append(b)
  }
  if(!rows.length)results.append(el('p','No saved company matches. Reset filters to see all 100.'));
  detail(rows.includes(current)?current:rows[0]);
  if(current&&rows.includes(current)&&rows.indexOf(current)>3)results.scrollTop=Math.max(0,results.children[rows.indexOf(current)].offsetTop-results.firstChild.offsetTop)
 }
 function reset(){branch='';for(const f of [sector,cap,status,model,q])f.value=''}
 $('ex-clear').onclick=()=>{reset();current=stocks[0];render()};
 q.oninput=render;sector.onchange=()=>{branch='';render()};cap.onchange=model.onchange=status.onchange=render;
 function question(random){
  $('daily-label').textContent=(random?'Practice':'Question of the day')+' · '+daily.s;
  $('daily-question').textContent=daily.q;
 }
 $('ex-random').onclick=()=>{reset();daily=stocks[(stocks.indexOf(daily)+1+Math.floor(Math.random()*99))%100];question(true);current=daily;render();detail(daily,true)};
 $('daily-question').after(btn('Open this company',()=>{reset();current=daily;render();detail(daily,true)}));
 const levels=[4,6,8,11],selects=levels.map((n,i)=>{
  const l=el('label',['Macro sector','Sector','Industry','Basic industry'][i]),s=el('select','');l.append(s);$('ex-levels').append(l);
  s.onchange=()=>{if(s.value)choose(s.value);else choose(i?selects[i-1].value:'')};return s
 });
 function choose(code){
  let parent='';
  levels.forEach((n,i)=>{
   options(selects[i],codes(n).filter(k=>k.startsWith(parent)).map(k=>[k,tax[k]]),'All');
   selects[i].value=code.length>=n?code.slice(0,n):'';
   if(selects[i].value)parent=selects[i].value;
  });
  const out=$('ex-branches');out.replaceChildren();
  function open(k){reset();branch=k;sector.value=k.slice(0,6);tab('watch');render();root.scrollIntoView({block:'start'})}
  const count=k=>stocks.filter(x=>x.k.startsWith(k)).length;
  if(code){const n=count(code);out.append(n?btn('View saved companies ('+n+') →',()=>open(code)):el('p','No companies saved here yet.'),btn('All sectors',()=>choose('')))}
  const next=code.length<6?6:code.length===6?8:11;
  if(code.length<11)for(const k of codes(next).filter(k=>k.startsWith(code))){
   const b=btn(tax[k],()=>{choose(k);$('ex-levels').scrollIntoView({block:'center'})});b.append(el('b',count(k)));out.append(b)
  }
 }
 const study=$('ex-study'),owner=$('ex-owner'),change=$('ex-change'),record=$('ex-record');
 const names=stocks.map(x=>[x.s,x.n]).sort((a,b)=>a[1].localeCompare(b[1]));
 for(const f of [study,owner])options(f,names);
 options(change,statuses);
 function practice(){
  const key='rg-check-v1-'+study.value,checks=$('ex-check');checks.replaceChildren();
  let list=[];try{list=JSON.parse(localStorage.getItem(key)||'[]')}catch{}
  const score=()=>{$('ex-score').textContent=list.length+' / 10 completed on this device'};
  tasks.forEach((task,i)=>{
   const l=el('label',''),box=el('input','');box.type='checkbox';box.checked=list.includes(i);l.append(box,task);
   box.onchange=()=>{list=box.checked?[...list,i]:list.filter(v=>v!==i);score();try{localStorage.setItem(key,JSON.stringify(list))}catch{$('ex-score').textContent='Browser storage unavailable. Changes are temporary.'}};
   checks.append(l)
  });score()
 }
 study.onchange=practice;
 function draft(){
  const updated={...progress};if(change.value===statuses[0])delete updated[owner.value];else updated[owner.value]=change.value;
  record.value=JSON.stringify(updated,null,2);$('ex-copy').textContent='Copy record'
 }
 owner.onchange=()=>{change.value=progress[owner.value]||statuses[0];draft()};
 change.onchange=draft;
 $('ex-copy').onclick=async()=>{try{await navigator.clipboard.writeText(record.value);$('ex-copy').textContent='Copied'}catch{record.select();$('ex-copy').textContent='Select and copy manually'}};
 function counts(){
  $('ex-totals').replaceChildren(...statuses.map(s=>{
   const b=btn(s,()=>{reset();status.value=s;tab('watch');render();root.scrollIntoView()});b.prepend(el('b',stocks.filter(x=>state(x)===s).length));return b
  }));owner.onchange()
 }
 startTools();tab('watch');choose('');practice();question(false);counts();render();
 fetch('research-progress.json',{cache:'no-cache'}).then(r=>r.json()).then(data=>{
  if(!data||Array.isArray(data)||typeof data!=='object'||Object.entries(data).some(([k,v])=>!statuses.includes(v)||!stocks.some(x=>x.s===k)))throw Error();
  progress=data;counts();render()
 }).catch(()=>{$('ex-totals').textContent='Published progress unavailable. Reload to try again.';owner.closest('details').hidden=true;});
})();
