/* SKYWAY AERO: live 3D Q400 for the website. Developed by Samson T.
   <div class="stage" data-start="home|aircraft|systems"> with a poster picture that stays if 3D cannot run. */
(function(){
var el=document.querySelector('.stage[data-start]');if(!el)return;
var full=el.dataset.start!=='home',reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,B='';
var load=function(s){return new Promise(function(a,b){var e=document.createElement('script');e.src=B+s;e.onload=a;e.onerror=b;document.head.appendChild(e)})};
var VIEW={whole:{t:[0,1.7,-6.6],r:33,a:46,e:7},nose:{t:[0,.75,5.9],r:10.5,a:38,e:9},propeller:{t:[4.5,1.8,-3.4],r:10,a:48,e:7},gear:{t:[4.5,-.1,-6.9],r:7.4,a:58,e:5},wing:{t:[6.5,2.3,-6],r:18,a:118,e:28},tail:{t:[0,3.6,-19.4],r:15.5,a:128,e:11},above:{t:[0,1.5,-7],r:44,a:60,e:62}};
var SYS={hyd:{t:[0,1.7,-7.5],r:24,a:50,e:22},fuel:{t:[1,2,-6.4],r:23,a:36,e:44},elec:{t:[.6,1,-.5],r:22,a:44,e:18},fc:{t:[0,3,-13],r:26,a:140,e:20},pneu:{t:[0,2,-9],r:22,a:52,e:28},ac:{t:[0,.9,-8.5],r:17,a:60,e:26},ice:{t:[1,2.2,-4.5],r:21,a:42,e:20},fire:{t:[1.5,1.7,-4],r:16,a:46,e:22},gear:{t:[1,.2,-2.5],r:19,a:50,e:12},eng:{t:[4.6,1.8,-4.6],r:6.2,a:68,e:14},apu:{t:[0,1.45,-20.6],r:5.2,a:62,e:20},oxy:{t:[0,.6,5.6],r:7,a:42,e:16}};
var S,cam,R,real,ghost,overlay,ground,sun,day,night,studio,mode='paint',cur={t:[0,1.7,-6.6],r:33,a:46,e:7},goal=null,flows=[],spins=[],parts=[],seen=true,last=0,D=window.Q4SITE||[],nowSys=null,dirty=true;
var D2=Math.PI/180;
function place(){var c=Math.cos(cur.e*D2),k=cam.aspect<.62?1.95:cam.aspect<.8?1.6:cam.aspect<1.15?1.28:1,r=cur.r*k;cam.position.set(cur.t[0]+r*c*Math.sin(cur.a*D2),Math.max(cur.t[1]+r*Math.sin(cur.e*D2),mode==='paint'?-1.3:-9),cur.t[2]+r*c*Math.cos(cur.a*D2));cam.lookAt(cur.t[0],cur.t[1],cur.t[2])}
function size(){if(!R)return;var q=R.domElement,w=q.clientWidth,h=q.clientHeight;if(!w||!h)return;R.setSize(w,h,false);cam.aspect=w/h;var f=getComputedStyle(el),dx=parseFloat(f.getPropertyValue('--shift-x'))||0,dy=parseFloat(f.getPropertyValue('--shift-y'))||0;if(dx||dy)cam.setViewOffset(w,h,-dx*w,-dy*h,w,h);else cam.clearViewOffset();cam.updateProjectionMatrix();dirty=true}
function go(v){var tall=v===VIEW.whole&&cam.aspect<.8;goal={t:tall?[0.6,1.6,-1.6]:v.t.slice(),r:tall?24:v.r,a:tall?27:v.a,e:tall?9:v.e};var d=((goal.a-cur.a+540)%360)-180;goal.a=cur.a+d;if(reduce){cur=goal;goal=null}dirty=true}
function step(ts){requestAnimationFrame(step);if(!seen||document.hidden)return;var dt=Math.min(.05,(ts-last)/1000||0);last=ts;
 if(goal){var k=1-Math.pow(.02,dt),i;for(i=0;i<3;i++)cur.t[i]+=(goal.t[i]-cur.t[i])*k;cur.r+=(goal.r-cur.r)*k;cur.a+=(goal.a-cur.a)*k;cur.e+=(goal.e-cur.e)*k;if(Math.abs(goal.r-cur.r)+Math.abs(goal.a-cur.a)+Math.abs(goal.t[2]-cur.t[2])<.03)goal=null;dirty=true}
 var move=!reduce;if(!move&&!dirty)return;dirty=false;
 if(mode==='paint'){if(move){Q4R.spin(real,1,dt);if((step.n=(step.n||0)+1)%2)R.shadowMap.needsUpdate=true}}
 else if(move){flows.forEach(function(f){f.tx.offset.x-=dt*1.5*f.k});spins.forEach(function(s){s[0].rotation.z+=s[1]*dt*.55})}
 place();R.render(S,cam)}
function paint(){mode='paint';real.visible=true;ground.visible=true;sun.visible=true;if(ghost)ghost.visible=false;if(overlay)overlay.visible=false;S.background=day.b;S.environment=day.e;R.toneMappingExposure=.9;R.shadowMap.needsUpdate=true;mark()}
function mark(){document.documentElement.classList.toggle('xray',mode==='xray');document.querySelectorAll('[data-look]').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.look===mode)});document.querySelectorAll('[data-sys]').forEach(function(b){b.setAttribute('aria-pressed',mode==='xray'&&b.dataset.sys===nowSys)});size();dirty=true}
var xr=null;function xready(){return xr||(xr=load('vendor-real-sys3d.js').then(function(){Q4R.fixData(D);ghost=Q4R.xray();S.add(ghost);var g=new THREE.GridHelper(80,80,0x1e4a80,0x12325c);g.position.y=Q4R.GY;g.material.transparent=true;g.material.opacity=.45;ghost.add(g);var h=new THREE.HemisphereLight(0xdcebff,0x26303a,.4),d=new THREE.DirectionalLight(0xffffff,1.4);d.position.set(12,22,14);ghost.add(h,d);var keep=S.environment;Q4R.studio(R,S);studio=S.environment;S.environment=keep}))}
function system(id,stay){return xready().then(function(){var s=D.filter(function(x){return x.id===id})[0]||D[0];nowSys=s.id;if(overlay){S.remove(overlay);overlay.traverse(function(o){if(o.geometry)o.geometry.dispose()})}overlay=new THREE.Group();flows=[];spins=[];var kc={};(s.legend||[]).forEach(function(l){kc[l[0]]=l[2]});(s.lines||[]).forEach(function(l){overlay.add(Q4R.pipe(s.id,l,kc[l.k]||s.color,flows))});s.comps.forEach(function(c){overlay.add(Q4R.part(c,s.color,spins))});overlay.add(Q4R.extras(s.id));S.add(overlay);
 mode='xray';real.visible=false;ground.visible=false;sun.visible=false;ghost.visible=true;S.background=night;S.environment=studio;R.toneMappingExposure=1.02;if(!stay)go(SYS[s.id]);mark();document.dispatchEvent(new CustomEvent('q4system',{detail:s}))})}
