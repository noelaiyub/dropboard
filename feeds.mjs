import fs from 'node:fs'
const data=JSON.parse(fs.readFileSync('dist/data.js','utf8').replace(/^const data=/,''));
const base='https://dropboard.online/';
const safe=t=>t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
if(new Set(data.map(d=>d.id)).size!==data.length)throw Error('Duplicate ID')
for(let o of data){
 if(!/^[a-z0-9-]+$/.test(o.id)||!o.added||!o.reviewed||!o.roles.length||new URL(o.url).protocol!=='https:'||/[<>"\x60]/.test(JSON.stringify(o).replace(/"/g,''))||Object.values(o).flat().some(v=>typeof v==='string'&&v.includes('"')))throw Error(o.id)
}
const time=Date.now()
function active(o){
 const d=o.deadline||o.remove
 if(['Paused','Ended'].includes(o.status))return false
 if(!d)return true
 let end=Date.parse(d.length===10?d+'T23:59:59Z':d)
 if(!Number.isFinite(end))throw Error('Invalid date '+o.id)
 return end>time
}
for(let cat of ['All','Ambassadors','Bounties','Grants','Creator programs','Hackathons']){
 let items=data.filter(o=>(cat==='All'||cat===o.cat)&&active(o)).sort((a,b)=>b.added.localeCompare(a.added)).map(o=>'<item><title>'+safe(o.brand+' · '+o.title)+'</title><link>'+base+'#'+o.id+'</link><guid>'+base+'#'+o.id+'</guid><pubDate>'+new Date(o.added).toUTCString()+'</pubDate><description>'+safe(o.reward+' · '+o.description+(o.deadline?' Due '+o.deadline:''))+'</description></item>').join('\n')
 fs.writeFileSync('dist/feed-'+cat.split(' ')[0].toLowerCase()+'.xml','<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Dropboard · '+cat+'</title><link>'+base+'</link><description>New Web3 opportunities</description>'+items+'</channel></rss>')
}
