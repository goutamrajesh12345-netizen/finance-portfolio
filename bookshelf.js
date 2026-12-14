(()=>{
 const books=window.financeGuides,host=document.getElementById('bookshelf');
 if(!host||!books)return;
 const root=host.attachShadow({mode:'open'}),$=s=>root.querySelector(s);
 root.innerHTML=`<link rel="stylesheet" href="bookshelf.css?v=1">
 <header><div class="wrap"><nav>RAJESH GAUTOM <small>Digital Finance Library</small></nav>
 <section><div><small>8 study guides &nbsp; / &nbsp; 48 practice questions</small><h2 class="title">The Finance <em>Bookshelf</em></h2>
 <p>Four books I recommend and four to explore. Open a cover to study a concept, solve a problem and test your reasoning.</p>
 <div class="actions"><button class="gold" id="resume"></button><button id="track" aria-expanded="false">My reading journey</button></div></div><div class="art" aria-hidden="true"></div></section></div></header>
 <main><section id="journey" hidden></section>
 <div class="row"><h3>Reading list</h3><div class="tabs"><button>All 8</button><button>Recommended 4</button><button>To explore 4</button></div></div>
 <div class="grid"></div><footer>Original learning guides inspired by the books. Chapter order is our own. All case figures are hypothetical.</footer></main>
 <dialog aria-label="Digital Finance Library reader">
 <div id="shell">
 <div class="bar"><button id="contents" aria-expanded="false">☰ Index</button><span id="short"></span><button id="night">Dark</button><button id="full">Full screen</button><button id="exit" aria-label="Close reader">✕</button></div>
 <div id="stage"><aside hidden></aside><div id="paper"><article></article>
 <div id="notes" hidden><label for="memo">My page notes</label><textarea id="memo" rows="4" maxlength="4000" placeholder="My interpretation, evidence and next question"></textarea><small id="saved"></small></div></div></div>
 <div id="tools"><button id="bookmark"></button><button id="light">Highlight</button><button id="note">Notes</button><button id="size" aria-label="Change text size">Aa</button></div>
 <div id="hint" role="status"></div><progress max="20"></progress>
 <div id="pager"><button id="prev">← Back</button><span aria-live="polite"></span><button class="forest" id="next">Next →</button></div>
 </div></dialog>`;
 const d=$('dialog'),page=$('article'),side=$('aside'),prefix='rg-finance-reader-v1-';
 let i=0,n=0,book,state,highlight=false,filter=0,ok=true;
 const temp={};
 function read(k,def){try{return JSON.parse(localStorage.getItem(prefix+k))??temp[k]??def}catch{ok=false;return temp[k]??def}}
 function write(k,v){temp[k]=v;try{localStorage.setItem(prefix+k,JSON.stringify(v))}catch{ok=false}}
 const load=id=>read(id,{pos:0,seen:[],marks:[],notes:{},lit:[],answers:{}});
 const save=()=>write(i,state);
 const img=k=>'<img alt="" src="'+books[k].img+'">';
 const tabs=[...root.querySelectorAll('.tabs button')];
 function control(text,fn){const b=document.createElement('button');b.textContent=text;b.onclick=fn;return b}
 function shelf(){
  const last=read('last',1);
  $('#resume').textContent=load(last).seen.length?'Continue · '+books[last].topic+' →':'Start with Wipro →';
  $('#resume').onclick=()=>open(last);
  $('.art').innerHTML=img(last)+img(last===0?4:0);
  tabs.forEach((b,k)=>b.setAttribute('aria-pressed',k===filter));
  $('.grid').replaceChildren();
  $('#journey').innerHTML='<h3>My reading journey</h3><p>Progress counts distinct pages opened. Notes, marks and answers stay in this browser only. Avoid sensitive information on shared devices.</p>';
  if(!ok)$('#journey').append('Storage unavailable. Changes last for this session only.');
  books.forEach((x,k)=>{
   const s=load(k),pct=s.seen.length*5,go=()=>open(k),label=k<4?'Recommended':'To explore';
   const row=control(x.t,go);
   const stat=document.createElement('span');stat.textContent=pct+'% · '+s.marks.length+' bookmarks · '+Object.keys(s.answers).length+'/6 attempted';row.append(stat);$('#journey').append(row);
   if(filter===1&&k>=4||filter===2&&k<4)return;
   const card=control('',go);card.className='card';
   card.innerHTML=`<span class="cover">${img(k)}</span><span class="eyebrow">${label}</span><b>${x.t}</b><span>${x.au}</span><span class="status">${pct?'Resume · '+pct+'%':'Read guide →'} &nbsp; · &nbsp; 20 pages</span>`;
   $('.grid').append(card)
  })
 }
 tabs.forEach((b,k)=>b.onclick=()=>{filter=k;shelf()});
 $('#track').onclick=()=>{const j=$('#journey');j.hidden=!j.hidden;$('#track').setAttribute('aria-expanded',!j.hidden);if(!j.hidden)j.scrollIntoView({block:'nearest'})};
 function menu(on){side.hidden=!on;$('#contents').setAttribute('aria-expanded',on);if(on){index();side.scrollTop=0}}
 function index(){
  side.replaceChildren(control('Close index ×',()=>menu(false)));
  const heading=t=>{let h=document.createElement('h4');h.textContent=t;side.append(h)};
  function line(k,t){const b=control((k+1)+' · '+t,()=>turn(k));if(k===n)b.setAttribute('aria-current','page');side.append(b)}
  heading('Contents');line(0,'Guide overview');
  book.rows.forEach((r,j)=>line(1+j*3,r[0]));line(19,'Quick revision');
  for(const [name,arr] of [['Bookmarks',state.marks],['Highlights',state.lit.map(a=>+a.split('-')[0])],['My notes',Object.keys(state.notes).map(Number)]]){
   if(arr.length){heading(name);[...new Set(arr)].sort((a,b)=>a-b).forEach(k=>line(k,label(k)))}
  }
 }
 function label(k){return k===0?'Overview':k===19?'Revision':book.rows[Math.floor((k-1)/3)][0]+' · '+['Concept','Example','Quiz'][(k-1)%3]}
 const sources=[
 ['Investor.gov · Compound interest','https://www.investor.gov/financial-tools-calculators/calculators/compound-interest-calculator'],
 ['SEC · Financial statements','https://www.sec.gov/files/investor/pubs/begfinstmtguide.htm'],
 ['OpenStax · Cost of capital','https://openstax.org/books/principles-finance-2e/pages/17-3-calculating-the-weighted-average-cost-of-capital'],
 ['NYU Stern · Discounted cash flow','https://pages.stern.nyu.edu/~adamodar/pdfiles/Seminars/techval.pdf']
 ];
 function open(id){
  i=id;book=books[i];state=load(i);write('last',i);
  $('#short').textContent=book.t;menu(false);d.showModal();theme(read('dark',false));turn(state.pos)
 }
 const external=(title,url)=>`<a target="_blank" rel="noopener noreferrer" href="${url}">${title} ↗</a>`;
 function turn(k){
  if(k<0||k>19)return;
  const back=k<n;n=k;menu(false);highlight=false;$('#notes').hidden=true;$('#memo').value=state.notes[n]||'';
  state.pos=n;if(!state.seen.includes(n))state.seen.push(n);save();
  const j=Math.floor((n-1)/3),type=(n-1)%3;
  let content='';
  if(!n){
   const ref=sources[[0,1,2,0,1,3,1,1][i]];
   content=`<img class="mini" src="${book.img}" alt=""><small>Original study guide · ${book.level}</small><h2>${book.t}</h2><p>Book by ${book.au}</p><p>${book.why}</p><h3>What to practise</h3><ul>${book.tips.map(x=>'<li>'+x+'</li>').join('')}</ul><div class="case"><small>From books to business · ${book.co}</small><p>${book.ask}</p>${external('Open Research Explorer','#research-watchlist')}</div><p class="fine">6 short chapters · 6 solved examples · 6 MCQs. Allow about 15–25 minutes for this independent guide. Examples use invented numbers for practice. This is not the full book or an official NISM publication.</p>${external('Book details',book.url)}${external(...ref)}`
  }else if(n===19){
   const score=book.rows.filter((r,a)=>state.answers[a]===+r[7]).length;
   content=`<small>Quick revision</small><h2>What do you remember?</h2><p>${score} correct · ${Object.keys(state.answers).length} of 6 attempted. Choose a topic to retry its question.</p><div id="review"></div><div class="case"><small>Apply it to ${book.co}</small><p>${book.ask}</p></div>`;
  }else{
   const [topic,concept,key,problem,answer,question,opts,correct,why]=book.rows[j];
   content=`<small>Chapter 0${j+1} / 06 &nbsp; · &nbsp; ${['Concept','Worked example','Practice MCQ'][type]}</small><h2>${topic}</h2>`;
   if(type===0)content+=`<p>${concept}</p><div class="case"><small>Remember</small><p>${key}</p></div><h3>Think it through</h3><p>${problem}</p><p class="fine">Try this with a pencil or the Notes button. The next page walks through the answer.</p>`;
   if(type===1)content+=`<p>${problem}</p><small>Hypothetical example</small><div class="case"><small>Method</small><p>${key}</p></div><h3>Worked answer</h3><p>${answer}</p><p class="fine">Explain the result in your own words before the knowledge check.</p>`;
   if(type===2)content+=`<p>${question}</p><div id="choices"></div><div id="feedback" role="status"></div>`
  }
  page.innerHTML=content;
  if(n===19)book.rows.forEach((r,a)=>$('#review').append(control((state.answers[a]===undefined?'Untried':state.answers[a]===+r[7]?'Correct':'Revise')+' · '+r[0]+' — '+r[2],()=>turn(3+a*3))));
  if($('#choices')){
   const r=book.rows[j],opts=r[6].split(';');
   function grade(){
    const a=state.answers[j];if(a===undefined)return;
    [...$('#choices').children].forEach((b,h)=>b.setAttribute('aria-pressed',h===a));
    $('#feedback').textContent=(a===+r[7]?'Correct. ':'Try again. Correct answer: '+opts[+r[7]]+'. ')+r[8]
   }
   opts.forEach((x,h)=>$('#choices').append(control('ABC'[h]+'. '+x,()=>{state.answers[j]=h;save();grade()})));grade()
  }
  page.querySelectorAll('p,li').forEach((v,h)=>{
   const key=n+'-'+h;v.classList.toggle('marked',state.lit.includes(key));
   v.onclick=()=>{if(!highlight)return;toggle(state.lit,key);v.classList.toggle('marked',state.lit.includes(key));save();tools()}
  });
  $('#prev').disabled=!n;$('#next').textContent=n===19?'Close ✓':'Next →';
  $('#pager span').textContent=(n+1)+' / 20 · '+state.seen.length*5+'% read';$('progress').value=state.seen.length;
  tools();$('#paper').scrollTop=0;
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)page.animate([{opacity:.45,transform:'perspective(1800px) scale(.95) rotateY('+(back?-7:7)+'deg)'},{opacity:1,transform:'none'}],{duration:210})
 }
 function toggle(a,v){if(a.includes(v))a.splice(a.indexOf(v),1);else a.push(v)}
 function tools(){
  $('#bookmark').textContent=state.marks.includes(n)?'★ Saved':'☆ Bookmark';
  $('#light').setAttribute('aria-pressed',highlight);page.classList.toggle('selecting',highlight);
  $('#note').textContent=state.notes[n]?'Notes •':'Notes';
  $('#hint').textContent=highlight?'Tap a paragraph to mark or unmark it. Tap Highlight to finish.':ok?'':'Storage unavailable. Changes are temporary.'
 }
 $('#bookmark').onclick=()=>{toggle(state.marks,n);save();tools()};
 $('#light').onclick=()=>{highlight=!highlight;tools()};
 $('#note').onclick=()=>{const a=$('#notes');a.hidden=!a.hidden;if(!a.hidden){$('#saved').textContent='Browser only · Avoid sensitive information.';$('#memo').focus();a.scrollIntoView({block:'nearest'})}};
 $('#memo').oninput=e=>{if(e.target.value.trim())state.notes[n]=e.target.value;else delete state.notes[n];save();tools();$('#saved').textContent=ok?'Saved in this browser only.':'Temporary note only.'};
 $('#contents').onclick=()=>menu(side.hidden);
 $('#prev').onclick=()=>turn(n-1);$('#next').onclick=()=>n===19?d.close():turn(n+1);
 $('#exit').onclick=()=>d.close();d.onclose=()=>{d.classList.remove('wide');$('#full').textContent='Full screen';shelf()};
 $('#full').onclick=()=>{$('#full').textContent=d.classList.toggle('wide')?'Restore':'Full screen'};
 function theme(dark){d.classList.toggle('dark',dark);$('#night').textContent=dark?'Light':'Dark'}
 $('#night').onclick=()=>{const dark=!d.classList.contains('dark');theme(dark);write('dark',dark)};
 $('#size').onclick=()=>d.classList.toggle('big');
 d.onkeydown=e=>{if(e.target.tagName==='TEXTAREA'||!side.hidden)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn(n+(e.key==='ArrowLeft'?-1:1))}};
 let start;
 $('#paper').addEventListener('touchstart',e=>{start=e.touches.length===1&&!e.target.closest('button,a,textarea')?e.touches[0]:null},{passive:true});
 $('#paper').addEventListener('touchend',e=>{if(!start||highlight||!side.hidden)return;const end=e.changedTouches[0],dx=end.clientX-start.clientX;if(Math.abs(dx)>80&&Math.abs(end.clientY-start.clientY)<45)turn(n+(dx<0?1:-1));start=null},{passive:true});
 shelf()
})();
