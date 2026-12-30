(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const nav = $('nav'), menu = $('menu');
  function toggleNav(open){
    nav.classList.toggle('open',open);
    menu.setAttribute('aria-expanded',open);
    menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');
  }
  menu.onclick=()=>toggleNav(!nav.classList.contains('open'));
  document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleNav(false)});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && nav.classList.contains('open')){toggleNav(false);menu.focus()}
  });
  $('market-art').innerHTML='<div class="mrow"><span>India</span><i></i><b>63 min</b></div><div class="mrow"><span>Canada</span><i></i><b>43.5 min</b></div>';
  const filters=document.querySelectorAll('[data-filter]');
  for(const button of filters)button.onclick=()=>{
    const filter=button.dataset.filter;
    for(const item of filters)item.setAttribute('aria-pressed',item===button);
    for(const card of document.querySelectorAll('article')){
      card.hidden=filter!=='all'&&!card.dataset.type.split(' ').includes(filter);
    }
    window.dispatchEvent(new Event('filter-projects'));
  };
  const comparison='<div class="case-example"><h4>Tasks with no offer within 24 hours</h4>'+
    '<div class="comparison" role="group" aria-label="Compare service mixes"><button data-mix="0" aria-pressed="true">Original mix</button><button data-mix="1" aria-pressed="false">Equal mix</button></div>'+
    '<div class="bar">India<div><i style="width:88.32%"></i></div><b>22.08%</b></div><div class="bar">Canada<div><i style="width:60%"></i></div><b>15.00%</b></div>'+
    '<p id="finding" aria-live="polite"></p></div>';
  const work={
    rag:{
      name:'Offline Multimodal Assistant', type:'AI / ML  ·  PYTHON',
      repo:'offline-multimodal-rag-ai-assistant', file:'/blob/main/rag.py', link:'Retrieval code',
      body:'<p>How can someone ask a question about lecture notes or a recording without sending those files to a cloud service? Our team built a desktop assistant that runs the search and answer generation on the same computer.</p>'+
        '<h3>Finding the source</h3><p>The Python app extracts text from PDF, DOCX and text files. Vosk turns speech into text. A MiniLM model encodes the question and the available material so the app can rank them by cosine similarity.</p>'+
        '<h3>When the match is weak</h3><p>The app only uses a source if its score exceeds 0.3. It sends up to 800 characters from the best match to a local, quantized Mistral 7B model through llama-cpp-python. A relevant passage later in a long document can be missed.</p>'+
        '<h3>What I would test next</h3><p>I would compare document retrieval with passage retrieval on questions with known source locations, including questions the files cannot answer.</p>'+
        '<div class="case-example"><strong>EduAIthon 2026 · GITAM Bengaluru</strong><p>Runner-up and Outstanding Project Award</p></div>'
    },
    ledger:{
      name:'LedgerLine',type:'BACKEND  ·  FASTAPI / POSTGRESQL',
      repo:'LedgerLine',file:'/blob/master/backend/tests/test_concurrency.py',link:'Concurrency tests',
      body:'<p>If a transfer succeeds but the connection drops before the response arrives, a retry should never move money a second time. I built an educational ledger to explore how to keep that promise.</p>'+
        '<h3>Two entries for one transfer</h3><p>FastAPI and SQLAlchemy record both sides in PostgreSQL. For a simulated ₹2,500 transfer, the debit and credit must add up to zero. A shared reference makes the entries traceable.</p>'+
        '<h3>What could break?</h3><p>Two requests can arrive before either transaction completes. The pytest suite sends concurrent requests with the same idempotency key and checks that only one transfer posts. It also tests whether competing withdrawals and transfers can overdraw an account.</p>'
    },
    market:{
      name:'Marketplace Analytics',type:'DATA  ·  SQL / PANDAS / EXCEL',
      repo:'bharathprabha1/tree/main/Marketplace-Analytics/Time-to-First-Offer',file:'/first_offers.sql',link:'SQL query',
      body:'<p>In this AI-assisted study of synthetic marketplace data, 89 of 480 eligible tasks received no offer within a day. India had a higher overall no-offer rate, even though it had a lower rate in each of the four service categories.</p>'+
        comparison+'<h3>Why the result flips</h3><p>The sample for India contains more tasks in categories with high no-offer rates. Giving cleaning, moving, repairs and tutoring equal weight changes which country has the lower rate. I would investigate repairs first. They account for 49 of the 89 unanswered tasks.</p>'+
        '<h3>Checking the counts</h3><p>I excluded eight posts without a full day of follow-up. SQL ranks offers by timestamp with ROW_NUMBER and keeps unmatched tasks with a LEFT JOIN. A separate pandas calculation agrees on wait times, offer counts and no-offer flags for every eligible task.</p>'
    },
    waste:{
      name:'Smart Waste Management',type:'WEB / DATA  ·  REACT / LEAFLET',
      repo:'mswip',file:'/blob/main/frontend/src/utils/truckAssignment.js',link:'Dispatch logic',
      body:'<p>When several bins are filling up at once, which truck should respond? This dashboard models waste collection in Vijayawada using simulated bin levels and vehicle positions.</p>'+
        '<h3>Seeing demand on a map</h3><p>A React interface uses Leaflet markers to show the fleet and bin status. Heatmaps make it easier to spot clusters of bins that need attention.</p>'+
        '<h3>Choosing a truck</h3><p>The assignment logic checks which trucks are available and have no current destination before comparing distances. Skipping vehicles already on a job avoids dispatching the same truck to two locations.</p>'+
        '<h3>What I would test next</h3><p>The closest truck by distance may still be slower by road. I would compare route times across the same simulated pickups and measure the time each full bin spends waiting.</p>'
    },
    shop:{
      name:'Form &amp; Field',type:'WEB · REACT / JAVASCRIPT',
      repo:'form-field-storefront', file:'/blob/main/TESTING.md',link:'Test notes',
      body:'<p>I built a storefront for everyday essentials in two versions. Both let visitors browse a catalogue and manage a cart. The checkout is a demonstration, with no real payments.</p>'+
        '<h3>Two ways to build the same shop</h3><p>The first version uses HTML, CSS, Bootstrap and JavaScript modules. The second uses React. Comparing them made it easier to see where shared component state helps, particularly when cart quantities change.</p>'+
        '<div class="case-example"><h4>Explore the build</h4><div class="related">'+
        ['React version','Design study','Engineering evidence'].map((title,i)=>'<a href="https://form-field-storefront.recentbeaver16.chatgpt.site/'+['react','design','evidence'][i]+'/" target="_blank" rel="noopener">'+title+'</a>').join('')+'</div></div>'
    },
    recon:{
      name:'ReconLens',type:'AI / BACKEND · PYTHON',
      repo:'ReconLens',file:'/blob/cursor/initial-repo-structure/backend/app/reconciliation/engine.py',link:'Matching engine',
      body:'<p>Which bank entry belongs to a payment? The reconciliation engine looks for a reference match first. If that fails, it can use an amount and date within configured tolerances. An external record can only be used once.</p>'+
        '<h3>Where AI fits</h3><p>Python handles the matching and arithmetic. The investigator uses structured evidence to explain exceptions. Keeping those jobs separate makes it possible to check the figures independently of the explanation.</p>'
    },
    campus:{
      name:'Campus Connect',type:'FULL STACK · MERN',
      repo:'Campus-Connect',file:'/tree/main/Screenshots',link:'Screenshots',
      body:'<p>Placement activity crosses three groups. Alumni publish jobs, students apply, and administrators manage the people and postings in the system.</p>'+
        '<h3>One job, three views</h3><p>The React application presents a different dashboard to each role. The Express backend connects those workflows to job, account and application records in MongoDB.</p>'
    },
    stay:{
      name:'StaySync',type:'WEB · JAVASCRIPT / FIREBASE',
      repo:'StaySync-App',file:'/blob/main/script.js',link:'Matching logic',
      body:'<p>A student looking for a roommate might care more about a quiet room at night than a shared hobby. This prototype gives all 16 checks the same weight and suggests the highest-scoring applicant at or above 80%.</p>'+
      '<h3>How scoring works</h3><p>Fifteen fields count as a match when the values agree. The last point is for sharing at least one language. Giving students control over the most important preferences would be a useful next experiment.</p>'
    },
    urban:{
      name:'Urban Waste Simulator',type:'SIMULATION · FLASK / PYTHON',
      repo:'Urban-Waste-Management-System-',file:'/blob/main/app.py',link:'Simulation code',
      body:'<p>I used a Flask simulation to explore a pickup rule near Koppuravuru. Bins fill at different rates. An active bin becomes a pickup candidate once its fill level reaches 80%.</p>'+
      '<h3>What is being simulated?</h3><p>The Python service exposes bin levels, collection workers and event logs. The readings are simulated. This project focuses on the service logic, while Smart Waste Management focuses on map-based dispatch in Vijayawada.</p>'
    },
    sql:{
      name:'SQL &amp; PL/SQL Lab',type:'COURSEWORK · WIPRO DSE',
      repo:'WIPRO_DSE',file:'/blob/main/PLSQL.md',link:'PL/SQL exercises',
      body:'<p>I used practice schemas to explore joins, subqueries, set operators and grouped reports. The PL/SQL exercises add variables, control flow and output to those queries.</p>'+
      '<h3>When a commission is missing</h3><p>In the salary exercise, adding a null commission directly yields a null result. NVL(comm, 0) treats a missing commission as zero, so the base salary still contributes to the total.</p>'
    }
  };

  // Small, self-contained examples. No data is sent to a project backend.
  const demos={
    rag:['Try a sample lookup','Example notes say “Mistral runs locally.” Choose a question to see how a grounded response differs from an unsupported one.',['Which model?','What budget?'],['Mistral. The model is named in the notes.','The notes contain no budget. There is no supporting passage for an amount.']],
    waste:['Try a dispatch','A full bin has two nearby vehicles. Truck A is 0.8 km away and Truck B is 1.6 km away.',['Both free','A busy','Both busy'],['Dispatch Truck A. It is the closest available truck.','Dispatch Truck B. The nearer truck is already assigned.','Keep this pickup in the queue until a truck is free.']],
    campus:['Explore the roles','Follow a sample software internship through the placement portal.',['Alumni','Student','Admin'],['Publish an opening, manage the listing and review applicants.','Filter the job list, apply to the opening and follow the application status.','Verify the posting account and monitor listings and applications.']],
    sql:['Test the expression','The sample employee has a base salary of ₹30,000 and no recorded commission.',['sal + comm','sal + NVL(comm, 0)'],['NULL. Adding an unknown value returns an unknown result.','₹30,000. NVL substitutes zero for the missing commission.']]
  };
  const sliders={
    stay:['Preferences in common',0,16,1,14,n=>[n+' of 16',Math.round(100*n/16)+'% match. '+(n>=13?'Above the suggestion threshold.':'Below the 80% threshold.')]],
    urban:['Fill level of an active bin',0,100,1,84,n=>[n+'%',n>=80?'Ready for collection. An available truck can be assigned.':'Continue monitoring. The pickup threshold is 80%.']],
    recon:['Settlement on a ₹12,500 payment',11500,13500,50,12000,n=>['₹'+n.toLocaleString('en-IN'),n===12500?'The amounts balance.':'The settlement is ₹'+Math.abs(12500-n).toLocaleString('en-IN')+(n>12500?' above':' below')+' the payment. Check the supporting entries.']]
  };
  function sample(key){
    if(!demos[key]&&!sliders[key])return;
    const panel=document.createElement('div');panel.className='case-example experiment';
    if(demos[key]){
      const [title,prompt,choices,answers]=demos[key];
      panel.innerHTML='<small>Interactive example</small><h4>'+title+'</h4><p>'+prompt+'</p><div class="comparison">'+choices.map(c=>'<button type="button">'+c+'</button>').join('')+'</div><output></output>';
      const buttons=panel.querySelectorAll('button');
      const show=i=>{
        buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
        panel.querySelector('output').textContent=answers[i];
      };
      buttons.forEach((b,i)=>b.onclick=()=>show(i));show(0);
    }else{
      const [title,min,max,step,initial,describe]=sliders[key];
      panel.innerHTML='<small>Interactive example</small><h4><label for="measure">'+title+'</label></h4><b></b><input type="range" id="measure" min="'+min+'" max="'+max+'" step="'+step+'" value="'+initial+'"><output for="measure"></output>';
      const input=panel.querySelector('input');
      input.oninput=()=>{
        const [label,result]=describe(input.valueAsNumber);
        panel.querySelector('b').textContent=label;input.setAttribute('aria-valuetext',label);
        panel.querySelector('output').textContent=result;
      };input.oninput();
    }
    body.querySelector('p').after(panel);
  }

  const modal=$('details'),body=$('case-body');
  function displayMix(index){
    const values=index?[16.25,18.42]:[22.08,15];
    body.querySelectorAll('.bar').forEach((row,i)=>{
      row.querySelector('i').style.width=(4*values[i])+'%';
      row.querySelector('b').textContent=values[i].toFixed(2)+'%';
    });
    body.querySelectorAll('[data-mix]').forEach((el,i)=>el.setAttribute('aria-pressed',index===i));
    $('finding').textContent=index?'With each category weighted at 25%, India’s rate is 2.17 percentage points lower.':'With the original category mix, India’s rate is 7.08 percentage points higher.';
  }
  let returnHash='';
  for(const btn of document.querySelectorAll('[data-open]')){
    btn.setAttribute('aria-haspopup','dialog');
    btn.onclick=()=>{
      const key=btn.dataset.open,project=work[key];
      const base='https://github.com/bharathprabha1/'+project.repo;
      let file=base+project.file;
      if(key==='market')file=file.replace('/tree/main/','/blob/main/');
      $('case-type').textContent=project.type;
      body.innerHTML='<h2 id="case-name">'+project.name+'</h2>'+project.body+
        '<div class="case-actions"><a class="btn primary" href="'+base+'" target="_blank" rel="noopener"><svg><use href="#github"/></svg>GitHub</a>'+
        '<a class="btn" href="'+file+'" target="_blank" rel="noopener">'+project.link+'</a></div>';
      sample(key);
      const live=$('project-'+key).querySelector('.visit');
      if(live){
        const link=live.cloneNode(true);
        link.className='btn';
        body.querySelector('.case-actions').append(link);
      }
      if(key==='market'){
        body.querySelectorAll('[data-mix]').forEach((el,i)=>el.onclick=()=>displayMix(i));
        displayMix(0);
      }
      returnHash=location.hash.startsWith('#project-')?'#work':location.hash;
      modal.showModal();modal.scrollTop=0;
      if(location.hash!=='#project-'+key) updateHash('#project-'+key);
    }
  }
  function updateHash(value){try{history.replaceState(null,'',value)}catch{}}
  function openFromURL(){
    const key=location.hash.slice(9);
    if(!location.hash.startsWith('#project-')||!Object.hasOwn(work,key))return;
    const card=$('project-'+key);
    if(card.hidden)document.querySelector('[data-filter="all"]').click();
    document.querySelectorAll('article').forEach(item=>item.classList.toggle('selected',item===card));
    window.dispatchEvent(new CustomEvent('focus-project',{detail:key}));
    if(!modal.open)card.querySelector('[data-open]').click();
  }
  openFromURL();
  window.addEventListener('hashchange',openFromURL);
  modal.addEventListener('close',()=>{
    if(location.hash.startsWith('#project-'))updateHash(returnHash||location.pathname+location.search);
  });
  $('close').onclick=()=>modal.close();
  modal.addEventListener('click',e=>{
    const r=modal.getBoundingClientRect();
    if(e.target===modal&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))modal.close()
  });
  let clearMessage;
  $('copyEmail').onclick=async()=>{
    const status=$('copied');
    try{
      await navigator.clipboard.writeText($('email').textContent);
      status.textContent='Email copied';
      $('copyEmail').querySelector('use').setAttribute('href','#check');
    }catch(error){
      const range=document.createRange();range.selectNodeContents($('email'));
      const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
      status.textContent='Address selected. Use Copy to save it.';
    }
    clearTimeout(clearMessage);clearMessage=setTimeout(()=>{status.textContent='';$('copyEmail').querySelector('use').setAttribute('href','#copy')},2700);
  };
})();
