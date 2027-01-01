try{sessionStorage.q4in=1}catch(e){}
(function(){var h=document.querySelector('header'),m=document.querySelector('.mbtn');
function menu(o){h.classList.toggle('menu',o);m.setAttribute('aria-expanded',o);m.textContent=o?'Close':'Menu'}
m.addEventListener('click',function(){menu(!h.classList.contains('menu'))});document.addEventListener('keydown',function(e){if(e.key==='Escape'&&h.classList.contains('menu')){menu(false);m.focus()}});
/* systems page: words that go with the chosen system */
var n=document.getElementById('sname');if(n){document.addEventListener('q4system',function(e){var s=e.detail;n.textContent=s.name;document.getElementById('stext').textContent=window.Q4SAY[s.id]||'';var u=document.getElementById('sleg');u.textContent='';(s.legend||[]).forEach(function(l){var i=document.createElement('li'),c=document.createElement('i');c.style.setProperty('--c',l[2]);i.append(c,l[1]);u.append(i)});if(location.hash.slice(1)!==s.id)history.replaceState(null,'','#'+s.id);var b=document.querySelector('.rail [data-sys="'+s.id+'"]');if(b&&innerWidth<=700)b.parentElement.scrollTo({left:b.offsetLeft-20})});
 addEventListener('hashchange',function(){var i=location.hash.slice(1);if(window.Q4STAGE&&document.querySelector('.rail [data-sys="'+i+'"]'))Q4STAGE.system(i)})}
try{var r=navigator.serviceWorker&&navigator.serviceWorker.getRegistrations();r&&r.then(function(l){l.forEach(function(x){if(new URL(x.scope).pathname===new URL('./',location.href).pathname)setTimeout(function(){x.update()},30000)})}).catch(function(){})}catch(e){}
})();
/* pictures further down are fetched ahead, two at a time; the ones nearest to the reader first */
(function(){var L=[],busy=0;function pick(){var b=-1,m=1e9;L.forEach(function(i,k){var r=i.getBoundingClientRect(),d=r.top>=-200?r.top:4000-r.top;if(d<m){m=d;b=k}});return L.splice(b,1)[0]}
function ahead(){L=L.filter(function(i){return !(i.complete&&i.naturalWidth)&&i.offsetWidth});while(busy<2&&L.length){busy++;(function(i){var t,done=function(){if(!t)return;clearTimeout(t);t=0;busy--;ahead()};t=setTimeout(done,20000);i.addEventListener('load',done,{once:true});i.addEventListener('error',done,{once:true});i.loading='eager'})(pick())}}
addEventListener('load',function(){setTimeout(function(){L=[].slice.call(document.querySelectorAll('img[loading=lazy]'));ahead()},document.documentElement.classList.contains('lite')?300:window.Q4GOT?2500:600)})})();
