{
const $=s=>document.querySelector(s), esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const NAMES={p1:'Person 1',p2:'Person 2',p3:'Person 3',p4:'Person 4',family:'Family'}, PEOPLE=['p1','p2','p3','p4'];
// NAMES shows on the Today tab, HOME everywhere else. Both load after sign-in.
const HOME={...NAMES}, nm=w=>(S.tab==='today'?NAMES:HOME)[w];
const AREAS=['Fitness','Family','Softball','Home','School','Golf','Fun','Growth'], TABS={today:'Today',family:'Family',goals:'Goals',books:'Books',diamond:'Diamond'};
const SKILLS=['Hitting','Throwing','Fielding','Catching','Conditioning','Practice','Game'];
const IDEAS=[
 {n:'Read more',area:'Growth',year:'Read 12 books',num:12,unit:'books',month:'Finish a book',monthN:1,day:'Read 10 pages'},
 {n:'Get stronger',area:'Fitness',year:'Finish 150 workouts',num:150,unit:'workouts',week:'Workout',weekN:3,place:true},
 {n:'Play more golf',area:'Golf',year:'Play 24 rounds',num:24,unit:'rounds',month:'Play a round',monthN:2,week:'Practice session',weekN:1},
 {n:'Better hitter',area:'Softball',year:'Take 5,000 swings off the tee',num:5000,unit:'swings',week:'50 to 100 tee swings',weekN:2},
 {n:'Tidy house',area:'Home',day:'10-minute pickup'},
 {n:'Stay ahead at school',area:'School',year:'No missing assignments',week:'Check grades and due dates',weekN:1}];
/* dates */
const p2=n=>String(n).padStart(2,'0'), key=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate()), day=k=>new Date(k+'T12:00:00');
const add=(k,n)=>{const d=day(k);d.setDate(d.getDate()+n);return key(d)}, today=()=>key(new Date()), monday=k=>add(k,-((day(k).getDay()+6)%7));
const addM=(m,n)=>{const d=new Date(+m.slice(0,4),+m.slice(5)-1+n,1);return d.getFullYear()+'-'+p2(d.getMonth()+1)}, nice=k=>day(k).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});
/* state */
const S={tab:'today',who:'p1',girl:'p4',sel:today(),plans:[],logs:[],freezes:[],pitching:[],dreams:[],books:[],library:[],reads:[],settings:[],draft:null,ready:{},db:null,err:''};
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
S.place=store.get('baz-place')||'home'; S.draft=store.get('baz-draft'); S.who=store.get('baz-who')||'p1';
/* goals and streaks */
const steps=who=>S.plans.filter(p=>p.who===who).sort((a,b)=>a.order-b.order).flatMap(p=>['day','week','month'].filter(c=>p[c]?.text).map(c=>({...p[c],times:c==='day'?1:Math.max(1,+p[c].times||1),cad:c,id:p.id+'.'+c,plan:p,who})));
const pitches=()=>S.pitching.flatMap(d=>d.sessions?d.sessions:[d]).sort((a,b)=>a.at<b.at?-1:1);
const dates=s=>s.kind==='pitching'?pitches().map(x=>x.date):S.logs.filter(l=>s.kind==='training'?l.kind==='training'&&l.who===s.who:l.goal===s.id).map(l=>l.date);
const period=(s,k)=>s.cad==='day'?k:s.cad==='week'?monday(k):k.slice(0,7);
const count=(s,k)=>dates(s).filter(d=>period(s,d)===period(s,k)).length;
const frozen=(who,k)=>S.freezes.some(f=>f.who===who&&f.week===monday(k));
function streak(s){const by={};for(const d of dates(s)){const p=period(s,d);by[p]=(by[p]||0)+1}
 const prev=p=>s.cad==='day'?add(p,-1):s.cad==='week'?add(p,-7):addM(p,-1);
 const ice=p=>s.cad!=='month'&&frozen(s.who,p);
 let p=period(s,today()),n=(by[p]||0)>=s.times?1:0;const first=Object.keys(by).sort()[0];if(!first)return 0;
 for(p=prev(p);p>=first;p=prev(p)){if((by[p]||0)>=s.times)n++;else if(!ice(p))break}return n}
const unit=(s,n)=>`${n}-${s.cad}`;
const score=(who,wk)=>{const a=steps(who).filter(s=>s.cad!=='month');if(!a.length)return null;return a.reduce((t,s)=>t+(s.cad==='week'?Math.min(1,count(s,wk)/s.times):Math.min(1,new Set(dates(s).filter(d=>monday(d)===wk)).size/5)),0)/a.length};
const weekHit=wk=>{const v=[...PEOPLE,'family'].map(w=>frozen(w,wk)?1:score(w,wk)).filter(x=>x!==null);return v.length>0&&v.every(x=>x>=1)};
function famStreak(){let w=monday(today()),n=weekHit(w)?1:0;const f=S.logs.map(l=>monday(l.date)).sort()[0];if(!f)return 0;for(w=add(w,-7);w>=f;w=add(w,-7)){if(!weekHit(w))break;n++}return n}
/* saving */
async function save(path,data){const [c,id]=path.split('/');const list=S[c],i=list.findIndex(x=>x.id===id),old=list[i];
 if(data){const row={...data,id};i<0?list.push(row):list[i]=row}else if(i>=0)list.splice(i,1);render();
 try{await(data?BAZ.set(path,data):BAZ.remove(path));return true}
 catch(e){const j=S[c].findIndex(x=>x.id===id);if(old){j<0?S[c].push(old):S[c][j]=old}else if(j>=0)S[c].splice(j,1);render();toast("That didn't save. Check your connection and try again.");return false}}
