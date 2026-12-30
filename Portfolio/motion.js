(() => {
  'use strict';
  const byId=id=>document.getElementById(id);
  const page=document.documentElement, toggle=byId('animate'), motion=matchMedia('(prefers-reduced-motion: reduce)');
  const hero=document.querySelector('.hero'), art=document.querySelector('.portrait');
  const canvas=byId('sky'), g=canvas.getContext('2d');
  const rotating=byId('changing'), phrases=['offline AI assistants.','reliable Python APIs.','interactive dashboards.','responsive web apps.'];
  let paused=motion.matches, inView=false, frame=0, seconds=0, prev=0, phrase=0, dx=0, dy=0, mx=0,my=0;
  try{if(localStorage.getItem('bharath-motion')==='off')paused=true}catch{}
  const tau=Math.PI*2;
  const dots=Array.from({length:92},(_,n)=>[(n*83.21%920)-460,n*65.17%530,.7+(n*1.98)%1.2,n*35.78]);
  function render(){
    const light=page.dataset.theme==='light';
    const w=560*canvas.width/canvas.height;
    g.clearRect(-w/2,0,w,560);
    g.fillStyle=light?'#3a59be':'#d4f4ff';
    for(const [x,y,size,start] of dots){
      const py=(y+580-(seconds*(3+size*1.8))%560)%560;
      g.globalAlpha=.49+.45*Math.sin(seconds*1.6+start);
      g.beginPath();g.arc(x+4*Math.cos(seconds+start),py,size*.67,0,tau);g.fill()
    }
    for(let k=0;k<3;k++){
      const r=232+(k===1?15:0);
      const rad=seconds*(k===1?-.24:.18)+k*2.1-.48;
      const col=light?['#0860be','#7738db','#2564dc'][k]:['#99fbff','#c1a1ff','#83dfff'][k];
      g.strokeStyle=col;g.lineWidth=1.3;
      for(let i=0;i<34;i++){
        const a=rad+(k===1?1:-1)*i*.009;g.globalAlpha=(1-i/34)**2;
        g.beginPath();g.arc(0,273,r,a,a+.0105);g.stroke();
      }
      const x=Math.cos(rad)*r,y=Math.sin(rad)*r+273;
      g.fillStyle=col;g.globalAlpha=1;g.shadowBlur=14;g.shadowColor=col;
      g.beginPath();g.arc(x,y,3.3,0,tau);g.fill();g.shadowBlur=0;
    }
  }
  function size(){
    const d=Math.min(devicePixelRatio,1.65);
    canvas.width=Math.max(1,Math.round(canvas.clientWidth*d));
    canvas.height=Math.max(1,Math.round(canvas.clientHeight*d));
    g.setTransform(canvas.height/560,0,0,canvas.height/560,canvas.width/2,0);render()
  }
  function next(now){
    frame=0;if(paused||!inView||document.hidden)return;
    if(!prev||now-prev>=30){
      seconds+=prev?Math.min(.08,(now-prev)/1000):0;prev=now;
      dx+=(mx-dx)*.09;dy+=(my-dy)*.09;
      art.style.setProperty('--mx',dx.toFixed(2)+'px');art.style.setProperty('--my',dy.toFixed(2)+'px');
      const i=Math.floor(seconds/3.8)%phrases.length;
      if(i!==phrase){
        phrase=i;rotating.textContent=phrases[i];
        rotating.animate([{opacity:.05,transform:'translateY(.4em)',filter:'blur(5px)'},{opacity:1,transform:'none',filter:'none'}],{duration:520,easing:'cubic-bezier(.14,.69,.27,1)'})
      }
      render()
    }
    frame=requestAnimationFrame(next)
  }
  function resume(){if(!paused&&inView&&!frame&&!document.hidden){prev=0;frame=requestAnimationFrame(next)}}
  function setMotion(state){
    paused=state;page.classList.toggle('still',paused);
    toggle.title=paused?'Play animations':'Pause animations';
    toggle.setAttribute('aria-label',toggle.title);
    toggle.querySelector('use').setAttribute('href',paused?'#play':'#pause');
    window.dispatchEvent(new CustomEvent('page-motion',{detail:paused}));
    if(paused){dx=dy=0;art.style.removeProperty('--mx');art.style.removeProperty('--my')}
    resume()
  }
  new ResizeObserver(size).observe(canvas);
  new IntersectionObserver(([e])=>{inView=e.isIntersecting;resume()}).observe(hero);
  addEventListener('portfolio-theme',render);
  document.addEventListener('visibilitychange',resume);
  motion.addEventListener('change',()=>setMotion(motion.matches));
  toggle.onclick=()=>{setMotion(!paused);try{localStorage.setItem('bharath-motion',paused?'off':'on')}catch{}};
  setMotion(paused);
  hero.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse')return;
    const rect=hero.getBoundingClientRect();
    mx=(e.clientX/rect.width-.5)*26;my=((e.clientY-rect.top)/rect.height-.5)*18
  });
  hero.addEventListener('pointerleave',()=>{mx=my=0});
  const reveal=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue;
      const el=entry.target;reveal.unobserve(el);
      if(!paused&&!motion.matches)el.animate([{opacity:.18,transform:'translateY(22px)'},{opacity:1,transform:'none'}],{duration:600,easing:'cubic-bezier(.14,.66,.24,1)'})
    }
  },{threshold:.06});
  document.querySelectorAll('.story,.instrument,.honour,.stop,footer h2,.milestones h2,.section-head').forEach(el=>reveal.observe(el));
  for(const el of document.querySelectorAll('article')){
    const cover=el.querySelector('.cover');
    el.addEventListener('pointermove',e=>{
      if(paused||e.pointerType!=='mouse'||el.closest('.focus-view'))return;
      const r=el.getBoundingClientRect();
      const y=(e.clientY-r.top)/r.height-.5,x=(e.clientX-r.left)/r.width-.5;
      cover.style.transform='perspective(850px) rotateX('+(-5*y)+'deg) rotateY('+(8*x)+'deg) translateY(-4px)';
    });
    el.addEventListener('pointerleave',()=>cover.style.removeProperty('transform'))
  }
  addEventListener('filter-projects',()=>{
    if(paused)return;
    document.querySelectorAll('article:not([hidden])').forEach((card,i)=>{
      if(!card.closest('.focus-view')&&card.getBoundingClientRect().top<innerHeight)card.animate([{opacity:.3,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:350,delay:i*60,fill:'backwards'})
    });
  });
  const bar=byId('progress'),sections=[...document.querySelectorAll('nav a')].map(link=>[link,document.querySelector(link.hash)]);
  function scrollProgress(){
    const ratio=scrollY/Math.max(1,page.scrollHeight-innerHeight);
    bar.style.transform='scaleX('+Math.min(1,Math.max(0,ratio))+')';
    let current;
    for(const [link,section] of sections)if(section.getBoundingClientRect().top<innerHeight*.4)current=link;
    if(ratio>.989)current=sections.at(-1)[0];
    for(const [link] of sections){
      if(link===current)link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current')
    }
  }
  addEventListener('scroll',scrollProgress,{passive:true});
  new ResizeObserver(scrollProgress).observe(document.body);
  addEventListener('resize',scrollProgress);scrollProgress();
})();
