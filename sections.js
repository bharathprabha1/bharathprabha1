(() => {
  'use strict';
  const $=id=>document.getElementById(id), all=q=>[...document.querySelectorAll(q)];
  const page=document.documentElement, work=$('work'), stage=work.querySelector('.projects');
  const cards=all('.projects article'), picks=all('[data-pick]'), choose=all('[data-view]');
  const picker=work.querySelector('.picker'), play=$('autoplay'), meter=work.querySelector('.timer i');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const calm=()=>page.classList.contains('still')||reduce.matches;
  const drawIn=(el,keyframes,ms=450)=>{
    if(!calm()&&el.animate)el.animate(keyframes,{duration:ms,easing:'cubic-bezier(.18,.64,.25,1)'});
  };
  let current=cards.findIndex(c=>c.classList.contains('selected')), focusView=true, subset=cards.map((_,i)=>i);
  let stopped=calm()||location.hash.startsWith('#project-'), over=false, held=false, visible=false;
  let elapsed=0, interval=null, previous=0;
  const duration=10500;
  function clock(){
    const now=performance.now();
    elapsed+=Math.min(now-previous,180);previous=now;
    if(elapsed>=duration)select(subset[(subset.indexOf(current)+1)%subset.length],false);
    meter.style.transform='scaleX('+Math.min(1,elapsed/duration)+')';
  }
  function start(){
    const ready=visible&&focusView&&!stopped&&subset.length>1&&!document.hidden&&!$('details').open&&!over&&!held&&!stage.contains(document.activeElement);
    if(ready&&!interval){previous=performance.now();interval=setInterval(clock,60)}
    if(!ready&&interval){clearInterval(interval);interval=null}
    work.querySelector('.cycle').hidden=!focusView||subset.length<=1;
    play.title=stopped?'Play slideshow':'Pause slideshow';play.setAttribute('aria-label',play.title);
    play.querySelector('use').setAttribute('href',stopped?'#play':'#pause');
  }
  function select(i,user=true){
    if(!subset.includes(i))i=subset[0];
    if(user)stopped=true;
    current=i;elapsed=0;meter.style.transform='scaleX(0)';
    const card=cards[i];
    cards.forEach((node,j)=>{
      node.classList.toggle('selected',j===i);
      node.querySelector('.cover').style.removeProperty('transform');
      picks[j].setAttribute('aria-pressed',j===i);
      picks[j].hidden=!subset.includes(j);
    });
    work.style.setProperty('--project-color',card.style.getPropertyValue('--tone'));
    $('position').textContent=(subset.indexOf(i)+1)+' / '+subset.length;
    if(focusView){
      drawIn(card.querySelector('.cover'),[{opacity:.45,transform:'scale(.978)'},{opacity:1,transform:'none'}],530);
      drawIn(card.querySelector('.project-info'),[{opacity:.2,transform:'translateX(14px)'},{opacity:1,transform:'none'}],460);
      if(picker.scrollWidth>picker.clientWidth){
        const r=picks[i].getBoundingClientRect(),p=picker.getBoundingClientRect();
        if(r.left<p.left||r.right>p.right)picker.scrollBy({left:r.left-p.left-(p.width-r.width)/2,behavior:calm()?'instant':'smooth'})
      }
    }
    start();
  }
  function layout(focus){
    if(focusView===focus)return;
    focusView=focus;work.classList.toggle('focus-view',focus);
    choose.forEach(b=>b.setAttribute('aria-pressed',(b.dataset.view==='focus')===focus));
    picker.hidden=!focus;select(current);
    if(!focus)for(const i of subset)drawIn(cards[i],[{opacity:.25,transform:'translateY(18px)'},{opacity:1,transform:'none'}]);
  }
  choose.forEach(b=>b.onclick=()=>layout(b.dataset.view==='focus'));
  play.onclick=()=>{stopped=!stopped;start()};
  picks.forEach((b,i)=>{
    b.onclick=()=>select(i);
    b.onkeydown=e=>{
      if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return;
      e.preventDefault();
      const to=e.key==='Home'?0:e.key==='End'?subset.length-1:(subset.indexOf(i)+(e.key==='ArrowRight'?1:-1)+subset.length)%subset.length;
      const index=subset[to];select(index);picks[index].focus({preventScroll:true});
    }
  });
  addEventListener('filter-projects',()=>{
    subset=cards.map((c,i)=>c.hidden?-1:i).filter(i=>i>=0);
    select(subset[0],true)
  });
  addEventListener('focus-project',e=>select(picks.findIndex(p=>p.dataset.pick===e.detail)));
  addEventListener('page-motion',e=>{stopped=e.detail;start()});
  stage.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){over=true;start()}});
  stage.addEventListener('pointerleave',()=>{over=false;start()});
  stage.addEventListener('focusin',start);stage.addEventListener('focusout',()=>requestAnimationFrame(start));
  document.addEventListener('visibilitychange',start);
  new MutationObserver(start).observe($('details'),{attributes:true,attributeFilter:['open']});
  new IntersectionObserver(([e])=>{visible=e.isIntersecting&&e.intersectionRatio>.28;start()},{threshold:[0,.28,.6]}).observe(stage);
  let finger;
  stage.addEventListener('touchstart',e=>{
    if(!focusView||e.touches.length!==1)return;
    finger=e.touches[0];held=true;start()
  },{passive:true});
  stage.addEventListener('touchend',e=>{
    if(!finger)return;
    const touch=e.changedTouches[0],x=touch.clientX-finger.clientX,y=touch.clientY-finger.clientY;
    finger=null;held=false;
    if(Math.abs(x)>55&&Math.abs(y)<Math.abs(x)*.56)select(subset[(subset.indexOf(current)+(x>0?-1:1)+subset.length)%subset.length]);
    start()
  },{passive:true});
  stage.addEventListener('touchcancel',()=>{finger=null;held=false;start()},{passive:true});
  select(current,false);
  const inFrame=new IntersectionObserver(entries=>{
    entries.forEach(e=>e.target.classList.toggle('idle-art',!e.isIntersecting));
  },{rootMargin:'70px'});
  all('.cover,.award-art,.azimuth').forEach(el=>inFrame.observe(el));
  const skills=all('[data-skill]'),illustration=document.querySelector('.instrument');
  skills.forEach((button,i)=>{
    button.onclick=()=>{
      if(button.getAttribute('aria-pressed')==='true')return;
      const key=button.dataset.skill;
      skills.forEach(b=>b.setAttribute('aria-pressed',b===button));
      all('[data-domain]').forEach(p=>p.hidden=p.dataset.domain!==key);
      illustration.dataset.shape=key;
      if(innerWidth<=820&&illustration.getBoundingClientRect().top>innerHeight*.74){
        button.closest('.domains').scrollIntoView({behavior:calm()?'instant':'smooth',block:'start'});
      }
      $('knot').setAttribute('aria-label',['A 3D knot of particles','A rotating stack of data rings','A rippling data surface'][i]+'. Drag to rotate or use the arrow keys.');
      window.dispatchEvent(new CustomEvent('skill-shape',{detail:i}));
      drawIn(document.querySelector('.skill-copy'),[{opacity:.2,transform:'translateY(8px)'},{opacity:1,transform:'none'}]);
    }
  });
  const path=document.querySelector('.pathway'),rail=path.querySelector('.thread i');
  function advance(){
    const rect=path.getBoundingClientRect();
    const amount=(innerHeight*.8-rect.top)/rect.height;
    rail.style.transform='scaleY('+Math.min(1,Math.max(.02,amount))+')';
    path.querySelectorAll('.stop').forEach(item=>item.classList.toggle('reached',item.getBoundingClientRect().top<innerHeight*.79));
  }
  addEventListener('scroll',advance,{passive:true});addEventListener('resize',advance);advance();
  const count=new IntersectionObserver(entries=>{
    entries.forEach(e=>{
      if(!e.isIntersecting)return;
      count.unobserve(e.target);if(calm())return;
      const node=e.target,begin=performance.now();
      function step(now){
        const p=calm()?1:Math.min(1,(now-begin)/1150);
        node.textContent=Math.round((1-Math.pow(1-p,3))*Number(node.dataset.total))+(node.dataset.suffix||'');
        if(p<1)requestAnimationFrame(step)
      }requestAnimationFrame(step)
    })
  },{threshold:.7});
  all('[data-total]').forEach(el=>count.observe(el));
  const local=new Intl.DateTimeFormat('en-IN',{hour:'numeric',minute:'2-digit',timeZone:'Asia/Kolkata'});
  function time(){const d=new Date();$('india-time').dateTime=d.toISOString();$('india-time').textContent=local.format(d)+' IST'}
  time();setInterval(time,15000);
  // Time-based scenes share the site's pause control. They sleep between visits.
  const {sin,cos,PI}=Math, tau=2*PI;
  function scene(id,paint,rate=25){
    const el=$(id),ctx=el.getContext('2d');
    let visible=false,animated=!calm(),frame=0,time=0,last=0,w=0,h=0;
    function render(){
      if(!w||!h)return;
      ctx.save();ctx.clearRect(0,0,w,h);
      paint(ctx,w,h,time,page.dataset.theme==='light');ctx.restore()
    }
    function go(now){
      frame=0;
      if(!visible||!animated||document.hidden||$('details').open)return;
      if(!last||now-last>=1000/rate){
        time+=last?Math.min(90,now-last)/1000:0;last=now;render()
      }
      frame=requestAnimationFrame(go)
    }
    function wake(){if(!frame&&animated&&visible){last=0;frame=requestAnimationFrame(go)}}
    function size(){
      w=el.clientWidth;h=el.clientHeight;
      if(!w||!h)return;
      const d=Math.min(1.7,devicePixelRatio||1);
      el.width=Math.round(w*d);el.height=Math.round(h*d);
      ctx.setTransform(el.width/w,0,0,el.height/h,0,0);render();wake()
    }
    new ResizeObserver(size).observe(el);
    new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake()}).observe(el);
    addEventListener('page-motion',e=>{animated=!e.detail;wake()});
    addEventListener('portfolio-theme',render);
    document.addEventListener('visibilitychange',wake);
    $('details').addEventListener('close',wake);
    size()
  }
  let seed=771;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const dust=Array.from({length:365},()=>[rand(),rand(),rand(),rand()]);
  function dot(g,x,y,r){g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
  function bloom(g,x,y,r,colors){
    const grd=g.createRadialGradient(x,y,0,x,y,r);
    colors.forEach((v,i)=>grd.addColorStop(i/(colors.length-1),v));
    g.fillStyle=grd;g.fillRect(x-r,y-r,r*2,r*2)
  }
  scene('wave',(g,w,h,t)=>{
    g.scale(w/600,h/324);
    window.drawNeuralArt(g,t)
  },22);
  scene('embers',(g,w,h,t)=>{
    g.scale(w/540,h/302);
    bloom(g,270,173,186,['#ffd76f60','#ff951430','#f6981900']);
    for(let n=0;n<3;n++){
      g.save();g.translate(270,174);g.rotate(-.25+n*.25);
      g.strokeStyle='#febd5738';g.lineWidth=.7;
      g.beginPath();g.ellipse(0,0,196+n*17,59+n*15,0,0,tau);g.stroke();
      let a=t*.41+n*2.5;
      const x=cos(a)*(196+n*17),y=sin(a)*(59+n*15);
      bloom(g,x,y,10,['#ffedb6','#ffc13e00']);g.fillStyle='#fff3bd';dot(g,x,y,1.8);g.restore();
    }
    for(const [x,y,r,f] of dust){
      const v=(y+1-(t*(.023+f*.03))%1)%1;
      g.globalAlpha=Math.pow(sin(v*PI),.8)*(.29+.25*cos(3*t+f*123)+.33*r);
      g.fillStyle=r>.63?'#ffe7a0':'#ffa743';
      dot(g,x*540+8*sin(t*.5+f*72),v*302,.38+1.02*r*r)
    }
  },22);
  // Stars, luminous orbital paths and a spherical grid at the horizon.
  scene('horizon',(g,w,h,t,day)=>{
    const rim=h*.696,cx=w/2,r=Math.max(w*1.21,730),cy=r+rim;
    const broad=Math.min(w*.46,630);
    const ink=day?'#2648be':'#82cbff',stars=day?'#5163ce':'#c9dcff';
    g.save();g.translate(cx,rim);g.scale(1,.61);
    bloom(g,0,0,broad*1.6,day?['#77c8ffba','#75b6ff54','#b496ff33','#939fff00']:['#4476ffbb','#3047d168','#3021aa30','#200f6c00']);
    g.restore();
    for(const [x,y,z,phase] of dust){
      g.fillStyle=stars;g.globalAlpha=(.31+.26*sin(phase*83+t*1.6)+z*.22)*(day?.66:1);
      const X=(x*w+5*sin(12*z+t*.38)),Y=y*h;
      dot(g,X,Y,.32+z**6*1.22);
      if(z>.969&&Math.abs(x-.5)>.17){
        g.fillRect(X-4.3,Y-.4,8.6,.8);g.fillRect(X-.4,Y-5,.8,10)
      }
    }
    g.globalAlpha=1;
    for(let j=0;j<4;j++){
      const x1=w*[.03,.18,.84,.97][j], x2=w*[.35,.08,.65,.73][j],base=rim+h*.14;
      const top=h*[.44,.24,.36,.17][j];
      const xx=(x1+x2)/2;
      g.beginPath();g.moveTo(x1,base);g.quadraticCurveTo(xx,top,x2,base);
      g.lineWidth=.85;g.strokeStyle=day?'#353ac64a':'#8ea5ff45';g.stroke();
      const u=(t*(.105+j*.008)+.3*j)%1;
      const X=x1*(1-u)+x2*u,Y=base-2*(base-top)*u*(1-u);
      bloom(g,X,Y,12,[day?'#4658dfb5':'#69dfffcd','#8c95ff00']);g.fillStyle=day?'#4754bd':'#fff';dot(g,X,Y,1.92)
    }
    const grad=g.createLinearGradient(0,0,w,0);
    [day?'#9aa2ff':'#7046ec','#5688ff',day?'#fbffff':'#a2ffff','#6bb4ff','#855aff'].forEach((color,i)=>grad.addColorStop(i/4,color));
    const disc=g.createLinearGradient(0,rim,0,h);
    (day?['#b8d8ff','#d2dfff','#ecf1ff','#f8faff']:['#254fad','#14246a','#0c133c','#060913']).forEach((v,i)=>disc.addColorStop(i/3,v));
    g.save();g.beginPath();g.arc(cx,cy,r,PI,tau);g.closePath();
    g.fillStyle=disc;g.fill();
    for(const [line,alpha] of [[70,.045],[32,.07],[16,.12],[7,.22],[1.8,1]]){
      g.lineWidth=line;g.strokeStyle=grad;g.globalAlpha=alpha;g.stroke()
    }
    g.clip();g.fillStyle=ink;
    // Visible hemisphere in perspective, with a gentle rotation about its vertical axis.
    const spacing=Math.max(6,w/184),arc=spacing/r;
    let row=0;
    for(let a=.042;a<1.15;a+=arc*1.48,row++){
      const y=cy-r*cos(a);if(y>h)break;
      const span=r*sin(a),dy=(y-rim)/(h-rim);
      const count=Math.ceil(PI*span/spacing);
      g.globalAlpha=(1-dy)**2*(day?.5:.82);
      for(let n=0;n<count;n++){
        const angle=((n+.5)*PI/count+t*.022)%PI;
        const x=cx+span*cos(angle);
        if(x<0||x>w)continue;
        const shine=.5+.5*cos(x*.008+row*.25+t);
        const size=(.65+.7*shine+.88*(n%13===0))*(1+dy);
        g.fillRect(x,y,size,size)
      }
    }
    g.restore();g.globalAlpha=1;
    g.translate(cx,rim);g.scale(1,.135);
    bloom(g,0,0,broad*.8,day?['#ffffffdf','#9edcff95','#77aaff00']:['#ecffff','#66e8ff99','#488bff3c','#186bfa00']);
    g.scale(1,1.8);bloom(g,Math.sin(t*.32)*broad*.52,0,broad*.2,['#ffffffb0','#b2eaff33','#aaddff00']);
  },24);
})();
