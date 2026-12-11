{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=v=>{const n=Number(v);return isFinite(n)?n:0};
const money=n=>'$'+Math.round(num(n)).toLocaleString('en-US');
const pad=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const fmt=s=>s?new Date(s+'T00:00:00').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'}):'';
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
const KEYS=['day_before','selected','day_after'];
const labelFor=k=>k==='day_before'?'1 day earlier':k==='day_after'?'1 day later':'Your date';
const cheapest=o=>o?KEYS.reduce((b,k)=>num(o[k]?.price)>0&&(!b||num(o[k].price)<num(o[b].price))?k:b,null):null;
const slug=s=>(s||'trip').replace(/[^a-z0-9]+/gi,'-').replace(/^-|-$/g,'').toLowerCase()||'trip';

const blankLeg=(o='')=>({o,d:'',date:''});
let S={type:'roundtrip',origin:'',dest:'',depart:'',ret:'',legs:[blankLeg(),blankLeg()],travelers:4,final:'',checkIn:'',checkOut:''};
let R=null, RT=null, tripName='', saved=[], db=null, uid=null, dl=null, sample=null, busy=false;

try{const f=JSON.parse(localStorage.getItem('tp-form')||'null');if(f&&typeof f==='object')S={...S,...f}}catch{}
const remember=()=>{try{localStorage.setItem('tp-form',JSON.stringify(S))}catch{}};

/* ---------- form ---------- */
const getDate=(k,leg)=>leg!=null?S.legs[leg]?.date:S[k];
function paintDates(){
  $$('.date').forEach(b=>{const v=getDate(b.dataset.k,b.dataset.leg!=null?+b.dataset.leg:null);
    b.classList.toggle('empty',!v);
    b.innerHTML='<span>'+esc(v?fmt(v):b.dataset.ph)+'</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>';});
}
function renderLegs(){
  $('#legs').innerHTML=S.legs.map((l,i)=>`<div class="leg"><div class="row"><span>Leg ${i+1}</span>${S.legs.length>2?`<button type="button" class="link danger" data-rm="${i}">Remove</button>`:''}</div>
  <div class="g3"><div><label for="lo${i}">From</label><input id="lo${i}" data-lf="o" data-i="${i}" placeholder="e.g. Atlanta, GA" value="${esc(l.o)}"></div>
  <div><label for="ld${i}">To</label><input id="ld${i}" data-lf="d" data-i="${i}" placeholder="e.g. Denver, CO" value="${esc(l.d)}"></div>
  <div><span class="lb">Date</span><button type="button" class="date" data-k="date" data-leg="${i}" data-ph="Select date"></button></div></div></div>`).join('');
  paintDates();
}
function sync(){
  const multi=S.type==='multicity';
  $$('.seg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===S.type));
  $('#simple').hidden=multi;$('#multi').hidden=!multi;$('#retWrap').hidden=S.type!=='roundtrip';
  $('#trav').textContent=S.travelers;$('#travLb').textContent=S.travelers===1?'traveler':'travelers';
  const o=multi?S.legs[0]?.o:S.origin, d=S.final||(multi?S.legs.at(-1)?.d:S.dest);
  $('#carHint').textContent=o?`Car travel is checked from ${o} to ${d||'your destination'} and shown if it's 600 miles or less.`:'';
  const ok=multi?S.legs.every(l=>l.o&&l.d&&l.date):(S.origin&&S.dest&&S.depart);
  $('#go').disabled=busy||!ok;$('#go').textContent=busy?'Searching…':'Search';
  remember();
}
function fillForm(){['origin','dest','final'].forEach(k=>$('#'+k).value=S[k]||'');renderLegs();paintDates();sync()}

$$('.seg button').forEach(b=>b.onclick=()=>{S.type=b.dataset.t;sync()});
['origin','dest','final'].forEach(k=>$('#'+k).oninput=e=>{S[k]=e.target.value;sync()});
$('#legs').addEventListener('input',e=>{const i=+e.target.dataset.i,f=e.target.dataset.lf;if(!f)return;S.legs[i][f]=e.target.value;
  if(f==='d'&&S.legs[i+1]&&!S.legs[i+1].o){S.legs[i+1].o=e.target.value;const n=$('#lo'+(i+1));if(n)n.value=e.target.value}sync()});
$('#legs').addEventListener('click',e=>{const r=e.target.dataset.rm;if(r!=null){S.legs.splice(+r,1);renderLegs();sync()}});
$('#addLeg').onclick=()=>{S.legs.push(blankLeg(S.legs.at(-1).d));renderLegs();sync()};
$('#minus').onclick=()=>{S.travelers=Math.max(1,S.travelers-1);sync();if(R)renderResults()};
$('#plus').onclick=()=>{S.travelers=Math.min(9,S.travelers+1);sync();if(R)renderResults()};

/* ---------- calendar ---------- */
const cal=$('#cal');let calFor=null,view=null;
function drawCal(){
  const cur=getDate(calFor.dataset.k,calFor.dataset.leg!=null?+calFor.dataset.leg:null), t=iso(new Date());
  const first=new Date(view.y,view.m,1).getDay(), days=new Date(view.y,view.m+1,0).getDate();
  let h=`<div class="ch"><button type="button" data-nav="-1" aria-label="Previous month">‹</button><span>${MONTHS[view.m]} ${view.y}</span><button type="button" data-nav="1" aria-label="Next month">›</button></div><div class="gr">`+['Su','Mo','Tu','We','Th','Fr','Sa'].map(d=>`<span class="dw">${d}</span>`).join('');
  for(let i=0;i<first;i++)h+='<span></span>';
  for(let d=1;d<=days;d++){const v=view.y+'-'+pad(view.m+1)+'-'+pad(d);h+=`<button type="button" class="d${v===t?' today':''}${v===cur?' sel':''}" data-day="${v}" ${v<t?'disabled':''}>${d}</button>`}
  cal.innerHTML=h+'</div>';
}
document.addEventListener('click',e=>{
  const b=e.target.closest('.date');
  if(b){if(calFor===b&&!cal.hidden){cal.hidden=true;return}
    calFor=b;const v=getDate(b.dataset.k,b.dataset.leg!=null?+b.dataset.leg:null);const d=v?new Date(v+'T00:00:00'):new Date();view={y:d.getFullYear(),m:d.getMonth()};
    drawCal();cal.hidden=false;const r=b.getBoundingClientRect();
    cal.style.top=(r.bottom+window.scrollY+6)+'px';cal.style.left=Math.max(8,Math.min(r.left+window.scrollX,document.documentElement.clientWidth-308))+'px';return}
  if(cal.contains(e.target)){const n=e.target.closest('[data-nav]'),dy=e.target.closest('[data-day]');
    if(n){view.m+=+n.dataset.nav;if(view.m<0){view.m=11;view.y--}if(view.m>11){view.m=0;view.y++}drawCal()}
    if(dy){if(calFor.dataset.leg!=null)S.legs[+calFor.dataset.leg].date=dy.dataset.day;else S[calFor.dataset.k]=dy.dataset.day;cal.hidden=true;paintDates();sync();calFor.focus()}
    return}
  cal.hidden=true;
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!cal.hidden){cal.hidden=true;calFor?.focus()}});

/* ---------- search ---------- */
function prompt(){
  const multi=S.type==='multicity', rt=S.type==='roundtrip';
  const o=multi?S.legs[0].o:S.origin, arr=multi?S.legs.at(-1).d:S.dest, carT=S.final||arr, n=S.travelers;
  const car=`"car_travel":{"applicable":true|false (true ONLY if driving ${o} to ${carT} is 600 miles or less),"driving_distance_miles":0,"driving_time":"5h 30m","reason_not_applicable":"if false","current_gas_price_per_gallon":0,"fuel_estimates":[{"vehicle_type":"Economy car","mpg":35,"one_way_cost":0,"round_trip_cost":0},{"vehicle_type":"Average sedan/SUV","mpg":28,"one_way_cost":0,"round_trip_cost":0},{"vehicle_type":"Large SUV/minivan","mpg":20,"one_way_cost":0,"round_trip_cost":0}],"rental_options":[{"company":"","car_class":"","car_example":"","price_per_day":0,"total_price":0,"features":""}],"best_value_index":0,"car_vs_fly_note":"1-2 sentences comparing total drive cost for ${n} people with total airfare","fuel_note":""}`;
  const hotel=S.final?`"hotels":{"arrival_airport":"${arr}","final_destination":"${S.final}","options":[{"name":"","neighborhood":"","distance_from_airport":"","stars":"3-star","price_per_night":0,"rating":"4.2","rooms_needed":1}],"transport_note":"how to get from the airport","hotel_recommendation":"1-2 sentences, considering ${n} people"}`:'"hotels":null';
  const fl=d=>`{"day_before":{"date":"YYYY-MM-DD","price":0},"selected":{"date":"${d}","price":0},"day_after":{"date":"YYYY-MM-DD","price":0}}`;
  let trip, shape;
  if(multi){trip='Multi-city:\n'+S.legs.map((l,i)=>`Leg ${i+1}: ${l.o} to ${l.d} on ${l.date}`).join('\n');
    shape=`"legs":[{"label":"A → B","flight_duration":"","airlines":[""],"day_before":{"date":"","price":0},"selected":{"date":"","price":0},"day_after":{"date":"","price":0}}],"total_selected":0,"total_best":0,"savings":0`}
  else{trip=`From ${S.origin} to ${S.dest}, departing ${S.depart}${rt&&S.ret?`, returning ${S.ret}`:' (one way)'}`;
    shape=`"flight_duration":"","airlines":[""],"outbound":${fl(S.depart)},"return":${rt&&S.ret?fl(S.ret):'null'}`}
  return `You are a travel research assistant. Today is ${iso(new Date())}. You cannot browse, so give realistic estimates from typical fares and prices for these routes and dates (economy, per person, USD).
Trip for ${n} travelers. ${trip}${S.final?`\nStaying at: ${S.final}`:''}${S.checkIn?`\nCheck-in ${S.checkIn}`:''}${S.checkOut?`, check-out ${S.checkOut}`:''}
Estimate fares for the chosen date and one day before and after. Hotels: 3-4 options between the arrival airport and the final destination, with rooms needed for ${n} people. Rentals: 2-3 options in a class that fits ${n} people and luggage. Totals in multi-city are per person.
Reply with ONLY this JSON, no other text:
{"destination":"full name","best_months":["",""],"best_time_note":"1-2 sentences",${shape},${hotel},${car},"recommendation":"2-3 sentences for this group","data_note":"one line saying these are estimates"}`;
}
async function search(){
  if(!sample){$('#out').innerHTML='<p class="card bad">Searching needs Claude, which isn’t available in this view. Open the planner on claude.ai while signed in.</p>';return}
  busy=true;sync();R=null;tripName='';const t0=Date.now();
  $('#out').innerHTML='<div class="card load"><p style="margin:0;font-weight:600">Pricing flights, hotels and car options…</p><p class="sub" id="tick">Usually 20 to 40 seconds</p></div>';
  const tk=setInterval(()=>{const e=$('#tick');if(e)e.textContent=Math.round((Date.now()-t0)/1000)+' seconds'},1000);
  try{const res=await sample(prompt(),{modelTier:'default'});const m=(res.text||'').replace(/```json|```/g,'').match(/\{[\s\S]*\}/);
    if(!m)throw new Error('no json');R=JSON.parse(m[0]);RT=S.type;renderResults()}
  catch(e){$('#out').innerHTML=`<p class="card bad">${e?.code==='rate_limited'?'Too many searches just now. Wait a minute and try again.':e?.code==='not_granted'?'Claude access wasn’t allowed for this page.':'Couldn’t get results. Check the cities and dates and try again.'}</p>`}
  finally{clearInterval(tk);busy=false;sync()}
}
$('#go').onclick=search;

/* ---------- results ---------- */
const gf=(a,b,d)=>'https://www.google.com/travel/flights?q='+encodeURIComponent(`Flights from ${a} to ${b} on ${d}`);
function dateRows(o){const ck=cheapest(o),n=S.travelers;return KEYS.filter(k=>num(o?.[k]?.price)>0).map(k=>`<div class="r${k===ck?' best':''}"><div class="m"><p>${labelFor(k)}</p><p class="s">${esc(fmt(o[k].date)||o[k].date)}</p></div><div class="p"><p>${money(o[k].price*n)}</p><p class="s">${money(o[k].price)} each</p></div>${k===ck?'<span class="chip g">Best</span>':''}</div>`).join('')}
function renderResults(){
  const r=R,n=S.travelers,isRT=RT==='roundtrip',car=r.car_travel,h=r.hotels;let x='';
  x+=`<section class="card"><div class="bar" id="actions"></div><div id="shareBox"></div></section>`;
  x+=`<section class="card"><h2>${esc(r.destination)}</h2><p class="sub">${esc(r.best_time_note)}</p><div class="chips">${(r.best_months||[]).map(m=>`<span class="chip">${esc(m)}</span>`).join('')}</div></section>`;
  if(RT==='multicity'&&Array.isArray(r.legs)){
    r.legs.forEach((l,i)=>{const L=S.legs[i];x+=`<section class="card"><p class="hd">Leg ${i+1}: ${esc(l.label)}</p>${dateRows(l)}<p class="sub">${esc(l.flight_duration)}${l.airlines?.length?' · '+esc(l.airlines.join(', ')):''}${L?` · <a href="${gf(L.o,L.d,L.date)}" target="_blank" rel="noopener">Check live fares</a>`:''}</p></section>`});
    if(num(r.total_selected)>0)x+=`<div class="tot"><div>Your dates<b>${money(r.total_selected*n)}</b></div>${num(r.total_best)>0?`<div>Best dates<b>${money(r.total_best*n)}</b></div>`:''}${num(r.savings)>0?`<div>You’d save<b>${money(r.savings*n)}</b></div>`:''}</div>`;
  }else{
    x+=`<section class="card"><p class="hd">Outbound flights · ${n} travelers</p>${dateRows(r.outbound)}${r.return?`<p class="sec">Return flights</p>${dateRows(r.return)}`:''}<p class="sub">${esc(r.flight_duration)}${r.airlines?.length?' · '+esc(r.airlines.join(', ')):''} · <a href="${gf(S.origin,S.dest,S.depart)}" target="_blank" rel="noopener">Check live fares</a></p></section>`;
  }
  if(h?.options?.length)x+=`<section class="card"><p class="hd">Hotels · ${esc(h.arrival_airport)} to ${esc(h.final_destination)}</p>${h.options.map(o=>`<div class="r"><div class="m"><p><b>${esc(o.name)}</b></p><p class="s">${esc(o.neighborhood)} · ${esc(o.distance_from_airport)} from airport · ${esc(o.stars)}${num(o.rooms_needed)>1?` · ${num(o.rooms_needed)} rooms`:''}</p></div><div class="p"><p>${money(o.price_per_night)}<span class="s"> /night</span></p>${o.rating?`<p class="s">★ ${esc(o.rating)}</p>`:''}</div></div>`).join('')}${h.transport_note?`<p class="sub">Getting there: ${esc(h.transport_note)}</p>`:''}${h.hotel_recommendation?`<div class="tip">${esc(h.hotel_recommendation)}</div>`:''}</section>`;
  if(car)x+=car.applicable===false?`<section class="card"><p class="hd">Car travel</p><p style="margin:0">${esc(car.reason_not_applicable||num(car.driving_distance_miles)+' miles is over the 600-mile limit.')}</p></section>`
    :`<section class="card"><p class="hd">Car travel</p><div class="chips"><span class="chip">${esc(car.driving_distance_miles)} miles</span><span class="chip">${esc(car.driving_time)} drive</span>${num(car.current_gas_price_per_gallon)>0?`<span class="chip">Gas $${num(car.current_gas_price_per_gallon).toFixed(2)}/gal</span>`:''}</div>
    <p class="sec">Fuel</p>${(car.fuel_estimates||[]).map(f=>`<div class="r"><div class="m"><p>${esc(f.vehicle_type)}</p><p class="s">${esc(f.mpg)} MPG</p></div><div class="p"><p>${money(isRT?f.round_trip_cost:f.one_way_cost)}</p><p class="s">${isRT?'round trip':'one way'}</p></div></div>`).join('')}
    ${car.rental_options?.length?`<p class="sec">Rental cars</p>${car.rental_options.map((c,i)=>`<div class="r${i===num(car.best_value_index)?' best':''}"><div class="m"><p>${esc(c.company)}</p><p class="s">${esc(c.car_class)} · ${esc(c.car_example)}${c.features?' · '+esc(c.features):''}</p></div><div class="p"><p>${money(c.price_per_day)}<span class="s"> /day</span></p>${num(c.total_price)>0?`<p class="s">${money(c.total_price)} total</p>`:''}</div></div>`).join('')}`:''}
    ${car.car_vs_fly_note?`<div class="tip">Drive or fly: ${esc(car.car_vs_fly_note)}</div>`:''}</section>`;
  x+=`<section class="card rec"><p class="hd" style="color:var(--skyt)">Our recommendation</p><p style="margin:0">${esc(r.recommendation)}</p></section><p class="note">${esc(r.data_note||'Prices are estimates. Check live fares before booking.')}</p>`;
  $('#out').innerHTML=x;renderActions();
}
function renderActions(msg){
  const a=$('#actions');if(!a)return;
  a.innerHTML=`<span class="grow">${msg||'Save, share or export this trip'}</span>${db?'<button type="button" id="aSave">Save</button><button type="button" id="aShare">Share</button>':''}<button type="button" id="aTxt">${dl?'Text':'Copy text'}</button>${dl?'<button type="button" id="aDoc">Word</button><button type="button" id="aHtml">HTML</button>':''}`;
  $('#aSave')&&($('#aSave').onclick=askName);$('#aShare')&&($('#aShare').onclick=share);
  $('#aTxt').onclick=()=>dl?save(trip(),'txt'):copy(buildText(trip()),$('#aTxt'));
  $('#aDoc')&&($('#aDoc').onclick=()=>save(trip(),'doc'));$('#aHtml')&&($('#aHtml').onclick=()=>save(trip(),'html'));
}
function askName(){$('#actions').innerHTML='<input id="nm" placeholder="Name this trip" style="flex:1;min-width:160px"><button type="button" id="nmOk">Save</button><button type="button" id="nmX">Cancel</button>';
  const i=$('#nm');i.value=tripName||R.destination||'';i.focus();i.onkeydown=e=>{if(e.key==='Enter')doSave()};$('#nmOk').onclick=doSave;$('#nmX').onclick=()=>renderActions()}
const trip=()=>({name:tripName||R?.destination||'Trip',savedAt:Date.now(),form:JSON.parse(JSON.stringify(S)),resultType:RT,results:R});

/* ---------- saving and sharing ---------- */
async function doSave(){const nm=$('#nm').value.trim();if(!nm)return;tripName=nm;const t=trip(),id='t'+t.savedAt;
  try{await db.doc(`data/users/${uid}/${id}`).set({...t,id});renderActions('<span class="ok">Trip saved.</span>');loadSaved()}catch{renderActions('<span class="bad">Couldn’t save. Try again.</span>')}}
async function loadSaved(){if(!db||!uid)return;try{const q=await db.collection('data/users/'+uid).get();saved=q.docs.map(d=>d.data()).filter(t=>t&&t.results).sort((a,b)=>b.savedAt-a.savedAt);renderSaved()}catch{}}
function renderSaved(){$('#savedCount').hidden=!saved.length;$('#savedCount').textContent=saved.length;
  $('#savedList').innerHTML=saved.length?saved.map((t,i)=>`<div class="r" style="flex-wrap:wrap"><div class="m" style="min-width:160px"><p><b>${esc(t.name)}</b></p><p class="s">${esc(t.results?.destination)} · ${num(t.form?.travelers)} travelers · ${new Date(t.savedAt).toLocaleDateString()}</p></div><button type="button" data-ld="${i}">Load</button>${dl?`<button type="button" data-ex="${i}">Export</button>`:''}<button type="button" class="danger" data-del="${i}">Delete</button></div>`).join(''):'<p class="sub" style="margin:0">No saved trips yet. Run a search, then save it.</p>'}
$('#savedList').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const t=saved[+(b.dataset.ld??b.dataset.ex??b.dataset.del)];if(!t)return;
  if(b.dataset.ld!=null)open(t);
  else if(b.dataset.ex!=null)save(t,'html');
  else{if(b.dataset.sure){try{await db.doc(`data/users/${uid}/${t.id}`).delete();loadSaved()}catch{}}else{b.dataset.sure='1';b.textContent='Confirm delete'}}});
