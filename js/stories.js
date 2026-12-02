/* Галерея сторис: кнопка открывает вертикальный вьювер */
document.querySelectorAll('.openbtn').forEach(function(b){
 b.addEventListener('click',function(){openStory(+b.getAttribute('data-story'),b);});
});
