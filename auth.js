/* Q400 Systems Pro – sign-in, approval, admin and content unlocking.
   Firebase Authentication + Cloud Firestore over REST. The Firestore rules enforce every permission; this file only asks.
   Manuals and page images ship encrypted (AES-256-GCM); the key is given only to members with access. */
(function(){
'use strict';
var CFG=window.Q4_FIREBASE||{},COL='q400sys_members',CONF='q400sys_config',LOG='q400sys_log',PROF='q400sys_profiles',STORE='q4p_auth',VER=window.Q4_VERSION||'',KEYID=window.Q4_KEYID||'';
var AUTH='https://identitytoolkit.googleapis.com/v1/accounts:',TOK='https://securetoken.googleapis.com/v1/token?key=';
var DB='projects/'+CFG.projectId+'/databases/(default)/documents',FS='https://firestore.googleapis.com/v1/'+DB;
var root=document.documentElement,S=null,mode='in',busy=false,note='',noteOk=false,checking=null,opened=false,keyErr='',Look=window.Q4Look,locked=false,lockPw=false,wantBio=false,bio=false,hidAt=0,picker=false,remember=true;
var HELP=window.Q4_HELP||{};
var realFetch=window.fetch.bind(window);
var $=function(i){return document.getElementById(i)};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
function load(){try{S=JSON.parse(localStorage.getItem(STORE)||sessionStorage.getItem(STORE)||'null')}catch(e){S=null}}
/* Without "Remember me" the session is kept only until the app or tab is closed. */
function save(){try{var t=S&&S.tmp;S&&!t?localStorage.setItem(STORE,JSON.stringify(S)):localStorage.removeItem(STORE);t?sessionStorage.setItem(STORE,JSON.stringify(S)):sessionStorage.removeItem(STORE)}catch(e){}}
function err(code,status){var e=new Error(code);e.code=code;e.status=status||0;return e}

/* ---------- Firebase over REST ---------- */
async function http(url,opt){var c=new AbortController(),t=setTimeout(function(){c.abort()},20000),r,j;
 try{r=await realFetch(url,Object.assign({signal:c.signal,cache:'no-store'},opt||{}))}catch(e){throw err('NETWORK')}finally{clearTimeout(t)}
 try{j=await r.json()}catch(e){j={}}
 if(!r.ok){var b=Array.isArray(j)?j[0]:j,m=b&&b.error&&(b.error.message||b.error.status)||'HTTP_'+r.status;throw err(String(m).split(' ')[0].replace(/:$/,''),r.status)}
 return j}
var post=function(what,b){return http(AUTH+what+'?key='+encodeURIComponent(CFG.apiKey),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)})};
function claims(t){try{var p=t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/');while(p.length%4)p+='=';return JSON.parse(atob(p))}catch(e){return{}}}
function take(id,rt,sec){var c=claims(id);S=S||{};S.idt=id;S.rt=rt;S.exp=Date.now()+(+sec||3600)*1000;S.uid=c.user_id||c.sub||S.uid;S.email=c.email||S.email;S.verified=!!c.email_verified;if(c.iat)S.maxT=c.iat*1000;save()}
async function token(force){if(!S)throw err('SIGNED_OUT');if(!force&&S.idt&&S.exp-Date.now()>120000&&S.exp-Date.now()<3.7e6)return S.idt;
 var j=await http(TOK+encodeURIComponent(CFG.apiKey),{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(S.rt)});
 if(!S)throw err('SIGNED_OUT');take(j.id_token,j.refresh_token,j.expires_in);return S.idt}
async function fs(path,opt){var t=await token();opt=opt||{};opt.headers={Authorization:'Bearer '+t,'Content-Type':'application/json'};return http(FS+path,opt)}
var body=function(m,o){return{method:m,body:JSON.stringify(o)}};
var str=function(v){return{stringValue:String(v==null?'':v)}},bool=function(v){return{booleanValue:!!v}},time=function(ms){return ms?{timestampValue:new Date(ms).toISOString()}:{nullValue:null}};
var val=function(d,k){var f=d&&d.fields&&d.fields[k];if(!f)return '';return f.stringValue!=null?f.stringValue:f.booleanValue!=null?f.booleanValue:f.timestampValue||''};
var ms=function(s){return s?Date.parse(s)||0:0};
async function getDoc(path){try{return await fs(path)}catch(e){if(e.status===404)return null;throw e}}
var mpath=function(uid){return '/'+COL+'/'+encodeURIComponent(uid)};
function rid(){var a=new Uint8Array(15),o='';crypto.getRandomValues(a);a.forEach(function(x){o+=('0'+x.toString(16)).slice(-2)});return o}
/* A change and its activity entry are saved together or not at all. */
function commit(name,fields,action,target,detail,create){var w={update:{name:DB+name,fields:fields},updateMask:{fieldPaths:Object.keys(fields)}};if(!create)w.currentDocument={exists:true};
 return fs(':commit',body('POST',{writes:[w,{update:{name:DB+'/'+LOG+'/'+rid(),fields:{by:str(S.email),action:str(action),target:str(target||''),detail:str(detail||'')}},updateTransforms:[{fieldPath:'at',setToServerValue:'REQUEST_TIME'}],currentDocument:{exists:false}}]}))}
var plat=function(){return window.Q400App?'Android app':/iPad|iPhone|iPod/.test(navigator.userAgent)||(/Mac/.test(navigator.platform||'')&&navigator.maxTouchPoints>1)?'iPhone / iPad':'Web browser'};

/* ---------- content unlocking ---------- */
var giveKey,ready=new Promise(function(r){giveKey=r});
var unb64=function(s){s=String(s).trim().replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';var b=atob(s),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a};
async function keyOk(k){try{var a=unb64(k);if(a.length!==32)return false;var h=new Uint8Array(await crypto.subtle.digest('SHA-256',a)),o='';for(var i=0;i<8;i++)o+=('0'+h[i].toString(16)).slice(-2);return o===KEYID}catch(e){return false}}
/* In the single-file version the encrypted parts sit inside the page. */
var whole=new Promise(function(r){document.readyState==='loading'?document.addEventListener('DOMContentLoaded',function(){r()}):r()});
async function raw(path){if(window.Q4PACK){await whole;return window.Q4PACK(path).buffer}var r=await realFetch(path+'.enc');if(!r.ok)throw err('HTTP_'+r.status,r.status);return r.arrayBuffer()}
async function openFile(path){var key=await ready,b=await raw(path);
 var p=await crypto.subtle.decrypt({name:'AES-GCM',iv:new Uint8Array(b,0,12),additionalData:new TextEncoder().encode(path)},key,new Uint8Array(b,12));
 if(/\.json$/.test(path))p=await new Response(new Response(p).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();return p}
window.fetch=function(u,o){return typeof u==='string'&&/^(content\.json|lib\/\w+\.json)$/.test(u)?openFile(u).then(function(p){return new Response(p,{status:200,headers:{'Content-Type':'application/json'}})}):realFetch(u,o)};
var urls=new Map();
function picture(path){var u=urls.get(path);if(u){urls.delete(path);urls.set(path,u);return u}
 u=openFile(path).then(function(p){return URL.createObjectURL(new Blob([p],{type:'image/webp'}))});urls.set(path,u);u.catch(function(){urls.delete(path)});
 if(urls.size>60){var k=urls.keys().next().value,old=urls.get(k);urls.delete(k);old.then(function(x){setTimeout(function(){URL.revokeObjectURL(x)},30000)}).catch(function(){})}return u}
function show(im){var p=im.getAttribute('data-esrc');if(!p||im._e===p)return;im._e=p;picture(p).then(function(u){if(im.getAttribute('data-esrc')===p)im.src=u}).catch(function(){im._e=null;im.alt='This page image could not be opened.'})}
var near=window.IntersectionObserver?new IntersectionObserver(function(l){l.forEach(function(x){if(x.isIntersecting){near.unobserve(x.target);show(x.target)}})},{rootMargin:'400px'}):null;
function pick(n){if(n.nodeType!==1)return;var l=n.matches('img[data-esrc]')?[n]:n.querySelectorAll('img[data-esrc]');for(var i=0;i<l.length;i++)near&&l[i].loading==='lazy'?near.observe(l[i]):show(l[i])}
new MutationObserver(function(q){q.forEach(function(m){if(m.type==='attributes')pick(m.target);else m.addedNodes.forEach(pick)})}).observe(root,{subtree:true,childList:true,attributes:true,attributeFilter:['data-esrc']});

/* ---------- access state ---------- */
/* Turning the phone's clock back does not extend an end date. */
function clock(){var t=Date.now();if(S&&t>(S.maxT||0)){if(t-(S.maxT||0)>6e5){S.maxT=t;save()}return t}return S?S.maxT:t}
function state(){if(!S||!S.rt)return 'in';if(S.status==='revoked')return 'revoked';if(S.status==='pending')return 'pending';if(S.status!=='active')return 'in';if(S.until&&clock()>=S.until)return 'ended';return S.k&&S.kid===KEYID?'open':'key'}
/* Asks the server who this is and what they may do. */
async function sync(){Look.user(S.uid,S.name,S.email,!S.tmp);var path=mpath(S.uid),d=await getDoc(path),adm=false;if(!S)return;
 try{await fs('/'+COL+'?pageSize=1');adm=true}catch(e){if(e.status!==403)throw e}if(!S)return;
 var base={lastSeen:time(Date.now()),platform:str(plat()),version:str(VER),verified:bool(S.verified)},st,role,until=0;
 if(!d){st='active';role=adm?'owner':'member';
  if(!adm){var c=await getDoc('/'+CONF+'/app');if(!S)return;if(!c||val(c,'approval')!==false)st='pending'}
  await fs(path+'?currentDocument.exists=false',body('PATCH',{fields:Object.assign({email:str(S.email),name:str(S.name||''),status:str(st),role:str(role),until:time(0),createdAt:time(Date.now())},base)}))}
 else{st=val(d,'status');role=val(d,'role')||'member';until=ms(val(d,'until'));S.name=val(d,'name')||S.name||'';
  if(adm&&role!=='owner'&&role!=='admin'){role='owner';st='active';until=0;await fs(path+'?updateMask.fieldPaths=role&updateMask.fieldPaths=status&updateMask.fieldPaths=until',body('PATCH',{fields:{role:str('owner'),status:str('active'),until:time(0)}}))}
  if(st==='active'||st==='pending')fs(path+'?'+Object.keys(base).map(function(k){return 'updateMask.fieldPaths='+k}).join('&'),body('PATCH',{fields:base})).catch(function(){})}
 if(!S)return;S.status=st;S.role=role;S.until=until;S.admin=adm;S.checked=Date.now();if(st!=='active')delete S.k;save();Look.user(S.uid,S.name,S.email,!S.tmp);
 if(st==='active'&&!(until&&clock()>=until)){await getKey();if(!S)return;
  try{var a=await getDoc('/'+CONF+'/app');if(S){S.notice=a?val(a,'notice'):'';S.approval=!a||val(a,'approval')!==false;save()}}catch(e){}
  if(S&&adm)await waiting();banner();profile()}}

/* Photo and look follow the account to other devices when the optional rules block is published. Without it they stay on this device. */
var pfBusy=null,pfT=0;
function profile(){if(pfBusy||!S||S.status!=='active')return pfBusy;var uid=S.uid,path='/'+PROF+'/'+encodeURIComponent(uid);
 return pfBusy=(async function(){try{var d=await getDoc(path),at=d?ms(val(d,'at')):0,l=Look.get();if(!S||S.uid!==uid||Look.id()!==uid)return;
  /* a look picked before signing in must not wipe the photo already saved in the account */
  if(l.g){if(d&&!l.photo&&val(d,'photo'))Look.set({photo:val(d,'photo'),g:0});else Look.set({g:0});l=Look.get()}
  if(at>l.at)Look.remote({theme:val(d,'theme'),pic:val(d,'pic'),behind:val(d,'behind'),photo:val(d,'photo'),at:at});
  else if(l.at>at)await fs(path,body('PATCH',{fields:{theme:str(Look.wire()),pic:str(l.pic),behind:bool(l.behind),photo:str(l.photo),at:time(l.at)}}))}catch(e){}finally{pfBusy=null}})()}
Look.onchange(function(){clearTimeout(pfT);pfT=setTimeout(profile,1200)});

/* ---------- fingerprint or face lock: the phone checks the finger, the password always works too ---------- */
var LK=function(){return 'q4lk_'+(S&&S.uid||'')},getJ=function(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}},lock=function(){return S?getJ(LK()):null},setLock=function(o){try{o?localStorage.setItem(LK(),JSON.stringify(o)):localStorage.removeItem(LK())}catch(e){}};
var hex=function(a){return Array.from(new Uint8Array(a)).map(function(x){return('0'+x.toString(16)).slice(-2)}).join('')},rnd=function(n){var a=new Uint8Array(n);crypto.getRandomValues(a);return a};
async function hash(p,salt){var k=await crypto.subtle.importKey('raw',new TextEncoder().encode(p),'PBKDF2',false,['deriveBits']);return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:unb64(salt),iterations:210000},k,256))}
var b64=function(a){return btoa(String.fromCharCode.apply(null,new Uint8Array(a)))};
var bioWait=null;(window.Q4X=window.Q4X||{}).auth=function(ok){var w=bioWait;bioWait=null;if(w)w(ok===1)};
var APPLE=!window.Q400App&&(/iPad|iPhone|iPod/.test(navigator.userAgent)||/Mac/.test(navigator.platform||'')),BN=APPLE?'Face ID or Touch ID':'fingerprint',framed=function(){try{return window.top!==window}catch(e){return true}};
/* Why the sensor cannot be used here, in words the pilot can act on. */
function why(){if(window.Q400App)return window.Q400X?'No fingerprint is saved on this phone. Add one in the phone Settings, then open the app again.':'The fingerprint part did not start. Close the app fully, then open it again.';
 if(!isSecureContext||framed()||!location.hostname||/^[\d.]+$|:/.test(location.hostname))return (APPLE?'Face ID and Touch ID':'Fingerprint')+' cannot work in an opened file. '+(APPLE?'Apple allows':'Browsers allow')+' it only on a website. Open the website version of the app, or use your password here.';
 return (APPLE?'Face ID or Touch ID':'A fingerprint')+' is not set up on this device, or this browser does not allow it.'}
