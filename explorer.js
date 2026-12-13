(() => {
 const {stocks,tax}=window.explorerData;
 const root=document.getElementById('research-watchlist'), $=id=>document.getElementById(id);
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
  for(const b of tabs){const on=b.dataset.view===name;b.setAttribute('aria-pressed',on);$('ex-'+b.dataset.view).hidden=!on}
  root.querySelector('.ex-foot').hidden=name==='learn';
 }
 tabs.forEach(b=>b.onclick=()=>tab(b.dataset.view));
 document.querySelectorAll('a[href="#research-watchlist"]').forEach(a=>a.addEventListener('click',()=>tab('watch')));
 const q=$('ex-query'),sector=$('ex-sector'),model=$('ex-model'),cap=$('ex-cap'),status=$('ex-status'),results=$('ex-results'),card=$('ex-company');
 options(sector,codes(6).map(k=>[k,tax[k]]),'All sectors');
 options(model,['B2B','B2C','Hybrid','B2G'],'All models');
 options(cap,['Large Cap','Mid Cap','Small Cap'],'All sizes');
 options(status,statuses,'All statuses');
 function detail(x,focus=false){
  card.replaceChildren();card.hidden=!x;
  if(!x)return;
  current=x;
  for(const b of results.children)b.setAttribute('aria-pressed',b.value===x.s);
  const head=el('div',x.s+' · '+x.m+' · '+x.c);head.className='ex-label';
  const ask=el('div','Question to investigate');ask.className='ex-label';
  const trail=el('p',[6,8,11].map(n=>tax[x.k.slice(0,n)]).join(' › '));trail.className='ex-note';
  const links=el('div','');links.className='ex-links';
  const sc='https://www.screener.in/company/'+x.s+'/';
  const find=terms=>'https://www.google.com/search?q='+encodeURIComponent(x.n+' '+terms);
  for(const [label,url] of [[x.w?'Website':'Find website',x.w||find('official website')],[x.ir?'Investor relations':'Find investor relations',x.ir||find('investor relations annual reports')],['NSE','https://www.nseindia.com/get-quotes/equity?symbol='+x.s],[x.b?'BSE':'Find on BSE',x.b||find('site:bseindia.com/stock-share-price/')],['Screener',sc],[x.a?'Annual report':'Reports & filings',x.a||sc+'#documents']]){
   if(!url||!url.startsWith('https://'))continue;
   const a=el('a',label+' ↗');a.href=url;a.target='_blank';a.rel='noopener noreferrer';links.append(a)
  }
  card.append(head,el('h3',x.n),trail,el('p','Revenue model · '+x.r),el('p','Watchlist status · '+state(x)),ask,el('p',x.q),links,btn('Study checklist →',()=>{tab('progress');study.value=x.s;practice();study.closest('details').open=true;study.focus()}));
  if(focus&&matchMedia('(max-width:44rem)').matches){card.focus({preventScroll:true});card.scrollIntoView({block:'start'})}
 }
 function render(){
  const term=q.value.toLowerCase().trim(),rows=stocks.filter(x=>
   [x.n,x.s,x.t,x.r,tax[x.k]].join(' ').toLowerCase().includes(term)&&x.k.startsWith(branch||sector.value)&&(!model.value||model.value===x.m)&&(!cap.value||cap.value===x.c)&&(!status.value||state(x)===status.value));
  $('ex-summary').textContent=rows.length+' of 100 companies'+(branch?' · '+tax[branch]:'');
  results.replaceChildren();results.scrollTop=0;
  for(const x of rows){
   const b=btn(x.n,()=>detail(x,true));b.value=x.s;b.append(el('span',x.s+' · '+x.m+' · '+x.c));results.append(b)
  }
  if(!rows.length)results.append(el('p','No saved company matches. Reset filters to see all 100.'));
  detail(rows.includes(current)?current:rows[0]);
  if(current&&rows.includes(current)&&rows.indexOf(current)>3)results.scrollTop=Math.max(0,results.children[rows.indexOf(current)].offsetTop-results.firstChild.offsetTop-55)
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
 tab('watch');choose('');practice();question(false);counts();render();
 fetch('research-progress.json',{cache:'no-cache'}).then(r=>r.json()).then(data=>{
  if(!data||Array.isArray(data)||typeof data!=='object'||Object.entries(data).some(([k,v])=>!statuses.includes(v)||!stocks.some(x=>x.s===k)))throw Error();
  progress=data;counts();render()
 }).catch(()=>{$('ex-totals').textContent='Published progress unavailable. Reload to try again.';owner.closest('details').hidden=true;});
})();