/* turning by hand. On the front page a finger can still scroll the page up and down. */
function hands(c){var P={},n=0,x=0,y=0,pinch=0,moved=0;c.style.touchAction=full?'none':'pan-y';
 c.addEventListener('pointerdown',function(e){P[e.pointerId]=[e.clientX,e.clientY];n=Object.keys(P).length;x=e.clientX;y=e.clientY;moved=0;goal=null;try{c.setPointerCapture(e.pointerId)}catch(q){}});
 c.addEventListener('pointermove',function(e){if(!P[e.pointerId])return;P[e.pointerId]=[e.clientX,e.clientY];var k=Object.keys(P);if(k.length>1){var a=P[k[0]],b=P[k[1]],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)zoom(pinch/d);pinch=d;return}
  cur.a-=(e.clientX-x)*.32;if(full||e.pointerType==='mouse')cur.e=Math.max(-14,Math.min(84,cur.e+(e.clientY-y)*.22));x=e.clientX;y=e.clientY;dirty=true});
 var up=function(e){delete P[e.pointerId];pinch=0;var k=Object.keys(P);if(k.length){x=P[k[0]][0];y=P[k[0]][1]}};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
 if(full)c.addEventListener('wheel',function(e){e.preventDefault();zoom(Math.exp(e.deltaY*.0011))},{passive:false});
 c.tabIndex=0;c.setAttribute('role','img');c.setAttribute('aria-label','3D Q400. Use the arrow keys to turn it.');c.addEventListener('keydown',function(e){var k={ArrowLeft:[-8,0],ArrowRight:[8,0],ArrowUp:[0,5],ArrowDown:[0,-5]}[e.key];if(!k||(!full&&k[1]))return;e.preventDefault();cur.a+=k[0];cur.e=Math.max(-14,Math.min(84,cur.e+k[1]));dirty=true})}