/* Signing out with the sensor switched on keeps the sign-in behind the sensor, so one touch signs the same person in again. */
var FSK=function(u){return 'q4fs_'+u},kept=function(){var l=Look.last();return l&&getJ('q4lk_'+l.uid)?getJ(FSK(l.uid)):null};
function signOut(){if(S&&S.rt&&!S.tmp&&lock()){try{localStorage.setItem(FSK(S.uid),JSON.stringify({rt:S.rt,uid:S.uid,email:S.email,name:S.name}))}catch(e){}}locked=false;lockPw=false;S=null;save()}
async function fpSignIn(){var f=kept();if(!f||busy||askBusy())return;var me=++seq;follow();var g=getJ('q4lk_'+f.uid),ok=await bioAsk(false,g&&g.cred);if(me!==seq)return;if(!ok)return say(bad());fails=0;say('');
 setBusy(true);S={rt:f.rt,uid:f.uid,email:f.email,name:f.name};
 try{await token(true);await sync();try{localStorage.removeItem(FSK(f.uid))}catch(e){}note='';mode='in';picker=false}
 catch(x){S=null;save();if(DEAD.test(x.code)){try{localStorage.removeItem(FSK(f.uid))}catch(e){}note='Please sign in once with your password again.'}else note=human(x);noteOk=false}busy=false;gate()}
