(() => {
  "use strict";
  const canvas=document.getElementById("knot"), ctx=canvas.getContext("2d");
  const control=document.getElementById("motion"), reduce=matchMedia("(prefers-reduced-motion: reduce)");
  const {sin,cos,PI}=Math, tau=2*PI;
  let seed=36843;
  function random(){seed=seed*16807%2147483647;return seed/2147483647;}
  function fit(c){
    const {width:w,height:h}=c.getBoundingClientRect();
    if(!w||!h) return;
    const dpr=Math.min(2,window.devicePixelRatio||1);
    c.width=Math.round(w*dpr); c.height=Math.round(h*dpr);
    c.getContext("2d").setTransform(dpr,0,0,dpr,0,0);
    return [w,h];
  }
  // A trefoil swept with a fluted tube. Each strand follows the moving normal plane.
  function spine(t){
    return [sin(t)+2*sin(2*t),cos(t)-2*cos(2*t),-1.28*sin(3*t)];
  }
  const N=420, M=58, count=N*M, points=new Float32Array(count*4), xy=new Float32Array(count*3);
  for(let j=0;j<M;j++)for(let i=0;i<N;i++){
    const t=tau*(i+random()*.56)/N;
    const [x,y,z]=spine(t),[a,b,c]=spine(t+.0005);
    let dx=a-x,dy=b-y,dz=c-z;
    const norm=Math.hypot(dx,dy,dz); dx/=norm;dy/=norm;dz/=norm;
    const d=Math.hypot(dx,dy), ux=dy/d,uy=-dx/d;
    const s=tau*j/M+2*t+.6*sin(t*3)+.012*random();
    const spread=random(),extra=spread<.09?random()**2*.7:0;
    const r=.77+.064*sin(s*7+3*t)+.032*random()+extra;
    const k=4*(j*N+i);
    points[k]=x+r*(cos(s)*ux-sin(s)*dz*uy);
    points[k+1]=y+r*(cos(s)*uy+sin(s)*dz*ux);
    points[k+2]=z+r*sin(s)*(dx*uy-dy*ux);
    points[k+3]=extra>0?.5+random()*.5:.85+random()*.53+.08*cos(s*6);
  }
  const inks=Array.from({length:48},(_,k)=>{
    const z=k/47;
    return 'rgba('+Math.round(105-68*z+54*sin(PI*z))+','+Math.round(85-50*z)+','+Math.round(240+13*cos(z*3))+','+(.3+z*.69)+')';
  });
  const sprites=Array.from({length:4},(_,i)=>{
    let s=document.createElement("canvas");s.width=s.height=12;
    const g=s.getContext('2d');g.fillStyle=['#5036dc','#7261ff','#b2a2ff','#8879f3'][i];
    g.beginPath();g.arc(6,6,5.65,0,tau);g.fill();return s;
  });
  let w=0,h=0, yaw=0,pitch=0,phase=0,paused=reduce.matches,visible=true;
  let drag=null,frame=0,last=0;
  function draw(){
    if(!w||!h)return;
    ctx.clearRect(0,0,w,h);
    const u=yaw-.22+.21*sin(phase*.74),v=pitch+.17+.17*cos(phase*.83);
    const a=cos(u),b=sin(u),c=cos(v),d=sin(v),e=cos(-.41+phase*.19),f=sin(-.41+phase*.19);
    let xmin=Infinity,xmax=-Infinity,ymin=Infinity,ymax=-Infinity;
    for(let i=0,k=0;i<count;i++,k+=4){
      let x=points[k],y=points[k+1],z=points[k+2];
      const rx=x*a+z*b,rz=z*a-x*b,ry=y*c-rz*d;
      z=rz*c+y*d;
      const p=1/(1-.035*z);
      x=(rx*e-ry*f)*p;y=(rx*f+ry*e)*p;
      xy[3*i]=x;xy[3*i+1]=y;xy[3*i+2]=z;
      if(points[k+3]>=1){xmin=Math.min(x,xmin);xmax=Math.max(x,xmax);ymin=Math.min(y,ymin);ymax=Math.max(y,ymax)}
    }
    const s=Math.min(w*.9/(xmax-xmin),h*.865/(ymax-ymin)),ox=(w-s*(xmin+xmax))/2,oy=h*.48-s*(ymin+ymax)/2;
    const scale=Math.max(.68,Math.min(1.45,s/60));
    // Depth bins let the nearer strands occlude the back without sorting every frame.
    const bins=Array.from({length:48},()=>[]);
    for(let i=0;i<count;i++)bins[Math.max(0,Math.min(47,Math.floor(24+xy[3*i+2]*6.4)))].push(i);
    for(let j=0;j<48;j++){
      ctx.fillStyle=inks[j];ctx.beginPath();
      for(const i of bins[j]){
        let x=ox+xy[i*3]*s,y=oy+xy[i*3+1]*s,r=points[4*i+3]*(.64+j*.0092)*scale;
        ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,tau);
      }
      ctx.fill();
    }
    ctx.globalAlpha=.45;
    for(let i=0;i<count;i+=31){
      const x=ox+xy[3*i]*s,y=oy+xy[3*i+1]*s,r=(1.4+.55*cos(phase+i))*scale;
      ctx.drawImage(sprites[i%4],x-r,y-r,2*r,2*r);
    }
    ctx.globalAlpha=1;
  }
  function loop(t){
    if(!visible||paused||document.hidden||drag){frame=0;last=0;return}
    if(t-last>=40){
      phase+=last?Math.min(90,t-last)*.00034:0;
      last=t;draw();
    }
    frame=requestAnimationFrame(loop);
  }
  function wake(){if(!frame&&visible&&!paused&&!document.hidden&&!drag)frame=requestAnimationFrame(loop)}
  function setPaused(value){
    paused=value;
    const label=paused?'Play rotation':'Pause rotation';
    control.setAttribute('aria-label',label);control.title=label;
    control.querySelector('path').setAttribute('d',paused?'M6 4 15 10 6 16Z':'M7 5v10m6-10v10');
    wake();
  }
  control.addEventListener('click',()=>setPaused(!paused));
  reduce.addEventListener('change',()=>setPaused(reduce.matches));
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    drag=[e.clientX,e.clientY,yaw,pitch];canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag||!e.isPrimary)return;
    yaw=drag[2]+(e.clientX-drag[0])*.009;pitch=drag[3]-(e.clientY-drag[1])*.009;draw();
  });
  canvas.addEventListener('lostpointercapture',()=>{drag=null;wake()});
  canvas.addEventListener('keydown',e=>{
    if(!['ArrowRight','ArrowLeft','ArrowDown','ArrowUp'].includes(e.key))return;
    e.preventDefault();
    yaw+=(e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0)*.18;
    pitch+=(e.key==='ArrowDown'?-1:e.key==='ArrowUp'?1:0)*.18;draw();
  });
  new ResizeObserver(()=>{const size=fit(canvas);if(size){[w,h]=size;draw()}}).observe(canvas);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake()}).observe(canvas);
  document.addEventListener('visibilitychange',wake);
  window.addEventListener('page-motion',e=>setPaused(e.detail));
  setPaused(paused);

  function illustration(id,fn){
    const el=document.getElementById(id);
    new ResizeObserver(()=>{
      const size=fit(el);if(!size)return;
      const g=el.getContext('2d');g.scale(size[0]/600,size[1]/324);fn(g)
    }).observe(el);
  }
  illustration('map-art',g=>{
    g.save();g.translate(295,166);g.rotate(-.32);
    for(let x=-440;x<450;x+=68)for(let y=-370;y<380;y+=45){
      g.fillStyle=(x+y)%5===0?'#1d534e':'#223150';g.fillRect(x+3,y+3,62,39);
      g.fillStyle='#384864';g.fillRect(x,y,68,2);g.fillRect(x,y,2,45);
    }
    function line(color,width,...pts){
      g.beginPath();g.strokeStyle=color;g.lineWidth=width;g.lineJoin='round';g.lineCap='round';
      for(const p of pts)g.lineTo(...p);g.stroke();
    }
    line('#156a96',46,[-400,-260],[-285,-140],[-260,-65],[-250,62],[-158,145],[-125,280]);
    for(let i=-2;i<=2;i++)line('#556886',9,[-440,-10+135*i],[440,-10+135*i]);
    for(let i=-1;i<=1;i++)line('#556886',9,[-32+204*i,-380],[-32+204*i,380]);
    const route=[[-236,125],[-168,125],[-168,35],[-32,35],[-32,-55],[104,-55],[104,-10],[172,-10],[172,35],[240,35]];
    line('#181e47',13,...route);line('#baa4ff',7,...route);
    for(const [x,y,fill] of [[-236,125,'#5a4cde'],[-168,35,'#09a782'],[-32,-55,'#09a782'],[104,-10,'#ef8732'],[240,35,'#5146d6'],[38,126,'#e88935'],[173,81,'#09a782'],[-102,-100,'#09a782']]){
      for(const [r,color] of [[21,fill+'2b'],[12,'white'],[8,fill]]){g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=color;g.fill()}
    }
    g.restore();
  });
})();
