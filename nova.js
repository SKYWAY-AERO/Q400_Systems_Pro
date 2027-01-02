/* Nova inside Q400 Systems Pro: her panel, the tools she may use here, planner, memory and notes.
   Text of the built-in manuals stays on the device: the AI only gets page references, and the app shows the pages itself.
   The one exception is a switch that only the owner sees (Nova, Settings, Inside this app). */
(function(){
'use strict';
var Q=window.Q4,A=window.Q4Auth,store=Q.store,esc=Q.esc,NATIVE=!!window.Q400App;
/* the phone part of the Android app (3.5.0): Q400Native, from phone/src. can() lists what this phone build offers */
function can(k){try{return !!(window.Q400Native&&Q400Native.can&&(','+Q400Native.can()+',').indexOf(','+k+',')>=0)}catch(e){return false}}
function dec(b){try{return decodeURIComponent(escape(atob(b||'')))}catch(e){return ''}}
function b64(t){var b=new TextEncoder().encode(t),s='';for(var i=0;i<b.length;i+=8192)s+=String.fromCharCode.apply(null,b.subarray(i,i+8192));return btoa(s)}
var mem=store.get('yo_mem',[]),tasks=store.get('yo_tasks',[]),notes=store.get('yo_notes',[]),url=store.get('yo_url',null);
var HOME='https://yohanna.dagisam23.workers.dev';var PHONE=NATIVE&&can('nova'); /* alarms, apps, calendar, music, volume, camera */ /* the owner's own server, used until another address is saved */
var owner=function(){return !!A&&A.role&&A.role()==='owner'};
var srv=function(){return url===null?(owner()?HOME:''):url};
var put=function(){store.set('yo_mem',mem);store.set('yo_tasks',tasks);store.set('yo_notes',notes)},saveAll=function(){put();var u=ui();if(u)u.sync()};
var id=function(l){return l.reduce(function(m,x){return Math.max(m,x.id)},0)+1};
var pad=function(n){return('0'+n).slice(-2)},ymd=function(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
var nice=function(s){var p=s.split('-');return new Date(+p[0],p[1]-1,+p[2]).toLocaleDateString([], {weekday:'short',day:'numeric',month:'short'})};
var due=function(){var t=ymd(new Date());return tasks.filter(function(x){return !x.done&&x.due&&x.due<=t})};
var byDue=function(a,b){return (a.done-b.done)||String(a.due||'9').localeCompare(String(b.due||'9'))};

/* ---------- server ---------- */
var ERR={HTTP_404:'The server address is not a Nova server.',LIMIT:'The free AI limit is used up for now.',SLOW_DOWN:'Too many questions in a minute.',SIGN_IN:'Your sign-in could not be checked.',NOT_ALLOWED:'Online answers are not switched on for this account.',NO_GEMINI_KEY:'The server has no Gemini key yet.',GEMINI_KEY_REFUSED:'Google refused the Gemini key on the server.',TOO_BIG:'That file is too large.',NETWORK:'The Nova server could not be reached.',SEARCH_LIMIT:'The free web search limit is used up for now.'};
var human=function(c){return ERR[c]||'The online assistant had a problem ('+c+').'};
async function call(path,o){o=o||{};var t;try{t=await A.token()}catch(e){throw new Error(e.code==='NETWORK'?'NETWORK':'SIGN_IN')}
 var c=new AbortController(),k=setTimeout(function(){c.abort()},60000),r;o.headers=Object.assign({Authorization:'Bearer '+t},o.headers||{});o.signal=c.signal;
 try{r=await fetch(srv()+path,o)}catch(e){throw new Error('NETWORK')}finally{clearTimeout(k)}
 var j;try{j=await r.json()}catch(e){j={}}if(!r.ok)throw new Error(j.error||'HTTP_'+r.status);return{j:j,model:r.headers.get('x-model')}}
var send=function(p,b,h){return call(p,{method:'POST',headers:Object.assign({'Content-Type':'application/json'},h||{}),body:JSON.stringify(b)})};

/* ---------- planner and memory panel ---------- */
var tab='plan',msg='';
function close(){var p=document.getElementById('yoP');if(p)p.remove();home()}
function open(t){tab=t||tab;msg='';if(!document.getElementById('yoP')){var p=document.createElement('div');p.id='yoP';p.setAttribute('role','dialog');p.setAttribute('aria-modal','true');p.setAttribute('aria-label','Planner and memory');document.body.appendChild(p);p.addEventListener('click',onclick);p.addEventListener('submit',onsubmit);try{history.pushState({yoP:1},'')}catch(e){}}draw()}
window.addEventListener('popstate',function(){if(document.getElementById('yoP'))close()});
function draw(){var p=document.getElementById('yoP');if(!p)return;var T=[['plan','Planner'],['mem','Memory'],['note','Notes']].concat(owner()?[['srv','Server']]:[]),h='';
 var del=function(k,i){return '<button class="btn sm" data-y="del" data-k="'+k+'" data-i="'+i+'">Delete</button>'};
 if(tab==='plan')h='<form data-f="task" class="yo-f"><input name="t" maxlength="200" placeholder="New task" aria-label="New task" autocomplete="off"><input name="d" type="date" aria-label="Due date"><button class="btn pri">Add</button></form>'+(tasks.slice().sort(byDue).map(function(t){return '<div class="yo-r'+(t.done?' done':'')+'"><label><input type="checkbox" data-y="tick" data-i="'+t.id+'"'+(t.done?' checked':'')+'><span>'+esc(t.title)+(t.due?'<small'+(!t.done&&t.due<ymd(new Date())?' class="late"':'')+'>'+esc(nice(t.due))+'</small>':'')+'</span></label>'+del('tasks',t.id)+'</div>'}).join('')||'<p>No tasks yet. Add one here, or ask Nova to plan your week.</p>')+'<p>Tasks due today appear on the home page.'+(PHONE?' Ask Nova to set a phone alarm or a calendar entry for one.':' There are no phone alarms.')+'</p>';
 if(tab==='mem')h='<form data-f="mem" class="yo-f"><input name="t" maxlength="300" placeholder="Something to remember" aria-label="Something to remember" autocomplete="off"><button class="btn pri">Add</button></form>'+(mem.map(function(m){return '<div class="yo-r"><span>'+esc(m.text)+'</span>'+del('mem',m.id)+'</div>'}).join('')||'<p>Nothing remembered yet. Say “Remember that my line check is in March”.</p>')+'<p>Kept on this device. Sent to Google or OpenRouter with your questions when Nova uses AI.</p>';
 if(tab==='note')h='<form data-f="note" class="yo-f col"><input name="t" maxlength="120" placeholder="Note title" aria-label="Note title" autocomplete="off"><textarea name="b" rows="5" maxlength="20000" placeholder="Paste or write your note" aria-label="Note text"></textarea><button class="btn pri">Save note</button></form>'+(notes.slice().reverse().map(function(n){return '<div class="yo-r"><details><summary>'+esc(n.title)+'</summary><div class="yo-t">'+esc(n.text)+'</div></details>'+del('notes',n.id)+'</div>'}).join('')||'<p>No notes yet.</p>')+'<p>Nova can read these, so keep private company material out.</p>';
 if(tab==='srv')h='<form data-f="srv" class="yo-f col"><label>Nova server address<input name="u" type="url" inputmode="url" autocapitalize="none" spellcheck="false" placeholder="https://yohanna.yourname.workers.dev" value="'+esc(srv())+'"></label><button class="btn pri">Save and test</button></form>'+(srv()?'<button class="btn" data-y="off">Turn online answers off</button>':'')+'<p>Paste the address of your Cloudflare Worker. Never paste the Gemini key here.</p>';
 p.innerHTML='<div class="q4a"><header><button class="btn" data-y="close">‹ Back</button><div><h2>Nova</h2><span>Planner and memory</span></div></header><nav role="tablist" style="grid-template-columns:repeat('+T.length+',1fr)">'+T.map(function(t){return '<button role="tab" aria-selected="'+(tab===t[0])+'" data-y="tab" data-i="'+t[0]+'">'+t[1]+'</button>'}).join('')+'</nav><p id="yoM" role="status">'+esc(msg)+'</p><div class="yo-b">'+h+'</div></div>'}
function onclick(e){var b=e.target.closest('[data-y]');if(!b)return;var a=b.dataset.y,i=b.dataset.i;
 if(a==='close'){close();if(history.state&&history.state.yoP)history.back();return}if(a==='tab'){tab=i;msg='';return draw()}
 if(a==='tick'){var t=tasks.find(function(x){return x.id===+i});if(t){t.done=b.checked;saveAll();draw()}return}
 if(a==='off'){url='';store.set('yo_url','');msg='Online answers are off.';stat();return draw()}
 if(a==='del'){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Tap again';return}var k=b.dataset.k,f=function(x){return x.id!==+i};if(k==='tasks')tasks=tasks.filter(f);if(k==='mem')mem=mem.filter(f);if(k==='notes')notes=notes.filter(f);saveAll();draw()}}
async function onsubmit(e){e.preventDefault();var f=e.target,k=f.dataset.f,t=f.elements.t?f.elements.t.value.trim():'';msg='';
 if(k==='task'){if(!t)return;tasks.push({id:id(tasks),title:t,due:f.elements.d.value,done:false})}
 if(k==='mem'){if(!t)return;mem.push({id:id(mem),text:t})}
 if(k==='note'){var b=f.elements.b.value.trim();if(!b)return;notes.push({id:id(notes),title:t||b.slice(0,40),text:b})}
 if(k==='srv'){var u=f.elements.u.value.trim().replace(/\/+$/,'');if(!/^https:\/\/[\w.-]+(:\d+)?$/.test(u)){msg='Enter the address like https://yohanna.yourname.workers.dev';return draw()}
  var old=url;url=u;msg='Testing…';draw();
  try{var h=await(await fetch(u+'/',{cache:'no-store'})).json();if(h.yohanna!=='ready')throw new Error('That address is not a Nova server.');if(!h.key)throw new Error(human('NO_GEMINI_KEY'));
   await send('/ask',{contents:[{role:'user',parts:[{text:'Reply with the single word ready.'}]}]});store.set('yo_url',u);msg='Nova is online.'}
  catch(x){url=old;msg=/[ .]/.test(x.message)?(x.message==='Failed to fetch'?human('NETWORK'):x.message):human(x.message)}stat();return draw()}
 saveAll();draw()}

/* ---------- home screen and home ---------- */
function home(){var h=document.querySelector('#v-home .wrap');if(!h)return;var b=document.getElementById('yoDue'),d=due();if(!d.length){if(b)b.remove();return}if(!b){b=document.createElement('div');b.id='yoDue';b.className='q4b';h.prepend(b)}
 b.innerHTML='<span><b>'+d.length+(d.length===1?' task':' tasks')+' due</b>'+esc(d.slice(0,3).map(function(t){return t.title}).join(', '))+'</span><button class="btn sm" id="yoDueB">Open</button>';document.getElementById('yoDueB').onclick=function(){open('plan')}}
function stat(){var s=document.getElementById('yostat');if(s)s.textContent='Core ready · ask by voice or text · answers show the manual page'}

/* ---------- Nova's panel ---------- */
var F=null,PN=null,ready=null,sp=0,ear=0,et=0;
function ui(){try{return F&&F.contentWindow&&F.contentWindow.novaUI||null}catch(e){return null}}
function ev(t,d){try{F.contentWindow.novaEvent(t,d)}catch(e){}}
function wide(){return window.innerWidth>=900}
function locked(){return document.documentElement.classList.contains('q4lock')}
function make(){if(ready)return ready;var src=document.getElementById('novaSrc');if(!src)return Promise.reject();
 PN=document.createElement('div');PN.id='novaP';PN.hidden=true;PN.setAttribute('role','dialog');PN.setAttribute('aria-label','Nova');F=document.createElement('iframe');F.title='Nova';F.setAttribute('allow','microphone; camera; autoplay; display-capture; clipboard-write; web-share');
 ready=new Promise(function(r){F.addEventListener('load',function(){r();size(PN.classList.contains('mini'))})});F.srcdoc=src.textContent.replace(/<%/g,'<');PN.appendChild(F);document.body.appendChild(PN);return ready}
function fit(){if(!PN)return;var v=window.visualViewport,full=!PN.classList.contains('mini')&&!wide(),kb=v&&window.innerHeight-v.height>120;PN.style.height=full&&kb?v.height+'px':'';PN.style.top=full&&kb?v.offsetTop+'px':'';PN.style.bottom=full&&kb?'auto':''}
if(window.visualViewport){visualViewport.addEventListener('resize',fit);visualViewport.addEventListener('scroll',fit)}
window.addEventListener('resize',function(){if(PN&&!PN.hidden&&wide()&&PN.classList.contains('mini'))size(0);fit()});
function size(mini){if(!PN)return;mini=!!mini&&!wide();PN.classList.toggle('mini',mini);var u=ui();if(u)u.mini(mini);fit()}
function wake(){if(wide())setTimeout(function(){window.dispatchEvent(new Event('resize'))},60)} /* pictures and 3D views fit the new width */
function show(mini){if(locked())return Promise.reject();if(Q.say)Q.say.stop();var p=make();PN.hidden=false;document.documentElement.classList.add('novaOn');Q.novaOpen=true;size(mini);wake();
 if(!mini&&!wide()&&!(history.state&&history.state.nova))try{history.pushState({nova:1},'')}catch(e){}return p}
function hide(){var u=ui();if(u)u.halt();if(PN)PN.hidden=true;document.documentElement.classList.remove('novaOn');Q.novaOpen=false;wake();if(Q.novaClosed)Q.novaClosed();if(history.state&&history.state.nova)history.back()}
window.addEventListener('popstate',function(){if(!PN||PN.hidden||PN.classList.contains('mini')||wide()||history.state&&history.state.nova)return;var u=ui();if(u&&u.back()){try{history.pushState({nova:1},'')}catch(e){}return}hide()});
/* q: a question to ask now. talk: start listening at once */
Q.nova=function(q,talk){var had=!!ui(),p=show();if(had&&talk&&!q)return ui().listen();p.then(function(){var u=ui();if(!u)return;if(q)u.ask(q);else if(talk)u.listen()},function(){})};

/* ---------- the manuals and limits, on this device ---------- */
var SECT={home:'Home',systems:'System notes',sysx:'Systems 3D',sbrief:'Systems briefing',proc:'Procedures',lib:'Library',qrh:'QRH',brief:'Briefing',tools:'Tools',limits:'Limitations',trainer:'Start trainer',sim:'Simulator',aircraft:'Aircraft 3D',fdx:'Flight deck',library:'Text search'};
var SBN=[['intro',/^(the )?(aircraft|aeroplane|airplane|q ?400)( introduction| general)?$|^introduction$/],['elec',/^electric(al|s|ity)?( power)?$/],['apu',/^apu$|^auxiliary power unit$/],['fuel',/^fuel$/],['eng',/^(engines?|power ?plant|pw ?150a?)$/],['prop',/^prop(eller)?s?$/],['pneu',/^(bleed( air)?|pneumatics?)$/],['ac',/^(air ?con(ditioning)?|packs?)$/],['press',/^(cabin )?pressuri[sz]ation$/],['hyd',/^hydraulics?( power)?$/],['fc',/^flight controls?$/],['gear',/^(landing )?gear( and brakes)?$|^brakes$/],['ice',/^(de-?icing|anti-?ice|ice( and rain)?( protection)?)$/],['fire',/^fire( protection)?$/],['oxy',/^oxygen$/]];
var NAMES=[['fdx',/^(3 ?d )?flight ?deck$|^cockpit$/],['trainer',/^(engine )?start trainer$|^trainer$/],['sim',/^(procedures? )?simulator$/],['sysx',/^systems?( 3 ?d| explorer)?$/],['systems',/^systems? notes?$/],['aircraft',/^(3 ?d )?aircraft( 3 ?d)?$/],['proc',/^procedures?$/],['limits',/^limit(s|ations?)$/],['qrh',/^q ?r ?h$|^quick reference( handbook)?$/],['brief',/^briefings?$/],['sbrief',/^systems? briefings?$/],['tools',/^tools?$/],['library',/^(full )?text search$/],['lib',/^library$|^manuals$/],['home',/^home( page)?$/]];
var DOC=/\b(aom|qrh|sop|afm|mel|ptm|perf|fms|esm|msl|speed|tech|fosl)\b/,DN=function(d){return Q.docName(d)};
function doc(d){d=String(d||'').toLowerCase();return Q.C&&Q.C.catalog.some(function(x){return x.id===d})?d:''}
function go(o){if(!o)return;size(1); /* first: a change of page also reports as a step back */
 if(o.doc)Q.openPage(o.doc,+o.n);else if(o.go){if(Q.reader)Q.reader.close();Q.go(o.go)}}
function find(q,m){return Q.search(String(q||''),{k:5,wide:true,docs:doc(m)?[doc(m)]:undefined}).then(function(r){return r.res||[]},function(){return[]})}
var ref=function(m){return{n:Q.cite(m.doc,m.n,m.label),go:{doc:m.doc,n:m.n}}};
function limGo(l){var h='';try{h=Q.limRef(l.ref)}catch(e){}var d=/data-doc="(\w+)"/.exec(h),n=/data-n="(\d+)"/.exec(h);return d&&n?{n:l.ref+', p'+n[1],go:{doc:d[1],n:+n[1]}}:{n:'Limitations',go:{go:'limits'}}}
function uniq(l){var u={};return l.filter(function(x){var k=JSON.stringify(x.go);return u[k]?0:u[k]=1})}
function limits(q){var L=[];try{L=Q.limHits(q)}catch(e){}return L}
function limSay(L){return{t:L.map(function(l){return (L.length>1?'- ':'')+l.k+': **'+l.v+'**'}).join('\n'),src:uniq(L.map(limGo))}}
/* a short question that the checked limits table answers completely */
var ASKLIM=/\b(limits?|limitations?|max|min|maximum|minimum|vfe|vmo|vle|vlo|vra|v ?mc|how (high|much|many|fast|long|heavy)|what('?s| is| are)( the)?)\b/i,NOLIM=/\b(explain|why|how (do|does|to|is)|teach|describe|compare|procedure|system|quiz|failure|fail|fire|page|open|weather|news|calculate|works?)\b/i,LS=' the a an and or of to in on for is are be with at what whats which my me tell show give q400 dash limit limits limitation limitations max maximum min minimum runway speed how much many high fast long heavy please nova can i we hey ';
function exact(q){var t=String(q).toLowerCase();if(t.split(/\s+/).length>12||NOLIM.test(t)||!(ASKLIM.test(t)||t.split(/\s+/).length<=4))return null;var L=limits(q);if(!L.length)return null;
 var T=t.replace(/take[- ]?off/g,'takeoff').replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(function(w){return w&&LS.indexOf(' '+w+' ')<0});if(!T.length)return null;
 return L.every(function(l){var w=(l.cat+' '+l.k).toLowerCase().replace(/take-off/g,'takeoff').replace(/[^a-z0-9 ]/g,' ').split(/\s+/);return T.every(function(x){x=x.replace(/^flaps$/,'flap');return w.some(function(y){return y===x||x.length>3&&(y.indexOf(x)===0||y.length>3&&x.indexOf(y)===0)})})})?L:null}
function pages(q,why){return find(q).then(function(l){var L=limits(q),s=uniq(L.map(limGo).concat(l.slice(0,5).map(ref)));if(!s.length)return why?{t:why+' I also found nothing in the manuals for those words.',src:[]}:null;
 return{t:(why?why+'\n\n':'')+(L.length?limSay(L).t+(l.length?'\n\n':''):'')+(l.length?'Best matching manual pages. Tap one to read it.':''),src:s.concat(l.slice(0,3).map(function(m){return{card:{t:Q.cite(m.doc,m.n,m.label),x:m.snip.slice(0,420)}}}))}})}

/* ---------- limits quiz, offline: the checked limits table asks and answers (3.5.0) ---------- */
var QZ=null,QZON=false,QZR=false,qzScore=store.get('nv_lq',{ok:0,n:0}),qzMiss=store.get('nv_lqmiss',[]);
function quizAsk(rev){var L=(Q.C&&Q.C.limits||[]).filter(function(l){return l.k&&l.v});if(!L.length)return{t:'The limits table is not loaded yet. Try again in a moment.'};
 if(rev){var M=L.filter(function(l){return qzMiss.indexOf(l.k)>=0});if(!M.length){QZR=false;return{t:'No missed limits to review. Say “Quiz me on limits” for new ones.'}}L=M}QZR=!!rev;
 var l=L[Math.floor(Math.random()*L.length)];QZ=l;QZON=true;return{t:'**Limits '+(QZR?'review':'quiz')+'** ('+qzScore.ok+' of '+qzScore.n+' right so far'+(qzMiss.length?', '+qzMiss.length+' to review':'')+')\n\n'+(l.cat?l.cat+': ':'')+'what is the **'+l.k+'**?\n\nSay your answer, or say “show me”. Say “stop the quiz” to end.'}}
function norm(t){return String(t).toLowerCase().replace(/−/g,'-').replace(/,/g,'').replace(/\s+/g,' ').trim()}
function quizCheck(q){var l=QZ;QZ=null;if(/^(stop|end|quit|exit|cancel)( the)?( quiz| review)?$/.test(q)){QZON=false;QZR=false;return{t:'Quiz ended. '+qzScore.ok+' of '+qzScore.n+' right.'}}
 if(q.split(' ').length>8){QZON=false;return null} /* a new question, not an answer */
 var nums=function(t){return (norm(t).match(/-?\d+(\.\d+)?/g)||[])},want=nums(l.v),got=nums(q),give=/^(show( me)?|i don'?t know|tell me|answer|pass|skip)$/.test(q),
  ok=!give&&(want.length?want.every(function(n){return got.indexOf(n)>=0}):norm(q).indexOf(norm(l.v))>=0);
 qzScore.n++;if(ok)qzScore.ok++;store.set('nv_lq',qzScore);var mi=qzMiss.indexOf(l.k);if(ok&&mi>=0)qzMiss.splice(mi,1);if(!ok&&mi<0)qzMiss.push(l.k);qzMiss=qzMiss.slice(-60);store.set('nv_lqmiss',qzMiss);var g=limGo(l);
 return{t:(ok?'Correct. ':give?'':'Not quite. ')+'**'+l.k+'**: **'+l.v+'** ('+g.n+').\n\nSay “next” for another one.',src:[g]}}

/* ---------- what Nova can do here ---------- */
var P=function(d,p,q){return{type:'object',properties:p,required:q||[]}},st=function(d){return{type:'string',description:d}},fd=function(n,d,p,q){return{name:n,description:d,parameters:P(0,p,q)}};
function reading(){var a=Q.reader&&Q.reader.at;return a||null}
function full(set){return !!set.own&&owner()}
function pageText(d,n){return Q.page(d,n).then(function(m){return{manual:DN(d),page:n,text:String(m.text||'').slice(0,6000)}})}
var HERE={
 app_open:[fd('app_open','Open a part of the app.',{section:{type:'string',enum:Object.keys(SECT)}},['section']),function(a){if(!SECT[a.section])return{error:'Unknown section'};go({go:a.section});return{opened:SECT[a.section]}}],
 app_open_page:[fd('app_open_page','Open a page of a built-in manual for the pilot to read.',{manual:st('Manual id: aom, qrh, sop, afm, mel, perf, fms, ptm and so on'),page:{type:'integer',description:'Page number from app_find, or one the pilot named'}},['manual','page']),function(a){var d=doc(a.manual);if(!d||!(a.page>=1))return{error:'No such page'};return Q.page(d,+a.page).then(function(m){if(m.total&&+a.page>m.total)return{error:DN(d)+' has '+m.total+' pages'};go({doc:d,n:+a.page});return{opened:DN(d)+' page '+a.page}})}],
 app_find:[fd('app_find','Find pages in the built-in Q400 manuals (AOM, QRH, SOP, AFM, MEL, performance, FMS and more). Use it before answering anything about the Q400. Query in English.',{query:st('2 to 6 key words as a manual writes them'),manual:st('Manual id, to search only that one')},['query']),function(a,x,set){return find(a.query,a.manual).then(function(l){if(!l.length)return{error:'Nothing found. Try other words or abbreviations.'};
  uniq(l.map(ref)).forEach(function(s){if(x.filter(function(y){return y.go}).length<8&&!x.some(function(y){return y.n===s.n}))x.push(s)});
  if(full(set))return Promise.all(l.slice(0,4).map(function(m){return pageText(m.doc,m.n)})).then(function(p){return{pages:p,more:l.slice(4).map(function(m){return{manual:DN(m.doc),page:m.n}})}});
  l.slice(0,2).forEach(function(m){if(x.filter(function(y){return y.card}).length<3)x.push({card:{t:Q.cite(m.doc,m.n,m.label),x:m.snip.slice(0,300)}})});
  return{pages:l.map(function(m){return{manual:DN(m.doc),manual_id:m.doc,page:m.n,label:m.label||''}}),note:'You get page numbers only. The page text is on the screen for the pilot, under your answer.'}})}],
 app_limits:[fd('app_limits','Look up a Q400 limitation in the checked limits table of the app.',{query:st('For example: flap 15 VFE, fuel imbalance, max altitude airstart')},['query']),function(a,x,set){var L=limits(a.query);if(!L.length)return{error:'Not in the limits table. Use app_find.'};uniq(L.map(limGo)).forEach(function(s){x.push(s)});if(full(set))return{limits:L.map(function(l){return{item:l.k,value:l.v,source:l.ref}})};x.push({card:{t:'Limits',x:limSay(L).t}});return{note:'The exact values are on the screen for the pilot, under your answer. You did not get them, so do not state a number.'}}],
 app_this_page:[fd('app_this_page','Which manual page or part of the app the pilot has open now.',{why:st('Reason')}),function(a,x,set){var p=reading();if(!p)return{open:SECT[(location.hash||'#home').slice(1)]||'Home'};if(full(set))return pageText(p.doc,p.n);return{manual:DN(p.doc),page:p.n,note:'You do not get the text. Explain the topic in general, or ask the pilot to read out the part they mean.'}}],
 app_weather:[fd('app_weather','Latest METAR and TAF for airports.',{icao:{type:'array',items:{type:'string'},description:'4-letter ICAO codes'}},['icao']),async function(a){var i=[].concat(a.icao||[]).map(function(s){return String(s).toUpperCase()}).filter(function(s){return /^[A-Z]{4}$/.test(s)}).slice(0,8);if(!i.length)return{error:'Give 4-letter ICAO codes.'};
  if(!NATIVE&&!srv())return{error:'METAR needs the Android app or the online server. The Briefing page can take a pasted METAR. For general weather use get_weather.'};
  var g=async function(k){if(NATIVE){try{return await(await fetch('/wx/'+k+'?ids='+i.join(',')+'&format=json')).json()}catch(e){if(!srv())throw new Error('NETWORK')}}return(await call('/wx/'+k+'?ids='+i.join(','))).j};
  try{var m=await g('metar'),t=await g('taf').catch(function(){return[]});return{metar:(m||[]).map(function(x){return x.rawOb}),taf:(t||[]).map(function(x){return x.rawTAF}),now_utc:new Date().toISOString()}}catch(e){return{error:human(e.message)}}}],
 app_save_note:[fd('app_save_note','Save a note the pilot asked you to keep.',{title:st('Short title'),text:st('Note text')},['title','text']),function(a){notes.push({id:id(notes),title:String(a.title||'Note').slice(0,120),text:String(a.text||'').slice(0,20000)});put();return{saved:true}}],
 app_search_notes:[fd('app_search_notes','Search the notes the pilot saved in the planner.',{query:st('Key words')},['query']),function(a){var w=String(a.query||'').toLowerCase().split(/\s+/).filter(Boolean);return{notes:notes.map(function(n){var s=(n.title+' '+n.text).toLowerCase();return{n:n,h:w.filter(function(x){return s.indexOf(x)>=0}).length}}).filter(function(x){return x.h}).sort(function(x,y){return y.h-x.h}).slice(0,4).map(function(x){return{title:x.n.title,text:x.n.text.slice(0,4000)}})}}]
};
window.NovaHost={name:'Q400 Systems Pro',tries:['Status report','Flap 15 VFE','Explain the hydraulic PTU','Quiz me on limits','Open the start trainer'],
 user:function(){try{var a=JSON.parse(localStorage.getItem('q4p_auth')||sessionStorage.getItem('q4p_auth')||'{}');return String(a.name||'').trim().split(/\s+/)[0]||''}catch(e){return''}},
 get own(){return owner()?{label:'Let Nova read pages of the built-in manuals',say:'Only you, the owner, see this. When it is on, the pages Nova uses are sent to the AI service, so her Q400 answers can explain the real text. When it is off, she gets page numbers only.'}:null},
 drop:PHONE?['home_devices','home_control']:['home_devices','home_control','device_status'],
 /* planner and memory are shared with the app */
 keep:{mem:{get:function(){return mem.map(function(m){return m.text})},set:function(v){mem=v.map(function(t){var o=mem.find(function(m){return m.text===t});return o||{id:id(mem),text:String(t).slice(0,300)}}).slice(-80);mem.forEach(function(m,i){if(mem.findIndex(function(x){return x.id===m.id})!==i)m.id=id(mem)});put()}},
  tasks:{get:function(){return tasks.filter(function(t){return !t.done}).sort(byDue).map(function(t){return{t:t.title,due:t.due||''}})},set:function(v){tasks.forEach(function(t){if(!t.done&&!v.some(function(x){return x.t===t.title}))t.done=true});v.forEach(function(x){var d=/^\d{4}-\d\d-\d\d$/.test(x.due||'')?x.due:'',e=tasks.find(function(t){return !t.done&&t.title===x.t});if(e){if(d)e.due=d}else tasks.push({id:id(tasks),title:String(x.t).slice(0,200)+(x.due&&!d?' ('+x.due+')':''),due:d,done:false})});put();home()}}},
 /* the owner's server, for an account without its own Gemini key */
 online:function(){return !!srv()&&navigator.onLine!==false&&!!A},
 ask:async function(b,signal){try{var r=await send('/ask',b);if(signal&&signal.aborted)throw new DOMException('','AbortError');return r.j}catch(e){if(e.name==='AbortError')throw e;var x=new Error(human(e.message));x.host=1;if(e.message==='LIMIT')x.code=429;throw x}},
 search:async function(q){try{return(await send('/search',{q:q})).j.results.filter(function(s){return /^https?:\/\//.test(s.url)})}catch(e){throw new Error(human(e.message))}},
 close:hide,full:function(){show()},go:go,
 /* for Nova's status report */
 status:function(){var l=[],p=reading(),d=due();l.push('Limits quiz: '+qzScore.ok+' of '+qzScore.n+' right'+(qzMiss.length?', '+qzMiss.length+' to review. Say “review my mistakes”':''));if(d.length)l.push('Planner: '+d.length+(d.length===1?' task':' tasks')+' due');l.push('Open in the app: '+(p?DN(p.doc)+' page '+p.n:SECT[(location.hash||'#home').slice(1)]||'Home'));return l},
 prompt:function(set){var p=reading(),o=full(set);return 'You are built into Q400 Systems Pro, a study app by Samson T for pilots of the Dash 8 Q400 (DHC-8-402, PW150A). Be a type-rating instructor: teach step by step and ask short check questions. For anything about the Q400, call app_limits for limits and app_find for everything else, and search_library too when the Library has a document for it. '+
  (o?'app_find gives you the page text: explain from it, give exact numbers and steps only from it, and name the manual and page. For QRH emergency steps, open the page with app_open_page and tell the pilot to read it there. ':'app_find and app_limits show the text and values to the pilot, not to you: explain the general idea, name the manual and page, offer to open it with app_open_page, and never state a Q400 number, limit, speed, switch position or checklist step from your own memory. ')+
  'General aviation theory: answer from knowledge and say that it is general. The planner of the app holds the tasks: give due dates as YYYY-MM-DD; '+(PHONE?'for a reminder at a time, also set a phone alarm with set_alarm or a calendar entry with add_event. ':'there are no phone alarms. ')+'For training only, never for dispatch or use in flight. The pilot has open: '+(p?DN(p.doc)+' page '+p.n:SECT[(location.hash||'#home').slice(1)]||'Home')+'.'},
 tools:Object.keys(HERE).map(function(k){return HERE[k][0]}),
 run:function(n,a,src,set){return HERE[n]?HERE[n][1](a||{},src,set):{error:'Unknown tool'}},
 /* at once, without internet or AI */
 command:async function(t){var q=String(t).toLowerCase().replace(/(\d),(\d)/g,'$1$2').replace(/[?!,]+/g,' ').replace(/\.(?!\d)/g,' ').replace(/\s+/g,' ').trim().replace(/^(hey |ok )?nova /,'').replace(/^(please|can you|could you) /,''),m;
  if(QZ){var c=quizCheck(q);if(c)return c}
  if(QZON&&!QZ&&/^(stop|end|quit|exit|cancel)( the| my)?( limits?)?( quiz| review)?$/.test(q))return quizCheck('stop');
  /* 4.1.0: opens the Systems briefing of a system: "brief me on hydraulics", "open the fuel briefing" */
  if(Q.sbrief&&(m=/^(?:brief me (?:on|about)|(?:open|show|start|give|go to|take me to)(?: me)?(?: the| a| my)?(?= .*\bbriefings?$))(?: the)? (.+?)(?: systems?)?(?: briefings?)?$/.exec(q))){var bt=SBN.filter(function(b){return b[1].test(m[1])})[0];
   if(bt||/^systems?$/.test(m[1]))return{t:'Opening '+(bt?'the briefing: '+(window.Q4BRIEF||[]).filter(function(b){return b.id===bt[0]}).map(function(b){return b.name})[0]:'Systems briefing')+'.',after:function(){if(Q.reader)Q.reader.close();size(1);Q.go('sbrief');if(bt)Q.sbrief.open(bt[0]);else Q.sbrief.list()}}}
  if(/^(quiz me|test me|ask me)( on| about)?( the)?( q400)? limit(s|ations)?$|^limits? quiz$/.test(q)||QZON&&/^(next|another)( one| question)?$/.test(q))return quizAsk(QZR&&QZON);
  if(/^(review|go over|quiz me on|test me on)( my| the)? (mistakes|missed( ones| limits)?|weak (ones|limits|spots))$/.test(q))return quizAsk(true);
  if(m=/^(?:open|show|go to|take me to|switch to|bring up)(?: me)?(?: the| my)? (.+)$/.exec(q)){var x=m[1],p=/\bpage (\d{1,4})$/.exec(x),d=DOC.exec(x.replace(/q r h/,'qrh'));
   if(p&&d&&doc(d[1])){var pg=await Q.page(d[1],+p[1]);if(pg.total&&(+p[1]<1||+p[1]>pg.total))return{t:DN(d[1])+' has '+pg.total+' pages.'};return{t:'Opening '+DN(d[1])+' page '+p[1]+'.',after:function(){go({doc:d[1],n:+p[1]})}}}
   if(/^(planner|tasks|plan|notes)$/.test(x))return{t:'Opening your planner.',after:function(){if(!wide())hide();open(x==='notes'?'note':'plan')}};
   x=x.replace(/ (page|screen|section)$/,'');for(var i=0;i<NAMES.length;i++)if(NAMES[i][1].test(x))return{t:'Opening '+SECT[NAMES[i][0]]+'.',after:function(k){return function(){go({go:k})}}(NAMES[i][0])}}
  var L=exact(q);return L?limSay(L):null},
 answer:function(t){return pages(t).then(function(o){if(!o)return null;o.t+='\n\nFor full explanations, add your free Gemini key in Settings.';return o})},
 pages:function(t,why){return pages(t,why||'There is no internet, so this is from the app itself.')}};
if(NATIVE){
 NovaHost.open=function(u){location.href=u};NovaHost.save=function(){return 'Saving files works on the website version. Copy the text instead'};
 if(window.Q4Look.canPick())NovaHost.pick=function(){return window.Q4Look.pickFile('*/*').then(function(f){return f==='big'?{error:'Choose a file under 15 MB.'}:f==='fail'?{error:'The file list could not be opened on this phone.'}:f})};
 var old=window.Q400AppSpeech;window.Q400AppSpeech=function(t){if(!ear)return old&&old(t);ear=0;clearTimeout(et);ev('heard',String(t||'').trim())};
 var got='',oldEar=window.Q400Ear;
 /* the phone's own speech service, in the app: partial words while you talk, in the language set in Nova (codes from SpeechRecognizer) */
 window.Q400Ear=function(k,x){if(!ear)return oldEar&&oldEar(k,x);if(k===2){got=dec(x);ev('partial',got);return}if(k===3||k===4)return;ear=0;clearTimeout(et);
  if(k===1)ev('heard',dec(x)||got);else if(k===6){if(got)ev('heard',got);else ev('voiceerror',+x===9?'mic':+x===12||+x===13?'lang':/^(1|2)$/.test(x)?'net':/^(6|7)$/.test(x)?'none':'other')}else if(k===-9)ev('voiceerror','mic');else ev('heard',got)};
 NovaHost.native={earOnly:true,startListening:function(l){ear=1;got='';clearTimeout(et);et=setTimeout(function(){if(ear){ear=0;ev('heard',got)}},can('ear')?20000:45000);try{if(can('ear'))Q400Native.ear(String(l||'en-US'));else Q400App.listen()}catch(e){ear=0;setTimeout(function(){ev('voiceerror','other')},0)}},
  stopListening:function(){if(!ear)return;ear=0;clearTimeout(et);try{if(can('ear'))Q400Native.earOff()}catch(e){}},
  speak:function(t,l,i){clearTimeout(sp);try{Q400App.speak(t)}catch(e){}sp=setTimeout(function(){ev('spoken',i)},Math.max(1200,t.length/12.5*1000))},stopSpeaking:function(){clearTimeout(sp);try{Q400App.stop()}catch(e){}}};
 if(PHONE){var NN=NovaHost.native,svn='';NN.control=false; /* control of other apps stays only in the Nova app */
  if(can('media'))NN.earOnly=false; /* the page may use the microphone and camera, so Gemini can listen (better for Amharic) */
  window.Q400Saved=function(k){Q.toast?Q.toast(k>0?'Saved '+svn:k===0?'Not saved':'Could not save the file'):0};
  NovaHost.save=function(n,m,t){svn=n;Q400Native.save(n,m||'text/plain',b64(t));return 'Choose where to save '+n};NovaHost.share=function(t){Q400Native.share('Nova',String(t).slice(0,90000))};
  NN.act=function(n,x){var a={},r;try{a=JSON.parse(x||'{}')||{}}catch(e){}try{r=act(n,a)}catch(e){r={error:'The phone refused that action'}}return JSON.stringify(r)}}
}
var APPS=null;
function apps(){if(APPS)return APPS;if(!can('apps'))return[];try{APPS=dec(Q400Native.apps()).split('\n').filter(Boolean).map(function(x){var p=x.split('\t');return{n:p[0],p:p[1]}}).filter(function(x){return x.p!=='com.q400systemspro.app'})}catch(e){APPS=[]}return APPS}
function app(q){var n=function(s){return s.toLowerCase().replace(/[^a-z0-9\u1200-\u137f]/g,'')},k=n(q.replace(/\bapp(lication)?\b/g,''));if(k.length<2)return null;var l=apps().filter(function(a){return n(a.n)===k});
 if(!l.length)l=apps().filter(function(a){return n(a.n).indexOf(k)===0});if(!l.length&&k.length>3)l=apps().filter(function(a){return n(a.n).indexOf(k)>=0});return l[0]||null}
function when(ms,all){var d=new Date(+ms);if(isNaN(d))return '';return all?d.toLocaleDateString(undefined,{weekday:'long',year:'numeric',month:'long',day:'numeric',timeZone:'UTC'}):d.toLocaleString(undefined,{weekday:'long',year:'numeric',month:'long',day:'numeric',hour:'2-digit',minute:'2-digit'})}
/* Nova's phone actions, the same as in Q400 Brief 15 */
function act(n,a){var P=Q400Native,no={error:'No app on this phone can do that'},ok=function(o){o=o||{};o.ok=true;return o},x,r,k;
 if(n==='set_alarm'){var h=+a.hour,mi=+a.minute;if(!(h>=0&&h<24&&mi>=0&&mi<60))return{error:'Bad time'};P.alarm(h|0,mi|0,String(a.label||'Nova'));return ok({status:'Sent to the clock app'+(a.days&&a.days.length?'. Repeat days are set by the user in the clock app':'')})}
 if(n==='set_timer'){k=+a.seconds;if(!(k>=1&&k<=86400))return{error:'Timer must be 1 second to 24 hours'};P.timer(k|0,String(a.label||'Nova'));return ok({status:'Sent to the clock app'})}
 if(n==='open_app'){x=app(String(a.name||''));if(!x)return{error:'No app called '+a.name+' is installed'};P.launch(x.p);return{opened:x.n}}
 if(n==='open_url'){r=String(a.url||'');if(!/^(https?:\/\/|mailto:|sms:|smsto:)/i.test(r))return{error:'Only web pages can be opened'};return P.view(r)?ok():no}
 if(n==='dial')return P.dial(String(a.number||''))?ok({note:'The dialler is open. The user must press call.'}):no;
 if(n==='play_music')return P.music(String(a.query||''))?ok({status:'Sent to the music app'}):no;
 if(n==='media_control'){k={play:126,pause:127,next:87,previous:88}[a.action];if(!k)return{error:'Unknown media action'};return P.key(k)?ok():{error:'The phone refused that action'}}
 if(n==='set_volume'){var pc=Math.max(0,Math.min(100,+a.percent||0)),mx=P.volMax();if(!(mx>0))return{error:'The phone refused that action'};return P.volume(Math.round(mx*pc/100))?ok({volume_pct:pc}):{error:'The phone refused that action'}}
 if(n==='battery'){x=String(P.battery()||'').split(',');if(x.length<2)return{battery:'The phone did not share the battery level'};return{battery_pct:+x[0],charging:x[1]==='true'||x[1]==='1'}}
 if(n==='read_calendar'){var d=Math.max(1,Math.min(31,+a.days||1)),t=Date.now();r=String(P.calendar(String(t),String(t+d*864e5)));if(r==='?')return{error:'Nova needs calendar permission. Allow it on screen, then ask again.'};
  return{events:dec(r).split('\n').filter(Boolean).slice(0,30).map(function(l){var f=l.split('\t'),all=f[2]==='1';return{title:f[0]==='null'?'':f[0],start:when(f[1],all),all_day:all,place:!f[3]||f[3]==='null'?'':f[3]}})}}
 if(n==='add_event'){var b=Math.round(+a.start),e=Math.round(+a.end);if(!(b>0&&e>=b))return{error:'Bad start or end time'};return P.event(String(a.title||'Event'),String(a.place||''),String(b),String(e))?ok({note:'The event is filled in on screen. The user must tap Save.'}):no}
 if(n==='share'){P.share('Nova',String(a.text||'').slice(0,90000));return ok()}
 if(n==='save_file'){NovaHost.save(String(a.name||'Nova.txt'),String(a.type||'text/plain'),String(a.text||''));return ok({note:'The save screen is open'})}
 if(n==='home')return{error:'Smart home is only in the Nova app'};
 if(n==='control_status')return{on:false};
 if(n==='control_settings')return{error:'Control of other apps is only in the Nova app'};
 return{error:'Unknown action'}}

/* ---------- buttons ---------- */
function build(){var b=document.getElementById('nvOpen');if(b)b.onclick=function(){Q.nova()};var t=document.getElementById('nvTalk');if(t)t.onclick=function(){Q.nova('',true)};var p=document.getElementById('yoPlan');if(p)p.onclick=function(){open('plan')};
 var f=document.createElement('button');f.id='nvFab';f.type='button';f.setAttribute('aria-label','Ask Nova');f.innerHTML=window.Q4STAR;f.onclick=function(){Q.nova()};document.body.appendChild(f);
 stat();setTimeout(home,800);if(location.hash==='#ask'&&!locked())setTimeout(function(){Q.nova()},600);
 /* loaded quietly, so that the first tap can listen at once */
 var n=0,k=setInterval(function(){if(!locked()&&Q.C){clearInterval(k);setTimeout(function(){make().catch(function(){})},2500)}else if(++n>900)clearInterval(k)},1000)}
build();

})();