/* Offered once, right after a password sign-in. The password is kept only in memory until the answer. */
function offer(pass,force,again){var u=S&&S.uid;if(!u||!bio||(lock()&&!again)||(!force&&getJ('q4fpno_'+u))||$('q4fpq'))return;var d=document.createElement('div');d.id='q4fpq';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label','Quick sign-in');
 d.innerHTML='<div><i>'+ic('fp',44)+'</i><h2>'+(again?'Set up '+(APPLE?BN:'your fingerprint')+' again?':'Use '+(APPLE?BN:'your fingerprint')+' next time?')+'</h2><p>One touch opens the app. Your password always works too.</p><p class="ms" role="status"></p><button type="button" class="btn pri" data-q="1">Turn on</button><button type="button" class="btn" data-q="0">Not now</button></div>';document.body.appendChild(d);
 d.onclick=async function(e){var b=e.target.closest('[data-q]');if(!b)return;if(b.dataset.q==='0'){if(!again)try{localStorage.setItem('q4fpno_'+u,'1')}catch(x){}pass='';d.remove();return}
  b.disabled=true;var ok=await lockOn(pass);b.disabled=false;if(!ok){d.querySelector('.ms').textContent=askWhy==='quick'?'It did not open. Tap Turn on once more.':'That did not work. Try again.';return}pass='';d.remove();toast((APPLE?BN:'Fingerprint')+' is on.')}}
async function bioCan(){try{if(window.Q400App)return !!window.Q400X&&window.Q400X.can()==='bio';
 return !!(isSecureContext&&!framed()&&!/^[\d.]+$|:/.test(location.hostname)&&location.hostname&&window.PublicKeyCredential&&await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable())}catch(e){return false}}
/* The sensor is asked one question at a time. A second question would cancel the first one and look like a wrong finger. */
var askAt=0,asked=null,askWhy='',fails=0;
var askBusy=function(){return !!asked&&Date.now()-askAt<5000};
var bad=function(){fails++;var n=APPLE?BN:'The fingerprint';
 return askWhy==='quick'?'Not recognised. '+n+' did not open. Tap once more, or use your password.':askWhy==='gone'?'Not recognised. '+n+' for this app is no longer on this device. Use your password once and turn it on again.':askWhy&&askWhy!=='NotAllowedError'?'Not recognised ('+askWhy+'). Use your password this time.':'Not recognised. Try again, or use your password.'};
var follow=function(){say(window.Q400App?'':'Follow the '+BN+' message…',true)};
/* Resolves to false, or to the saved lock details. */
async function bioAsk(first,cred){askWhy='';if(asked&&asked.abort)try{asked.abort()}catch(e){}var me=asked=window.AbortController?new AbortController():{},t0=askAt=Date.now();
 try{return await bioRun(first,cred,me.signal)}catch(e){askWhy=e&&e.name||'Error';if(askWhy==='NotAllowedError'&&Date.now()-t0<250)askWhy='quick';if(askWhy==='InvalidStateError')askWhy='gone';return false}finally{if(asked===me)asked=null}}
