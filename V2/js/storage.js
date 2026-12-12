const KEY='brighton.ecampus.v1';
const copy=x=>JSON.parse(JSON.stringify(x));
function seed(){return {...copy(SEED),attendance:[],loans:[],transactions:[],activity:[],seedSig:JSON.stringify(SEED)};}
// data.js is the source of truth: when it changes, students/books/menu are refreshed from it.
// Recorded history (attendance, loans, transactions) and current wallet balances / book availability are kept.
const seedSig=()=>JSON.stringify(SEED);
function syncSeed(s){
  const keep=(list,key)=>Object.fromEntries((list||[]).map(x=>[x[key],x]));
  const oldSt=keep(s.students,'studentId'),oldBk=keep(s.books,'bookId');
  s.students=copy(SEED.students).map(x=>oldSt[x.studentId]?{...x,walletBalance:oldSt[x.studentId].walletBalance}:x);
  s.books=copy(SEED.books).map(x=>oldBk[x.bookId]?{...x,available:oldBk[x.bookId].available}:x);
  s.menu=copy(SEED.menu);
  for(const k of ['attendance','loans','transactions','activity'])s[k]=s[k]||[];
  s.seedSig=seedSig();return s;
}
function load(){let raw=localStorage.getItem(KEY);if(raw===null){let s=seed();save(s);return s;}let s=JSON.parse(raw);if(s.seedSig!==seedSig()){syncSeed(s);save(s);}return s;}
function save(s){localStorage.setItem(KEY,JSON.stringify(s));}
function reset(){save(seed());}
const dateKey=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const stamp=()=>new Date().toISOString();
const id=()=>crypto.randomUUID();
const money=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'}).format(n);
const normalUID=x=>{let s=String(x).trim().toUpperCase().replace(/[\s:-]/g,'');return /^(?:[0-9A-F]{8}|[0-9A-F]{14}|[0-9A-F]{20})$/.test(s)?s.match(/../g).join('-'):null;};
function findStudent(s,uid){return s.students.find(x=>x.active&&normalUID(x.rfidUid)===uid);}
function activeStudent(s,sid){let x=s.students.find(x=>x.studentId===sid&&x.active);if(!x)throw Error('Scan an active student card first.');return x;}
function log(s,text){s.activity.unshift({text,timestamp:stamp()});}
function attendance(s,sid){let st=activeStudent(s,sid), date=dateKey();if(s.attendance.some(x=>x.studentId===sid&&x.date===date))return false;s.attendance.push({recordId:id(),studentId:sid,date,time:stamp(),status:'Present'});log(s,st.name+' marked present');return true;}
function loan(s,sid,bid,mode){let st=activeStudent(s,sid), b=s.books.find(x=>x.bookId===bid);if(!b)throw Error('Select a book.');if(mode==='issue'){if(!b.available||s.loans.some(x=>x.bookId===bid&&x.status==='Issued'))throw Error('Book unavailable.');let due=new Date();due.setDate(due.getDate()+14);s.loans.push({loanId:id(),studentId:sid,bookId:bid,issueDate:dateKey(),dueDate:dateKey(due),returnDate:null,status:'Issued'});b.available=false;}else if(mode==='return'){let l=s.loans.find(x=>x.studentId===sid&&x.bookId===bid&&x.status==='Issued');if(!l)throw Error('Book not issued to this student.');l.status='Returned';l.returnDate=dateKey();b.available=true;}else throw Error('Choose operation.');log(s,st.name+' · '+mode+' · '+b.title);}
function transaction(s,st,type,amount,description){st.walletBalance+=amount;s.transactions.unshift({transactionId:id(),studentId:st.studentId,type,amount,description,timestamp:stamp(),balanceAfter:st.walletBalance});log(s,st.name+' · '+type+' · '+money(Math.abs(amount)));}
function purchase(s,sid,cart){let st=activeStudent(s,sid);let items=Object.entries(cart).filter(([k,q])=>q!==0);if(!items.length)throw Error('Select at least one item.');let total=0,desc=[];for(let [k,q] of items){let m=s.menu.find(x=>x.itemId===k&&x.available);if(!m||!Number.isInteger(q)||q<1||q>99)throw Error('Invalid item or quantity.');total+=m.price*q;desc.push(m.name+' × '+q);}if(st.walletBalance<total)throw Error('Insufficient wallet balance.');transaction(s,st,'Purchase',-total,desc.join(', '));return total;}
function recharge(s,sid,amount){let st=activeStudent(s,sid);if(!Number.isSafeInteger(amount)||amount<=0||amount>10000)throw Error('Enter a whole rupee amount from 1 to 10,000.');transaction(s,st,'Recharge',amount,'Operator demo recharge');}
