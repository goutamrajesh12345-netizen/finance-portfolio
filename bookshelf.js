(()=>{
 const books=window.financeGuides,host=document.getElementById('bookshelf');
 if(!host||!books)return;
 const root=host.attachShadow({mode:'open'}),$=s=>root.querySelector(s);
 root.innerHTML=`<link rel="stylesheet" href="bookshelf.css?v=3">
 <header><div class="wrap"><nav>RAJESH GAUTOM <small>Digital Finance Library</small></nav>
 <section><div><small>8 study guides &nbsp; / &nbsp; 48 practice questions</small><h2 class="title">The Finance <em>Bookshelf</em></h2>
 <p>Four books I recommend and four to explore. Open a cover to study a concept, solve a problem and test your reasoning.</p>
 <div class="actions"><button class="gold" id="resume"></button><button id="track" aria-expanded="false">My reading journey</button></div></div><div class="art" aria-hidden="true"></div></section></div></header>
 <main><section id="journey" hidden></section>
 <div class="row"><h3>Reading list</h3><div class="tabs"><button>All 8</button><button>Recommended 4</button><button>To explore 4</button></div></div>
 <div class="grid"></div><footer>Original learning guides inspired by the books. Chapter order is our own. All case figures are hypothetical.</footer></main>
 <dialog aria-label="Digital Finance Library reader">
 <div id="shell">
 <div class="bar"><button id="contents" aria-expanded="false">☰ Index</button><span id="short"></span><button id="sound"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h4l5-5v16l-5-5H3z"/><path class="waves" d="M15 8q4 4 0 8m3-11q7 7 0 14"/><path class="mute" d="M16 9l6 6m0-6-6 6"/></svg></button><button id="night">Dark</button><button id="full">Full screen</button><button id="exit" aria-label="Close reader">✕</button></div>
 <div id="stage"><aside hidden></aside><div id="paper"></div>
 <div id="notes" hidden><label for="memo">My page notes</label><textarea id="memo" rows="4" maxlength="4000" placeholder="My interpretation, evidence and next question"></textarea><small id="saved"></small></div></div>
 <div id="tools"><button id="bookmark"></button><button id="light">Highlight</button><button id="note">Notes</button><button id="size" aria-label="Change text size">Aa</button></div>
 <div id="hint" role="status"></div><progress max="20"></progress>
 <div id="pager"><button id="prev">← Back</button><span aria-live="polite"></span><button class="forest" id="next">Next →</button></div>
 </div></dialog>`;
 const d=$('dialog'),side=$('aside'),prefix='rg-finance-reader-v1-';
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
 function menu(on){if(on)$('#notes').hidden=true;side.hidden=!on;$('#contents').setAttribute('aria-expanded',on);if(on){index();side.scrollTop=0}}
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
  $('#short').textContent=book.t;menu(false);d.showModal();theme(read('dark',false));turn(state.pos,true)
 }
 const external=(title,url)=>`<a target="_blank" rel="noopener noreferrer" href="${url}">${title} ↗</a>`;
 const spread=$('#paper'),wide=matchMedia('(min-width: 900px)'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const startPage=k=>wide.matches?k-k%2:k;
 function clearFlip(){spread.querySelectorAll(':scope > .motion').forEach(x=>x.remove())}
 function snapshot(el){
  if(!el)return;
  const copy=el.cloneNode(true);
  copy.inert=true;copy.classList.add('motion');copy.setAttribute('aria-hidden','true');
  copy.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));
  copy.dataset.scroll=el.querySelector('.text').scrollTop;
  return copy
 }
 let audio,sound=read('sound',true),source,buffer;
 const speaker=$('#sound');
 function soundLabel(){
  speaker.setAttribute('aria-pressed',String(sound));
  speaker.setAttribute('aria-label',sound?'Mute page turns':'Enable page sound');
  speaker.title=speaker.getAttribute('aria-label');
  speaker.querySelector('.waves').style.display=sound?'':'none';
  speaker.querySelector('.mute').style.display=sound?'none':''
 }
 function stopSound(){if(source){source.stop();source.disconnect();source=null}}
 // A paper edge lifts, brushes the stack, then settles. Generate the sound locally.
 function rustle(delay=0,cover=false){
  if(!sound)return;
  try{
   const Context=window.AudioContext||window.webkitAudioContext;
   if(!Context){speaker.disabled=true;return}
   audio ||= new Context();
   if(audio.state!=='running')audio.resume().catch(()=>{});
   stopSound();
   if(!buffer){
    const rate=audio.sampleRate;
    buffer=audio.createBuffer(1,Math.floor(rate*.68),rate);
    const samples=buffer.getChannelData(0);
    let low=0,high=0,grain=0,body=0;
    const pulse=(t,c,w)=>Math.exp(-(((t-c)/w)**2));
    for(let j=0;j<samples.length;j++){
     const t=j/rate,noise=2*Math.random()-1;
     low+=(noise-low)*.083;high+=(noise-high)*.49;body+=(low-body)*.035;
     grain*=.989;
     if(Math.random()<36/rate)grain=Math.random();
     const sweep=.13*pulse(t,.066,.034)+.27*pulse(t,.277,.118)+.19*pulse(t,.478,.054);
     const airy=(high-low)*(.58+grain+.08*Math.sin(120*t));
     const tap=.38*pulse(t,.505,.028)*(body+.16*Math.sin(2*Math.PI*149*t));
     samples[j]=(sweep*(airy+low*.63)+tap)*Math.min(1,t*120);
    }
   }
   const node=audio.createBufferSource();source=node;
   node.buffer=buffer;node.playbackRate.value=(cover?.86:1)+Math.random()*.06;
   node.connect(audio.destination);node.start(audio.currentTime+delay/1000)
  }catch{sound=false;soundLabel()}
 }
 speaker.onclick=()=>{sound=!sound;write('sound',sound);soundLabel();if(sound)rustle();else stopSound()};
 soundLabel();
 // Each slice keeps its paper width. Integrate the changing tangent from the spine outward.
 function curl(front,still,back,pair){
  const mobileBack=!pair&&back,dir=pair&&back?-1:1;
  const newPage=snapshot(pair&&back?spread.lastElementChild:spread.firstElementChild);
  if(mobileBack){still=front;front=newPage}
  const w=spread.clientWidth/(pair?2:1),count=pair?20:14,dx=w/count,duration=720;
  const layer=document.createElement('div');layer.className='motion curl';layer.inert=true;
  layer.style.perspective=w*5+'px';
  layer.style.perspectiveOrigin=pair?'50% 50%':'0% 50%';
  const slices=[];
  function surface(template,offset,reverse){
   const side=document.createElement('div');side.className='slice-face'+(reverse?' reverse-face':'');
   const copy=template.cloneNode(true);
   copy.style.width=w+'px';copy.style.left=-offset+'px';
   side.append(copy);return side
  }
  for(let k=0;k<count;k++){
   const part=document.createElement('div');part.className='slice';
   part.style.width=(dx+.65)+'px';part.style.left=pair?'50%':'0%';
   const offset=dir>0?k*dx:w-(k+1)*dx;
   part.append(surface(front,offset,false));
   if(pair)part.append(surface(newPage,w-offset-dx,true));
   layer.append(part);slices.push(part)
  }
  if(still){
   still.classList.add('fixed');if(pair&&back)still.classList.add('other');
   if(!pair)still.style.width='100%';
   spread.append(still);still.querySelector('.text').scrollTop=+still.dataset.scroll;
   if(pair)still.animate([{visibility:'visible'},{visibility:'hidden'}],{duration:1,delay:duration*.5,fill:'forwards'})
  }
  const shade=document.createElement('div');shade.className='motion cast';
  spread.append(shade,layer);
  for(const clone of layer.querySelectorAll('.leaf'))clone.querySelector('.text').scrollTop=+clone.dataset.scroll;
  const frames=slices.map(()=>[]),shadow=[];
  for(let step=0;step<=32;step++){
   const f=step/32,t=mobileBack?1-f:f;
   const angle=(pair?Math.PI:1.82)*t;
   const bend=Math.sin(Math.PI*t);
   let x=0,z=0;
   for(let k=0;k<count;k++){
    const u=(k+.5)/count;
    const a=angle+bend*((u-.5)*1.38+.21*Math.sin(Math.PI*u)*Math.cos(Math.PI*t));
    const xx=x+dir*dx*Math.cos(a),zz=z+dx*Math.sin(a);
    const y=-w*.035*bend*(k/count)**2;
    frames[k].push({transform:'translate3d('+(dir===1?x:xx)+'px,'+y+'px,'+(dir===1?z:zz)+'px) rotateY('+(-dir*a)+'rad) skewY('+(-dir*.07*bend*u)+'rad)'});
    x=xx;z=zz
   }
   shadow.push({opacity:.34*bend,transform:'translateX('+x+'px) scaleX('+(1+bend*2)+')'})
  }
  const opts={duration,easing:'cubic-bezier(.35,.04,.28,1)',fill:'both'};
  shade.style.left=pair?'50%':'0%';shade.animate(shadow,opts);
  slices.forEach((part,k)=>{
   const a=part.animate(frames[k],opts);
   if(k===0)a.onfinish=()=>{layer.remove();shade.remove();still?.remove()};
   part.querySelectorAll('.slice-face').forEach(el=>el.animate([{filter:'brightness(1)'},{filter:'brightness('+(0.68+.36*k/count)+')'},{filter:'brightness(1)'}],opts))
  })
 }
 function animateTurn(front,still,back,cover){
  const pair=wide.matches;
  if(!front&&!cover)return;
  rustle(cover&&!reduce.matches?380:0,cover);
  if(reduce.matches)return;
  if(!cover){curl(front,still,back,pair);return}
  const sheet=document.createElement('div');
  sheet.className='motion sheet'+(back?' reverse':'');
  sheet.inert=true;
  if(cover){
   front=document.createElement('div');front.className='binding';
   front.innerHTML=img(i);
   if(pair){still=document.createElement('div');still.className='motion blank'}
  }
  const rear=snapshot(back?spread.lastElementChild:spread.firstElementChild);
  const width=spread.clientWidth/(pair?2:1);
  front.classList.add('face');rear.classList.add('face','verso');
  sheet.append(front,rear);
  if(still){still.classList.add('fixed');if(back)still.classList.add('other');spread.append(still)}
  spread.append(sheet);
  for(const el of [still,front,rear])if(el?.dataset.scroll)el.querySelector('.text').scrollTop=+el.dataset.scroll;
  const duration=cover?920:640,delay=cover?380:0;
  if(still)still.animate([{visibility:'visible'},{visibility:'hidden'}],{duration:1,delay:delay+duration*.5,fill:'forwards'});
  const sign=back?1:-1;
  const key=angle=>({transform:'perspective('+Math.round(width*4)+'px) rotateY('+sign*angle+'deg)'});
  const frames=[key(0),key(38),key(90),key(144),key(180)];

  for(const face of [front,rear])face.animate([{filter:'brightness(1)'},{filter:'brightness(.77)'},{filter:'brightness(1)'}],{duration,delay});
  const motion=sheet.animate(frames,{duration,delay,fill:'both',easing:'cubic-bezier(.42,0,.29,1)'});
  motion.onfinish=()=>{sheet.remove();still?.remove()}
 }
 function select(k){
  if(n!==k){n=k;$('#notes').hidden=true;$('#memo').value=state.notes[n]||''}
  state.pos=n;save();tools()
 }
 function turn(k,opening=false,resize=false){
  if(k<0||k>19)return;
  clearFlip();
  const base=startPage(k),pair=wide.matches,back=k<n,move=!opening&&!resize&&base!==startPage(n);
  const front=move?snapshot(back?spread.firstElementChild:spread.lastElementChild):null;
  const still=move&&pair?snapshot(back?spread.lastElementChild:spread.firstElementChild):null;
  n=k;menu(false);highlight=false;$('#notes').hidden=true;$('#memo').value=state.notes[n]||'';
  spread.replaceChildren();
  for(let a=base;a<base+(pair?2:1);a++){
   const leaf=document.createElement('section');leaf.className='leaf '+(pair&&a===base?'left':'right');leaf.dataset.page=a;
   leaf.innerHTML='<div class="running"><span></span><b></b></div><div class="text" tabindex="0"><article></article></div><button class="folio"></button>';
   leaf.querySelector('.running span').textContent=pair&&a===base?'RAJESH GAUTOM':book.topic;
   leaf.querySelector('.running b').textContent=state.marks.includes(a)?'◆':'';
   leaf.querySelector('.folio').textContent=(pair&&a===base?'‹   ':'')+(a+1)+(pair&&a===base?'':'   ›');
   leaf.querySelector('.folio').setAttribute('aria-label',pair&&a===base&&base?'Previous spread':pair&&a===base?'Select first page':a===19?'Close guide':'Turn page');
   leaf.querySelector('.folio').onclick=()=>pair&&a===base?(base?step(-1):select(0)):step(1);
   for(const e of ['pointerdown','focusin'])leaf.addEventListener(e,()=>select(a));
   spread.append(leaf);renderPage(a,leaf.querySelector('article'));
   if(!state.seen.includes(a))state.seen.push(a)
  }
  select(k);
  $('#prev').disabled=!base;$('#next').textContent=base+(pair?2:1)>=20?'Close ✓':'Next →';
  $('#pager span').textContent=(base+1)+(pair?'–'+(base+2):'')+' / 20 · '+state.seen.length*5+'% read';$('progress').value=state.seen.length;
  animateTurn(front,still,back,opening)
 }
 function step(dir){
  const dest=startPage(n)+dir*(wide.matches?2:1);
  if(dest>=20)d.close();else if(dest>=0)turn(dest)
 }
 wide.addEventListener('change',()=>{if(d.open)turn(n,false,true)});
 function renderPage(n,page){
  const find=s=>page.querySelector(s);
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
  if(n===19)book.rows.forEach((r,a)=>find('#review').append(control((state.answers[a]===undefined?'Untried':state.answers[a]===+r[7]?'Correct':'Revise')+' · '+r[0]+' — '+r[2],()=>turn(3+a*3))));
  if(find('#choices')){
   const r=book.rows[j],opts=r[6].split(';');
   function grade(){
    const a=state.answers[j];if(a===undefined)return;
    [...find('#choices').children].forEach((b,h)=>b.setAttribute('aria-pressed',h===a));
    find('#feedback').textContent=(a===+r[7]?'Correct. ':'Try again. Correct answer: '+opts[+r[7]]+'. ')+r[8]
   }
   opts.forEach((x,h)=>find('#choices').append(control('ABC'[h]+'. '+x,()=>{state.answers[j]=h;save();grade()})));grade()
  }
  page.querySelectorAll('p,li').forEach((v,h)=>{
   const key=n+'-'+h;v.classList.toggle('marked',state.lit.includes(key));
   v.onclick=()=>{if(!highlight)return;select(n);toggle(state.lit,key);v.classList.toggle('marked',state.lit.includes(key));save();tools()}
  });
 }
 function toggle(a,v){if(a.includes(v))a.splice(a.indexOf(v),1);else a.push(v)}
 function tools(){
  $('#bookmark').textContent=state.marks.includes(n)?'★ Saved':'☆ Bookmark';
  $('#light').setAttribute('aria-pressed',highlight);spread.classList.toggle('selecting',highlight);
  for(const el of spread.querySelectorAll(':scope > .leaf:not(.motion)')){
   el.classList.toggle('active',+el.dataset.page===n);
   el.querySelector('.running b').textContent=state.marks.includes(+el.dataset.page)?'◆':''
  }
  $('#notes label').textContent='My notes · Page '+(n+1);
  $('#note').textContent=state.notes[n]?'Notes •':'Notes';
  $('#note').textContent+=' · '+(n+1);
  $('#hint').textContent=highlight?'Tap a paragraph to mark or unmark it. Tap Highlight to finish.':ok?'':'Storage unavailable. Changes are temporary.'
 }
 $('#bookmark').onclick=()=>{toggle(state.marks,n);save();tools()};
 $('#light').onclick=()=>{highlight=!highlight;tools()};
 $('#note').onclick=()=>{menu(false);const a=$('#notes');a.hidden=!a.hidden;if(!a.hidden){$('#saved').textContent='Browser only · Avoid sensitive information.';$('#memo').focus();a.scrollIntoView({block:'nearest'})}};
 $('#memo').oninput=e=>{if(e.target.value.trim())state.notes[n]=e.target.value;else delete state.notes[n];save();tools();$('#saved').textContent=ok?'Saved in this browser only.':'Temporary note only.'};
 $('#contents').onclick=()=>menu(side.hidden);
 $('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1);
 $('#exit').onclick=()=>d.close();d.onclose=()=>{stopSound();clearFlip();d.classList.remove('wide');$('#full').textContent='Full screen';shelf()};
 $('#full').onclick=()=>{$('#full').textContent=d.classList.toggle('wide')?'Restore':'Full screen'};
 function theme(dark){d.classList.toggle('dark',dark);$('#night').textContent=dark?'Light':'Dark'}
 $('#night').onclick=()=>{const dark=!d.classList.contains('dark');theme(dark);write('dark',dark)};
 $('#size').onclick=()=>d.classList.toggle('big');
 d.onkeydown=e=>{if(e.target.tagName==='TEXTAREA'||!side.hidden)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}};
 let start;
 $('#paper').addEventListener('touchstart',e=>{start=e.touches.length===1&&!e.target.closest('button,a,textarea')?e.touches[0]:null},{passive:true});
 $('#paper').addEventListener('touchend',e=>{if(!start||highlight||!side.hidden)return;const end=e.changedTouches[0],dx=end.clientX-start.clientX;if(Math.abs(dx)>80&&Math.abs(end.clientY-start.clientY)<45)step(dx<0?1:-1);start=null},{passive:true});
 shelf()
})();
