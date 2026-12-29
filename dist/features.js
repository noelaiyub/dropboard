let feed='featured',records,profile;
const types=['All','Ambassadors','Bounties','Creator programs','Grants','Hackathons'];
const stages=['Interested','Applied','In review','Accepted','Completed','Declined'];
function start(){
 records=read('applications',{});profile=read('skills',{roles:[],bio:''});
 feed=['featured','alpha','ending','beginner'].includes(params.get('feed'))?params.get('feed'):'featured';
 $('last').textContent='Last updated '+date(data.map(o=>o.reviewed).sort().pop(),true);
 $('feeds').onclick=e=>{let b=e.target.closest('button');if(!b)return;
 if(b.dataset.feed==='match'&&!profile.roles.length)return skills();
 feed=b.dataset.feed;$('sort').value='';render(true)};
 $('custom').onclick=skills;$('tracker').onclick=tracker;$('alerts').onclick=alerts;
 const torch=$('torch');let x=0,y=0,tx=0,ty=0,raf=0;
 function draw(){x+=(tx-x)*.25;y+=(ty-y)*.25;torch.style.transform='translate3d('+x+'px,'+y+'px,0)';raf=Math.abs(tx-x)+Math.abs(ty-y)>.5?requestAnimationFrame(draw):0}
 window.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;
 tx=e.clientX;ty=e.clientY;if(!torch.classList.contains('lit')){x=tx;y=ty;torch.classList.add('lit')}if(!raf)raf=requestAnimationFrame(draw)});
 const hide=()=>torch.classList.remove('lit');document.documentElement.addEventListener('pointerleave',hide);window.addEventListener('blur',hide)
}
function syncFeed(){
 for(const b of $('feeds').children)b.setAttribute('aria-pressed',b.dataset.feed===feed);
 $('note').textContent=({featured:'',alpha:'Newest additions first',beginner:'No previous Web3 experience needed',ending:'Due within 14 days',match:'Open a listing for its score breakdown'})[feed];
 $('custom').hidden=feed!=='match';$('sort').closest('label').hidden=feed==='match';
 if($('sort').value&&['alpha','ending'].includes(feed))$('note').textContent=feed==='alpha'?'Added dates shown':'Due within 14 days'
}
let matcher,matchScores=new Map();
function skills(){
 openModal('<h2 id="modalTitle">AI Match</h2><p>Choose your skills and what matters to you. Your profile stays in this browser.</p><form id="pref"><fieldset id="skillset"><legend>What do you do?</legend>'+roles.map(r=>'<label><input type="checkbox" value="'+r+'" '+(profile.roles.includes(r)?'checked':'')+'>'+r+'</label>').join('')+'</fieldset><label class="field">Specialties or interests (optional)<input id="bio" maxlength="240" placeholder="Video editing, Solana, Rust…"></label><fieldset class="prefs"><legend>Give extra weight to</legend>'+[['learn','Similar saves and tracked applications'],['paid','Listed cash, tokens or funding'],['urgent','Deadlines within 14 days']].map(([k,t])=>'<label><input type="checkbox" id="'+k+'" '+(profile[k]!==false?'checked':'')+'>'+t+'</label>').join('')+'</fieldset><div class="actions"><button class="primary">Show matches</button></div></form>');
 $('bio').value=profile.bio;
 $('pref').onsubmit=e=>{e.preventDefault();let selected=[...$('skillset').querySelectorAll(':checked')].map(b=>b.value);if(!selected.length){modal.querySelector('legend').textContent='Choose at least one skill';return}
 profile={roles:selected,bio:$('bio').value,learn:$('learn').checked,paid:$('paid').checked,urgent:$('urgent').checked};write('skills',profile);feed='match';$('sort').value='';modal.close();render(true)}
}
function rank(list){
 matcher??=makeMatcher(data,roles);
 matchScores=matcher(profile,saves,records);
 const get=o=>matchScores.get(o.id);
 return list.filter(get).sort((a,b)=>Number(get(b).active)-Number(get(a).active)||get(b).value-get(a).value||due(a.deadline)-due(b.deadline))
}
function reason(o){return matchScores.get(o.id).percent+'% match'}
function explanation(o){
 const s=matchScores.get(o.id);
 if(feed!=='match'||!s)return '';
 return '<details class="why"><summary>'+s.percent+'% match · Why this score?</summary><p>Relevance to your profile, not odds of acceptance. Points are based on the listing and your preferences.</p>'+s.parts.map(x=>'<div><span>'+x.label+'</span><strong>'+x.points+' / '+x.max+'</strong></div>').join('')+'<div><b>Total</b><strong>'+s.earned+' / '+s.total+'</strong></div><p>We skip interests without a catalog match. Applications count twice as much as saves. We exclude this listing, declined entries, notes and payment amounts. Funding and prize pools do not guarantee payment.</p></details>'
}
function tracker(){
 let items=data.filter(o=>records[o.id]).sort((a,b)=>records[b.id].time-records[a.id].time);
 let sum=items.reduce((n,o)=>n+Math.round(records[o.id].paid*100),0)/100;
 openModal('<h2 id="modalTitle">Application tracker</h2><p>Private to this browser. Clearing site data removes your records.</p><div class="facts"><div>Tracked<strong>'+items.length+'</strong></div><div>Received (USD)<strong>'+sum.toLocaleString('en-US',{style:'currency',currency:'USD'})+'</strong></div></div>'+(items.length?items.map(o=>'<button class="entry" data-record="'+o.id+'">'+logo(o.brand)+'<span>'+o.title+'<small>'+o.brand+' · '+records[o.id].stage+' · $'+Number(records[o.id].paid).toFixed(2)+'</small></span>'+icon('creators')+'</button>').join(''):'<h3>Track your first application</h3><p>Open an opportunity and select Track application to record progress and payments.</p><button class="primary" data-close>Browse opportunities</button>'));
 modal.querySelectorAll('[data-record]').forEach(b=>b.onclick=()=>editRecord(items.find(o=>o.id===b.dataset.record)))
}
function editRecord(o){
 let rec=records[o.id];
 openModal('<h2 id="modalTitle">Track application</h2><p>'+o.brand+' · '+o.title+'</p><form id="record"><label class="field">Status<select id="stage">'+stages.map(s=>'<option>'+s+'</option>').join('')+'</select></label><label class="field">Amount received in USD<input id="paid" type="number" step=".01" required min="0" max="9999999999"></label><label class="field">Private notes<textarea rows="3" id="memo" maxlength="2000" placeholder="Next steps, submission date…"></textarea></label><div class="actions">'+(rec?'<button type="button" id="remove">Remove</button>':'')+'<button type="button" id="view">View listing</button><button class="primary">Save</button></div></form>');
 $('stage').value=rec?.stage||'Interested';$('paid').value=rec?.paid||0;$('memo').value=rec?.memo||'';
 $('view').onclick=()=>setDetail(o);
 function save(next){if(!write('applications',next)){modal.querySelector('p').textContent='Storage unavailable. Enable site storage to save.';return}records=next;if(feed==="match")render();if(current){current=null;history.replaceState(null,'',location.pathname+location.search)}tracker()}
 if(rec)$('remove').onclick=()=>{$('remove').textContent='Confirm removal';$('remove').onclick=()=>{let next={...records};delete next[o.id];save(next)}};
 $('record').onsubmit=e=>{e.preventDefault();save({...records,[o.id]:{stage:$('stage').value,paid:Number($('paid').value),memo:$('memo').value,time:Date.now()}})}
}
function alerts(){
 const topics={'All':'all','Ambassadors':'ambassadors','Bounties':'bounties','Creator programs':'creator','Grants':'grants','Hackathons':'hackathons'};
 const bot='DropBoardAlerts_bot';
 const plane='<svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.9 3.3 18.6 20c-.25 1.2-1 1.5-2 .8l-5-3.7-2.5 2.4c-.3.3-.5.5-.95.5l.4-5.1L18 6.4c.4-.4-.08-.6-.6-.3L5.7 13.5 1 12c-1-.3-1-1 .2-1.5L20.5 3c.9-.4 1.6.04 1.4.3Z"/></svg>';
 openModal('<div class="daily-alerts"><div class="bot-handle">'+plane+' @'+bot+'</div>'+
 '<h2 id="modalTitle">Dropboard Daily</h2><p>Up to five opportunities in one Telegram message at 9 AM IST. Tap a pick to see the details on Dropboard.</p>'+
 '<label class="field">Choose a category<select id="digestTopic">'+types.map(t=>'<option>'+t+'</option>').join('')+'</select></label>'+
 '<div class="digest-sample"><small>SAMPLE PICKS</small><div id="sampleRows" aria-live="polite"></div></div>'+
 '<a class="primary" id="joinBot" target="_blank" rel="noopener noreferrer">'+plane+' Open in Telegram</a>'+
 '<p class="digest-note">Tap <b>Start</b> in Telegram to subscribe. Use /settings to switch categories or /stop to unsubscribe and delete your data.</p>'+
 '<small>The bot stores your chat ID, category and delivery history.</small></div>');
 const select=$('digestTopic'),rows=$('sampleRows');
 select.value=Object.hasOwn(topics,cat)?cat:'All';
 function update(){
  const topic=select.value;
  $('joinBot').href='https://t.me/'+bot+'?start='+topics[topic];
  const sample=data.filter(o=>(topic==='All'||o.cat===topic)&&!['Paused','Ended'].includes(state(o))).reverse().sort((a,b)=>b.added.localeCompare(a.added)).slice(0,2);
  rows.replaceChildren();
  for(const o of sample){
   const row=document.createElement('div'),info=document.createElement('div'),title=document.createElement('strong'),meta=document.createElement('span');
   row.className='digest-row';row.innerHTML=logo(o.brand);
   title.textContent=o.brand+' · '+o.title;
   meta.textContent=o.reward+' · '+(o.deadline?'Due '+date(o.deadline):timing(o));
   info.append(title,meta);row.append(info);rows.append(row)
  }
  if(!sample.length)rows.textContent='Your digest will start when matching opportunities are available.'
 }
 select.onchange=update;update()
}
