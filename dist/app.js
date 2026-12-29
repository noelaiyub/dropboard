const $=s=>document.getElementById(s),modal=$('modal'),query=$('query');
function read(k,f){try{return JSON.parse(localStorage.getItem('db-'+k))??f}catch{return f}}
function write(k,v){try{localStorage.setItem('db-'+k,JSON.stringify(v));return true}catch{return false}}
const categories={'All':['all','All'],Ambassadors:['ambassadors','Ambassador'],Bounties:['bounties','Bounty'],Grants:['grants','Grant'],'Creator programs':['creators','Creator'],Hackathons:['hackathons','Hackathon']};
const roles=['Development','Content','Community','Design','Research'];
const statuses={Apply:'Apply via host',Browse:'Opportunity boards','Check intake':'Check intake',Paused:'Paused',Ended:'Ended'};
let saves=new Set(read('saved',[])),view=read('layout','grid'),cat='All',filters=[],limit=12,savedOnly=false,current=null,toastTimer;
function toast(s){$('toast').textContent=s;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2600)}
function due(d){return d?Date.parse(d.includes('T')?d:d+'T23:59:59Z'):Infinity}
function state(o){return due(o.deadline||o.remove)<Date.now()?'Ended':o.status}
function date(d,full=false){return new Date(d).toLocaleDateString('en-GB',{timeZone:'UTC',month:full?'long':'short',day:'numeric',...(full?{year:'numeric'}:{})})}
function timing(o){
 let st=state(o);
 if(st==='Ended')return 'Ended';
 if(o.deadline)return 'Due '+date(o.deadline);
 return {Apply:'Apply via host',Browse:'Browse board','Check intake':'Check intake',Paused:'Paused'}[st]
}
function pill(o){let [i,label]=categories[o.cat];return '<span class="pill '+i+'">'+icon(i,15)+label+'</span>'}
function bookmark(o){let on=saves.has(o.id),t=on?'Unsave':'Save';return '<button class="bookmark '+(on?'marked':'')+'" data-save="'+o.id+'" title="'+t+'" aria-label="'+t+' '+o.title+'" aria-pressed="'+on+'">'+icon('bookmark',21)+'</button>'}
function brand(o){return '<div class="brand">'+logo(o.brand)+'<span>'+o.brand+'</span><span class="verified" title="Official program page or organizer listing">'+icon('verify',16)+'</span></div>'}
function card(o){
 return '<article><div class="project">'+brand(o)+bookmark(o)+'</div><div class="summary"><h3><a data-open="'+o.id+'" href="#'+o.id+'">'+o.title+'</a></h3><div class="tags">'+pill(o)+'<span class="skill '+(feed==="match"?"score":"")+'">'+(feed==='alpha'?'Added '+date(o.added):feed==='match'?reason(o):o.roles[0])+'</span></div></div><div class="meta"><strong>'+icon(/stipend|prize|\$|pool|ETH|USDC|INJ|fee|paid|funding/i.test(o.reward)?'coin':'gift',18)+o.reward+'</strong><span>'+icon('clock',16)+timing(o)+'</span></div></article>'
}
function results(f=filters){
 const words=query.value.trim().toLowerCase().split(/\s+/);
 const role=f.filter(r=>roles.includes(r)),mode=f.filter(s=>s in statuses);
 let out=data.filter(o=>{
   if(feed==="ending"&&(!o.deadline||due(o.deadline)-Date.now()>14*86400000||state(o)==="Ended"))return false;
   if(feed==="beginner"&&!o.beginner)return false;
   if(savedOnly&&!saves.has(o.id))return false;
   if(cat!=='All'&&o.cat!==cat)return false;
   if(role.length&&!role.some(r=>o.roles.includes(r)))return false;
   if(mode.length?!mode.includes(state(o)):(!savedOnly&&['Paused','Ended'].includes(state(o))))return false;
   const str=[o.title,o.brand,o.description,o.next,o.cat,...o.roles,o.reward,o.roles.includes('Development')?'developer coding':'',o.roles.includes('Content')?'creator writing':'',o.cat==='Bounties'?'bounty':''].join(' ').toLowerCase();
   return words.every(w=>str.includes(w))
 });
 if($('sort').value==='due')out.sort((a,b)=>due(a.deadline)-due(b.deadline));
 if($('sort').value==='az')out.sort((a,b)=>a.brand.localeCompare(b.brand));
 if(feed==="match")out=rank(out);
 if(!$('sort').value&&feed==="alpha")out.sort((a,b)=>b.added.localeCompare(a.added));
 if(!$('sort').value&&feed==="ending")out.sort((a,b)=>due(a.deadline)-due(b.deadline));
 return out
}
function render(reset=false){
 syncFeed();if(reset)limit=12;
 $('savedCount').textContent=saves.size||'';
 for(let id of ['saved','explore']){$(id).classList.toggle('active',(id==='saved')===savedOnly);$(id).setAttribute('aria-pressed',(id==='saved')===savedOnly)}
 $('tabs').innerHTML=Object.keys(categories).map(c=>'<button data-cat="'+c+'" aria-pressed="'+(cat===c)+'">'+icon(categories[c][0])+(c==='Creator programs'?'Creators':c)+'</button>').join('');
 $('heading').textContent=savedOnly?'Saved opportunities':query.value.trim()?'Search results':cat==='All'?'All opportunities':cat==='Ambassadors'?'Ambassador programs':cat;
 $('filtercount').textContent=filters.length||'';
 $('activeFilters').innerHTML=filters.map(f=>'<button data-remove="'+f+'">'+(statuses[f]||f)+icon('close',15)+'</button>').join('');
 for(let id of ['grid','list'])$(id).setAttribute('aria-pressed',id===view);
 let out=results();$('count').textContent=out.length;
 $('results').className=view;
 $('results').innerHTML=out.slice(0,limit).map(card).join('')||'<div class="empty">'+icon(savedOnly?'bookmark':'search',32)+'<h3>'+(savedOnly&&!saves.size?'No saved opportunities yet':'No matches found')+'</h3><p>'+(savedOnly&&!saves.size?'Use the bookmark on any listing to save it in this browser.':'Try a different search or clear your filters.')+'</p><button class="primary" id="clear">'+(savedOnly&&!saves.size?'Explore opportunities':'Clear filters')+'</button></div>';
 $('more').hidden=out.length<=limit;
 if($('clear'))$('clear').onclick=()=>resetBoard(savedOnly&&saves.size>0)
}
function resetBoard(saved=false){feed="featured";savedOnly=saved;query.value='';cat='All';filters=[];$('sort').value='';render(true)}
$('tabs').onclick=e=>{let b=e.target.closest('button');if(b){cat=b.dataset.cat;render(true);$('tabs').querySelector('[aria-pressed=true]').focus({preventScroll:true})}};
$('explore').onclick=()=>resetBoard();$('saved').onclick=()=>resetBoard(true);
query.oninput=()=>render(true);
$('search').onsubmit=e=>{e.preventDefault();query.blur();$('tabs').scrollIntoView({block:'start',behavior:'smooth'})};
document.addEventListener('keydown',e=>{if(e.key==='/'&&!modal.open&&document.activeElement!==query){e.preventDefault();query.focus()}});
$('sort').onchange=()=>render(true);$('more').onclick=()=>{let old=limit;limit+=12;render();document.querySelectorAll('article a')[old]?.focus({preventScroll:true})};
for(let id of ['grid','list'])$(id).onclick=()=>{view=id;write('layout',id);render()};
$('activeFilters').onclick=e=>{let b=e.target.closest('button');if(b){filters=filters.filter(f=>f!==b.dataset.remove);render(true)}};
function openModal(content){
 modal.innerHTML='<button class="dismiss" aria-label="Close" data-close>'+icon('close',22)+'</button>'+content;
 if(!modal.open)modal.showModal();modal.scrollTop=0;document.body.classList.add('locked')
}
modal.onclose=()=>{document.body.classList.remove('locked');if(current){current=null;history.replaceState(null,'',location.pathname+location.search)}};
modal.onclick=e=>{if(e.target.closest('[data-close]'))modal.close();else if(e.target===modal){let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}};
$('filter').onclick=()=>{
 let opts=(name,arr)=>'<fieldset><legend>'+name+'</legend>'+arr.map(x=>'<label><input type="checkbox" value="'+x+'" '+(filters.includes(x)?'checked':'')+'>'+(statuses[x]||x)+'</label>').join('')+'</fieldset>';
 openModal('<h2 id="modalTitle">Filters</h2><form id="options">'+opts('Skills',roles)+opts('Availability',Object.keys(statuses).filter(s=>s!=='Ended'||data.some(x=>state(x)==='Ended')))+'<p>Paused and ended listings are hidden from Explore unless selected.</p><div class="actions"><button type="button" id="reset">Reset</button><button class="primary" id="apply"></button></div></form>');
 let selected=()=>Array.from(modal.querySelectorAll('input:checked'),el=>el.value);
 let update=()=>$('apply').textContent='Show results ('+results(selected()).length+')';
 $('options').onchange=update;update();
 $('reset').onclick=()=>{modal.querySelectorAll('input').forEach(el=>el.checked=false);update()};
 $('options').onsubmit=e=>{e.preventDefault();filters=selected();render(true);modal.close()}
};
function detail(o){
 current=o;
 let status=state(o),ended=status==='Ended',action={Apply:'Apply on site',Browse:'Browse openings','Check intake':'Check intake',Paused:'View program',Ended:'View source'}[status];
 openModal(brand(o)+'<h2 id="modalTitle">'+o.title+'</h2><div class="tags">'+pill(o)+o.roles.map(r=>'<span class="skill">'+r+'</span>').join('')+'</div><p>'+o.description+'</p>'+explanation(o)+'<div class="facts"><div>Reward<strong>'+o.reward+'</strong></div><div>'+(o.deadline&&!ended?'Deadline':'Availability')+'<strong>'+(o.deadline&&!ended?date(o.deadline,true):timing(o))+'</strong></div></div><h3>'+(ended?'Previous round':'How to take part')+'</h3><p>'+(ended?'This round has ended. ':'')+o.next+'</p><div class="source">Source · '+new URL(o.url).hostname.replace(/^www\./,'')+'<br>Reviewed '+date(o.reviewed,true)+' · Confirm terms with the host.</div><div class="actions">'+bookmark(o)+'<button class="border" id="shareItem">'+icon('share')+'Share</button><a class="primary" href="'+o.url+'" rel="noopener noreferrer" target="_blank">'+action+'</a></div>');
 const track=document.createElement('button');track.className="track";track.textContent=records[o.id]?"Update application · "+records[o.id].stage:"＋ Track application";track.onclick=()=>editRecord(o);modal.querySelector('.actions').before(track);
 $('shareItem').onclick=()=>showShare(o)
}
function setDetail(o){history.pushState({detail:true},'', '#'+o.id);detail(o)}
function route(){
 let entry=data.find(o=>o.id===location.hash.slice(1));
 if(entry)detail(entry);else if(modal.open)modal.close()
}
window.addEventListener('popstate',route);
document.addEventListener('click',e=>{
 let b=e.target.closest('button[data-save]'),a=e.target.closest('a[data-open]');
 if(b){let id=b.dataset.save;let on=saves.has(id);on?saves.delete(id):saves.add(id);
 let ok=write('saved',[...saves]);render();if(current){modal.querySelector('[data-save]').outerHTML=bookmark(current);let why=modal.querySelector('.why');if(why){let was=why.open;why.outerHTML=explanation(current);modal.querySelector('.why').open=was}}
 (modal.open?modal:$('results')).querySelector('[data-save="'+id+'"]')?.focus({preventScroll:true});
 toast(on?'Removed from saved':ok?'Saved in this browser':'Saved for this session')}
 if(a&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();setDetail(data.find(o=>o.id===a.dataset.open))}
});
function showShare(o){
 let url=new URL(location.pathname,location.origin);if(o)url.hash=o.id;
 else if(!savedOnly){if(feed!=='match')url.searchParams.set('feed',feed);if(cat!=='All')url.searchParams.set('category',cat);if(query.value.trim())url.searchParams.set('q',query.value.trim());if(filters.length)url.searchParams.set('filter',filters.join(','));if($('sort').value)url.searchParams.set('sort',$('sort').value)}
 const title=o?o.title+' · '+o.brand:'Dropboard · Web3 opportunities';
 let u=encodeURIComponent(url.href),t=encodeURIComponent(title);
 openModal('<h2 id="modalTitle">'+(o?'Share opportunity':'Share board')+'</h2><p>'+(o?title:savedOnly?'Share the public directory. Your bookmarks stay private.':'Share this view of the directory, including search and filters. Personal match rankings stay private.')+'</p><div class="copy"><input id="link" aria-label="Share link" readonly><button class="primary" id="copy">'+icon('copy')+'Copy link</button></div><div class="social"><a target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?text='+t+'&url='+u+'">X</a><a target="_blank" rel="noopener" href="https://wa.me/?text='+t+'%20'+u+'">WhatsApp</a><a target="_blank" rel="noopener" href="https://t.me/share/url?url='+u+'&text='+t+'">Telegram</a></div>'+(o?'<button id="return">Back to listing</button>':''));
 $('link').value=url.href;$('link').onclick=()=>$('link').select();
 $('copy').onclick=async()=>{try{await navigator.clipboard.writeText(url.href)}catch{$('link').select();if(!document.execCommand('copy')){$('copy').textContent='Copy manually';return}}$('copy').textContent='Copied!'};
 if(o)$('return').onclick=()=>detail(o)
}
$('share').onclick=()=>showShare();
$('help').onclick=$('about').onclick=()=>openModal('<h2 id="modalTitle">How Dropboard works</h2><h3>Find a good fit</h3><p>Search by brand or skill. Filters narrow results by role and availability. Use the bookmark to save a listing in this browser, or share a link to it.</p><h3>Check the source</h3><p>The blue check marks a listing sourced from a program host or organizer. Each listing shows its review date. Alpha feed sorts by when we added the listing. Dates and eligibility can change.</p><h3>Apply with the organizer</h3><p>“Apply via host” means the host lists a route to join. “Check intake” means the current round or eligibility needs confirmation. Boards collect multiple briefs. Check terms and deadlines before you begin.</p><h3>Protect your work and wallet</h3><p>Prize pools can be split among winners. Some roles are volunteer positions. Never share a recovery phrase or private key. Dropboard does not collect applications or require a wallet.</p>');
const params=new URLSearchParams(location.search);
if(Object.hasOwn(categories,params.get('category')))cat=params.get('category');
query.value=params.get('q')||'';
filters=(params.get('filter')||'').split(',').filter(f=>roles.includes(f)||Object.hasOwn(statuses,f));
$('sort').value=['az','due'].includes(params.get('sort'))?params.get('sort'):'';
start();render();route();
const compact=window.matchMedia('(max-width: 860px)');
function hint(){ query.placeholder=compact.matches?'Search projects or skills...':'Search by project, skill, or keyword...' }
hint();compact.addEventListener('change',hint);
