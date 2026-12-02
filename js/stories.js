/* Галерея сторис: полноэкранный свайп вверх/вниз, счётчик и подпись активной */
(function(){
"use strict";
var gal=document.getElementById('gal');
if(!gal)return;
var items=[].slice.call(gal.children);
var count=document.getElementById('galCount');
function upd(){
 var idx=Math.max(0,Math.min(items.length-1,Math.round(gal.scrollTop/window.innerHeight)));
 count.textContent=(idx+1)+' / '+items.length;
 items.forEach(function(el,i){el.classList.toggle('on',i===idx);});
}
gal.addEventListener('scroll',function(){requestAnimationFrame(upd);},{passive:true});
upd();
})();
