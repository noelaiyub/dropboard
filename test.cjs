const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {data,makeMatcher}=vm.runInNewContext(['data','matcher'].map(n=>readFileSync('dist/'+n+'.js','utf8')).join('\n')+'\n;({data,makeMatcher})')
const match=makeMatcher(data,['Content','Community','Development','Design','Research'])
const run=(roles,bio='',opts={},saved=[],records={})=>match({roles,bio,...opts},new Set(saved),records,Date.parse('2026-12-29'))
for(const [r,t] of [['Content','video editing Solana'],['Development','Ethereum open source'],['Community','student campus'],['Design','graphic design'],['Research','defi']]){
 const scores=run([r],t);
 const sorted=data.filter(o=>scores.has(o.id)&&scores.get(o.id).active).sort((a,b)=>scores.get(b.id).value-scores.get(a.id).value)
 console.log(r,sorted.slice(0,4).map(o=>o.title+' '+scores.get(o.id).percent))
 assert(scores.size>0)
 for(const s of scores.values()){assert(s.percent>=0&&s.percent<=100);assert.equal(s.percent,Math.round(s.earned/s.total*100))}
}
let id='tokenpocket-holiday-creator-challenge',other='superteam-vietnam-winter-challenge-video-bounty';
let base=run(['Content'],'video');
assert(base.get(id).parts.some(p=>p.label.includes('video')&&p.points>0))
assert.deepEqual(run(['Content'],'videos'),base)
assert.deepEqual(run(['Content'],'video',{learn:false},[other]),base)
assert.deepEqual(run(['Content'],'video',{},[],{[other]:{stage:'Applied',paid:400,memo:'abc'}}),run(['Content'],'video',{},[],{[other]:{stage:'Applied',paid:0,memo:'test'}}))
assert(run(['Content'],'video',{},[other]).get(id).parts.some(p=>p.label.startsWith('Similar')&&p.points>0))
assert.deepEqual(run(['Content'],'video',{},[],{[other]:{stage:'Declined'}}),base)
assert(!run(['Content'],'video',{paid:false,urgent:false}).get(id).parts.some(p=>/Cash|Due/.test(p.label)))
assert.deepEqual(run(['Content'],'zzzzxxx'),run(['Content']))
assert.deepEqual(run(['Content'],'video',{},[id]).get(id),base.get(id))
