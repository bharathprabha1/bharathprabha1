(() => {
  const key='bharath-portfolio-theme';
  let theme='dark';
  try { if (localStorage.getItem(key)==='light') theme='light'; } catch {}
  const apply=()=>{
    document.documentElement.dataset.theme=theme;
    document.querySelector('meta[name="theme-color"]').content=theme==='light'?'#f8f9fe':'#090a10';
    const button=document.getElementById('theme');
    if(button){
      button.title=theme==='light'?'Use dark mode':'Use light mode';
      button.setAttribute('aria-label',button.title);
    }
  };
  apply();
  document.addEventListener('DOMContentLoaded',()=>{
    apply();
    document.getElementById('theme').onclick=()=>{
      document.documentElement.classList.add('theme-change');
      theme=theme==='light'?'dark':'light';apply();
      try{localStorage.setItem(key,theme)}catch{}
      window.dispatchEvent(new Event('portfolio-theme'));
      requestAnimationFrame(()=>requestAnimationFrame(()=>document.documentElement.classList.remove('theme-change')));
    };
  });
})();
