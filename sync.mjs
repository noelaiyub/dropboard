import fs from 'node:fs'
import assert from 'node:assert/strict'
const read=s=>{assert(s.startsWith('const data='));return JSON.parse(s.slice(11))}
const prior=read(fs.readFileSync('dist/data.js','utf8'))
const response=await fetch('https://dropboard-web3.risennewt16.chatgpt.site/data.js',{redirect:'error',signal:AbortSignal.timeout(30000)})
assert(response.ok)
const rows=read(await response.text())
assert(Array.isArray(rows)&&rows.length>=prior.length&&new Set(rows.map(o=>o.id)).size===rows.length)
const known=new Map(rows.map(o=>[o.id,o.url]))
for(const old of prior)assert.equal(known.get(old.id),old.url)
for(const o of rows){
 assert(/^[a-z0-9-]+$/.test(o.id)&&new URL(o.url).protocol==='https:')
 assert(['Ambassadors','Bounties','Creator programs','Grants','Hackathons'].includes(o.cat))
 assert(['Apply','Check intake','Browse','Paused','Ended'].includes(o.status))
 for(const key of ['brand','title','description','reward','next','url','added','reviewed'])assert(typeof o[key]==='string'&&o[key].length)
 assert(Array.isArray(o.roles)&&o.roles.every(r=>['Development','Community','Design','Content','Research'].includes(r)))
 for(const v of Object.values(o).flat())assert(typeof v==='boolean'||(typeof v==='string'&&!/[<>"\\]/.test(v)))
}
fs.writeFileSync('dist/data.js','const data='+JSON.stringify(rows,null,1))
