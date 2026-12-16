'use strict';
const byId=id=>document.getElementById(id);
const film=byId('daily-film'), cinema=byId('cinema'), zoom=byId('zoom'), strip=byId('strip');
const shots=Array.from(strip.querySelectorAll('.shot'));let index=0;
function showShot(n) {
  index=(n+shots.length)%shots.length;
  byId('detail').src=shots[index].querySelector('img').src;
  byId('detail').alt=shots[index].getAttribute('aria-label');
  byId('counter').textContent=`${index+1} / ${shots.length}`;
  if(!zoom.open)zoom.showModal();
}
function syncArrows(){
  const limit=strip.scrollWidth-strip.clientWidth;
  byId('back').disabled=Math.abs(strip.scrollLeft)<2;
  byId('next').disabled=Math.abs(strip.scrollLeft)>=limit-2;
}
function slide(step){
  const distance=shots[1].offsetLeft-shots[0].offsetLeft;
  strip.scrollBy({left:step*distance,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}
function localise() {
  const code=picker.value, story=STORIES[code], d=I18N[code];
  document.documentElement.toggleAttribute('data-long', Math.max(...story[0].split('|').map(x=>x.length))>14);
  document.querySelectorAll('.dismiss').forEach(b=>b.setAttribute('aria-label',story[6]));
  for (const id of ['prev-shot','back']) byId(id).setAttribute('aria-label',story[7]);
  for (const id of ['next-shot','next']) byId(id).setAttribute('aria-label',story[8]);
  picker.setAttribute('aria-label',d.ui.stat_langs);
  shots.forEach((s,i)=>s.setAttribute('aria-label',`${d.ui.nav_screens} ${i+1}/8 · ${d.features[[0,2,5,4,2,1,0,4][i]].title}`));
  byId('today').src=`assets/studio/art/s${document.documentElement.dataset.theme==='dark'?8:1}.webp`;
  syncArrows();
}
function watch() {
  const code=picker.value;
  if(film.dataset.code!==code){
    film.replaceChildren();
    film.src=`assets/studio/film/${code}.mp4`;film.dataset.code=code;
    film.setAttribute('aria-label',STORIES[code].slice(0,4).map(s=>s.replace('|',' ')).join(' '));
    if(code==='pt-PT'){
      const track=document.createElement('track');track.kind='captions';track.label='Português';track.srclang='pt-PT';track.src='assets/studio/film/pt-PT.vtt';film.append(track);
    }
  }
  cinema.showModal(); film.currentTime=0;film.play().catch(()=>{});
}
byId('open-film').addEventListener('click',watch);
cinema.addEventListener('close',()=>film.pause());
for(const d of [cinema,zoom])d.addEventListener('click',e=>{if(e.target===d)d.close()});
byId('back').onclick=()=>slide(-1);byId('next').onclick=()=>slide(1);
byId('prev-shot').onclick=()=>showShot(index-1);byId('next-shot').onclick=()=>showShot(index+1);
zoom.addEventListener('keydown',e=>{
  if(['ArrowLeft','ArrowRight'].includes(e.key))showShot(index+((e.key==='ArrowRight')!==(document.documentElement.dir==='rtl')?1:-1));
});
shots.forEach((button,i)=>button.onclick=()=>showShot(i));
strip.addEventListener('scroll',syncArrows,{passive:true});
window.addEventListener('resize',syncArrows);
picker.addEventListener('change',localise);themeBtn.addEventListener('click',localise);localise();