async function bioRun(first,cred,signal){if(window.Q400App){if(bioWait)bioWait(false);return await new Promise(function(r){bioWait=r;try{window.Q400X.auth('Q400 Systems Pro')}catch(e){bioWait=null;r(false)}})?{}:false}
 if(first){var c=await navigator.credentials.create({signal:signal,publicKey:{challenge:rnd(32),rp:{name:'Q400 Systems Pro'},user:{id:rnd(16),name:S.email,displayName:S.name||S.email},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required',residentKey:'discouraged',requireResidentKey:false},timeout:120000}});return c?{cred:b64(c.rawId)}:false}
  var id=cred||(lock()||{}).cred;if(!id){askWhy='gone';return false}
  var g=await navigator.credentials.get({signal:signal,publicKey:{challenge:rnd(32),allowCredentials:[{type:'public-key',id:unb64(id),transports:['internal']}],userVerification:'required',timeout:120000}});if(!g)return false;
  if(new Uint8Array(g.response.authenticatorData)[32]&4)return{};askWhy='not verified';return false}
async function lockOn(pass){var r=await bioAsk(true);if(!r||!S)return false;var salt=b64(rnd(16));setLock({salt:salt,hash:await hash(pass,salt),cred:r.cred||''});return true}
var seq=0;
async function touch(){if(busy||askBusy())return;var me=++seq;follow();var ok=await bioAsk(false);if(me!==seq||!locked)return;if(ok){fails=0;unlock()}else say(bad())}
function unlock(){if(!locked)return;locked=false;lockPw=false;note='';gate();check()}
var toast=function(t){var n=0,i=setInterval(function(){if(window.Q4&&window.Q4.toast){clearInterval(i);window.Q4.toast(t)}else if(++n>60)clearInterval(i)},250)};

async function getKey(){keyErr='';if(S.k&&S.kid===KEYID)return;
 try{var d=await getDoc('/'+CONF+'/key'),k=val(d,'k');if(!S)return;if(!d)keyErr='NO_KEY';else if(await keyOk(k)){S.k=k;S.kid=KEYID;save()}else keyErr='KEY_OTHER'}catch(e){keyErr=e.status===403?'RULES':e.code}}
async function waiting(){try{var r=await fs(':runQuery',body('POST',{structuredQuery:{from:[{collectionId:COL}],where:{fieldFilter:{field:{fieldPath:'status'},op:'EQUAL',value:str('pending')}},select:{fields:[{fieldPath:'email'}]},limit:100}}));if(S){S.wait=r.filter(function(x){return x.document}).length;save()}}catch(e){}}
var DEAD=/^(USER_DISABLED|USER_NOT_FOUND|TOKEN_EXPIRED|INVALID_REFRESH_TOKEN|INVALID_GRANT)$/;
/* No connection never locks anyone out; losing access does. */
function check(){if(!S)return Promise.resolve();if(checking)return checking;
 checking=(async function(){var was=state(),ke=keyErr;
  try{await sync()}catch(e){if(S&&DEAD.test(e.code)){if(e.code==='USER_DISABLED'||e.code==='USER_NOT_FOUND'){S.status='revoked';delete S.k;save()}else{S=null;save();note='Please sign in again.';noteOk=false}}else if(was==='key')keyErr=e.status===403?'RULES':e.code}
  if(state()!==was||keyErr!==ke)gate()})().finally(function(){checking=null});return checking}

/* ---------- sign-in and waiting screens ---------- */
var RULES='Firebase refused the request. The newest Firestore rules may not be published yet.';
var BAD='Email or password is not correct.',OFF='Email sign-in is not switched on in Firebase yet.';
var MSG={NETWORK:'No connection. Check the internet and try again.',EMAIL_EXISTS:'An account with this email already exists. Sign in instead.',INVALID_LOGIN_CREDENTIALS:BAD,INVALID_PASSWORD:BAD,EMAIL_NOT_FOUND:BAD,INVALID_EMAIL:'Enter a valid email address.',WEAK_PASSWORD:'Use at least 6 characters for the password.',MISSING_PASSWORD:'Enter your password.',PASSWORD_DOES_NOT_MEET_REQUIREMENTS:'Choose a stronger password.',USER_DISABLED:'This account has been turned off by the admin.',TOO_MANY_ATTEMPTS_TRY_LATER:'Too many attempts. Wait a few minutes and try again.',OPERATION_NOT_ALLOWED:OFF,CONFIGURATION_NOT_FOUND:OFF,API:'The Firebase API key was not accepted.',RULES:RULES,NO_KEY:'The admin has not finished setting up the app yet.',KEY_OTHER:'This version of the app does not match the content key. Ask the admin for the newest version.'};
var human=function(e){if(MSG[e.code])return MSG[e.code];if(e.status===403)return RULES;return 'Something went wrong ('+(e.code||'unknown')+'). Try again.'};
var line=function(){return '<p class="q4g-n'+(noteOk?' ok':'')+'" role="status">'+esc(note)+'</p>'};
var btn=function(a,t,go){return '<button type="button" class="'+(go?'q4g-go':'q4g-l')+'" data-g="'+a+'">'+t+'</button>'};
var date=function(t){return new Date(t).toLocaleDateString([], {day:'numeric',month:'long',year:'numeric'})};
var IC={mail:'<circle cx="12" cy="8" r="4"/><path d="M4.500 20c1-4 4-6 7.500-6s6.500 2 7.500 6"/>',lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',eye:'<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>',off:'<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><path d="M4 20L20 4"/>',fp:'<path d="M6.500 5.200A9 9 0 0121 12v1.500M3.500 9A9 9 0 003 12v2.500M12 7a5 5 0 015 5c0 3.500-.4 5.600-1.200 8M7.200 10.600A5 5 0 007 12c0 3-.5 4.700-1.400 6.400M12 11.500c0 4-.6 6.800-2 9.500"/>',cam:'<path d="M8.500 6.500L10 4h4l1.500 2.500h4A1.500 1.500 0 0121 8v10.500a1.500 1.500 0 01-1.500 1.500h-15A1.500 1.500 0 013 18.500V8a1.500 1.500 0 011.500-1.500z"/><circle cx="12" cy="12.800" r="3.500"/>',plane:'<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>'};
var ic=function(k,n){return '<svg width="'+(n||20)+'" height="'+(n||20)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+IC[k]+'</svg>'};
var mailBox=function(){return '<span class="q4f">'+ic('mail')+'<input id="g-mail" type="email" inputmode="email" aria-label="Email" placeholder="Email" autocomplete="email" autocapitalize="none" spellcheck="false"></span>'};
var passBox=function(n){return '<span class="q4f q4g-pw">'+ic('lock')+'<input id="g-pass" type="password" aria-label="Password" placeholder="Password" autocomplete="'+(n?'new-password':'current-password')+'"><button type="button" data-g="show" aria-label="Show password">'+ic('eye')+'</button></span>'};
function page(st){var m=mode;
 if(st==='lock')return '<h1>Welcome back'+(S.name?', '+esc(S.name.split(' ')[0]):'')+'</h1><p class="sub">'+esc(S.email)+'</p>'+(lockPw?'<form novalidate data-f="unlock">'+passBox()+line()+'<button class="q4g-go" type="submit">Unlock</button></form>'+(bio?btn('usefp','Use '+BN):''):'<button type="button" class="q4fp" data-g="touch"><i>'+ic('fp',46)+'</i>'+(APPLE?'Tap to use '+BN:'Touch to use your fingerprint')+'</button>'+line()+btn('usepw','Use password'))+btn('out','Sign in with another account');
 if(st==='old')return '<h1>This browser cannot open the app</h1><p>Use Safari on iOS 16.4 or later, or an up-to-date Chrome, and open the app from an https address.</p>';
 if(st==='revoked')return '<h1>Access removed</h1><p>The admin has removed access for <b>'+esc(S.email)+'</b>. If you think this is a mistake, contact Samson T.</p>'+line()+btn('again','Check again',1)+btn('out','Sign in with another account');
 if(st==='ended')return '<h1>Access ended</h1><p>Access for <b>'+esc(S.email)+'</b> ended on '+esc(date(S.until))+'. Contact Samson T to extend it, then connect to the internet and check again.</p>'+line()+btn('again','Check again',1)+btn('out','Sign in with another account');
 if(st==='pending')return '<h1>Waiting for approval</h1><p>Your account is ready, <b>'+esc(S.name||S.email)+'</b>. The admin needs to approve it before the app opens.</p><p>Signed in as <b>'+esc(S.email)+'</b>.</p>'+(S.verified?'<p>Your email is confirmed. This screen opens by itself after approval.</p>':'<p>Please also confirm your email with the link sent to <b>'+esc(S.email)+'</b>. Check spam too.</p>')+line()+btn('again','Check again',1)+(S.verified?'':btn('mail','Send the email again'))+btn('out','Sign in with another account');
 if(st==='key'){if(S.role==='owner'&&(keyErr==='NO_KEY'||keyErr==='KEY_OTHER'))return '<h1>Unlock the manuals</h1><p>Paste the content key you received with this version. You do this once; members get it automatically when you approve them.</p><form novalidate data-f="key"><label>Content key<input id="g-key" autocomplete="off" autocapitalize="none" spellcheck="false"></label>'+line()+'<button class="q4g-go" type="submit">Unlock</button></form>'+btn('out','Sign in with another account');
  return '<h1>'+(keyErr?'Not ready yet':'Opening your manuals')+'</h1><p>'+esc(keyErr?MSG[keyErr]||'Something went wrong ('+keyErr+').':'Checking your access. This needs the internet the first time.')+'</p>'+(keyErr==='NO_KEY'||keyErr==='RULES'?'<p>Signed in as <b>'+esc(S.email)+'</b>. Email '+(S.verified?'confirmed':'<b>not confirmed</b>')+'.</p><p><b>Are you the owner?</b> '+(S.verified?'The email in your Firestore rules must be exactly the one shown here, in lower case.':'Confirm your email with the link, or put your User UID in the Firestore rules. Then tap Try again.')+'</p>':'')+line()+(keyErr==='NO_KEY'&&!S.verified?btn('mail','Send me the confirmation link'):'')+btn('again','Try again',1)+btn('out','Sign in with another account')}
 var l=Look.last();
 return '<h1>'+(m==='up'?'Create your account':m==='reset'?'Reset your password':l?'Welcome back':'Welcome')+'</h1><p class="sub">Q400 Systems Pro · Developed by Samson T</p><form novalidate data-f="'+m+'">'+
 (m==='up'?'<span class="q4f">'+ic('mail')+'<input id="g-name" aria-label="Full name" placeholder="Full name" autocomplete="name" maxlength="80"></span>':'')+mailBox()+(m!=='reset'?passBox(m==='up'):'')+
 (m==='in'?'<div class="q4rm"><label><input type="checkbox" id="g-rem"'+(remember?' checked':'')+'>Remember me</label>'+btn('reset','Forgot password?')+'</div>':'')+
 line()+'<button class="q4g-go" type="submit">'+(m==='up'?'Create account':m==='reset'?'Send reset email':'Sign in')+'</button></form>'+
 (m==='in'?'<button type="button" class="q4fr" data-g="fp"><i>'+ic('fp',24)+'</i>Sign in with '+BN+'</button>'+'<p class="q4new">New pilot? <button type="button" data-g="up">Create account</button></p>':btn('in','Back to sign in'))}
function relock(){try{sessionStorage.setItem('q4note',note)}catch(e){}location.reload()}
var CAN=!!(window.crypto&&crypto.subtle&&window.DecompressionStream);
var help=function(){return HELP.wa||HELP.tg?'<p class="q4hp">'+(HELP.wa?'<a href="'+esc(HELP.wa)+'" target="_blank" rel="noopener">WhatsApp help</a>':'')+(HELP.tg?'<a href="'+esc(HELP.tg)+'" target="_blank" rel="noopener">Telegram help</a>':'')+'</p>':''};
function gate(){var g=$('q4gate'),st=state();if(!CAN)st='old';if(st==='open'&&locked)st='lock';
 if(st==='open'){root.classList.remove('q4lock');if(!opened){opened=true;crypto.subtle.importKey('raw',unb64(S.k),'AES-GCM',false,['decrypt']).then(giveKey)}
   if(g){g.remove();setTimeout(function(){window.dispatchEvent(new Event('resize'));window.dispatchEvent(new Event('hashchange'))},30)}banner();return}
 if(opened&&st!=='lock')return relock(); /* clears the opened manuals from memory */
 root.classList.add('q4lock');if(!document.body)return;
 if(!g){g=document.createElement('div');g.id='q4gate';document.body.appendChild(g);g.addEventListener('submit',submit);g.addEventListener('click',click);g.addEventListener('change',function(e){if(e.target.id==='g-rem')remember=e.target.checked})}
 var keep={};['g-name','g-mail','g-pass'].forEach(function(i){var x=$(i);if(x&&(i!=='g-pass'||g._st===st+mode))keep[i]=x.value});g._st=st+mode;
 var l=Look.last(),k=Look.get(),who=st!=='in'||(mode==='in'&&l)||k.photo;
 g.innerHTML='<img class="q4gbg" alt="" src="'+Look.src(Look.key())+'"><div class="q4g"><div class="q4card">'+(who&&st!=='old'?'<button type="button" class="q4bd" data-lk="photo" aria-label="Change photo">'+Look.av(k.photo,S?S.name||S.email:l&&l.name,'big')+'<i>'+ic('cam',16)+'</i></button>':st==='old'?'<span class="q4ic">'+ic('plane',28)+'</span>':'<button type="button" class="q4bd" data-lk="photo" aria-label="Add your photo"><span class="q4ic">'+ic('plane',34)+'</span><i>'+ic('cam',16)+'</i></button>')+page(st)+'</div>'+help()+
 '<button type="button" class="q4cp" aria-expanded="'+picker+'" data-g="pics"><img alt="" src="'+Look.src(Look.key(),1)+'">Change picture</button><div id="q4gp">'+(picker?Look.pics():'')+'</div><p class="q4g-c">© 2026 Samson T. Do not share this app without permission.<br>Training and reference, not for dispatch.</p></div>';
 if(st==='in'&&!('g-mail' in keep)&&l&&mode==='in')keep['g-mail']=l.email;
 Object.keys(keep).forEach(function(i){var x=$(i);if(x)x.value=keep[i]})}
function say(t,ok){note=t||'';noteOk=!!ok;var n=document.querySelector('#q4gate .q4g-n');if(n){n.textContent=note;n.classList.toggle('ok',noteOk)}}
function setBusy(b){busy=b;var x=document.querySelector('#q4gate .q4g-go');if(x&&b){x.disabled=true;x.textContent='Please wait…'}}
var verifyMail=function(id){return post('sendOobCode',{requestType:'VERIFY_EMAIL',idToken:id})};
async function submit(e){e.preventDefault();if(busy)return;var f=e.target.dataset.f,v=function(i){var x=$(i);return x?x.value:''};
 if(f==='key'){var k=v('g-key').replace(/\s/g,'');if(!await keyOk(k))return say('That is not the content key for this version.');setBusy(true);
  try{await commit('/'+CONF+'/key',{k:str(k)},'Set the content key','','',true);S.k=k;S.kid=KEYID;save();note=''}catch(x){note=human(x);noteOk=false}busy=false;return gate()}
 if(f==='unlock'){var pw=v('g-pass'),lk=lock();if(!pw)return say(MSG.MISSING_PASSWORD);setBusy(true);var good=false,why='';
  try{var u=await post('signInWithPassword',{email:S.email,password:pw,returnSecureToken:true});take(u.idToken,u.refreshToken,u.expiresIn);good=true;var sl=b64(rnd(16));if(lk)setLock({salt:sl,hash:await hash(pw,sl),cred:lk.cred})}
  catch(x){if(x.code==='NETWORK'&&lk){good=await hash(pw,lk.salt)===lk.hash;why=good?'':'Password is not correct.'}else why=x.code==='NETWORK'?MSG.NETWORK:BAD===human(x)?'Password is not correct.':human(x)}
  busy=false;if(good){var redo=fails>0&&!window.Q400App&&why==='';fails=0;unlock();if(redo)offer(pw,true,true);return}note=why;noteOk=false;return gate()}
 var mail=v('g-mail').trim(),pass=v('g-pass'),name=v('g-name').trim();
 if(mode==='up'&&!name)return say('Enter your full name.');
 if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail))return say(MSG.INVALID_EMAIL);
 if(mode!=='reset'&&!pass)return say(MSG.MISSING_PASSWORD);if(mode==='up'&&pass.length<6)return say(MSG.WEAK_PASSWORD);
 say('');setBusy(true);
 try{
  if(mode==='reset'){await post('sendOobCode',{requestType:'PASSWORD_RESET',email:mail}).catch(function(x){if(x.code!=='EMAIL_NOT_FOUND')throw x});mode='in';busy=false;note='If that email has an account, a reset link is on its way. Check spam too.';noteOk=true;return gate()}
  var r=await post(mode==='up'?'signUp':'signInWithPassword',{email:mail,password:pass,returnSecureToken:true});
  S={name:mode==='up'?name:'',tmp:mode==='in'&&!remember&&!wantBio};take(r.idToken,r.refreshToken,r.expiresIn);if(mode==='up')verifyMail(r.idToken).catch(function(){});
  await sync();var lk=lock();
  if(lk){var sl=b64(rnd(16));setLock({salt:sl,hash:await hash(pass,sl),cred:lk.cred})}
  else if(wantBio&&state()==='open'&&window.Q400App){if(await lockOn(pass))toast('Fingerprint is on. Next time, just touch the sensor.')}
  var ask=!lock()&&state()==='open'&&mode==='in'&&(!S.tmp||wantBio),frc=wantBio;if(ask)offer(pass,frc);wantBio=false;picker=false;busy=false;note='';mode='in';gate()}
 catch(x){busy=false;if(S&&!S.status){S=null;save();mode='in'}note=human(x);noteOk=false;gate()}}
async function click(e){var d=e.target.closest('[data-g]'),q=d&&d.dataset.g;if(q==='touch')return touch();if(q==='fp'&&bio&&!busy&&kept())return fpSignIn();
 if(await Look.click(e,say,function(a){if(a==='photo')return gate();var x=$('q4gp');if(x&&picker)x.innerHTML=Look.pics();var t=document.querySelector('.q4cp img');if(t)t.src=Look.src(Look.key(),1)}))return;var b=e.target.closest('[data-g]');if(!b)return;var a=b.dataset.g;
 if(a==='show'){var p=$('g-pass'),h=p.type==='password';p.type=h?'text':'password';b.innerHTML=ic(h?'off':'eye');b.setAttribute('aria-label',h?'Hide password':'Show password');return}
 if(busy)return;
 if(a==='pics'){picker=!picker;b.setAttribute('aria-expanded',picker);$('q4gp').innerHTML=picker?Look.pics():'';if(picker)$('q4gp').scrollIntoView({block:'nearest',behavior:'smooth'});return}
 if(a==='touch')return touch();if(a==='usepw'||a==='usefp'){lockPw=a==='usepw';note='';gate();if(lockPw)$('g-pass').focus();return}
 if(a==='fp'){if(!bio)return say(why());if(kept())return fpSignIn();wantBio=true;remember=true;$('g-rem').checked=true;say('Now sign in once with your password. Then '+(APPLE?'use '+BN+'.':'touch the sensor.'),true);$($('g-mail').value?'g-pass':'g-mail').focus();return}
 if(a==='out'){signOut();mode='in';note='';keyErr='';return gate()}
 if(a==='mail'){try{await verifyMail(await token());say('Email sent to '+S.email+'.',true)}catch(x){say(human(x))}return}
 if(a==='again'){setBusy(true);say('');var o=null;try{await token(true);await sync()}catch(x){o=x}busy=false;var st=state();note=o?human(o):st==='revoked'?'Access is still removed.':st==='pending'?'Not approved yet.':st==='ended'?'The end date has not been extended.':'';noteOk=false;return gate()}
 mode=a;note='';gate()}

/* ---------- home banner: admin message, people waiting ---------- */
function banner(){var h=document.querySelector('#v-home .wrap');if(!h||!S)return;var b=$('q4ban');if(!b){b=document.createElement('div');b.id='q4ban';h.prepend(b)}
 var seen='';try{seen=localStorage.getItem('q4p_seen')||''}catch(e){}
 b.innerHTML=(S.admin&&S.wait?'<div class="q4b wait"><span><b>'+S.wait+(S.wait===1?' person is':' people are')+' waiting for approval</b></span><button class="btn sm pri" data-acc="admin">Review</button></div>':'')+(S.notice&&S.notice!==seen?'<div class="q4b"><span><b>Message from the admin</b>'+esc(S.notice)+'</span><button class="btn sm" data-acc="seen">Dismiss</button></div>':'')}

/* ---------- account block in the menu ---------- */
function account(){if(!S)return '';
 return '<h3>Profile</h3><div class="q4acc"><button type="button" class="q4me" data-acc="profile" data-close aria-label="Open your profile">'+Look.av(Look.get().photo,S.name||S.email,'big')+'</button><div class="q4mt"><b>'+esc(S.name||S.email)+'</b><span>'+esc(S.email)+(S.role==='owner'?' · Owner':S.admin?' · Admin':'')+(S.until?' · Access until '+esc(date(S.until)):'')+'</span></div><div class="row"><button class="btn sm pri" data-acc="profile" data-close>'+(Look.get().photo?'Profile and look':'Add photo and look')+'</button>'+(lock()?'<button class="btn sm" data-acc="lock" data-close>Lock now</button>':'')+(S.admin?'<button class="btn sm" data-acc="admin" data-close>Open admin'+(S.wait?' ('+S.wait+' waiting)':'')+'</button>':'')+'<button class="btn sm" data-acc="out">Sign out</button></div>'+
 (S.verified?'':'<p>Your email is not confirmed yet. Admins need this before they can manage users.</p><div class="row"><button class="btn sm" data-acc="verify">Send me the link</button><button class="btn sm" data-acc="verified">I have confirmed it</button></div>')+'<p id="q4accmsg" role="status"></p></div>'}
document.addEventListener('click',async function(e){var b=e.target.closest&&e.target.closest('[data-acc]');if(!b||!S)return;var a=b.dataset.acc,m=function(t){var x=$('q4accmsg');if(x)x.textContent=t};
 if(a==='admin')return admin();if(a==='profile')return pro();if(a==='lock'){locked=true;lockPw=false;note='';return gate()}
 if(a==='seen'){try{localStorage.setItem('q4p_seen',S.notice)}catch(x){}return banner()}
 if(a==='out'){if(b.dataset.sure){signOut();note='You are signed out.';gate()}else{b.dataset.sure=1;b.textContent='Tap again to sign out';m('You will need the internet to sign in again.')}return}
 if(a==='verify'){try{await verifyMail(await token());m('Link sent to '+S.email+'. Check spam too.')}catch(x){m(human(x))}return}
 if(a==='verified'){try{await token(true);if(!S.verified)return m('Not confirmed yet. Open the link in the email first.');await sync();m(S.admin?'Confirmed. Close and reopen this menu to open the admin screen.':'Your email is confirmed.')}catch(x){m(human(x))}}});

/* ---------- profile and look ---------- */
var pwAsk=false,pMsg='',pOk=true;
function pro(){if($('q4pro'))return;var x=document.createElement('div');x.id='q4pro';x.className='q4full';x.setAttribute('role','dialog');x.setAttribute('aria-modal','true');x.setAttribute('aria-label','Profile and look');document.body.appendChild(x);pwAsk=false;pMsg='';
 try{history.pushState({q4pro:1},'')}catch(e){}x.addEventListener('click',pclick);x.addEventListener('submit',function(e){e.preventDefault();fpOn()});pdraw();bioCan().then(function(b){if(b!==bio){bio=b;pdraw()}})}
function closePro(){var x=$('q4pro');if(x)x.remove()}
window.addEventListener('popstate',function(){closePro()});
function psay(t,ok){pMsg=t||'';pOk=!!ok;var n=$('q4pn');if(n){n.textContent=pMsg;n.className=pOk?'':'bad'}}
function pdraw(){var x=$('q4pro');if(!x||!S)return;var k=Look.get(),t=x.scrollTop,lk=lock();
 x.innerHTML='<div class="q4a"><header><button class="btn" data-p="back">‹ Back</button><div><h2>Profile and look</h2></div></header><div class="q4ph"><button type="button" data-lk="photo" aria-label="'+(k.photo?'Change photo':'Add photo')+'">'+Look.av(k.photo,S.name||S.email,'huge')+'</button><b>'+esc(S.name||S.email)+'</b><span>'+esc(S.email)+'</span><div class="row"><button class="btn sm pri" data-lk="photo">'+(k.photo?'Change photo':'Add photo')+'</button>'+(k.photo?'<button class="btn sm" data-lk="nophoto">Remove</button>':'')+'</div></div><p id="q4pn" role="status"></p>'+
 '<h3>Theme</h3>'+Look.themes()+Look.slider()+'<h3>Icons</h3>'+Look.icons()+'<h3>Picture</h3>'+Look.pics()+
 ('<h3>'+(APPLE?BN:'Fingerprint')+'</h3><label class="q4sw"><input type="checkbox" data-p="fp"'+(lk?' checked':'')+'><span><b>Sign in with '+(APPLE?BN:'your fingerprint')+'</b>Opens the app at the start, after 5 minutes away, and after you sign out. Your password always works too.</span></label>'+(pwAsk?'<form class="q4se" novalidate><input id="q4pp" type="password" autocomplete="current-password" placeholder="Your password" aria-label="Your password"><button class="btn pri" type="submit">Continue</button></form>':''))+
 '<h3>Account</h3><div class="row"><button class="btn" data-p="reset">Change password by email</button><button class="btn" data-p="out">Sign out</button></div></div>';x.scrollTop=t;psay(pMsg,pOk)}
async function pclick(e){if(await Look.click(e,psay,function(a){if(a==='photo'||a==='nophoto')psay(a==='photo'?'Photo saved.':'Photo removed.',true);pdraw()}))return;var b=e.target.closest('[data-p]');if(!b||!S)return;var a=b.dataset.p;
 if(a==='back'){closePro();if(history.state&&history.state.q4pro)history.back();return}
 if(a==='fp'){if(!lock()&&!bio){psay(why());return pdraw()}if(lock()){setLock(null);try{localStorage.removeItem(FSK(S.uid))}catch(x){}pwAsk=false;psay((APPLE?BN:'Fingerprint')+' is off.',true)}else{pwAsk=!pwAsk;psay(pwAsk?'Enter your password once, then touch the sensor.':'',true)}pdraw();if(pwAsk)$('q4pp').focus();return}
 if(a==='reset'){b.disabled=true;try{await post('sendOobCode',{requestType:'PASSWORD_RESET',email:S.email});psay('Link sent to '+S.email+'. Check spam too.',true)}catch(x){psay(human(x))}b.disabled=false;return}
 if(a==='out'){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Tap again to sign out';return}signOut();note='You are signed out.';gate()}}
var okPw='',okAt=0;
async function fpOn(){var i=$('q4pp'),p=i&&i.value;if(!p)return psay(MSG.MISSING_PASSWORD);if(askBusy())return;
 if(p!==okPw||Date.now()-okAt>120000){psay('Checking…',true);try{var r=await post('signInWithPassword',{email:S.email,password:p,returnSecureToken:true});take(r.idToken,r.refreshToken,r.expiresIn)}catch(x){return psay(human(x)===BAD?'Password is not correct.':human(x))}okPw=p;okAt=Date.now()}
 psay(APPLE?'Follow the '+BN+' message.':'Touch the sensor now.',true);var ok=await lockOn(p);if(ok&&S.tmp){delete S.tmp;save()}if(!ok){psay('Tap Continue once more, then follow the '+(APPLE?BN:'fingerprint')+' message.');return}okPw='';fails=0;pwAsk=false;psay((APPLE?BN:'Fingerprint')+' is on.',true);pdraw()}

/* ---------- admin ---------- */
var A={tab:'users',q:'',f:'all',sel:null,M:[],L:[],msg:'',ok:true,busy:false};
function closeAdmin(){var x=$('q4adm');if(x)x.remove();banner()}
function admin(){if(!S.admin)return;if($('q4adm'))return;var x=document.createElement('div');x.id='q4adm';x.setAttribute('role','dialog');x.setAttribute('aria-modal','true');x.setAttribute('aria-label','Admin');document.body.appendChild(x);
 Object.assign(A,{tab:'users',q:'',f:S.wait?'pending':'all',sel:null,msg:''});try{history.pushState({q4adm:1},'')}catch(e){}
 x.addEventListener('click',aclick);x.addEventListener('input',function(e){if(e.target.id==='q4aq'){A.q=e.target.value.toLowerCase();rows()}});draw();pull()}
window.addEventListener('popstate',function(){if(!$('q4adm'))return;if(A.sel){A.sel=null;try{history.pushState({q4adm:1},'')}catch(e){}draw()}else closeAdmin()});
async function pages(path){var out=[],pt='',j;do{j=await fs(path+(pt?'&pageToken='+encodeURIComponent(pt):''));out=out.concat(j.documents||[]);pt=j.nextPageToken||''}while(pt);return out}
async function pull(){A.busy=true;A.msg='Loading…';A.ok=true;head();
 try{var r=await Promise.all([pages('/'+COL+'?pageSize=300'),fs('/'+LOG+'?pageSize=150&orderBy='+encodeURIComponent('at desc')),getDoc('/'+CONF+'/app'),pages('/'+PROF+'?pageSize=100&mask.fieldPaths=photo').catch(function(){return[]})]);if(!S)return;var ph={};r[3].forEach(function(d){ph[d.name.split('/').pop()]=val(d,'photo')});
  A.M=r[0].map(function(d){var u=d.name.split('/').pop();return{uid:u,photo:Look.ok(ph[u]||'')?ph[u]:'',email:val(d,'email'),name:val(d,'name'),status:val(d,'status'),role:val(d,'role')||'member',until:ms(val(d,'until')),seen:ms(val(d,'lastSeen')),made:ms(val(d,'createdAt')),plat:val(d,'platform'),ver:val(d,'version'),ver2:val(d,'verified')===true}}).sort(function(a,b){return (b.status==='pending')-(a.status==='pending')||b.seen-a.seen});
  A.L=(r[1].documents||[]).map(function(d){return{at:ms(val(d,'at')),by:val(d,'by'),action:val(d,'action'),target:val(d,'target'),detail:val(d,'detail')}});
  S.notice=r[2]?val(r[2],'notice'):'';S.approval=!r[2]||val(r[2],'approval')!==false;count();A.msg=''}
 catch(e){A.msg=human(e);A.ok=false}A.busy=false;draw()}
function count(){S.wait=A.M.filter(function(m){return m.status==='pending'}).length;save()}
var kind=function(m){return m.status==='active'&&m.until&&m.until<=Date.now()?'ended':m.status};
var KIND={active:'active',pending:'waiting',revoked:'revoked',ended:'ended'};
var ago=function(t){if(!t)return 'never';var n=(Date.now()-t)/6e4;return n<5?'just now':n<60?Math.round(n)+' min ago':n<1440?Math.round(n/60)+' h ago':n<43200?Math.round(n/1440)+(n<2160?' day ago':' days ago'):date(t)};
var full=function(t){return t?new Date(t).toLocaleString([], {day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}):'–'};
var tags=function(m){var k=kind(m);return (m.role!=='member'?'<i class="t-adm">'+esc(m.role)+'</i>':'')+'<i class="t-'+esc(k)+'">'+esc(KIND[k]||k)+'</i>'};
function head(){var n=$('q4an');if(n){n.textContent=A.msg;n.className=A.ok?'':'bad'}}
function draw(){var x=$('q4adm');if(!x||!S)return;var sel=A.sel&&A.M.find(function(m){return m.uid===A.sel});
 x.innerHTML='<div class="q4a"><header><button class="btn" data-a="back">‹ Back</button><div><h2>'+(sel?esc(sel.name||'User'):'Admin')+'</h2><span>'+esc(sel?sel.email:S.email)+'</span></div><button class="btn" data-a="reload" aria-label="Refresh"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M20 11a8 8 0 10-2.300 6.300M20 5v6h-6"/></svg></button></header>'+
 (sel?'':'<nav role="tablist">'+[['users','Users'],['set','App settings'],['log','Activity']].map(function(t){return '<button role="tab" aria-selected="'+(A.tab===t[0])+'" data-a="tab" data-v="'+t[0]+'">'+t[1]+'</button>'}).join('')+'</nav>')+
 '<p id="q4an" role="status"></p><div class="q4a-b">'+(sel?person(sel):A.tab==='users'?users():A.tab==='set'?settings():activity())+'</div></div>';head();if(!sel&&A.tab==='users')rows()}
function users(){var M=A.M,n=function(k){return M.filter(function(m){return kind(m)===k}).length},w=M.filter(function(m){return Date.now()-m.seen<6048e5}).length;
 return '<div class="q4st">'+[[M.length,'users'],[n('active'),'active'],[n('pending'),'waiting'],[n('revoked'),'revoked'],[w,'online this week']].map(function(s){return '<div><b>'+s[0]+'</b><span>'+s[1]+'</span></div>'}).join('')+'</div><div class="q4se"><input id="q4aq" type="search" placeholder="Search name or email" aria-label="Search users" autocomplete="off" value="'+esc(A.q)+'"><button class="btn" data-a="export">Export</button></div><div class="q4fi">'+[['all','All'],['pending','Waiting'],['active','Active'],['revoked','Revoked'],['admin','Admins'],['ended','Ended']].map(function(f){return '<button class="chip'+(A.f===f[0]?' on':'')+'" aria-pressed="'+(A.f===f[0])+'" data-a="filter" data-v="'+f[0]+'">'+f[1]+'</button>'}).join('')+'</div><div id="q4al"></div>'}
function shown(){return A.M.filter(function(m){return (A.f==='all'||(A.f==='admin'?m.role!=='member':kind(m)===A.f))&&(m.name+' '+m.email).toLowerCase().indexOf(A.q)>=0})}
function rows(){var l=$('q4al');if(!l)return;var r=shown();
 l.innerHTML=r.map(function(m){return '<div class="q4u"><button data-a="open" data-u="'+esc(m.uid)+'">'+Look.av(m.photo,m.name||m.email)+'<span class="in"><b>'+esc(m.name||m.email)+' '+tags(m)+'</b><span>'+esc(m.email)+'</span><span>'+(m.status==='pending'?'Asked '+esc(ago(m.made))+(m.ver2?' · email confirmed':' · email not confirmed'):'Last online '+esc(ago(m.seen))+(m.ver?' · '+esc(m.ver):'')+(m.plat?' · '+esc(m.plat):''))+'</span></span><span class="go" aria-hidden="true">›</span></button>'+(m.status==='pending'?'<div class="row"><button class="btn sm pri" data-a="do" data-v="approve" data-u="'+esc(m.uid)+'">Approve</button><button class="btn sm q4danger" data-a="do" data-v="decline" data-u="'+esc(m.uid)+'">Decline</button></div>':'')+'</div>'}).join('')||(A.busy?'':'<p class="q4em">'+(A.f==='pending'?'Nobody is waiting for approval.':'No users match.')+'</p>')}
function person(m){var k=kind(m),me=m.uid===S.uid,own=S.role==='owner',can=!me&&m.role!=='owner'&&(m.role!=='admin'||own),b=function(v,t,c){return '<button class="btn '+(c||'')+'" data-a="do" data-v="'+v+'" data-u="'+esc(m.uid)+'">'+t+'</button>'};
 var d=m.until?new Date(m.until):null,iso=d?d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2):'';
 return (m.photo?'<div class="q4ph">'+Look.av(m.photo,m.name,'huge')+'</div>':'')+'<div class="q4kv"><div><span>Status</span><b>'+tags(m)+'</b></div><div><span>Email confirmed</span><b>'+(m.ver2?'Yes':'No')+'</b></div><div><span>Joined</span><b>'+esc(full(m.made))+'</b></div><div><span>Last online</span><b>'+esc(full(m.seen))+'</b></div><div><span>Device</span><b>'+esc(m.plat||'–')+'</b></div><div><span>App version</span><b>'+esc(m.ver||'–')+'</b></div><div><span>Access until</span><b>'+(m.until?esc(date(m.until)):'No end date')+'</b></div></div>'+
 (!can?'<p class="q4em">'+(me?'This is your account.':m.role==='owner'?'The owner cannot be changed.':'Only the owner can change another admin.')+'</p>':
 '<h3>Access</h3><div class="row">'+(m.status==='pending'?b('approve','Approve','pri')+b('decline','Decline','q4danger'):m.status==='revoked'?b('restore','Restore access','pri'):b('revoke','Revoke access','q4danger'))+'</div>'+
 (m.role==='member'?'<h3>End date</h3><p>Access stops at the end of this day, even if the phone is offline.</p><div class="q4se"><input id="q4ud" type="date" aria-label="Access end date" value="'+iso+'"><button class="btn" data-a="do" data-v="until" data-u="'+esc(m.uid)+'">Save date</button></div><div class="row q4gap">'+b('m1','1 month','sm')+b('m3','3 months','sm')+b('m12','1 year','sm')+(m.until?b('nolimit','No end date','sm'):'')+'</div>':'')+
 (own&&m.status==='active'?'<h3>Admin</h3><p>'+(m.role==='admin'?'This person can approve, revoke and change settings.':'An admin can approve and revoke people and change settings. They must confirm their email first.')+'</p><div class="row">'+(m.role==='admin'?b('unadmin','Remove as admin','q4danger'):b('mkadmin','Make admin'))+'</div>':''))}
function settings(){return '<h3>New accounts</h3><label class="q4sw"><input type="checkbox" data-a="approval"'+(S.approval?' checked':'')+'><span><b>Approve new accounts first</b>When this is off, anyone who creates an account gets in straight away.</span></label><h3>Message to everyone</h3><p>Shown on the home page the next time each person is online.</p><textarea id="q4nt" rows="4" maxlength="500" aria-label="Message to everyone">'+esc(S.notice||'')+'</textarea><div class="row q4gap"><button class="btn pri" data-a="notice">Save message</button>'+(S.notice?'<button class="btn" data-a="nonotice">Remove message</button>':'')+'</div><h3>Manuals</h3><p>Encrypted. They open only for people with access.</p>'}
function activity(){var L=A.L.concat(A.M.filter(function(m){return m.made}).map(function(m){return{at:m.made,by:m.email,action:'Created an account',target:'',detail:''}})).sort(function(a,b){return b.at-a.at}).slice(0,200);
 return L.map(function(l){return '<div class="q4lg"><b>'+esc(l.action)+(l.target?' · '+esc(l.target):'')+'</b><span>'+(l.detail?esc(l.detail)+' · ':'')+'by '+esc(l.by)+' · '+esc(full(l.at))+'</span></div>'}).join('')||'<p class="q4em">Nothing yet.</p>'}
function done(t,ok){A.msg=t;A.ok=ok!==false;draw()}
function logged(action,target,detail){A.L.unshift({at:Date.now(),by:S.email,action:action,target:target||'',detail:detail||''})}
async function act(m,v,b){var F={},t='',det='',end=function(d){d.setHours(23,59,59,0);return d.getTime()};
 if((v==='revoke'||v==='decline'||v==='unadmin')&&!b.dataset.sure){b.dataset.sure=1;b.textContent=v==='revoke'?'Tap again to revoke':v==='decline'?'Tap again to decline':'Tap again to remove';return}
 var next={};
 if(v==='approve'||v==='restore'){next.status='active';t=v==='approve'?'Approved':'Restored access';if(m.until&&m.until<=Date.now())next.until=0}
 else if(v==='revoke'||v==='decline'){next.status='revoked';t=v==='revoke'?'Revoked access':'Declined';if(m.role==='admin')next.role='member'}
 else if(v==='mkadmin'){next.role='admin';next.until=0;t='Made admin'}else if(v==='unadmin'){next.role='member';t='Removed as admin'}
 else{var u=0;if(v==='until'){var p=($('q4ud').value||'').split('-');if(p.length!==3)return done('Choose a date first.',false);u=end(new Date(+p[0],p[1]-1,+p[2]));if(u<Date.now())return done('Choose today or a later date.',false)}
  else if(v!=='nolimit'){var d=new Date(),n=+v.slice(1),day=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+n);d.setDate(Math.min(day,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()));u=end(d)}
  next.until=u;t=u?'Set end date':'Removed end date';det=u?date(u):''}
 if('status' in next)F.status=str(next.status);if('role' in next)F.role=str(next.role);if('until' in next)F.until=time(next.until);
 b.disabled=true;try{await commit(mpath(m.uid),F,t,m.email,det);Object.assign(m,next);logged(t,m.email,det);count();
  done((m.name||m.email)+': '+({approve:'approved. They can open the app now.',restore:'access restored.',revoke:'access revoked. Their app locks the next time it is online.',decline:'declined.',mkadmin:'is now an admin.',unadmin:'is no longer an admin.'}[v]||(next.until?'access until '+det+'.':'no end date.')))}
 catch(e){done(human(e),false)}}
async function config(F,t,det,okText){try{await commit('/'+CONF+'/app',F,t,'',det,true);if('approval' in F)S.approval=F.approval.booleanValue;if('notice' in F)S.notice=F.notice.stringValue;save();logged(t,'',det);done(okText)}catch(e){done(human(e),false)}}
async function csv(){var q=function(s){s=String(s==null?'':s);if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'},iso=function(t){return t?new Date(t).toISOString().slice(0,16).replace('T',' '):''};
 var L=shown(),t=['Name,Email,Status,Role,Email confirmed,Joined (UTC),Last online (UTC),Access until,Device,Version'].concat(L.map(function(m){return[m.name,m.email,KIND[kind(m)]||m.status,m.role,m.ver2?'yes':'no',iso(m.made),iso(m.seen),iso(m.until),m.plat,m.ver].map(q).join(',')})).join('\r\n');
 if(!window.Q400App){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+t],{type:'text/csv'}));a.download='q400-users.csv';a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},10000);return done(L.length+' users exported.')}
 var ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(e){var x=document.createElement('textarea');x.value=t;$('q4adm').appendChild(x);x.select();try{ok=document.execCommand('copy')}catch(f){}x.remove()}
 done(ok?L.length+' users copied. Paste them into a sheet or a message.':'Copying is not allowed on this phone.',ok)}
