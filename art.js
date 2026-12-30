(() => {
  'use strict';
  const {sin,cos,PI,exp}=Math, tau=2*PI;
  // All background graphics are responsive and generated locally.
  function canvasArt(id,draw,aspect){
    const canvas=document.getElementById(id),ctx=canvas.getContext('2d');
    const render=()=>{
      const {width:w,height:h}=canvas.getBoundingClientRect();
      if(!w||!h)return;
      const dpr=Math.min(window.devicePixelRatio||1,2);
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
      if(aspect)ctx.setTransform(canvas.width/600,0,0,canvas.height/324,0,0);
      else ctx.setTransform(canvas.height/560,0,0,canvas.height/560,canvas.width/2,0);
      draw(ctx,560*w/h,document.documentElement.dataset.theme==='light');
    };
    new ResizeObserver(render).observe(canvas);
    if(!aspect)window.addEventListener('portfolio-theme',render);
  }
  function stops(gradient,colors){
    colors.forEach((v,i)=>gradient.addColorStop(i/(colors.length-1),v));
    return gradient;
  }
  function halo(g,x,y,r,colors){
    const fill=stops(g.createRadialGradient(x,y,0,x,y,r),colors);
    g.fillStyle=fill;
    g.fillRect(x-r,y-r,r*2,r*2);
  }
  function star(g,x,y,r,color){
    g.save();g.translate(x,y);g.scale(r,r);g.fillStyle=color;g.beginPath();
    g.moveTo(0,-1.35);g.bezierCurveTo(.06,-.11,.11,-.08,1,0);g.bezierCurveTo(.11,.08,.06,.11,0,1.35);
    g.bezierCurveTo(-.06,.11,-.11,.08,-1,0);g.bezierCurveTo(-.11,-.08,-.06,-.11,0,-1.35);
    g.fill();g.restore();
  }
  function seeded(seed){return ()=>((seed=seed*16807%2147483647)/2147483647)}
  function field(g,width,light){
    const rand=seeded(732),y=273;
    const tint=light?'#435dc7':'#97caff';
    halo(g,-94,256,336,light?['#53c8ff66','#79aaff31','#58a7ff00']:['#116dffcf','#136aff64','#1186fa00']);
    halo(g,130,310,328,light?['#a75fff77','#aa6eff33','#ce91ff00']:['#7848ffcc','#5819ee52','#703af000']);
    const ring=(r,alpha,line,color,dash=[])=>{
      g.save();g.strokeStyle=color;g.globalAlpha=alpha;g.lineWidth=line;g.setLineDash(dash);
      g.beginPath();g.arc(0,y,r,0,tau);g.stroke();g.restore()
    };
    ring(247,.45,1.2,tint,[1,7]);ring(232,.32,.68,tint);
    // Fine light trails curve through the illustration, behind the portrait.
    for(let j=0;j<2;j++){
      const palette=stops(g.createLinearGradient(-520,0,504,0),light?['#1386ff00','#337dff','#27b2f7','#7842ff','#b94aff','#8d60ff00']:['#0b6dea00','#135dff','#4bedff','#4273ff','#b167ff','#8552ff00']);
      for(let i=0;i<80;i++){
        let t=i/79;
        g.beginPath();g.moveTo(-680,252+t*190);
        if(!j){
          g.bezierCurveTo(-432,131+260*t,-410,457-60*t,-240,345+61*t);
          g.bezierCurveTo(-100,245+128*t,138,505-90*t,355,218+125*t);
          g.bezierCurveTo(428,132+133*t,495,167+221*t,661,200);
        }else{
          g.bezierCurveTo(-426,500-170*t,-310,220+55*t,-186,385+56*t);
          g.bezierCurveTo(-26,483-72*t,230,213+55*t,350,355+42*t);
          g.bezierCurveTo(428,478-53*t,510,195+180*t,650,260);
        }
        g.globalAlpha=(light?.24:.42)*(.3+.7*sin(t*9)**2)*(j?.62:1);
        g.strokeStyle=palette;g.lineWidth=.6+cos(t*6)*.36;g.stroke();
      }
    }
    g.globalAlpha=1;
    const glass=stops(g.createLinearGradient(-198,135,160,410),light?
      ['#8ae5fe','#6b97ff','#897eff','#ae85f6']:['#0867be','#083574','#1a1548','#6336c4']);
    g.beginPath();g.arc(0,y,204,0,tau);g.fillStyle=glass;g.fill();
    const iridescent=stops(g.createRadialGradient(0,y,50,0,y,204),light?['#ebf9ff88','#c5c5ff44','#decfff00','#f6f3ff55']:['#02133066','#0316304f','#1974dd11','#4674fc22','#78eeff58']);
    g.fillStyle=iridescent;g.fill();
    const rim=stops(g.createLinearGradient(-190,150,178,405),['#a5fcff','#31bcff','#678aff','#9360ff','#e1bdff']);
    for(const [l,a] of [[33,.034],[18,.08],[8,.11],[4,.26],[1.45,.96]]) ring(204,a,l,rim);
    for(let i=0;i<1160;i++){
      const x=(rand()-.5)*width,v=rand()*560;
      g.fillStyle=tint;g.globalAlpha=(.1+.7*rand())*(.95-Math.abs(x)/width);
      const size=rand()**4*1.45+.32;g.fillRect(x,v,size,size)
    }
    g.globalAlpha=1;
    for(const [x,v,r] of [[-166,93,5.4],[178,145,3],[300,344,4.8],[-310,252,3],[-164,438,3.2],[232,411,3.6]]){
      halo(g,x,v,r*3.8,light?['#ffffffcf','#4575ff00']:['#a0dcff99','#668eff24','#451aff00']);star(g,x,v,r,light?'#476dff':'#fff')
    }
  }
  canvasArt('field',field,false);
  function neural(g,time){
    const rand=seeded(287);
    halo(g,445,174,209,['#9845fbcc','#7c4bf64a','#5527f500']);
    g.globalCompositeOperation='lighter';
    const ink=stops(g.createLinearGradient(0,0,600,0),['#602fd6','#a138ff','#3968ff','#23bbff']);
    for(let i=0;i<74;i++){
      const t=i/73;const drift=sin(time*1.45+t*3)*20;g.lineWidth=.7;g.strokeStyle=ink;g.globalAlpha=.12+.19*t;
      g.beginPath();g.moveTo(-20,144+t*20);
      g.bezierCurveTo(73,325-t*205,125,13+t*277,220,164+t*30+drift);
      g.bezierCurveTo(292,296-t*168,361,159,445,182);
      g.bezierCurveTo(530,176-t*39,555,242,622,98+t*128);g.stroke();
    }
    g.save();g.translate(445,165);g.rotate(-.42+.105*sin(time*.86));
    for(let i=0;i<103;i++){
      const u=(i/102-.5)*Math.PI;
      const r=cos(u)*(109+7*sin(u*10+time));
      const m=123*cos(u)+7;
      g.fillStyle=i%4?'#7377ea':'#c5adff';
      g.globalAlpha=.22+rand()*.58;
      for(let j=0;j<m;j++){
        const v=(j+i*.3)/m*tau;
        const variation=(1+.17*cos(v*3+4*u+time*1.26)+.06*sin(u*8-v*2+time));
        const x=r*cos(v)*variation+7*cos(u*9)+rand();
        const y=128*sin(u)+17*cos(u)*cos(v*4+7*u-time)+rand();
        const k=.45+1.04*(.5+.5*sin(v))+.6*rand();
        g.fillRect(x,y,k,k);
      }
    }
    g.restore();
    for(let j=0;j<370;j++){
      g.globalAlpha=rand()*.65;g.fillStyle='#947bff';
      g.fillRect(225+rand()*366,rand()*324,rand()*2,rand()*2);
    }
  }
  window.drawNeuralArt=neural;
  canvasArt('currents',g=>{
    g.globalCompositeOperation='screen';
    halo(g,380,215,265,['#12a27e91','#00826e20','#00dab200']);
    const ink=stops(g.createLinearGradient(0,40,450,200),['#0acb9c50','#41f8bd','#138e91']);
    for(let i=0;i<64;i++){
      let k=i*5.3;
      g.beginPath();g.strokeStyle=ink;g.globalAlpha=.3+.12*cos(.18*i);g.lineWidth=.97;
      g.moveTo(-60,106+k*.74);g.lineTo(39+k*.22,106+k*.74);
      g.bezierCurveTo(184+k*.24,110+k*.74,150+k*.28,288+k*.82,278+k*.22,122+k*.65);
      g.bezierCurveTo(420+k*.22,-48+k*.56,435+k*.22,107+k*.34,650,-90+k*.73);g.stroke();
    }
  },true);
})();
