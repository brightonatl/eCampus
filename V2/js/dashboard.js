VIEWS['index']={title:'Student dashboard',sub:'Tap your student card to see your attendance, books and wallet.',start(){
let sid=null,timer=null;
const svg=(p,w=1.6)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const cardIcon='<rect x="3" y="6" width="12" height="13" rx="2"/><path d="M18 8q5 4 0 8M15 10q3 2 0 4M6 10h4"/>';
const day=d=>new Date(d+'T00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short'});
const plural=(n,w)=>n+' '+w+(n===1?'':'s');
function idle(s){
  const t=dateKey(),n=s.students.length,present=s.attendance.filter(x=>x.date===t).length,
    issued=s.loans.filter(x=>x.status==='Issued').length,shelf=s.books.filter(x=>x.available).length,
    sales=s.transactions.filter(x=>x.type==='Purchase'&&dateKey(new Date(x.timestamp))===t).reduce((a,x)=>a-x.amount,0),
    held=s.students.reduce((a,x)=>a+x.walletBalance,0);
  const svc=(cls,href,i,title,big,label)=>`<a class="tile svc ${cls}" href="#${href}"><div class="svc-head"><span class="tile-icon">${svg(icons[i])}</span><h2>${title}</h2><span class="go" aria-hidden="true">→</span></div><div class="tile-stat"><span class="big">${big}</span><span>${label}</span></div></a>`;
  return `<div class="home idle">
    <section class="tile hero-tap"><div class="tap-visual" aria-hidden="true">${svg(cardIcon,1.4)}</div>
      <h2>Tap your student card</h2><p>Hold your card near the reader. Your personal dashboard opens instantly.</p>
      <ol class="how-mini"><li>Tap card</li><li>See your dashboard</li><li>Pick a service</li></ol></section>
    <div class="home-right">
      ${svc('att','attendance',1,'Attendance',`${present}<small> / ${n}</small>`,'present today')}
      ${svc('lib','library',2,'Library',issued,`issued · ${shelf} on shelf`)}
      ${svc('food','canteen',3,'Canteen',esc(money(sales)),'sales today')}
      ${svc('wal','wallet',4,'Wallet',esc(money(held)),`held by ${n} students`)}
      <section class="tile list act"><p class="eyebrow">Recent activity</p><div class="list-body">${s.activity.length?s.activity.slice(0,15).map(x=>`<div class="list-row"><span>${esc(x.text)}</span><span class="muted small">${esc(fmt(x.timestamp))}</span></div>`).join(''):'<p class="muted">No activity yet. Tap a card to begin.</p>'}</div></section>
    </div></div>`;
}
function student(s,st){
  const t=dateKey(),mine=x=>x.studentId===st.studentId;
  const presentToday=s.attendance.some(x=>mine(x)&&x.date===t);
  const days=new Set(s.attendance.filter(mine).map(x=>x.date)).size;
  const loans=s.loans.filter(l=>mine(l)&&l.status==='Issued');
  const tx=s.transactions.filter(mine), purchases=tx.filter(x=>x.type==='Purchase');
  const spent=purchases.reduce((a,x)=>a-x.amount,0);
  const title=id=>s.books.find(b=>b.bookId===id)?.title||id;
  const nextDue=loans.map(l=>l.dueDate).sort()[0];
  return `<div class="home student">
    <section class="tile profile">
      <div class="profile-top">${avatar(st).replace('class="avatar"','class="avatar xl"')}<button id="doneStudent">Done</button></div>
      <p class="eyebrow">Student dashboard</p>
      <h2>${esc(st.name)}</h2>
      <p class="muted">Class ${esc(st.className)}-${esc(st.section)} · Roll ${esc(st.rollNumber)} · ${esc(st.studentId)}</p>
      <div class="chips"><span class="pill ${presentToday?'ok':'warn'}">${presentToday?'✓ Present today':'Not marked today'}</span><span class="pill">Card ${esc(st.rfidUid)}</span></div>
      <div class="profile-balance"><span class="eyebrow">Wallet balance</span><span class="big">${esc(money(st.walletBalance))}</span><a href="#wallet">View wallet →</a></div>
    </section>
    <div class="home-right">
      <a class="tile mini att" href="#attendance"><p class="eyebrow">Attendance</p><span class="big">${days}</span><span>${days===1?'day':'days'} present</span></a>
      <a class="tile mini lib" href="#library"><p class="eyebrow">Books borrowed</p><span class="big">${loans.length}</span><span>${nextDue?'next due '+esc(day(nextDue)):'none right now'}</span></a>
      <a class="tile mini food" href="#canteen"><p class="eyebrow">Canteen spend</p><span class="big">${esc(money(spent))}</span><span>${plural(purchases.length,'order')}</span></a>
      <section class="tile list books"><p class="eyebrow">My books</p><div class="list-body">${loans.length?loans.map(l=>{const late=l.dueDate<t;return `<div class="list-row"><span>${esc(title(l.bookId))}</span><span class="pill ${late?'error':''}">${late?'Overdue':'Due'} ${esc(day(l.dueDate))}</span></div>`;}).join(''):'<p class="muted">No books borrowed.</p>'}</div></section>
      <section class="tile list tx"><p class="eyebrow">Recent wallet activity</p><div class="list-body">${tx.length?tx.slice(0,10).map(x=>`<div class="list-row"><span class="tx-text"><strong>${esc(x.type)}</strong> <span class="muted small">${esc(x.description)}</span></span><span class="amt ${x.amount<0?'neg':'pos'}">${x.amount<0?'−':'+'}${esc(money(Math.abs(x.amount)))}</span></div>`).join(''):'<p class="muted">No transactions yet.</p>'}</div></section>
    </div></div>`;
}
function render(){const s=load(),st=sid&&s.students.find(x=>x.studentId===sid);$('content').innerHTML=st?student(s,st):idle(s);if(st)$('doneStudent').onclick=()=>{sid=null;clearTimeout(timer);render();};}
const onScan=st=>{if(!st)return;sid=st.studentId;clearTimeout(timer);
  // Return to the welcome screen after 60 s so the next visitor starts fresh.
  timer=setTimeout(()=>{if(window.onStudentScan===onScan){sid=null;render();}},60000);render();};
window.onStudentScan=onScan;
render();
}};
