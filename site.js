try{sessionStorage.q4in=1}catch(e){}
(function(){var h=document.querySelector('header'),m=document.querySelector('.mbtn');
function menu(o){h.classList.toggle('menu',o);m.setAttribute('aria-expanded',o);m.textContent=o?'Close':'Menu'}
m.addEventListener('click',function(){menu(!h.classList.contains('menu'))});document.addEventListener('keydown',function(e){if(e.key==='Escape'&&h.classList.contains('menu')){menu(false);m.focus()}});
/* systems page: words that go with the chosen system */
var n=document.getElementById('sname');if(n){document.addEventListener('q4system',function(e){var s=e.detail;n.textContent=s.name;document.getElementById('stext').textContent=window.Q4SAY[s.id]||'';var u=document.getElementById('sleg');u.textContent='';(s.legend||[]).forEach(function(l){var i=document.createElement('li'),c=document.createElement('i');c.style.setProperty('--c',l[2]);i.append(c,l[1]);u.append(i)});if(location.hash.slice(1)!==s.id)history.replaceState(null,'','#'+s.id);var b=document.querySelector('.rail [data-sys="'+s.id+'"]');if(b&&innerWidth<=700)b.parentElement.scrollTo({left:b.offsetLeft-20})});
 addEventListener('hashchange',function(){var i=location.hash.slice(1);if(window.Q4STAGE&&document.querySelector('.rail [data-sys="'+i+'"]'))Q4STAGE.system(i)})}
try{var r=navigator.serviceWorker&&navigator.serviceWorker.getRegistrations();r&&r.then(function(l){l.forEach(function(x){if(new URL(x.scope).pathname===new URL('./',location.href).pathname)x.update()})}).catch(function(){})}catch(e){}
})();