function zoom(k){cur.r=Math.max(2.4,Math.min(52,cur.r*k));dirty=true}
document.addEventListener('click',function(e){var b=e.target.closest('[data-view],[data-look],[data-sys],[data-zoom]');if(!b)return;if(!real){if(pic&&b.dataset.sys)flat(b.dataset.sys);return}
 if(b.dataset.view){if(mode!=='paint')paint();go(VIEW[b.dataset.view]);document.querySelectorAll('[data-view]').forEach(function(x){x.setAttribute('aria-pressed',x===b)})}
 else if(b.dataset.look==='paint'){paint();go(VIEW.whole)}else if(b.dataset.look==='xray')wait(b,system(el.dataset.first||'eng'));
 else if(b.dataset.zoom)zoom(+b.dataset.zoom);
 else if(b.dataset.sys)wait(b,system(b.dataset.sys))});
function wait(b,p){b.setAttribute('aria-busy','true');p.then(function(){b.removeAttribute('aria-busy')},function(){b.removeAttribute('aria-busy');fail()})}
/* no 3D on this device: show the studio picture of each system instead */
var pic=null;function flat(id){var s=D.filter(function(x){return x.id===id})[0]||D[0];if(!pic){pic=document.createElement('img');pic.className='flat';el.insertBefore(pic,el.firstChild)}pic.src='part-'+s.id+'.webp';pic.alt=s.name;document.querySelectorAll('[data-sys]').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.sys===s.id)});document.dispatchEvent(new CustomEvent('q4system',{detail:s}))}
function fail(){el.classList.add('no3d');real=null;if(el.dataset.start==='systems')flat((location.hash||'').slice(1)||'eng')}
load('vendor-three.min.js').then(function(){return load('vendor-real-real3d.js')}).then(function(){
 var c=document.createElement('canvas');R=new THREE.WebGLRenderer({canvas:c,antialias:true,powerPreference:'high-performance'});R.setPixelRatio(Math.min(devicePixelRatio||1,innerWidth<700?1.75:2));R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=.9;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;
 S=new THREE.Scene();cam=new THREE.PerspectiveCamera(36,1,.25,600);real=Q4R.exterior();S.add(real);night=new THREE.Color(0x03173a);
 return new Promise(function(done){var w=Q4R.apron(S,R,function(){ground=w.ground;sun=w.sun;done()})}).then(function(){day={b:S.background,e:S.environment};el.insertBefore(c,el.firstChild);hands(c);
  new ResizeObserver(size).observe(el);size();if('IntersectionObserver' in window)new IntersectionObserver(function(q){seen=q[0].isIntersecting}).observe(el);
  R.shadowMap.needsUpdate=true;var want=(location.hash||'').slice(1),f=el.dataset.start==='systems'?system(D.some(function(s){return s.id===want})?want:'eng'):Promise.resolve();
  return f.then(function(){if(el.dataset.start!=='systems')go(VIEW.whole);cur=goal||cur;goal=null;mark();requestAnimationFrame(step);setTimeout(function(){el.classList.add('live');R.shadowMap.needsUpdate=true;dirty=true},500);setTimeout(function(){R.shadowMap.needsUpdate=true;dirty=true},2500)})})
}).catch(function(e){console.warn(e);fail()});
window.Q4STAGE={system:function(i){return real||!pic?system(i):flat(i)},go:go,view:VIEW};
})();
