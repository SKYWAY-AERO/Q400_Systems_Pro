/* Night lights on the home page. Red and white anti-collision lights are never on together. Developed by Samson T. */
(function(){var S=document.querySelector('.lit');if(!S)return;var B=[].slice.call(S.querySelectorAll('[data-l]'));function set(b,v){b.setAttribute('aria-pressed',v);S.querySelector('.l-'+b.dataset.l).classList.toggle('on',v)}
B.forEach(function(b){b.addEventListener('click',function(){var v=b.getAttribute('aria-pressed')!=='true';set(b,v);if(v&&/^(red|white)$/.test(b.dataset.l))B.forEach(function(o){if(o!==b&&/^(red|white)$/.test(o.dataset.l))set(o,false)})})})})();