async function aclick(e){var b=e.target.closest('[data-a]');if(!b||A.busy&&b.dataset.a!=='back')return;var a=b.dataset.a,v=b.dataset.v;
 if(a==='back'){if(A.sel){A.sel=null;A.msg='';return draw()}closeAdmin();if(history.state&&history.state.q4adm)history.back();return}
 if(a==='reload')return pull();if(a==='tab'){A.tab=v;A.msg='';return draw()}if(a==='filter'){A.f=v;A.msg='';return draw()}if(a==='open'){A.sel=b.dataset.u;A.msg='';return draw()}if(a==='export')return csv();
 if(a==='do'){var m=A.M.find(function(x){return x.uid===b.dataset.u});return m&&act(m,v,b)}
 if(a==='approval'){var on=b.checked;b.disabled=true;return config({approval:bool(on)},on?'Turned approval on':'Turned approval off','',on?'New accounts now wait for approval.':'New accounts now get in straight away.')}
 if(a==='notice'){var t=$('q4nt').value.trim();if(!t)return done('Write a message first.',false);return config({notice:str(t)},'Changed the message to everyone',t.slice(0,80),'Message saved.')}
 if(a==='nonotice')return config({notice:str('')},'Removed the message to everyone','','Message removed.')}

/* ---------- start ---------- */
load();if(!S){try{sessionStorage.removeItem(STORE)}catch(e){}}locked=!!lock();
/* The phone's picker and fingerprint are joined to the page when it loads; load once more if the page was faster. */
if(window.Q400App&&!window.Q400X){try{if(!sessionStorage.getItem('q4x')){sessionStorage.setItem('q4x','1');setTimeout(function(){if(!opened||locked)location.reload()},400)}}catch(e){}}
window.Q4Auth={on:true,accountHtml:account,check:check,token:function(){return token()},role:function(){return S&&S.role||''}};
try{note=sessionStorage.getItem('q4note')||'';sessionStorage.removeItem('q4note');noteOk=true}catch(e){}
if(!CAN||state()!=='open')root.classList.add('q4lock');
document.addEventListener('DOMContentLoaded',function(){gate();check();bioCan().then(function(b){bio=b;if(b&&(locked||state()==='in'))gate();if(b&&locked&&window.Q400App&&!document.hidden)setTimeout(function(){if(locked&&!lockPw)touch()},350)})});
window.addEventListener('online',check);
document.addEventListener('visibilitychange',function(){if(document.hidden){hidAt=Date.now();return}if(opened&&!locked&&hidAt&&Date.now()-hidAt>300000&&lock()&&state()==='open'){locked=true;lockPw=false;note='';gate()}if(S){if(opened&&state()!=='open')return gate();if(Date.now()-(S.checked||0)>60000)check()}});
setInterval(function(){if(!document.hidden)check()},300000);
setInterval(function(){if(document.hidden||!S)return;var st=state();if(opened&&st!=='open')gate();else if(st==='pending'&&!busy)check()},20000);
})();
