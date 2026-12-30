import './invite.mjs'
import {createHub} from '../server/hub.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
fs.mkdirSync('build',{recursive:true})
const file=fs.mkdtempSync('build/hub-')+'/scores.json'
let t=0,hub=createHub(file,()=>t)
function driver(i){
 const log=[]
 const {handle,close}=hub.connect(m=>log.push(m))
 const send=(type,opts={})=>handle({type,...opts})
 const last=type=>log.findLast(m=>m.type===type)
 send('hello',{name:'Test'+i,key:String(i).padStart(32,'0')})
 return {send,close,last,id:last('hello').id}
}
const users=Array.from({length:9},(_,i)=>driver(i+1)),[host,guest]=users
host.send('create',{track:2,weather:0,laps:2})
const {code}=host.last('room')
for(const user of users.slice(1))user.send('join',{code})
assert.equal(host.last('room').players.length,8)
assert.match(users.at(-1).last('error').message,/已满/)
host.send('start')
assert.equal(host.last('go'),undefined)
for(const user of users.slice(0,8))user.send('ready',{value:true})
guest.send('start')
assert.equal(guest.last('go'),undefined)
host.send('start')
assert.equal(host.last('go').at,guest.last('go').at)
assert.equal(new Set(host.last('go').grid.map(p=>p.x)).size,8)
host.close()
assert.equal(guest.last('room').host,guest.id)
users.at(-1).send('join',{code})
assert.match(users.at(-1).last('error').message,/已开始/)
t=host.last('go').at
for(let i=0;i<1000&&!guest.last('order')?.done;i++){
 t+=500
 for(const p of users.slice(1,8))p.send('input',{pack:[[60,0,1,0,0]]})
 hub.pulse()
}
const order=guest.last('order')
assert.ok(order.done&&order.rows.at(-1).out&&order.rows.filter(r=>r.ms).length===7)
guest.send('again')
assert.equal(guest.last('room').phase,'lobby')
for(const u of users)u.close()
for(let track=0;track<4;track++){
 const a=driver(1);a.send('trial',{track})
 a.send('input',{pack:[[60,0,1,0,0]]})
 assert.ok(a.last('error'))
 a.close()
 const play=(who,id)=>{
  const u=driver(who)
  u.send('trial',{track,id})
  if(id)assert.ok(u.last('trial').target.rows.length>700)
  for(let n=0;n<500&&!u.last('ranked');n++){
   t+=500;u.send('input',{pack:[[60,0,1,0,0]]})
  }
  const r=u.last('ranked')
  assert.ok(r.ms>25000)
  u.send('board',{track})
  const board=u.last('board').rows
  assert.ok(board.every(b=>!b.key&&!b.rows&&b.ms===r.ms))
  u.close()
  return board
 }
 const solo=play(1)
 hub=createHub(file,()=>t)
 assert.equal(play(1,solo[0].id).length,1)
 assert.equal(play(2,solo[0].id).length,2)
}
console.log('8 seats, readiness, host migration, race order, timing checks, replay and storage passed.')
