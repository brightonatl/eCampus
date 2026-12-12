// Single-page navigation: switching sections never reloads, so the RFID serial connection stays open.
function go(){
  let r=location.hash.slice(1)||'index'; if(!VIEWS[r]) r='index';
  const v=VIEWS[r]; document.body.dataset.page=r;
  document.title=r==='index'?'Brighton eCampus':v.title+' | Brighton eCampus';
  $('pageTitle').textContent=v.title; $('pageSub').textContent=v.sub;
  $('steps').innerHTML=steps[r]?'<div class="steps" aria-label="Instructions">'+steps[r].map((x,i)=>`<span class="step"><b>${i+1}</b>${x}</span>`).join('')+'</div>':'';
  document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.dataset.route===r));
  $('notice').textContent=''; $('notice').className='';
  window.onStudentScan=null; $('content').innerHTML='';
  v.start(); window.scrollTo(0,0);
}
addEventListener('hashchange',go); go();
