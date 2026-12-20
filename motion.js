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
// Run each illustration on entry, and again on deliberate interaction.
const all = (selector,root=document)=>Array.from(root.querySelectorAll(selector));
const reduced = ()=>preference.matches || art.classList.contains('still');
const replay = document.querySelector('#replay');
const fx = {
  pixel:[{opacity:.15,transform:'scale(.35)'},{opacity:1,transform:'scale(1.25)'},{transform:'scale(1)'}],
  light:[{transform:'translateX(-8px)',opacity:0},{transform:'translateX(3px)',opacity:1},{transform:'none'}],
  haar:[{transform:'scale(.3) rotate(-90deg)'},{transform:'none'}],
  voice:[.3,1,.45,1.1,.55,1].map(y=>({transform:'scaleY('+y+')'})),
  spin:[{transform:'rotate(0deg)'},{transform:'rotate(540deg)'}],
  fan:[{transform:'rotate(-480deg)'},{transform:'none'}],
  scan:[0,-32,32,0].map(y=>({transform:'translateY('+y+'px)'})),
  sort:[{transform:'rotate(-120deg) scale(.65)'},{transform:'none'}]
};
function animate(el,frames,duration,delay=0){
  el.getAnimations().forEach(a=>a.cancel());
  if(!reduced())el.animate(frames,{duration,delay,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'});
}
function illustrate(svg){
  all('[data-motion]',svg).forEach((el,i)=>{
    const type=el.dataset.motion;
    const delay=type==='pixel' ? (i%8+Math.floor(i/8))*42 : i*(type==='light'?130:44);
    animate(el,fx[type],type==='pixel'?420:1100,delay);
  });
}
function roll(el){
  if(reduced())return;
  if(!el.hasAttribute('aria-label')){
    const value=el.textContent;
    el.setAttribute('aria-label',value);
    el.setAttribute('role','img');
    el.replaceChildren();
    for(const digit of value){
      const wheel=document.createElement('span');
      wheel.setAttribute('aria-hidden','true');
      wheel.className='wheel';
      if(digit==='.'){wheel.textContent=digit}
      else{
        const strip=document.createElement('span');
        strip.className='strip';
        for(let i=0;i<=10;i++){
          const cell=document.createElement('span');
          cell.textContent=(Number(digit)+i)%10;
          strip.append(cell);
        }
        wheel.append(strip);
      }
      el.append(wheel);
    }
  }
  all('.strip',el).forEach((strip,i)=>{
    animate(strip,[{transform:'translateY(0)'},{transform:'translateY(-1000%)'}],610+i*75);
  });
}
const enter=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
    if(!isIntersecting)continue;
    enter.unobserve(target);
    if(target.matches('.emblem'))illustrate(target);
    else if(target.matches('.roll'))roll(target);
    else animate(target,[{transform:'translateY(15px)',opacity:.2},{transform:'none',opacity:1}],460);
  }
},{threshold:.15});
all('.emblem,.term li,.roll').forEach(el=>enter.observe(el));
all('.emblem').forEach(svg=>{
  const host=svg.closest('article,summary');
  host.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')illustrate(svg)});
  host.addEventListener('focusin',()=>illustrate(svg));
  if(host.matches('summary'))host.addEventListener('click',()=>illustrate(svg));
});
replay.onclick=()=>all('.numbers .roll').forEach(roll);
function syncMotion(){
  replay.hidden=reduced();
  if(reduced())all('.emblem g,.term li,.strip').forEach(el=>el.getAnimations().forEach(a=>a.cancel()));
}
syncMotion();
button.addEventListener('click',syncMotion);
preference.addEventListener('change',syncMotion);
