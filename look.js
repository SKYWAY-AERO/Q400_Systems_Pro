/* Q400 Systems Pro – each user's look: theme, picture and profile photo. Loaded first so the right look shows at once. */
(function(){
'use strict';
var root=document.documentElement,CLOUD={cockpit:'night',sunset:'sunset',emerald:'storm',violet:'dusk',rose:'dawn',gold:'day'};
var THEMES=[['ocean','Ocean Slate','0B1620 183346 2A5367 537B8E 9AB7C1 E3EDF0'.split(' ')],
 ['coral','Coral Horizon','29191C 5A3035 915056 C67F82 E4B6B1 FAECE6'.split(' ')],
 ['grove','Golden Grove','231E11 4A3C23 7A6640 B69A67 DCC89A F5EFD8'.split(' ')],
 ['lavender','Lavender Fog','2F2936 584B63 84758D B1A1B3 D8CBD6 F4EEF1'.split(' ')],
 ['arctic','Arctic Harbor','08131F 16314A 2E4F6B 5F7F98 A9BDC9 E8EFF3'.split(' ')],
 ['fern','Midnight Fern','0A1412 17322E 27524B 4D7B73 8FB8AE DCEBE6'.split(' ')],
 ['sapphire','Sapphire Tension','08121C 163148 2E5878 5E86A8 ADC5D8 EEF4F8'.split(' ')],
 ['steward','Ocean Steward','0B1820 1F4551 3E7380 7EB1B9 C8DDD8 EEF4F1'.split(' ')],
 ['moss','Moss River','101812 274132 476754 72927E A9C1B3 EDF3EE'.split(' ')],
 ['frost','Quantum Frost','0D1424 22334F 46607F 7E99B3 C3D3E0 F4F8FB'.split(' ')],
 ['jade','Jade','05261F 08453A 0C6B5B 12987F 3FC0A6 8CDCC9 DDF4ED'.split(' ')],
 ['sage','Dark Sage','0F1A16 1C2E27 2F4A3F 557566 94AE9F DCE7DF'.split(' ')],
 ['steel','Teal Steel','0E1D21 122E34 2C4A50 5E666E 677E8A ABAFB5'.split(' ')],
 ['graphite','Graphite Violet','0D0E12 1D2029 34363F 8A8C94 B98AFF F4F4F6'.split(' ')],
 ['sunbeam','Sunbeam','25262B 4A4B52 5B57F0 D9B896 F3E1CF FBF3EA'.split(' ')],
 ['green','Greenhouse','0C2419 1B4430 2F6B4A 5C9E73 F6E3B4 F3F8EF'.split(' ')],
 ['monstera','Monstera','1E2B22 3C5341 5E7E62 4F9A5B C5DAC4 F5FAF3'.split(' ')],
 ['cockpit','Cockpit','070B10 0D2233 1D4A63 2F7D9C 35D0FF E6EEF5'.split(' ')],
 ['sunset','Sunset','120B0A 3A2118 7A4530 C97A4E FFAB73 FBEDE4'.split(' ')],
 ['emerald','Emerald','06100D 123529 1F5F4A 38A07F 5FE3B5 E6F6F0'.split(' ')],
 ['violet','Violet','0C0A14 281F4A 4C3D86 8068C9 B9A2FF EFEBFA'.split(' ')],
 ['rose','Rose','120A0F 3E1C2E 7A3859 C4648F FF9AC4 FBEAF2'.split(' ')],
 ['gold','Gold','100D07 352B10 6B5820 B59A3D F2CF63 FAF4E0'.split(' ')]];
var PICS=THEMES.slice(0,17).map(function(t){return[t[0],t[1]]}).concat([['sunset','Sunset clouds'],['dawn','Dawn clouds'],['day','Day clouds'],['dusk','Dusk clouds'],['night','Night clouds'],['storm','Storm clouds']]);
var ICS=[['color','3D colour'],['soft','Soft 3D'],['round','White round'],['glass','Glass'],['line','Simple line']],IC=window.Q4IC||{k:[],l:[],c:8,r:5};
/* One icon. How it looks follows the chosen icon style; nothing has to be drawn again when the style changes. */
var icon=function(k,cls){if(k==='sbrief')k='memory';var i=IC.k.indexOf(k);if(i<0)i=IC.k.indexOf('more');return '<span class="q4i '+(cls||'')+'" aria-hidden="true" style="background-position:'+(i%IC.c/(IC.c-1)*100).toFixed(2)+'% '+(Math.floor(i/IC.c)/(IC.r-1)*100).toFixed(2)+'%"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round"><path d="'+IC.l[i]+'"/></svg></span>'};
var icons=function(){return '<div class="q4ics" role="radiogroup" aria-label="Icon style">'+ICS.map(function(s){return '<button type="button" role="radio" aria-checked="'+(L.icons===s[0])+'" data-lk="icons" data-v="'+s[0]+'"><span class="pv">'+['home','aircraft','fire'].map(function(k){return icon(k,'fx '+s[0])}).join('')+'</span><span>'+s[1]+'</span></button>'}).join('')+'</div>'};
var DEF={theme:'ocean',pic:'auto',glass:80,icons:'color',behind:true,photo:'',at:0},IMG=/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
var read=function(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
var write=function(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,typeof v==='string'?v:JSON.stringify(v));return true}catch(e){return false}};
var has=function(l,k){return l.some(function(x){return x[0]===k})};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
function clean(o){o=Object.assign({},DEF,o||{});var w=String(o.theme).split('/');o.theme=w[0];if(w[1])o.glass=w[1];if(w[2])o.icons=(ICS.find(function(x){return x[0].charAt(0)===w[2]})||ICS[0])[0];if(!has(ICS,o.icons))o.icons=DEF.icons;delete o.home;o.at=+o.at||0;if(!has(THEMES,o.theme)||!o.at)o.theme=DEF.theme;if(!has(PICS,o.pic)&&o.pic!=='own'||!o.at)o.pic='auto';o.glass=Math.max(0,Math.min(100,Math.round(+o.glass)));if(!isFinite(o.glass))o.glass=DEF.glass;o.behind=o.glass>0;if(typeof o.photo!=='string'||o.photo.length>60000||!IMG.test(o.photo))o.photo='';return o}
function own(id){try{var v=localStorage.getItem('q4bg_'+id)||'';return IMG.test(v)?v:''}catch(e){return ''}}
var ses=read('q4p_auth'),tmp=null;try{tmp=JSON.parse(sessionStorage.getItem('q4p_auth')||'null')}catch(e){}
var last=read('q4p_last'),id=(ses&&ses.uid)||(tmp&&tmp.uid)||(last&&last.uid)||'guest',L=clean(read('q4u_'+id)),changed=null;
var cur=function(){return THEMES.find(function(t){return t[0]===L.theme})},key=function(){return L.pic==='auto'?CLOUD[L.theme]||L.theme:L.pic};
function src(k,small){if(k==='auto')k=CLOUD[L.theme]||L.theme;if(k==='own')return own(id)||src('auto',small);k=(small===2?'d/':small?'t/':'')+k;return (window.Q4BG||{})[k]||'bg/'+k+'.webp'}
/* Every colour in the app comes from the six colours of the chosen theme and the transparency. */
var rgb=function(h){return[0,2,4].map(function(i){return parseInt(h.substr(i,2),16)})},mx=function(a,b,t){return a.map(function(x,i){return Math.round(x+(b[i]-x)*t)})},ca=function(c,a){return 'rgba('+c.join(',')+','+(Math.round(a*1000)/1000)+')'},cs=function(c){return 'rgb('+c.join(',')+')'};
function vars(){var P=cur()[2].map(rgb),n=P.length,g=L.glass,W=[255,255,255],p0=P[0],lite=P[n-1],ac=P[n-2],pn=mx(p0,P[1],.35);if(L.theme==='steel'){ac=lite;lite=mx(lite,W,.7)}
 var ink=mx(lite,W,.45),V={cyan:cs(ac),bg:cs(p0),panel:ca(pn,.92-.0066*g),glass:ca(lite,.05+.0005*g),line:ca(lite,.13),line2:ca(lite,.27),ink:cs(ink),dim:cs(mx(ac,mx(lite,W,.35),.72)),on:ca(ac,.24),solid:ca(mx(p0,P[1],.3),g?.84:1),bar:ca(p0,g?.62:1),sheet:ca(p0,g?.7:1),field:ca([0,0,0],.26),ov:(.62-.0034*g).toFixed(3),g1:cs(mx(ac,W,.22)),g2:cs(mx(ac,P[Math.min(3,n-3)],.3)),gt:cs(mx(p0,[0,0,0],.4)),p0:cs(p0),p1:ca(p0,.5)};
 return 'html:not([data-mode=contrast]){'+Object.keys(V).map(function(k){return '--'+k+':'+V[k]}).join(';')+'}#q4gate{--g1:'+V.g1+';--g2:'+V.g2+';--gt:'+V.gt+';--gc:'+ca(p0,.5)+';--gi:'+V.g1+'}'}
var css=document.createElement('style');css.id='q4vars';document.head.appendChild(css);
var ics=document.createElement('style');ics.textContent=['color','soft','round'].map(function(s){return 'html[data-ic='+s+'] .q4i:not(.fx),.q4i.fx.'+s+'{background-image:url("'+((window.Q4BG||{})['i/'+s]||'bg/i/'+s+'.webp')+'")}'}).join('');document.head.appendChild(ics);
function apply(){var v=vars();if(css.textContent!==v)css.textContent=v;root.setAttribute('data-theme',L.theme);root.setAttribute('data-ic',L.icons);root.classList.toggle('q4glass',L.glass>0);if(!document.body)return;
 var b=document.getElementById('q4bg'),on=L.glass>0,k=key();
 if(on){if(!b){b=document.createElement('div');b.id='q4bg';b.setAttribute('aria-hidden','true');b.innerHTML='<img alt=""><i></i>';document.body.prepend(b)}var im=b.firstChild,u=src(k,2);if(im.getAttribute('src')!==u)im.src=u;b.classList.toggle('own',k==='own')}else if(b)b.remove();
 var s=document.getElementById('setBtn');if(s){if(!s._svg)s._svg=s.innerHTML;var h=L.photo?'<img class="q4av" alt="" src="'+L.photo+'">':s._svg;if(s._now!==h){s.innerHTML=h;s._now=h}}
 document.querySelectorAll('.q4gbg').forEach(function(x){var u=src(k);if(x.getAttribute('src')!==u)x.src=u});
 document.querySelectorAll('[data-lk=theme],[data-lk=pic],[data-lk=icons]').forEach(function(x){var t=x.dataset.lk;x.setAttribute('aria-checked',x.dataset.v===(t==='theme'?L.theme:t==='icons'?L.icons:k))});
 document.querySelectorAll('.q4gl').forEach(function(x){if(x!==document.activeElement)x.value=L.glass;x.nextElementSibling.textContent=L.glass?L.glass+'%':'Off'});
 document.querySelectorAll('.q4tn').forEach(function(x){x.textContent=cur()[1]})}
function set(o){Object.assign(L,o);L.at=Date.now();L=clean(L);var ok=write('q4u_'+id,L);apply();if(changed)changed();return ok}
/* Switches to another person's look. A look chosen before the first sign-in goes with the new account. */
function user(u,name,mail,keep){if(!u)return;if(u!==id){var had=read('q4u_'+u),g=id==='guest'&&!had&&L.at?L:null,gb=g&&own('guest');id=u;L=clean(had||g);if(g){L.g=1;write('q4u_'+u,L);if(gb)write('q4bg_'+u,gb);write('q4u_guest',null);write('q4bg_guest',null)}apply()}
 last=keep?{uid:u,name:name||'',email:mail||''}:null;write('q4p_last',last)}
function remote(o){L=clean(o);write('q4u_'+id,L);apply()}
var av=function(photo,name,cls){return photo&&IMG.test(photo)?'<img class="q4av '+(cls||'')+'" alt="" src="'+photo+'">':'<span class="q4av '+(cls||'')+'" aria-hidden="true">'+esc((String(name||'').trim().charAt(0)||'?').toUpperCase())+'</span>'};
var pics=function(){var k=key();return '<div class="q4pics" role="radiogroup" aria-label="Picture"><button type="button" class="add" data-lk="ownpic"><span aria-hidden="true" class="pl">+</span><span>'+(own(id)?'Replace mine':'Use my own')+'</span></button>'+(own(id)?[['own','My picture']]:[]).concat(PICS).map(function(p){return '<button type="button" role="radio" aria-checked="'+(k===p[0])+'" data-lk="pic" data-v="'+p[0]+'"><img alt="" loading="lazy" src="'+src(p[0],1)+'"><span>'+p[1]+'</span></button>'}).join('')+'</div>'};
var themes=function(row){return '<div class="q4ths'+(row?' strip':'')+'" role="radiogroup" aria-label="Theme">'+THEMES.map(function(t){return '<button type="button" role="radio" aria-checked="'+(L.theme===t[0])+'" data-lk="theme" data-v="'+t[0]+'"><img alt="" loading="lazy" src="'+src(CLOUD[t[0]]||t[0],1)+'"><span class="nm">'+t[1]+'</span><span class="sw6" aria-hidden="true">'+t[2].map(function(c){return '<i style="background:#'+c+'"></i>'}).join('')+'</span></button>'}).join('')+'</div>'};
var slider=function(){return '<label class="q4sl"><span>Transparency</span><input class="q4gl" type="range" min="0" max="100" step="5" value="'+L.glass+'" data-lk="glass" aria-label="Transparency"><output>'+(L.glass?L.glass+'%':'Off')+'</output></label>'};

/* ---------- choosing a file: phone picker in the Android app, normal file box elsewhere ---------- */
var X=window.Q4X=window.Q4X||{},wait=null;
X.picked=function(){var w=wait,t=null;wait=null;try{t=window.Q400X.take()}catch(e){}if(!w)return;if(!t)return w(null);if(t==='big')return w('big');
 var i=t.indexOf(','),m=t.slice(0,i),b=atob(t.slice(i+1)),a=new Uint8Array(b.length);for(var n=0;n<b.length;n++)a[n]=b.charCodeAt(n);if(!/^[\w.+-]+\/[\w.+-]+$/.test(m))m='application/octet-stream';
 w(new File([a],'File.'+({'image/jpeg':'jpg','text/plain':'txt','application/octet-stream':'bin'}[m]||m.split('/')[1]),{type:m}))};
X.fail=function(){var w=wait;wait=null;if(w)w('fail')};
var canPick=function(){return !window.Q400App||!!window.Q400X};
function pickFile(accept){return new Promise(function(r){if(wait)wait(null);wait=null;
 if(window.Q400App){if(!window.Q400X)return r('fail');wait=r;try{window.Q400X.pick(/^image/.test(accept)?'image/*':'*/*')}catch(e){wait=null;r('fail')}return}
 var i=document.createElement('input');i.type='file';i.accept=accept;i.hidden=true;document.body.appendChild(i);i.onchange=function(){r(i.files[0]||null);i.remove()};i.oncancel=function(){r(null);i.remove()};i.click()})}
async function picture(){var f=await pickFile('image/*');if(!f)return null;if(f==='big')throw new Error('Choose a picture under 15 MB.');if(f==='fail')throw new Error('The picture list could not be opened on this phone.');
 var u=URL.createObjectURL(f),im=new Image();try{await new Promise(function(r,j){im.onload=r;im.onerror=j;im.src=u});if(!im.naturalWidth)throw 0}catch(e){throw new Error('This picture type cannot be opened. Choose a JPG or PNG.')}finally{setTimeout(function(){URL.revokeObjectURL(u)},60000)}return im}
function jpeg(w,h,draw,max){var c=document.createElement('canvas');c.width=w;c.height=h;var g=c.getContext('2d');g.imageSmoothingQuality='high';g.fillStyle='#101820';g.fillRect(0,0,w,h);draw(g);for(var q=.86;q>.3;q-=.1){var d=c.toDataURL('image/jpeg',q);if(d.length<=max)return d}return c.toDataURL('image/jpeg',.3)}
async function ownPic(){var im=await picture();if(!im)return false;var s=Math.min(1,1400/Math.max(im.naturalWidth,im.naturalHeight)),w=Math.max(1,Math.round(im.naturalWidth*s)),h=Math.max(1,Math.round(im.naturalHeight*s));
 if(!write('q4bg_'+id,jpeg(w,h,function(g){g.drawImage(im,0,0,w,h)},420000)))throw new Error('There is no space left on this device for the picture.');set({pic:'own'});return true}
/* Move and zoom the photo inside the circle, then save a small square. */
function crop(im){return new Promise(function(done){var V=260,d=document.createElement('div'),b=V/Math.min(im.naturalWidth,im.naturalHeight),z=1,x=0,y=0,P={},pd=0;d.id='q4crop';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label','Place your photo');
 d.innerHTML='<div><h2>Place your photo</h2><p>Drag to move it. Use the slider to zoom.</p><div class="q4cv"><canvas width="520" height="520"></canvas></div><input type="range" min="1" max="4" step="0.01" value="1" aria-label="Zoom"><div class="row"><button type="button" class="btn" data-c="0">Cancel</button><button type="button" class="btn pri" data-c="1">Save photo</button></div></div>';document.body.appendChild(d);
 var c=d.querySelector('canvas'),g=c.getContext('2d'),r=d.querySelector('input');
 var put=function(g,S){var k=S/V,w=im.naturalWidth*b*z,h=im.naturalHeight*b*z;x=Math.max(-(w-V)/2,Math.min((w-V)/2,x));y=Math.max(-(h-V)/2,Math.min((h-V)/2,y));g.drawImage(im,((V-w)/2+x)*k,((V-h)/2+y)*k,w*k,h*k)};
 var draw=function(){g.clearRect(0,0,520,520);put(g,520)};draw();
 var zoom=function(n){n=Math.max(1,Math.min(4,n));x*=n/z;y*=n/z;z=n;r.value=n;draw()};r.oninput=function(){zoom(+r.value)};
 c.onpointerdown=function(e){P[e.pointerId]=[e.clientX,e.clientY];pd=0;try{c.setPointerCapture(e.pointerId)}catch(x){}};c.onpointerup=c.onpointercancel=function(e){delete P[e.pointerId];pd=0};
 c.onpointermove=function(e){var p=P[e.pointerId];if(!p)return;var K=Object.keys(P);if(K.length===1){x+=e.clientX-p[0];y+=e.clientY-p[1];draw()}P[e.pointerId]=[e.clientX,e.clientY];if(K.length===2){var a=P[K[0]],q=P[K[1]],n=Math.hypot(a[0]-q[0],a[1]-q[1]);if(pd)zoom(z*n/pd);pd=n}};
 d.onclick=function(e){var t=e.target.dataset.c;if(t==null)return;var o=t==='1'?jpeg(192,192,function(g){put(g,192)},30000):null;d.remove();done(o)}})}
async function photo(){var im=await picture();if(!im)return false;var p=await crop(im);if(!p)return false;if(!set({photo:p}))throw new Error('There is no space left on this device for the photo.');return true}

/* Buttons for theme and picture work the same on the sign-in screen and in the profile. */
async function click(e,say,redraw){var b=e.target.closest('[data-lk]');if(!b)return false;var a=b.dataset.lk,v=b.dataset.v;say('');
 try{if(a==='glass')return true;if(a==='icons')set({icons:v});if(a==='pic')set({pic:v});else if(a==='theme')set({theme:v,pic:'auto'});else if(a==='nophoto')set({photo:''});
  else if(a==='ownpic'){if(!await ownPic())return true}else if(a==='photo'){if(!await photo())return true}}catch(x){say(x.message);return true}
 redraw(a,v);return true}
document.addEventListener('input',function(e){if(e.target.dataset&&e.target.dataset.lk==='glass'){L.glass=+e.target.value;apply()}});
document.addEventListener('change',function(e){if(e.target.dataset&&e.target.dataset.lk==='glass')set({glass:+e.target.value})});

/* ---------- themes on the home page, and the theme button on every screen ---------- */
function seg(kind){var V=window.Q4View;if(!V)return '';var n=V.get()[kind],l=kind==='mode'?V.modes:V.sizes;return '<div class="q4sg" role="radiogroup" aria-label="'+(kind==='mode'?'Display':'Text size')+'">'+l.map(function(m){return '<button type="button" role="radio" class="chip'+(m[0]===n?' on':'')+'" aria-checked="'+(m[0]===n)+'" data-vw="'+kind+'" data-v="'+m[0]+'">'+m[1]+'</button>'}).join('')+'</div>'}
/* ---------- the Settings window ---------- */
function shut(){var x=document.getElementById('q4lk');if(x){x.remove();var b=document.getElementById('setBtn');if(b)b.focus({preventScroll:true})}}
function leave(){var h=history.state&&history.state.q4set;shut();if(h)history.back()}
function panel(){if(document.getElementById('q4lk'))return;var sh=document.getElementById('sheet');if(sh){sh.classList.remove('on');sh.innerHTML=''}
 var x=document.createElement('div');x.id='q4lk';x.className='q4full';x.setAttribute('role','dialog');x.setAttribute('aria-modal','true');x.setAttribute('aria-label','Settings');
 x.innerHTML='<div class="q4a"><header><button type="button" class="btn" data-x="1">‹ Back</button><div><h2>Settings</h2></div></header><p class="ms" role="status"></p>'+(window.Q4Auth?window.Q4Auth.accountHtml():'')+
 '<section><h3>'+icon('palette')+'Theme <span class="q4tn">'+cur()[1]+'</span></h3>'+themes(1)+slider()+'</section><section><h3>'+icon('more')+'Icons</h3>'+icons()+'</section><section><h3>'+icon('photo')+'Picture</h3>'+pics()+'</section><section><h3>'+icon('brief')+'Display</h3><div class="q4v1">'+seg('mode')+'</div></section><section><h3>'+icon('systems')+'Text size</h3><div class="q4v2">'+seg('size')+'</div></section>'+
 '<div class="q4credit">Q400 Systems Pro '+esc(window.Q4_VERSION||'')+'<br><b>Developed by Samson T</b><br>© 2026 Samson T. All rights reserved.</div></div>';document.body.appendChild(x);
 try{history.pushState({q4set:1},'')}catch(e){}
 x.querySelectorAll('.q4ths,.q4pics,.q4ics').forEach(function(r){var o=r.querySelector('[aria-checked=true]');if(o)r.scrollLeft=Math.max(0,o.offsetLeft-r.offsetLeft-40)});x.querySelector('header .btn').focus({preventScroll:true})}
window.addEventListener('popstate',function(){if(!document.getElementById('q4adm')&&!document.getElementById('q4pro'))shut()});
document.addEventListener('keydown',function(e){if(e.key==='Escape')leave()});
document.addEventListener('click',function(e){var t=e.target;if(!t.closest)return;if(t.closest('#setBtn,[data-open-look]'))return panel();var x=t.closest('#q4lk');if(x&&t.closest('[data-x]'))return leave();if(x&&t.closest('[data-close]'))setTimeout(shut,0);
 var v=t.closest('[data-vw]');if(v&&window.Q4View){window.Q4View.set(v.dataset.vw,v.dataset.v);if(x){x.querySelector('.q4v1').innerHTML=seg('mode');x.querySelector('.q4v2').innerHTML=seg('size')}return}
 if(t.closest('#q4lk'))click(e,function(m){var p=x&&x.querySelector('.ms');if(p)p.textContent=m;else if(m&&window.Q4)window.Q4.toast(m)},function(a){if(a==='ownpic')x.querySelector('.q4pics').outerHTML=pics()})});
var TOOLS=[['sysx','Systems 3D'],['sbrief','Systems briefing'],['proc','Procedures'],['lib','Library'],['ask','Nova'],['aircraft','Aircraft 3D'],['qrh','QRH · SOP'],['brief','Briefing'],['tools','Tools'],['limits','Limitations'],['sim','Simulator'],['trainer','Start trainer'],['systems','System notes'],['library','Text search'],['planner','Planner'],['user','My profile'],['settings','Settings']];
function swap(){document.querySelectorAll('#rail a[data-v],#moreBtn').forEach(function(a){var s=a.querySelector('svg');if(s&&!a.querySelector('.q4i'))s.outerHTML=icon(a.dataset.v||'more')});
 [['#gsearch>svg','library'],['#setBtn>svg','settings'],['#micBtn>svg','mic']].forEach(function(x){var s=document.querySelector(x[0]);if(s)s.outerHTML=icon(x[1])})}
function place(){swap();var h=document.querySelector('#v-home .hero');if(h&&!document.getElementById('q4tl')){var g=document.createElement('section');g.id='q4tl';g.innerHTML='<h2>All tools</h2><div>'+TOOLS.map(function(t){var k=t[0];return '<button type="button" '+(k==='planner'?'data-open-plan':k==='user'?'data-acc="profile"':k==='settings'?'data-open-look':'data-go="'+k+'"')+'>'+icon(k)+'<span>'+t[1]+'</span></button>'}).join('')+'</div>';h.before(g);g.addEventListener('click',function(e){if(e.target.closest('[data-open-plan]')){var y=document.getElementById('yoPlan');if(y)y.click()}});
  }apply()}
window.Q4Look={wire:function(){return L.theme+'/'+L.glass+'/'+L.icons.charAt(0)},icon:icon,icons:icons,slider:slider,key:key,panel:panel,get:function(){return L},id:function(){return id},last:function(){return last},user:user,set:set,remote:remote,src:src,av:av,pics:pics,themes:themes,click:click,pickFile:pickFile,canPick:canPick,ok:function(p){return IMG.test(p)&&p.length<=60000},onchange:function(f){changed=f},apply:apply};
apply();document.addEventListener('DOMContentLoaded',place);
})();
