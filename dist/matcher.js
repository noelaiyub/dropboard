// Pure local ranking. Fit points measure relevance, never the likelihood of selection.
function makeMatcher(catalog,roles){
 const aliases=new Map();
 for(const family of [
 'video videos reels reel filmmaking videography youtube tiktok','edit editing editor editors',
 'write writing writers writer articles article blog blogs blogging copywriting','thread threads twitter tweets',
 'design designs designer designers designing graphics graphic illustration illustrated visual',
 'developer development developers coding programming programmer code engineering engineer',
 'workshop workshops training teaching teach education educational mentoring mentor',
 'community communities moderation moderator moderate','events event meetups meetup',
 'creator creators content','translate translators translation localize localization',
 'build builders builder building','student students campus university undergraduate',
 'ambassador ambassadors advocate advocates','bounty bounties','grants grant','hackathon hackathons',
 'solana sol','ethereum eth','research researchers researcher','rust rustlang','ai artificial intelligence'
 ]){const words=family.split(' ');for(const w of words)aliases.set(w,words[0])}
 const stop=new Set('a and an the to from at for with in this that of or your their on our you how into are can via about web3 crypto have want love doing looking'.split(' '));
 const terms=text=>(text.toLowerCase().match(/[a-z0-9]+/g)||[]).filter(t=>!stop.has(t)&&(t.length>1||t==='x')).map(t=>aliases.get(t)||t);
 const df=new Map(),docs=new Map(),counts=roles.map(()=>new Map()),totals=roles.map(()=>0);
 const inc=(m,k,n=1)=>m.set(k,(m.get(k)||0)+n);
 for(const o of catalog){
  const tf=new Map();
  for(const [text,weight] of [[o.title,3],[o.brand,2],[o.description,2],[o.cat,2],[o.next,1]])for(const t of terms(text))inc(tf,t,weight);
  for(const t of tf.keys())inc(df,t);
  const train=terms(o.title+' '+o.description);
  roles.forEach((r,i)=>{if(o.roles.includes(r))for(const t of train){inc(counts[i],t);totals[i]++}});
  docs.set(o.id,{tf,train})
 }
 const norm=v=>Math.hypot(...v.values())||1;
 function vector(tf){
  const v=new Map();
  for(const [t,f] of tf)if(df.has(t))v.set(t,(1+Math.log(f))*(1+Math.log((catalog.length+1)/(df.get(t)+1))));
  const n=norm(v);for(const [t,f] of v)v.set(t,f/n);return v
 }
 function dot(a,b){let n=0;for(const [t,w] of a)n+=w*(b.get(t)||0);return Math.min(1,n)}
 for(const d of docs.values())d.v=vector(d.tf);
 // Leave each listing out of its own role prediction.
 for(const o of catalog){
  const d=docs.get(o.id),freq=new Map();for(const t of d.train)inc(freq,t);
  const logits=roles.map((r,i)=>{
   const own=o.roles.includes(r),denom=totals[i]+df.size-(own?d.train.length:0);
   return d.train.reduce((s,t)=>s+Math.log((1+(counts[i].get(t)||0)-(own?freq.get(t):0))/denom),0)/Math.sqrt(1+d.train.length)
  });
  const max=Math.max(...logits),exp=logits.map(x=>Math.exp(x-max)),sum=exp.reduce((a,b)=>a+b,0);
  d.probs=exp.map(x=>x/sum)
 }
 return function score(profile,saved,records,now=Date.now()){
  const query=vector(new Map(terms(profile.bio||'').map(t=>[t,1])));
  const prior=[],scores=new Map();
  if(profile.learn!==false)for(const o of catalog){
   const stage=records[o.id]?.stage;
   if(stage==='Declined')continue;
   const weight=stage&&stage!=='Interested'?2:stage||saved.has(o.id)?1:0;
   if(weight)prior.push({id:o.id,weight,v:docs.get(o.id).v})
  }
  for(const o of catalog){
   const {v,probs}=docs.get(o.id),skills=o.roles.filter(r=>profile.roles.includes(r));
   const shared=[...query.keys()].filter(t=>v.has(t));
   if(!skills.length&&!shared.length)continue;
   const parts=[];
   function add(label,amount,max){parts.push({label,points:Math.round(Math.min(1,amount)*max),max})}
   add(skills.length?skills.join(' + '):'Selected roles',skills.length?(.85+.15*skills.length/Math.min(profile.roles.length,o.roles.length)):0,42);
   const fit=probs.reduce((n,p,i)=>n+(profile.roles.includes(roles[i])?p:0),0);
   add('Role patterns in similar listings',fit,14);
   if(query.size)add(shared.length?'Interests · '+shared.slice(0,4).join(', '):'Specialties',.55*shared.length/query.size+.45*Math.min(1,dot(query,v)*3),26);
   let sim=0,weight=0;
   for(const item of prior)if(item.id!==o.id){sim+=dot(item.v,v)*item.weight;weight+=item.weight}
   if(weight)add('Similar to your saves and tracker',weight?Math.min(1,3*sim/weight):0,10);
   const end=o.deadline?Date.parse(o.deadline.length===10?o.deadline+'T23:59:59Z':o.deadline):Infinity;
   const active=!['Paused','Ended'].includes(o.status)&&end>now&&(!o.remove||Date.parse(o.remove)>now);
   add('Application route',active?(o.status==='Apply'?1:o.status==='Browse'?.5:.2):0,6);
   if(profile.paid!==false)add('Cash, tokens or funding listed',/\$|usdc|stablecoins|\beth\b|\binj\b|\bron\b|\btez\b|tokens?|stipend|paid | fee|funding/i.test(o.reward)?1:0,6);
   if(profile.urgent!==false)add('Due within 14 days',active&&end-now<=14*86400000?1:0,4);
   const total=parts.reduce((n,x)=>n+x.max,0),earned=parts.reduce((n,x)=>n+x.points,0);
   scores.set(o.id,{parts,earned,total,active,percent:Math.round(100*earned/total),value:earned/total})
  }
  return scores
 }
}
