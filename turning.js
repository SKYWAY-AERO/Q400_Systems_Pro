/* Turning aircraft and the outside / inside slider. Developed by Samson T. */
(function(){
var calm=matchMedia('(prefers-reduced-motion: reduce)').matches,N=48,LITE=document.documentElement.classList.contains('lite'),X=matchMedia('(max-width:1020px),(pointer:coarse)').matches?'-s.webp':'.webp';
document.querySelectorAll('.turn').forEach(function(t){
 var img=t.querySelector('img'),r=document.querySelector('.dial input'),c=document.createElement('canvas'),x=c.getContext('2d'),F=[],at=0,shown=-1,ready=0,busy=null;c.width=1600;c.height=760;t.appendChild(c);
 function near(i){for(var d=0;d<N/2;d++){if(F[(i+d)%N])return(i+d)%N;if(F[(i-d+N)%N])return(i-d+N)%N}return-1}
 function show(){var i=((Math.round(at)%N)+N)%N;r.value=i;r.setAttribute('aria-valuetext',Math.round(i*7.5)+' degrees');if(i===0){t.classList.remove('moving');shown=-1;return}var k=near(i);if(k<0)return;if(k!==shown){x.clearRect(0,0,1600,760);x.drawImage(F[k],0,0,1600,760);shown=k}t.classList.add('moving')}
 function get(i){return new Promise(function(done){var m=new Image();m.onload=function(){(m.decode?m.decode():Promise.resolve()).catch(function(){}).then(function(){F[i]=m;ready++;done()})};m.onerror=done;m.src='turn-'+(i<10?'0':'')+i+X})}
 function some(a){return Promise.all(a.map(get))}
 var all=Array.from({length:N},function(_,i){return i}),n4=all.filter(function(i){return i%4===0}),n2=all.filter(function(i){return i%4===2}),n1=all.filter(function(i){return i%2});
 var begun=false;function start(){if(begun)return;begun=true;if(LITE){some(n4).then(function(){show();return some(n2)}).then(show);return}some(n4).then(function(){return some(n2)}).then(function(){if(!calm&&!busy&&at===0&&!document.body.classList.contains('home')){var s=performance.now();busy=requestAnimationFrame(function go(q){var k=Math.min(1,(q-s)/2600),e=1-Math.pow(1-k,3);if(!busy)return;at=-14*(1-e)*Math.min(1,k*8);show();if(k<1)busy=requestAnimationFrame(go);else{busy=null;at=0;show()}})}return some(n1)})}
 var go1=function(){if(img.complete&&img.naturalWidth)start();else img.addEventListener('load',start,{once:true})};if(LITE){t.addEventListener('pointerdown',start);r.addEventListener('pointerdown',start);r.addEventListener('input',start)}else if('IntersectionObserver' in window)new IntersectionObserver(function(e,o){if(e[0].isIntersecting){o.disconnect();go1()}}).observe(t);else go1()
 var d=null,held=false;t.addEventListener('pointerdown',function(e){busy=null;d=[e.clientX,at];try{t.setPointerCapture(e.pointerId)}catch(q){}});t.addEventListener('pointermove',function(e){if(!d)return;held=true;at=d[1]+(e.clientX-d[0])/t.clientWidth*N*.9;show()});['pointerup','pointercancel'].forEach(function(n){t.addEventListener(n,function(){d=null})});t.addEventListener('dragstart',function(e){e.preventDefault()});
 r.addEventListener('input',function(){held=true;busy=null;at=+r.value;show()});window.Q4TURN=function(i){at=i;show();return ready};if(document.body.classList.contains('home'))Q4TURN.scroll=function(v){if(d||held||ready<12)return;v=Math.abs(v)<.02?0:v;if(v===at)return;at=v;show()}});
document.querySelectorAll('.wipe').forEach(function(w){var r=w.querySelector('input'),used=false;function set(v){w.style.setProperty('--x',v+'%')}
 r.addEventListener('input',function(){used=true;set(r.value)});
 if(calm||!('IntersectionObserver' in window)){set(r.value);return}
 set(100);new IntersectionObserver(function(q,o){if(!q[0].isIntersecting)return;o.disconnect();var s=performance.now(),to=+r.value;requestAnimationFrame(function go(n){if(used)return;var k=Math.min(1,(n-s)/1800),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;set(100-(100-to)*e);if(k<1)requestAnimationFrame(go)})},{threshold:.45}).observe(w)});
})();