const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
let tt,undoFn;function toast(t,undo){$('#toast span').textContent=t;$('#undo').hidden=!undo;undoFn=undo;$('#toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('#toast').hidden=true,6000)}
async function log(o,msg){const id=nid();if(await save('logs/'+id,{at:new Date().toISOString(),date:S.sel,...o}))toast(msg,()=>save('logs/'+id,null))}
const find=id=>[...PEOPLE,'family'].flatMap(steps).find(s=>s.id===id);
function tap(id){const s=find(id);if(!s)return;
 if(s.kind==='pitching'||s.kind==='training'){S.tab='diamond';S.girl=s.who;render();scrollTo(0,0);return}
 if(s.cad==='day'&&count(s,S.sel)){const l=S.logs.find(l=>l.goal===id&&l.date===S.sel);save('logs/'+l.id,null);return}
 if(s.note){$('#noteTitle').textContent=s.text;$('#noteLabel').textContent=s.note;$('#noteText').value='';$('#noteForm').dataset.id=id;$('#noteDlg').showModal();return}
 const n=count(s,S.sel)+1;log({goal:id,who:s.who,...(s.place?{place:S.place}:{})},n===s.times?`${s.text}: goal hit!`:`${s.text}: ${n} of ${s.times}`)}
/* views */
const dreamOf=p=>p.dream?S.dreams.find(d=>d.id===p.dream):null;
const goalRow=s=>{const n=count(s,S.sel),done=n>=s.times,k=streak(s),when=s.cad==='day'?(S.sel===today()?'today':'that day'):s.cad==='week'?'this week':'this month',link=s.kind;
 return `<div class="goal" data-w="${s.who}"><button class="tap${done?' done':''}" id="tap-${esc(s.id)}" data-tap="${esc(s.id)}" aria-label="${link?'Open the Diamond for':done&&s.cad==='day'?'Undo':'Log'} ${esc(s.text)}">${done?'✓':link?'›':'+'}</button><div><strong>${esc(s.text)}</strong><span class="soft">${s.cad==='day'?(done?'Done '+when:'Not yet '+when):`${n} of ${s.times} ${when}`}${k?` · <b>${unit(s,k)} streak</b>`:''}</span> ${s.plan.starter?'<span class="tag">Starter idea</span>':''}${dreamOf(s.plan)?`<div class="toward">Toward: ${esc(dreamOf(s.plan).title)}</div>`:''}${s.times>1?`<div class="pips">${Array.from({length:s.times},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</div>`:''}</div>${s.place?`<div class="seg" role="group" aria-label="Where">${['home','gym'].map(p=>`<button id="pl-${esc(s.id)}-${p}" data-place="${p}" aria-pressed="${S.place===p}">At ${p==='home'?'Home':'Gym'}</button>`).join('')}</div>`:''}</div>`};
const whoBar=(cur,list,a)=>`<div class="who" style="grid-template-columns:repeat(${list.length},minmax(0,1fr))" role="group" aria-label="Person">${list.map(w=>`<button id="${a}-${w}" data-w="${w}" data-${a}="${w}" aria-pressed="${w===cur}">${esc(nm(w))}</button>`).join('')}</div>`;
const stepName=l=>{const s=l.goal&&find(l.goal);return l.kind==='training'?`Softball: ${(l.skills||[]).join(', ')}`:s?s.text:l.text||'Old goal'};
const logList=(rows)=>rows.length?`<ul class="log">${rows.map(l=>`<li><span class="grow"><b>${esc(stepName(l))}</b>${l.note?' · '+esc(l.note):''}${l.again?` (${esc(l.again.toLowerCase())})`:''}${l.place?' · at '+(l.place==='gym'?'the gym':'home'):''}${l.min?` · ${+l.min} min`:''}<br><span class="soft">${nice(l.date)}</span></span><button data-del="${esc(l.id)}" id="del-${esc(l.id)}">Remove</button></li>`).join('')}</ul>`:'<p class="soft">Nothing logged yet.</p>';
const newest=a=>[...a].sort((x,y)=>x.date+x.at<y.date+y.at?1:-1);
function week(){const m=monday(S.sel),t=today();return `<div class="row"><button id="wkPrev" data-shift="-7" aria-label="Previous week">‹</button><b class="grow" style="text-align:center">${S.sel===t?'Today, ':''}${nice(S.sel)}</b><button id="wkNext" data-shift="7" aria-label="Next week" ${add(m,7)>t?'disabled':''}>›</button></div><div class="days" data-w="${S.who}">${[0,1,2,3,4,5,6].map(i=>{const k=add(m,i),h=S.logs.some(l=>l.who===S.who&&l.date===k)||(S.who==='p4'&&pitches().some(p=>p.date===k));return `<button id="d-${i}" data-day="${k}" class="${h?'hit':''}" aria-pressed="${k===S.sel}" ${k>t?'disabled':''} aria-label="${nice(k)}${h?', something logged':''}">${'MTWTFSS'[i]}<b>${day(k).getDate()}</b><i></i></button>`}).join('')}</div>`}
function vToday(){const a=steps(S.who),wk=monday(S.sel),best=Math.max(0,...a.filter(s=>s.cad==='week').map(streak)),used=S.freezes.filter(f=>f.who===S.who&&f.week.slice(0,7)===wk.slice(0,7)).length,fr=S.freezes.find(f=>f.who===S.who&&f.week===wk);
 return `${whoBar(S.who,PEOPLE,'who')}<section>${week()}</section><div class="cols"><section data-w="${S.who}"><h2>${esc(NAMES[S.who])}'s goals</h2><div>${a.length?a.map(goalRow).join(''):`<div class="empty"><h3>Your page is wide open</h3><p>Answer seven quick questions and your first habit shows up here to check off.</p><button class="main" data-dream="${S.who}" id="newEmpty">Dream big</button></div>`}</div>${a.length?`<button data-new="${S.who}" id="newToday">Add a goal</button>`:''}</section>
 <section data-w="family"><h2>All of us</h2><div>${steps('family').map(goalRow).join('')||'<p class="soft">No family goals yet.</p>'}</div></section></div>
 <div class="streak"><b>${best}</b><p><strong>${best===1?'week':'weeks'} in a row</strong><br>${fr?'This week is frozen, so nothing breaks.':`Best weekly streak. ${2-used} of 2 freezes left this month for travel, sickness or tournaments.`}</p>${a.length?`<button id="freeze" data-freeze="${wk}" ${!fr&&used>=2?'disabled':''}>${fr?'Unfreeze week':'Freeze this week'}</button>`:''}</div>
 <section><h2>${esc(NAMES[S.who])}'s week</h2>${logList(newest(S.logs.filter(l=>l.who===S.who&&monday(l.date)===wk)))}</section>`}
function vFamily(){const wk=monday(today()),r=PEOPLE.map(w=>[w,score(w,wk)]),top=Math.max(...r.map(x=>x[1]||0)),lead=r.filter(x=>x[1]&&x[1]===top).map(x=>esc(HOME[x[0]])),last=PEOPLE.map(w=>[w,score(w,add(wk,-7))]),lt=Math.max(...last.map(x=>x[1]||0)),any=S.logs.some(l=>monday(l.date)===add(wk,-7)),win=any?last.filter(x=>x[1]&&x[1]===lt).map(x=>esc(HOME[x[0]])):[],f=famStreak(),first=newest(S.logs.filter(l=>l.goal==='family-first.month'));
 return `<div class="streak"><b>${f}</b><p><strong>The BAZ Streak</strong><br>Weeks in a row where everyone hit their goals.</p></div><div class="cols"><section><h2>BA of the Week</h2><p>${lead.length?`<b>${lead.join(' and ')}</b> ${lead.length>1?'are tied for the lead':'has the lead'}.`:'Nobody has checked in yet. First tap takes the lead.'}${win.length?` Last week: <b>${win.join(' and ')}</b>.`:''}</p>${r.map(([w,v])=>`<div class="bar" data-w="${w}"><span>${esc(HOME[w])}</span><div><i style="width:${Math.round((v||0)*100)}%"></i></div><span>${v===null?'–':Math.round(v*100)+'%'}</span></div>`).join('')}<p class="soft">Share of weekly goals done. A daily goal counts as full at 5 days out of 7.</p></section>
 <section data-w="family"><h2>All of us</h2><div>${steps('family').map(goalRow).join('')||'<p class="soft">No family goals yet.</p>'}</div><button data-new="family" id="newFam">Add a family goal</button></section></div><section><h2>First Time First Time</h2><p class="soft">One new place to eat every month.</p>${first.length?logList(first):'<p>No spots yet. Where to first?</p>'}</section>${totals()}`}
function vGoals(){const w=S.gw||S.who,a=S.plans.filter(p=>p.who===w&&!dreamOf(p)).sort((x,y)=>x.order-y.order),dr=S.dreams.filter(d=>d.who===w).sort((x,y)=>x.order-y.order);
 const line=(n,v)=>v?`<div><dt>${n}</dt><dd>${v}</dd></div>`:'', times=s=>s?.text?esc(s.text)+(s.times>1?`, ${+s.times} times`:''):'';
 return `${whoBar(w,[...PEOPLE,'family'],'gw')}<section data-w="${w}"><h2>${w==='family'?'Our':esc(HOME[w])+"'s"} 2027</h2><div class="row"><button class="main" data-dream="${w}" id="newDream">Dream big</button><button data-new="${w}" id="newGoal">Quick goal</button></div><p class="soft">Dream big asks seven questions and ends with a habit you can keep. Quick goal is for the simple stuff.</p>${dr.map(dreamCard).join('')}${dr.length&&a.length?'<h3>Everyday goals</h3>':''}${a.map(p=>{let yr='';if(p.num){const s=steps(w).filter(s=>s.plan.id===p.id),c=s.find(s=>s.cad==='week')||s.find(s=>s.cad==='month')||s[0];const n=c?dates(c).filter(d=>d.startsWith('2027')).length:0;yr=+p.num<=400?`<div class="bar" style="grid-template-columns:minmax(0,1fr) auto;margin-top:6px"><div><i style="width:${Math.min(100,n/p.num*100)}%"></i></div><span>${n} of ${+p.num}</span></div>`:''}
 return `<article class="plan"><div class="top"><h3>${esc(p.year||p.week?.text||p.day?.text||p.month?.text)}</h3><span>${esc(p.area)}</span>${p.why?`<p>${esc(p.why)}</p>`:''}</div><dl>${line('Year',(p.year?esc(p.year):'<span class="soft">Not set yet. What would make this a win by December?</span>')+yr)}${line('Month',times(p.month))}${line('Week',times(p.week))}${line('Day',times(p.day))}</dl><div class="row"><button data-edit="${esc(p.id)}" id="ed-${esc(p.id)}">Edit goal</button><button data-drop="${esc(p.id)}" id="dr-${esc(p.id)}">Delete</button>${p.starter?'<span class="tag">Starter idea, change me</span>':''}</div></article>`}).join('')||(dr.length?'':`<div class="empty"><h3>Nothing here yet</h3><p>Pick one thing ${w==='family'?'you all':'you'}'d be proud of. It can be years away.</p></div>`)}</section>`}
function vDiamond(){const g=S.girl,tr=newest(S.logs.filter(l=>l.kind==='training'&&l.who===g));
 const train=`<section data-w="${g}"><h2>Log training</h2><p class="soft">For ${S.sel===today()?'today':nice(S.sel)}. Tap everything you worked on.</p><div class="seg" style="flex-wrap:wrap" role="group" aria-label="Skills">${SKILLS.map(k=>`<button id="sk-${k}" data-skill="${k}" aria-pressed="${!!S.skills?.includes(k)}">${k}</button>`).join('')}</div><div class="row"><label style="width:120px">Minutes<input id="mins" type="number" min="5" max="400" inputmode="numeric" value="${esc(S.mins||45)}"></label><button class="main" id="saveTrain" style="align-self:end;min-height:46px" ${S.skills?.length?'':'disabled'}>Save training</button></div>${tr.length?logList(tr.slice(0,8)):''}</section>`;
 return `${whoBar(g,['p3','p4'],'girl')}${g==='p4'?pitchView():''}${train}`}
function pitchView(){const a=pitches(),d=S.draft,pct=(x)=>{const n=x.reduce((t,r)=>t+r.n,0);return n?Math.round(100*x.reduce((t,r)=>t+r.s,0)/n):0};
 let live;if(d){const n=d.p.length,set=Math.min(4,Math.floor(n/10)),cur=d.p.slice(set*10),k=[...d.p].filter(c=>c==='S').length;live=`<p><b>Set ${set+1} of 5</b> · ${k} strikes in ${n} pitches</p><div class="dots">${Array.from({length:10},(_,i)=>`<i class="${cur[i]||''}"></i>`).join('')}</div><div class="ball"><button class="main" id="strike" data-pitch="S">Strike</button><button id="ballb" data-pitch="B">Ball</button></div><div class="row"><button id="pundo" ${n?'':'disabled'}>Undo pitch</button><button id="pend" ${n?'':'disabled'}>Finish now</button><button id="pdrop">Discard</button></div>`}
 else live=`<button class="main" id="pstart" style="min-height:64px;font-size:20px">Start 50 pitches</button>`;
 if(!a.length)return `<section data-w="p4"><h2>Pitching</h2>${live}</section>`;
 const months=[...new Set(a.map(r=>r.date.slice(0,7)))].slice(-6),best=Math.max(...a.map(r=>Math.round(100*r.s/r.n))),goal=[20,25,30,35,40,45,50].find(m=>m>best);
 return `<section data-w="p4"><h2>Pitching</h2>${live}</section><section data-w="p4"><div class="big"><p><b>${pct(a.slice(-5))}%</b>last 5 sessions</p><p><b>${best}%</b>best session</p><p><b>${a.length}</b>sessions</p></div><p>${goal?`Next milestone: <b>${goal}% strikes</b> in a session.`:'Every milestone is hit. Time for a bigger one.'}</p></section><div class="cols"><section data-w="p4"><h3>Strike rate by month</h3>${months.map(m=>{const v=pct(a.filter(r=>r.date.startsWith(m)));return `<div class="bar"><span>${day(m+'-01').toLocaleDateString('en-US',{month:'short'})}</span><div><i style="width:${Math.min(100,v*2)}%"></i></div><span>${v}%</span></div>`}).join('')}<p class="soft">A full bar is the 50% goal.</p></section><section data-w="p4"><h3>Every session</h3><svg id="chart" role="img" aria-label="Strike rate for each session, with the 5-session average"></svg><p class="soft">Dots are sessions. The line is the 5-session average.</p></section></div>
 <section data-w="p4"><h3>Recent sessions</h3><ul class="log">${[...a].reverse().slice(0,6).map(r=>`<li><span class="grow"><b>${r.s} strikes in ${r.n}</b><br><span class="soft">${nice(r.date)}</span></span><b>${Math.round(100*r.s/r.n)}%</b>${r.id?`<button data-pdel="${esc(r.id)}" id="pd-${esc(r.id)}">Remove</button>`:''}</li>`).join('')}</ul></section>`}
function chart(){const el=$('#chart');if(!el)return;const a=pitches();if(!a.length)return;const W=el.clientWidth||320,H=210,L=36,x=i=>L+8+i*(W-L-20)/Math.max(1,a.length-1),y=v=>H-24-v*(H-40)/60,v=a.map(r=>100*r.s/r.n);
 const av=v.map((_,i)=>{const q=a.slice(Math.max(0,i-4),i+1);return 100*q.reduce((t,r)=>t+r.s,0)/q.reduce((t,r)=>t+r.n,0)});
 el.innerHTML=[0,25,50].map(g=>`<path d="M${L} ${y(g)}H${W}" stroke="var(--line)" stroke-width="${g===50?3:1}"/><text x="0" y="${y(g)+4}">${g}%</text>`).join('')+v.map((q,i)=>`<circle cx="${x(i)}" cy="${y(Math.min(60,q))}" r="3.5" fill="var(--c)" opacity=".4"/>`).join('')+`<path d="M${av.map((q,i)=>x(i).toFixed(1)+' '+y(Math.min(60,q)).toFixed(1)).join('L')}" fill="none" stroke="var(--c)" stroke-width="4" stroke-linejoin="round"/><text x="${L+4}" y="${H-3}">${nice(a[0].date).slice(5)}</text><text x="${W-4}" y="${H-3}" text-anchor="end">${nice(a.at(-1).date).slice(5)}</text>`}
const ro=new ResizeObserver(chart);
function render(){const f=document.activeElement,id=f&&$('#view').contains(f)?f.id:'';
 $('#tabs').innerHTML=Object.entries(TABS).map(([k,n])=>`<button id="tab-${k}" data-tab="${k}" ${S.tab===k?'aria-current="page"':''}>${n}</button>`).join('');
 const ok=COLS.every(c=>S.ready[c]);
 if(S.ready.settings&&!applySettings()){$('#view').innerHTML=vFirst();return}
 $('#view').innerHTML=(S.err?`<p class="empty">${esc(S.err)}</p>`:'')+(ok||S.err?{today:vToday,family:vFamily,goals:vGoals,books:vLibrary,diamond:vDiamond}[S.tab]():"<p>Loading your family's goals…</p>");
 ro.disconnect();if($('#chart')){ro.observe($('#chart'));chart()}if(id)document.getElementById(id)?.focus({preventScroll:true})}
/* worksheet */
const COLS=['plans','logs','freezes','pitching','dreams','books','library','reads','settings'];
const F={who:'fWho',area:'fArea',year:'fYear',why:'fWhy',num:'fNum',unit:'fUnit',month:'fMonth',monthN:'fMonthN',week:'fWeek',weekN:'fWeekN',place:'fPlace',day:'fDay'};
const getF=()=>Object.fromEntries(Object.entries(F).map(([k,i])=>{const e=$('#'+i);return[k,e.type==='checkbox'?e.checked:e.value]}));
const setF=v=>{for(const[k,i]of Object.entries(F)){const e=$('#'+i),d={monthN:1,weekN:3,area:'Fitness'}[k]??'';e.type==='checkbox'?e.checked=!!v[k]:e.value=v[k]??d}math()};
let editing=null;
const fillPeople=()=>{$('#fWho').innerHTML=[...PEOPLE,'family'].map(k=>`<option value="${k}">${esc(HOME[k])}</option>`).join('');$('#lGood').innerHTML='<option value="all">Everyone</option>'+PEOPLE.map(w=>`<option value="${w}">${esc(HOME[w])}</option>`).join('')};
function openSheet(v,id){editing=id||null;$('#sheetTitle').textContent=id?'Edit goal':'Quick goal';$('#formErr').textContent='';setF(v);$('#planForm').dataset.w=v.who;if(!$('#sheet').open)$('#sheet').showModal();$('#sheet').scrollTop=0}
function pace(){const n=+$('#fNum').value;return n>0?{n,m:Math.max(1,Math.ceil(n/12)),w:Math.max(1,Math.ceil(n/52))}:null}
function math(){const q=pace(),u=$('#fUnit').value.trim()||'times';$('#math').hidden=!q;if(!q)return;const r=v=>v>=10?Math.round(v):+v.toFixed(1);$('#math p').textContent=`That's about ${r(q.n/12)} ${u} a month, or ${r(q.n/52)} a week.`;$('#useMath').hidden=q.w>14&&q.m>31}
$('#fArea').innerHTML=AREAS.map(a=>`<option>${a}</option>`).join('');$('#ideas').innerHTML=IDEAS.map((d,i)=>`<button type="button" data-idea="${i}">${d.n}</button>`).join('');
$('#ideas').onclick=e=>{const i=e.target.dataset.idea;if(i)setF({...IDEAS[i],who:$('#fWho').value})};
$('#fNum').oninput=$('#fUnit').oninput=math;$('#fWho').onchange=e=>$('#planForm').dataset.w=e.target.value;
$('#useMath').onclick=()=>{const q=pace(),u=$('#fUnit').value.trim();const weekly=q.n>=52&&q.w<=14;if(weekly){$('#fWeekN').value=q.w;if(!$('#fWeek').value)$('#fWeek').value=u||$('#fYear').value}else{$('#fMonthN').value=Math.min(31,q.m);if(!$('#fMonth').value)$('#fMonth').value=u||$('#fYear').value}};
$('#planForm').onsubmit=async e=>{e.preventDefault();const v=getF();for(const k in v)if(typeof v[k]==='string')v[k]=v[k].trim();
 if(!v.year&&!v.month&&!v.week&&!v.day){$('#formErr').textContent='Fill in at least one line: year, month, week or day.';return}
 const old=S.plans.find(p=>p.id===editing),st=(t,n,c,x={})=>t?{...(old?.[c]||{}),text:t,times:n,...x}:null,lim=(n,m)=>Math.min(m,Math.max(1,Math.round(+n)||1));
 const data={who:v.who,area:v.area,year:v.year,why:v.why,num:+v.num||0,unit:v.unit,month:st(v.month,lim(v.monthN,31),'month'),week:st(v.week,lim(v.weekN,14),'week',{place:v.place}),day:st(v.day,1,'day'),order:old?.order??Date.now(),start:old?.start||today(),starter:false,dream:old?.dream||''};
 const id=editing||nid();$('#sheet').close();S.gw=v.who;await save('plans/'+id,data)&&toast('Goal saved. It is on the Today tab.')};
$('#noteForm').onsubmit=e=>{e.preventDefault();const s=find(e.target.dataset.id),t=$('#noteText').value.trim();if(!t||!s)return;$('#noteDlg').close();log({goal:s.id,who:s.who,note:t,again:$('#noteAgain').value},`${s.text}: ${t}`)};
let onYes;function ask(t,x,y,fn){$('#askTitle').textContent=t;$('#askText').textContent=x;$('#askYes').textContent=y;onYes=fn;$('#askDlg').showModal()}
$('#askForm').onsubmit=e=>{e.preventDefault();$('#askDlg').close();onYes()};
$('#undo').onclick=()=>{$('#toast').hidden=true;undoFn?.()};
const setDraft=d=>{S.draft=d;store.set('baz-draft',d);render()};
async function endPitch(){const d=S.draft,id=nid(),row={date:today(),at:new Date().toISOString(),s:[...d.p].filter(c=>c==='S').length,n:d.p.length,sets:d.p.match(/.{1,10}/g)};if(await save('pitching/'+id,row)){setDraft(null);toast(`${row.s} strikes in ${row.n}. Session saved.`)}}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
 if('close'in d)b.closest('dialog').close();
 else if(d.tab){S.tab=d.tab;render()}
 else if(d.who){S.who=d.who;store.set('baz-who',d.who);render()}
 else if(d.gw){S.gw=d.gw;render()}else if(d.girl){S.girl=d.girl;S.skills=[];render()}
 else if(d.day){S.sel=d.day;render()}
 else if(d.shift){const k=add(S.sel,+d.shift);S.sel=k>today()?today():k;render()}
 else if(d.tap)tap(d.tap);
 else if(d.place){S.place=d.place;store.set('baz-place',d.place);render()}
 else if(d.freeze){const id=S.who+'_'+d.freeze;S.freezes.some(f=>f.id===id)?save('freezes/'+id,null):save('freezes/'+id,{who:S.who,week:d.freeze})}
 else if(d.del){const l=S.logs.find(l=>l.id===d.del);if(l){const{id,...r}=l;save('logs/'+id,null).then(ok=>ok&&toast('Removed.',()=>save('logs/'+id,r)))}}
 else if(d.pdel){const l=S.pitching.find(l=>l.id===d.pdel);if(l){const{id,...r}=l;save('pitching/'+id,null).then(ok=>ok&&toast('Session removed.',()=>save('pitching/'+id,r)))}}
 else if(d.new)openSheet({who:d.new});
 else if(d.edit){const p=S.plans.find(p=>p.id===d.edit);openSheet({...p,num:p.num||'',month:p.month?.text,monthN:p.month?.times,week:p.week?.text,weekN:p.week?.times,place:p.week?.place,day:p.day?.text},p.id)}
 else if(d.drop){const p=S.plans.find(p=>p.id===d.drop),{id,...r}=p;ask('Delete this goal?','Its streak goes away. You can undo right after.','Delete goal',()=>save('plans/'+id,null).then(ok=>ok&&toast('Goal deleted.',()=>save('plans/'+id,r))))}
 else if(d.skill){S.mins=$('#mins').value;S.skills=S.skills||[];S.skills=S.skills.includes(d.skill)?S.skills.filter(x=>x!==d.skill):[...S.skills,d.skill];render()}
 else if(b.id==='saveTrain'){const m=Math.min(400,Math.max(5,+$('#mins').value||45)),k=S.skills;S.skills=[];log({kind:'training',who:S.girl,skills:k,min:m},`Training saved: ${m} minutes`)}
 else if(b.id==='pstart')setDraft({p:''});
 else if(d.pitch){const p=S.draft.p+d.pitch;S.draft={p};store.set('baz-draft',S.draft);p.length>=50?endPitch():render()}
 else if(b.id==='pundo')setDraft({p:S.draft.p.slice(0,-1)});
 else if(b.id==='pend')endPitch();
 else if(b.id==='pdrop')S.draft.p?ask('Discard this session?',`${S.draft.p.length} pitches will be lost.`,'Discard',()=>setDraft(null)):setDraft(null)});
/* Dream big: seven questions, one at a time, that end in a weekly habit */
let DREAMS=[]; // example dreams load after sign-in
const Q=[
 {q:'If you knew it would work out, what would you go after?',h:'Say it big. It can be years away, and nobody gets to laugh at it.',f:[['title','My dream','Say it in one sentence']],pick:true},
 {q:'When would you love it to be real?',h:'A best guess is fine. A date turns a wish into a plan.',f:[['when','By when','Fall 2031, or in about 3 years']]},
 {q:'Why does it matter to you?',h:"This is what you'll read on the day you don't feel like it.",f:[['why','Because…','']]},
 {q:'What has to happen first?',h:'List the steps in order. The first one should be small enough to do this month.',f:[['s0','Step 1',''],['s1','Step 2',''],['s2','Step 3',''],['s3','Step 4',''],['s4','Step 5','']]},
 {q:'How much of it can happen in 2027?',h:'One thing you could honestly say is finished by December 31.',f:[['year','By December 31, 2027, I will…','']]},
 {q:'What will you do over and over to get there?',h:"This is the part you control, so it's the part we track. Fill in one line. Start smaller than you think.",f:[['day','Every day I will…',''],['week','Every week I will…',''],['month','Every month I will…','']],n:{week:3,month:1}},
 {q:'What will get in the way?',h:'Something will. Decide now what you do when it happens.',f:[['block','If this happens, then I will…','If I miss a day, I do 10 minutes the next morning']]}];
let W=store.get('baz-dream');
const keepW=()=>store.set('baz-dream',W);
const esA=v=>esc(v);
function drawW(){const s=Q[W.step],last=W.step===Q.length-1;
 $('#dreamForm').dataset.w=W.who;
 $('#dreamForm').innerHTML=`<div class="row"><span class="tag" style="background:var(--c);color:var(--on)">${esc(HOME[W.who])}</span><span class="soft grow">Question ${W.step+1} of ${Q.length}</span><button type="button" data-close>Save for later</button></div><div class="pips dq">${Q.map((_,i)=>`<i class="${i<=W.step?'on':''}"></i>`).join('')}</div><h2 id="dreamQ" tabindex="-1">${s.q}</h2><p class="soft">${s.h}</p>
 ${s.pick&&!W.id?`<div><b>Stuck? Borrow one and make it yours.</b><div class="chips" style="margin-top:6px">${DREAMS.map((d,i)=>d.who&&d.who!==W.who?'':`<button type="button" data-borrow="${i}">${d.n}</button>`).join('')}</div></div>`:''}
 ${s.f.map(([k,l,p])=>s.n?.[k]?`<div class="two"><label>${l}<input id="w-${k}" maxlength="80" value="${esA(W.d[k])}"></label><label>Times<input id="w-${k}N" type="number" min="1" max="${k==='week'?14:31}" inputmode="numeric" value="${esA(W.d[k+'N']||s.n[k])}"></label></div>`:`<label>${l}<input id="w-${k}" maxlength="140" placeholder="${esA(p)}" value="${esA(W.d[k])}"></label>`).join('')}
 ${last?`<div class="step"><h3>${esc(W.d.title)}</h3><p>${[W.d.day&&`Every day: ${esc(W.d.day)}`,W.d.week&&`Every week: ${esc(W.d.week)}, ${+W.d.weekN||3} times`,W.d.month&&`Every month: ${esc(W.d.month)}`].filter(Boolean).join('<br>')||'No habit yet. Go back one question and add a small one, or save it as a dream for now.'}</p></div>`:''}
 <p id="dreamErr" role="alert" style="font-weight:600;color:var(--p1)"></p><div class="row">${W.step?'<button type="button" id="dBack">Back</button>':''}<button class="main grow">${last?'Make it official':'Next'}</button></div>`;
 $('#dreamDlg').scrollTop=0;$('#dreamQ').focus({preventScroll:true})}
function openDream(who,d){if(d){const p=S.plans.find(p=>p.dream===d.id);W={who:d.who,step:0,id:d.id,d:{title:d.title,when:d.when,why:d.why,block:d.block,...Object.fromEntries(d.steps.map((s,i)=>['s'+i,s.t])),year:p?.year,day:p?.day?.text,week:p?.week?.text,weekN:p?.week?.times,month:p?.month?.text,monthN:p?.month?.times}}}
 else if(!W||W.who!==who||W.id)W={who,step:0,d:{}};
 keepW();drawW();if(!$('#dreamDlg').open)$('#dreamDlg').showModal()}
$('#dreamForm').oninput=e=>{if(e.target.id.startsWith('w-')){W.d[e.target.id.slice(2)]=e.target.value;keepW()}};
$('#dreamForm').onsubmit=async e=>{e.preventDefault();
 if(!W.step&&!W.d.title?.trim()){$('#dreamErr').textContent='Write down the dream first. You can change it later.';return}
 if(W.step<Q.length-1){W.step++;keepW();drawW();return}
 const v={};for(const k in W.d)v[k]=typeof W.d[k]==='string'?W.d[k].trim():W.d[k];
 const old=S.dreams.find(x=>x.id===W.id),id=W.id||nid(),pl=S.plans.find(p=>p.dream===id),lim=(n,d,m)=>Math.min(m,Math.max(1,Math.round(+n)||d));
 const steps=[0,1,2,3,4].map(i=>v['s'+i]).filter(Boolean).map(t=>({t,done:!!old?.steps.find(s=>s.t===t)?.done}));
 const who=W.who,st=(c,n)=>v[c]?{...(pl?.[c]||{}),text:v[c],times:n}:null;
 W=null;keepW();$('#dreamDlg').close();S.gw=who;
 if(!await save('dreams/'+id,{who,title:v.title,when:v.when||'',why:v.why||'',block:v.block||'',steps,order:old?.order??Date.now(),start:old?.start||today()}))return;
 if(v.year||v.day||v.week||v.month||pl)await save('plans/'+(pl?.id||'d'+id),{who,area:pl?.area||'Growth',year:v.year||'',why:v.why||'',num:pl?.num||0,unit:pl?.unit||'',day:st('day',1),week:st('week',lim(v.weekN,3,14)),month:st('month',lim(v.monthN,1,31)),order:pl?.order??Date.now(),start:pl?.start||today(),starter:false,dream:id});
 toast('Dream saved. The habit is on the Today tab.')};
function dreamCard(d){const n=d.steps.filter(s=>s.done).length,next=d.steps.findIndex(s=>!s.done),hs=steps(d.who).filter(s=>s.plan.dream===d.id),yr=S.plans.find(p=>p.dream===d.id)?.year;
 return `<article class="plan dream"><div class="top"><h3>${esc(d.title)}</h3>${d.when?`<span>${esc(d.when)}</span>`:''}${d.why?`<p>${esc(d.why)}</p>`:''}</div>
 ${d.steps.length?`<div class="steps"><div class="row"><b class="grow">Steps</b><span>${n} of ${d.steps.length}</span></div><div class="pips dq">${d.steps.map((s,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</div>${d.steps.map((s,i)=>`<label class="check${s.done?' off':''}"><input type="checkbox" id="st-${esc(d.id)}-${i}" data-step="${esc(d.id)}" data-i="${i}" ${s.done?'checked':''}><span>${esc(s.t)}${i===next?' <span class="tag">Next</span>':''}</span></label>`).join('')}</div>`:''}
 <dl>${yr?`<div><dt>2027</dt><dd>${esc(yr)}</dd></div>`:''}${hs.map(s=>`<div><dt>${{day:'Daily',week:'Weekly',month:'Monthly'}[s.cad]}</dt><dd>${esc(s.text)}${s.times>1?`, ${s.times} times`:''}${streak(s)?` · <b>${unit(s,streak(s))} streak</b>`:''}</dd></div>`).join('')}${d.block?`<div><dt>If, then</dt><dd>${esc(d.block)}</dd></div>`:''}</dl>
 <div class="row"><button data-dedit="${esc(d.id)}" id="de-${esc(d.id)}">Edit dream</button><button data-ddrop="${esc(d.id)}" id="dd-${esc(d.id)}">Delete</button></div></article>`}
document.addEventListener('change',e=>{const x=e.target.dataset;if(x.step){const{id,...d}=S.dreams.find(d=>d.id===x.step);const st=d.steps.map((s,i)=>i===+x.i?{...s,done:e.target.checked}:s);save('dreams/'+id,{...d,steps:st}).then(ok=>{if(ok&&st.every(s=>s.done))toast('Every step done. Dream bigger.')})}});
/* Book club: one person picks, everyone reads, the turn moves on */
const ORDER=['p1','p3','p2','p4'],books=()=>[...S.books].sort((a,b)=>a.start<b.start?-1:a.start>b.start?1:a.id<b.id?-1:1);
const nextPick=()=>{const l=books().at(-1);return l?ORDER[(ORDER.indexOf(l.picker)+1)%4]:ORDER[0]};
const gap=(a,b)=>Math.round((day(b)-day(a))/864e5);
function vBooks(){const a=books(),b=a.at(-1),open=b&&!PEOPLE.every(w=>b.read?.[w])&&today()<=b.due,past=open?a.slice(0,-1):a,who=nextPick();let c;
 if(open){const left=Math.max(1,gap(today()<b.start?b.start:today(),b.due)+1),pg=b.pages?Math.ceil(b.pages/(gap(b.start,b.due)+1)):0;
  c=`<div class="book"><h3>${esc(b.title)}</h3><p>${b.by?`by ${esc(b.by)} · `:''}${esc(HOME[b.picker])}'s pick</p><p><b>Finish by ${nice(b.due)}</b>, ${left} days left${pg?`. That's ${pg} pages a day from the start`:''}.</p></div><p class="soft">Tap your name when you finish. Audiobooks count.</p><div class="who">${PEOPLE.map(w=>`<button id="rd-${w}" data-w="${w}" data-read="${w}" aria-pressed="${!!b.read?.[w]}">${b.read?.[w]?'✓ ':''}${esc(HOME[w])}</button>`).join('')}</div><button data-bdrop="${esc(b.id)}" id="bdrop">Remove this book</button>`}
 else c=`<div class="empty"><h3>${esc(HOME[who])} picks ${b?'next':'first'}</h3><p>Bring three titles to dinner. The family can veto one, then ${esc(HOME[who])} chooses.</p><button class="main" id="newBook">Commit to a book</button></div>`;
 return `<section data-w="family"><h2>Family book</h2>${c}${past.length?`<ul class="log">${past.reverse().map(x=>`<li><span class="grow"><b>${esc(x.title)}</b><br><span class="soft">${esc(HOME[x.picker])}'s pick, finished by ${PEOPLE.filter(w=>x.read?.[w]).map(w=>esc(HOME[w])).join(', ')||'nobody yet'}</span></span></li>`).join('')}</ul>`:''}</section>`}
const endOf=(k,m)=>{const d=day(k);d.setMonth(d.getMonth()+m);return add(key(d),-1)};
function openBook(){$('#bPick').innerHTML=PEOPLE.map(w=>`<option value="${w}">${esc(HOME[w])}</option>`).join('');$('#bPick').value=nextPick();for(const i of['bTitle','bBy','bPages'])$('#'+i).value='';$('#bStart').value=today()<'2027-01-01'?'2027-01-01':today();$('#bDue').value=endOf($('#bStart').value,1);$('#bookErr').textContent='';$('#bookForm').dataset.lib='';$('#bookDlg').showModal()}
$('#bLen').onclick=e=>{const m=e.target.dataset.m;if(m&&$('#bStart').value)$('#bDue').value=endOf($('#bStart').value,+m)};
$('#bookForm').onsubmit=async e=>{e.preventDefault();const st=$('#bStart').value,du=$('#bDue').value,t=$('#bTitle').value.trim();
 if(!t){$('#bookErr').textContent='Add the title you all agreed on.';return}
 if(!st||!du||du<=st||du<today()){$('#bookErr').textContent='The finish date needs to be after the start date, and not in the past.';return}
 $('#bookDlg').close();await save('books/'+nid(),{title:t,by:$('#bBy').value.trim(),pages:Math.max(0,+$('#bPages').value||0),picker:$('#bPick').value,start:st,due:du,read:{},lib:e.target.dataset.lib||''})&&toast('Book committed. Happy reading.')};
/* Running totals for the family */
const totals=()=>{const c=f=>S.logs.filter(f).length,g=id=>c(l=>l.goal===id),p=pitches().filter(x=>x.date>='2026-12-28').reduce((t,x)=>t+x.n,0),w=S.plans.filter(p=>p.week?.place).map(p=>p.id+'.week');
 return `<section><h2>Our numbers so far</h2><div class="big totals">${[[c(l=>w.includes(l.goal)),'workouts'],[g('family-dog.week'),'dog walks'],[g('family-first.month'),'new places'],[c(l=>l.kind==='training'),'trainings'],[p,'pitches'],[booksDone(),'books read']].map(([n,l])=>`<p><b>${n.toLocaleString()}</b>${l}</p>`).join('')}</div></section>`};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
 if(d.dream)openDream(d.dream);
 else if(d.dedit)openDream(null,S.dreams.find(x=>x.id===d.dedit));
 else if(d.borrow){const{n,who,steps:s,...r}=DREAMS[d.borrow];W.d={...r,...Object.fromEntries(s.map((t,i)=>['s'+i,t]))};keepW();drawW()}
 else if(b.id==='dBack'){W.step--;keepW();drawW()}
 else if(d.ddrop){const{id,...r}=S.dreams.find(x=>x.id===d.ddrop);ask('Delete this dream?','Its habit stays on your list as a regular goal. You can undo right after.','Delete dream',()=>save('dreams/'+id,null).then(ok=>ok&&toast('Dream deleted.',()=>save('dreams/'+id,r))))}
 else if(b.id==='newBook')openBook();
 else if(d.read){const{id,...r}=books().at(-1);save('books/'+id,{...r,read:{...r.read,[d.read]:!r.read?.[d.read]}})}
 else if(d.bdrop){const{id,...r}=S.books.find(x=>x.id===d.bdrop);ask('Remove this book?','The same person gets to pick again.','Remove book',()=>save('books/'+id,null).then(ok=>ok&&toast('Book removed.',()=>save('books/'+id,r))))}});
/* Reading list: anyone adds a book, everyone sees who added it, each person picks their own */
const addedBy=b=>b.added==='claude'?'Suggested by Claude':`Added by ${HOME[b.added]||'family'}`;
const readOf=(w,b)=>S.reads.find(r=>r.id===w+'_'+b);
const lib=()=>[...S.library].sort((a,b)=>a.order-b.order);
const booksDone=()=>{const s=new Set();for(const b of S.books)for(const w of PEOPLE)if(b.read?.[w])s.add(w+'|'+(b.lib||b.title.toLowerCase()));for(const r of S.reads)if(r.status==='done')s.add(r.who+'|'+r.book);return s.size};
function vLibrary(){const w=S.reader||S.who,mine=st=>lib().filter(b=>readOf(w,b.id)?.status===st),now=mine('reading'),done=mine('done'),l=lib();
 const line=(b,act)=>`<li><span class="grow"><b>${esc(b.title)}</b><br><span class="soft">${b.by?esc(b.by):''}${b.pages?` · ${+b.pages} pages`:''}</span></span>${act}</li>`;
 return `${vBooks()}<section data-w="${w}"><h2>Whose list?</h2>${whoBar(w,PEOPLE,'reader')}<h3>${esc(HOME[w])} is reading</h3>${now.length?`<ul class="log">${now.map(b=>line(b,`<button class="main" data-rset="done" data-b="${esc(b.id)}" id="fin-${esc(b.id)}">Finished</button><button data-rset="" data-b="${esc(b.id)}" id="put-${esc(b.id)}">Put back</button>`)).join('')}</ul>`:'<p class="soft">Nothing yet. Pick one from the list below.</p>'}${done.length?`<h3>Finished</h3><ul class="log">${done.map(b=>line(b,`<button data-rset="reading" data-b="${esc(b.id)}" id="undo-${esc(b.id)}">Not finished</button>`)).join('')}</ul>`:''}</section>
 <section data-w="${w}"><div class="row"><h2 class="grow">To read</h2><button class="main" id="addLib">Add a book</button></div>${l.length?`<div class="shelf">${l.map(b=>{const r=readOf(w,b.id)?.status,who=PEOPLE.filter(p=>readOf(p,b.id)?.status==='reading'),fin=PEOPLE.filter(p=>readOf(p,b.id)?.status==='done');
 return `<article><h3>${esc(b.title)}</h3><p>${b.by?esc(b.by):'Author not listed'}${b.pages?` · ${+b.pages} pages`:''}${b.ages?` · ages ${esc(b.ages)}`:''}</p>${b.why?`<p>${esc(b.why)}</p>`:''}<p class="soft"><b>${addedBy(b)}</b>${b.good?` · good fit for ${esc(b.good==='all'?'everyone':HOME[b.good]||'')}`:''}</p>${who.length||fin.length?`<p class="soft">${who.length?`Reading now: ${who.map(p=>esc(HOME[p])).join(', ')}`:''}${who.length&&fin.length?' · ':''}${fin.length?`Finished: ${fin.map(p=>esc(HOME[p])).join(', ')}`:''}</p>`:''}<div class="row">${r?`<span class="tag">${r==='done'?`${esc(HOME[w])} finished it`:`${esc(HOME[w])} is reading it`}</span>`:`<button class="main" data-rset="reading" data-b="${esc(b.id)}" id="pick-${esc(b.id)}">Pick for ${esc(HOME[w])}</button>`}<button data-club="${esc(b.id)}" id="club-${esc(b.id)}">Family book</button><button data-ledit="${esc(b.id)}" id="le-${esc(b.id)}">Edit</button></div></article>`}).join('')}</div>`:'<div class="empty"><h3>The shelf is empty</h3><p>Add the first book you want someone in this family to read.</p></div>'}</section>`}
let libId=null;
function openLib(b){libId=b?.id||null;$('#libTitle').textContent=b?'Edit book':'Add a book';$('#lWho').innerHTML=(b?.added==='claude'?'<option value="claude">Claude</option>':'')+PEOPLE.map(w=>`<option value="${w}">${esc(HOME[w])}</option>`).join('');$('#lWho').value=b?.added||S.reader||S.who;$('#lGood').value=b?.good||'all';for(const[i,k]of[['lTitle','title'],['lBy','by'],['lPages','pages'],['lWhy','why']])$('#'+i).value=b?.[k]||'';$('#libErr').textContent='';$('#libDrop').hidden=!b;$('#libDlg').showModal()}

$('#libForm').onsubmit=async e=>{e.preventDefault();const t=$('#lTitle').value.trim(),old=S.library.find(b=>b.id===libId);
 if(!t){$('#libErr').textContent='Add a title first.';return}
 if(S.library.some(b=>b.id!==libId&&b.title.trim().toLowerCase()===t.toLowerCase())){$('#libErr').textContent='That one is already on the list.';return}
 $('#libDlg').close();await save('library/'+(libId||nid()),{title:t,by:$('#lBy').value.trim(),pages:Math.max(0,Math.round(+$('#lPages').value)||0),why:$('#lWhy').value.trim(),good:$('#lGood').value,ages:old?.ages||'',added:$('#lWho').value,order:old?.order??Date.now()})&&toast(old?'Book updated.':'Added to the family list.')};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
 if(d.reader){S.reader=d.reader;render()}
 else if(b.id==='addLib')openLib();
 else if(d.ledit)openLib(S.library.find(x=>x.id===d.ledit));
 else if(b.id==='libDrop'){const{id,...r}=S.library.find(x=>x.id===libId);$('#libDlg').close();ask('Remove this book?',`"${r.title}" comes off everyone's list.`,'Remove book',()=>save('library/'+id,null).then(ok=>ok&&toast('Book removed.',()=>save('library/'+id,r))))}
 else if('rset'in d){const w=S.reader||S.who,id=w+'_'+d.b,old=readOf(w,d.b),t=S.library.find(x=>x.id===d.b)?.title;save('reads/'+id,d.rset?{who:w,book:d.b,status:d.rset,start:old?.start||today(),...(d.rset==='done'?{done:today()}:{})}:null).then(ok=>ok&&toast(d.rset==='done'?`${HOME[w]} finished ${t}!`:d.rset?`${esc(HOME[w])} is reading ${t}.`:'Back on the list.'))}
 else if(d.club){const l=S.library.find(x=>x.id===d.club),c=books().at(-1);if(c&&!PEOPLE.every(w=>c.read?.[w])&&today()<=c.due){toast(`Finish ${c.title} first, or remove it.`);return}openBook();$('#bTitle').value=l.title;$('#bBy').value=l.by||'';$('#bPages').value=l.pages||'';$('#bookForm').dataset.lib=l.id}});
/* Sign-in, settings and files */
const show=v=>{$('#login').hidden=v!=='login';$('#shell').hidden=v!=='app'};
let stops=[];
$('#loginForm').onsubmit=async e=>{e.preventDefault();const m=$('#loginMsg'),b=$('#loginBtn');m.textContent='';b.disabled=true;
 try{await BAZ.signIn($('#email').value.trim(),$('#password').value);$('#password').value=''}
 catch(x){m.textContent=x.code==='auth/network-request-failed'?"Can't connect. Check your signal and try again.":x.code==='auth/too-many-requests'?'Too many tries. Wait a few minutes, or reset the password.':"That email and password don't match. Try again."}
 b.disabled=false};
$('#forgot').onclick=async()=>{const v=$('#email').value.trim(),m=$('#loginMsg');if(!v){m.textContent='Type the family email first.';return}
 try{await BAZ.reset(v);m.textContent='If that is the family email, a reset link is on its way.'}catch{m.textContent="That didn't work. Check the email and try again."}};
$('#openSettings').onclick=()=>{$('#setMsg').textContent='';for(const w of PEOPLE){$('#n-'+w).value=NAMES[w];$('#h-'+w).value=HOME[w]}$('#setDlg').showModal()};
$('#setForm').onsubmit=async e=>{e.preventDefault();const names={},home={};for(const w of PEOPLE){names[w]=$('#n-'+w).value.trim()||NAMES[w];home[w]=$('#h-'+w).value.trim()||names[w]}const{id,...old}=S.settings.find(x=>x.id==='family')||{};$('#setDlg').close();await save('settings/family',{...old,names,home})&&toast('Names saved.')};
$('#signOut').onclick=()=>{$('#setDlg').close();BAZ.signOut()};
$('#export').onclick=async()=>{const data={};for(const c of COLS)data[c]=Object.fromEntries(S[c].map(({id,...r})=>[id,r]));
 const f=new File([JSON.stringify({app:'baz',version:1,createdAt:new Date().toISOString(),data})],`baz-backup-${today()}.txt`,{type:'text/plain'});
 if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]})}catch{}return}
 const u=URL.createObjectURL(f),a=document.createElement('a');a.href=u;a.download=f.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4)};
