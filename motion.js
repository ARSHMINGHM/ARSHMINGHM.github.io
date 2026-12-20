const art=document.querySelector('figure'), tracks=art.querySelector('.tracks'), button=art.querySelector('button');
for(let i=0;i<19;i++){
  const path=document.createElementNS('http://www.w3.org/2000/svg','path');
  const d=i*6.9;
  path.setAttribute('d','M '+(79+d)+' 483 V '+(382+d*.18)+' Q '+(79+d)+' '+(338+d*.18)+' '+(110+d)+' '+(307+d*.18)+' L '+(368+d)+' '+(49+d*.18));
  tracks.append(path);
  if(i%4===0){
    const pulse=path.cloneNode();
    pulse.setAttribute('stroke','#faf5e8');
    pulse.setAttribute('class','pulse');
    pulse.style.animationDelay=(-i*.71)+'s';
    tracks.append(pulse);
  }
}
const preference=matchMedia('(prefers-reduced-motion: reduce)');
function pause(value){
  art.classList.toggle('still',value);
  button.textContent=value?'▶':'Ⅱ';
  button.setAttribute('aria-label',value?'Play animation':'Pause animation');
}
pause(preference.matches);
preference.addEventListener('change',e=>pause(e.matches));
button.onclick=()=>pause(!art.classList.contains('still'));
new IntersectionObserver(([entry])=>art.classList.toggle('away',!entry.isIntersecting)).observe(art);