/* ===== Пагинация работ: 2 в ряд на ПК, 4/8/12 статей на страницу ===== */
(function(){
"use strict";
var cards=[].slice.call(document.querySelectorAll('#worksGrid .wcard'));
if(!cards.length)return;
var sel=document.getElementById('perPage'),
    info=document.getElementById('pageInfo'),
    prev=document.getElementById('pgPrev'),
    next=document.getElementById('pgNext'),
    dots=document.getElementById('pgDots');
var per=4,page=0;
try{
 var sp=parseInt(sessionStorage.getItem('sn_wper'),10);
 if([4,8,12].indexOf(sp)>=0){per=sp;sel.value=String(per);}
 var pg2=parseInt(sessionStorage.getItem('sn_wpage'),10);
 if(!isNaN(pg2))page=pg2;
}catch(e){}
function totalPages(){return Math.max(1,Math.ceil(cards.length/per));}
function render(){
 cards.forEach(function(c,i){
  c.style.display=(i>=page*per&&i<(page+1)*per)?'':'none';
 });
 info.textContent='Показаны '+(page*per+1)+'–'+Math.min(cards.length,(page+1)*per)+' из '+cards.length+' статей';
 dots.innerHTML='';
 for(var i=0;i<totalPages();i++){
  (function(n){
   var b=document.createElement('button');
   b.className='pgnum'+(n===page?' on':'');
   b.textContent=n+1;
   b.addEventListener('click',function(){page=n;render();});
   dots.appendChild(b);
  })(i);
 }
 prev.disabled=(page===0);
 next.disabled=(page>=totalPages()-1);
 try{sessionStorage.setItem('sn_wper',String(per));sessionStorage.setItem('sn_wpage',String(page));}catch(e){}
}
prev.addEventListener('click',function(){if(page>0){page--;render();}});
next.addEventListener('click',function(){if(page<totalPages()-1){page++;render();}});
sel.addEventListener('change',function(){per=parseInt(sel.value,10)||4;page=0;render();});
render();
})();