const localDay=iso=>key(new Date(iso));
async function importFile(file,msg){if(!file)return;msg.textContent='Reading the file…';
 try{const j=JSON.parse(await file.text());let rows=[],note='';
  if(j.app==='baz'&&j.data){for(const c of COLS)for(const[id,d]of Object.entries(j.data[c]||{}))if(!S[c].some(x=>x.id===id))rows.push([c+'/'+id,d]);note=`${rows.length} new items loaded.`}
  else if(j.backupVersion&&j.data){const old=Object.keys(j.data).find(k=>k.endsWith('-sessions'));const all=JSON.parse(j.data[old]||'[]'),have=new Set(pitches().map(x=>x.at));let n=0;
   for(const x of all){if(x.source||have.has(x.date))continue;const p=x.sets.map(q=>q.map(v=>v==='strike'?'S':'B').join('')).filter(Boolean),t=p.join('');if(!t)continue;n++;rows.push(['pitching/a'+Date.parse(x.date),{date:localDay(x.date),at:x.date,s:[...t].filter(c=>c==='S').length,n:t.length,sets:p}])}
   note=n?`${n} new pitching sessions added.`:'Nothing new. Every session in that file is already here.'}
  else throw 0;
  if(rows.length)await BAZ.setMany(rows);msg.textContent=note}
 catch(x){msg.textContent=x?.code?"That didn't save. Check the connection and try again.":"That file isn't a BAZ or softball app backup."}}