function open(t){S={...S,...t.form};R=t.results;RT=t.resultType||t.form?.type;tripName=t.name;fillForm();renderResults();$('#savedPanel').hidden=true;window.scrollTo({top:0})}
$('#savedBtn').onclick=()=>{$('#savedPanel').hidden=!$('#savedPanel').hidden;if(!$('#savedPanel').hidden)loadSaved()};
async function share(){const code=Array.from(crypto.getRandomValues(new Uint8Array(6)),v=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[v%32]).join('');
  try{await db.doc('shared/'+code).set(trip());$('#shareBox').innerHTML=`<p class="sec">Share code</p><p class="sub">Anyone you share this planner with can enter the code under Saved trips to load this trip.</p><div class="bar" style="margin-top:8px"><span class="code">${code}</span><button type="button" id="cp">Copy</button></div>`;$('#cp').onclick=()=>copy(code,$('#cp'))}
  catch{$('#shareBox').innerHTML='<p class="msg bad">Couldn’t create a share code.</p>'}}
$('#codeGo').onclick=async()=>{const c=$('#codeIn').value.trim().toUpperCase(),m=$('#codeMsg');if(!c||!db){m.textContent=db?'':'Sharing isn’t available in this view.';return}
  m.className='msg';m.textContent='Loading…';try{const s=await db.doc('shared/'+c).get();if(!s.exists){m.className='msg bad';m.textContent='Code not found. Check it and try again.';return}
  open(s.data());m.className='msg ok';m.textContent='Trip loaded.';$('#codeIn').value=''}catch{m.className='msg bad';m.textContent='Couldn’t load that code.'}};
