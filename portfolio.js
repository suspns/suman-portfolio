'use strict';
const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const nav = $('nav'), menu = $('.menu'), header = $('header');
const sections = all('main > section');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
menu.onclick = () => toggleMenu(!nav.classList.contains('open'));
document.addEventListener('click',e => { if(!menu.contains(e.target)) toggleMenu(false); });
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && nav.classList.contains('open')){toggleMenu(false);menu.focus()}
});
function position(){
  header.classList.toggle('dark',scrollY > 12);
  let active=sections.filter(s=>s.getBoundingClientRect().top<=innerHeight*.37).pop() || sections[0];
  if(innerHeight+scrollY >= document.documentElement.scrollHeight-4) active=sections.at(-1);
  for(const a of all('nav a')){
    if(a.hash==='#'+active.id) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
}
addEventListener('scroll',position,{passive:true});position();
const clock=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit'});
function updateClock(){ $('time').textContent=clock.format(new Date())+' IST' }
updateClock();setInterval(updateClock,10000);
let timeout;
function toast(text){
  clearTimeout(timeout);
  $('.toast').textContent=text;
  timeout=setTimeout(()=>$('.toast').textContent='',3400);
}
for (const filter of all('[data-filter]')){
  filter.onclick=()=>{
    for(const b of all('[data-filter]')) b.setAttribute('aria-pressed',String(b===filter));
    for(const article of all('article')){
      article.hidden=filter.dataset.filter!=='all'&&!article.dataset.kind.split(' ').includes(filter.dataset.filter);
    }
    position();
  }
}
const dialog=$('dialog'),detail=$('.detail');
for(const card of all('article')){
  card.querySelector('button').onclick=()=>{
    const section=document.createElement('section');
    const title=document.createElement('h2');title.id='project-title';title.textContent=card.querySelector('h3').textContent;
    section.append(title,card.querySelector('template').content.cloneNode(true));
    let preview=card.querySelector('.cover').cloneNode(true);
    if(card.id==='itihas'){
      preview=document.createElement('video');
      preview.controls=true;preview.playsInline=true;preview.poster='assets/film.webp';
      preview.src='assets/ashoka.mp4';preview.setAttribute('aria-label','Ashoka and Kalinga, subtitled short film');
    }
    detail.replaceChildren(preview,section);dialog.showModal();dialog.scrollTop=0;
    if(preview.tagName==='VIDEO') preview.play().catch(()=>{});
  };
}
dialog.onclose=()=>{detail.querySelector('video')?.pause();detail.replaceChildren()};
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};

// Locally synthesized ambient chord. Audio only starts on a user gesture.
let audio,volume;
const sound=$('.sound');
sound.onclick=async ()=>{
  try{
    if(!audio){
      audio=new AudioContext();volume=audio.createGain();volume.gain.value=0;volume.connect(audio.destination);
      [110,164.81,220.1,277.18,329.63,493.88].forEach((frequency,i)=>{
        const tone=audio.createOscillator(),gain=audio.createGain(),lfo=audio.createOscillator(),depth=audio.createGain();
        tone.frequency.value=frequency;lfo.frequency.value=.04+i*.011;gain.gain.value=.5/(1+i*.27);depth.gain.value=gain.gain.value*.75;
        lfo.connect(depth).connect(gain.gain);tone.connect(gain).connect(volume);lfo.start();tone.start();
      });
    }
    await audio.resume();
    const play=sound.getAttribute('aria-pressed')==='false';
    volume.gain.setTargetAtTime(play?.057:0,audio.currentTime,play?.6:.09);
    sound.setAttribute('aria-pressed',String(play));toast(play?'Ambient sound on':'Ambient sound off');
  }catch{toast('Audio is unavailable in this browser')}
};

// A shallow, slow star field behind the portrait.
const canvas=$('#space'), ctx=canvas.getContext('2d');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let w,h,dots,frame,prev=0,visible=true,dx=0,dy=0,tx=0,ty=0;
function resize(){
  w=canvas.clientWidth;h=canvas.clientHeight;
  const dpi=Math.min(devicePixelRatio,2);
  canvas.width=w*dpi;canvas.height=h*dpi;ctx.setTransform(dpi,0,0,dpi,0,0);
  let seed=329;function random(){seed=seed*16807%2147483647;return seed/2147483647}
  dots=Array.from({length:Math.round(w*h/2250)},()=>[random()*w,random()*h,.32+random()**4*1.12,random()*6.28]);
  draw(0);
}
function draw(ms){
  ctx.clearRect(0,0,w,h);
  dx+=(tx-dx)*.06;dy+=(ty-dy)*.06;
  for(const [x,y,r,p] of dots){
    ctx.globalAlpha=(.47+.31*Math.cos(ms*.00082+p))*(x<w*.46?.68:1);
    ctx.fillStyle=p<3?'#b695fc':'#f2eeff';
    ctx.beginPath();ctx.arc(x+dx*r,y+dy*r,r,0,2*Math.PI);ctx.fill();
  }
  for(const [x,y,len] of [[.55,.31,90],[.94,.25,133],[.42,.79,96],[.09,.19,65],[.99,.61,60]]){
    const a=x*w,b=y*h,L=len*Math.min(w/1100,1),light=ctx.createLinearGradient(a,b,a-L,b+L*.54);
    light.addColorStop(0,'#9976fe00');light.addColorStop(.94,'#b69eff99');light.addColorStop(1,'#efebff00');
    ctx.globalAlpha=.63;ctx.strokeStyle=light;ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(a-L,b+L*.54);ctx.stroke()
  }
}
function loop(ms){
  if(ms-prev>40){draw(ms);prev=ms}
  frame=requestAnimationFrame(loop)
}
function reset(){
  cancelAnimationFrame(frame);
  if(!reduce.matches && visible && !document.hidden) frame=requestAnimationFrame(loop);
  else draw(0)
}
$('#home').addEventListener('pointermove',e=>{tx=(e.clientX/w-.5)*13;ty=(e.clientY/h-.5)*10},{passive:true});
new ResizeObserver(resize).observe(canvas);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;reset()}).observe(canvas);
document.addEventListener('visibilitychange',reset);
reduce.addEventListener('change',reset);
resize();reset();