$('#importFile').onchange=e=>{importFile(e.target.files[0],$('#setMsg'));e.target.value=''};
document.addEventListener('change',e=>{if(e.target.id==='firstFile')importFile(e.target.files[0],$('#firstMsg'))});
const vFirst=()=>`<section class="empty"><h2>Almost there</h2><p>Your family's names, goals and history load from one private file. You only do this once.</p><label>Family file<input id="firstFile" type="file" accept=".txt,.json,text/plain,application/json"></label><p id="firstMsg" role="status"></p></section>`;
let setKey='';
function applySettings(){const f=S.settings.find(x=>x.id==='family');if(!f)return false;const k=JSON.stringify(f);if(k===setKey)return true;setKey=k;Object.assign(NAMES,f.names);Object.assign(HOME,f.names,f.home);$('#appName').textContent=f.title||'';DREAMS=f.examples||[];fillPeople();return true}
self.addEventListener('baz-save-failed',()=>toast("That didn't save. Check your connection and try again."));
/* start */
let was=today();addEventListener('visibilitychange',()=>{if(!document.hidden&&today()!==was){was=S.sel=today();render()}});
let timer;const fail=t=>{S.err=t;render()};
BAZ.onUser(user=>{stops.forEach(f=>f());stops=[];clearTimeout(timer);S.ready={};S.err='';for(const c of COLS)S[c]=[];
 if(!user){show('login');return}
 show('app');render();timer=setTimeout(()=>fail("Can't reach your saved goals yet. Still trying."),10000);
 for(const c of COLS)stops.push(BAZ.watch(c,q=>{S[c]=q.docs.map(x=>({...x.data(),id:x.id}));if(!q.metadata.fromCache||q.size)S.ready[c]=true;if(COLS.every(k=>S.ready[k])&&!q.metadata.fromCache){clearTimeout(timer);S.err=''}render()},()=>{clearTimeout(timer);fail("This login can't open the family data. Check the database rules, then reopen the app.")}))});
}