async function copy(txt,btn){try{await navigator.clipboard.writeText(txt);btn.textContent='Copied'}catch{btn.textContent='Copy failed'}}

/* ---------- exports ---------- */
function buildText(t){const r=t.results,n=num(t.form?.travelers)||1,ty=t.resultType,line='-'.repeat(50),car=r.car_travel,isRT=ty==='roundtrip';
  const rows=o=>KEYS.filter(k=>num(o?.[k]?.price)>0).map(k=>`  ${labelFor(k).padEnd(15)} ${o[k].date}  ${money(o[k].price)} each  ${money(o[k].price*n)} total${k===cheapest(o)?'  (best)':''}`).join('\n');
  let s=`TRIP: ${t.name}\n${line}\n${n} travelers · ${ty} · saved ${new Date(t.savedAt).toLocaleDateString()}\n\nDESTINATION: ${r.destination}\n${r.best_time_note||''}\nBest months: ${(r.best_months||[]).join(', ')}\n\n`;
  if(ty==='multicity'&&r.legs)r.legs.forEach((l,i)=>{s+=`LEG ${i+1}: ${l.label}\n${rows(l)}\n\n`});else{s+=`OUTBOUND\n${rows(r.outbound)}\n\n`;if(r.return)s+=`RETURN\n${rows(r.return)}\n\n`}
  if(r.hotels?.options?.length){s+=`HOTELS\n`;r.hotels.options.forEach(h=>{s+=`  ${h.name} | ${h.neighborhood} | ${h.stars} | ${money(h.price_per_night)}/night\n`});s+=r.hotels.hotel_recommendation?`  Tip: ${r.hotels.hotel_recommendation}\n\n`:'\n'}
  if(car?.applicable){s+=`CAR TRAVEL (${car.driving_distance_miles} mi · ${car.driving_time})\n`;(car.fuel_estimates||[]).forEach(f=>{s+=`  ${f.vehicle_type}: ${money(isRT?f.round_trip_cost:f.one_way_cost)} fuel\n`});(car.rental_options||[]).forEach(c=>{s+=`  ${c.company} ${c.car_class}: ${money(c.price_per_day)}/day\n`});if(car.car_vs_fly_note)s+=`  Drive or fly: ${car.car_vs_fly_note}\n`;s+='\n'}
  return s+`RECOMMENDATION\n${line}\n${r.recommendation||''}\n\n${r.data_note||'Prices are estimates.'}\n`}
function buildHTML(t){const body=esc(buildText(t)).split('\n\n').map(p=>{const [h,...rest]=p.split('\n');return `<h2>${h}</h2><p>${rest.join('<br>')}</p>`}).join('');
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(t.name)}</title><style>body{font-family:Arial,sans-serif;max-width:760px;margin:40px auto;padding:0 20px;line-height:1.6;color:#111}h2{font-size:16px;color:#1659c7;margin:24px 0 4px}p{margin:0;white-space:pre-wrap}</style></head><body>${body}</body></html>`}
async function save(t,kind){const name=slug(t.name);const map={txt:[buildText(t),'text/plain'],doc:[buildHTML(t),'application/msword'],html:[buildHTML(t),'text/html']};
  try{await dl.save({filename:`${name}.${kind}`,data:new Blob([map[kind][0]],{type:map[kind][1]})})}catch{}}

/* ---------- start ---------- */
fillForm();
(async()=>{try{sample=await claude.use('sample')}catch{}})();
(async()=>{try{dl=await claude.use('downloads')}catch{}if(R)renderActions()})();
(async()=>{try{db=await claude.use('db');const u=await claude.use('user');uid=u?await u.id():null;if(!uid)db=null}catch{db=null}
  if(db){loadSaved()}else{$('#savedList').innerHTML='<p class="sub" style="margin:0">Saving needs you to be signed in on claude.ai.</p>'}if(R)renderActions()})();
}
