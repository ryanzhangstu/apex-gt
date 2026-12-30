import assert from 'node:assert/strict'
import {createHub} from '../server/hub.mjs'
let t=1000
const hub=createHub('build/recovery-test.json',()=>t)
function socket(){
 const messages=[],conn=hub.connect(m=>messages.push(m))
 return {send:(type,data={})=>conn.handle({type,...data}),last:type=>messages.findLast(m=>m.type===type),close:conn.close}
}
const host=socket(),guest=socket()
for(const [i,c] of [host,guest].entries())c.send('hello',{key:String(i).repeat(32),name:'P'+i,recover:true})
host.send('create',{track:1,laps:1,weather:0})
const {id,token}=host.last('hello')
guest.send('join',{code:host.last('room').code})
for(const c of [guest,host])c.send('ready',{value:true})
assert(!JSON.stringify(guest.last('room')).includes(token))
host.close(true)
assert(guest.last('room').players[0].away)
const fake=socket()
fake.send('resume',{token:id})
assert.ok(fake.last('error'));fake.close()
t+=3000
const next=socket()
next.send('resume',{token})
assert.equal(next.last('room').host,id)
assert(next.last('room').players.every(p=>p.ready&&!p.away))
next.send('start')
const {at}=next.last('go')
t=at+100
next.send('input',{from:0,pack:[[12,0,1,0,0]]})
next.close(true)
t+=1000
const driver=socket()
driver.send('resume',{token,at})
assert.equal(driver.last('resumed').step,12)
assert.equal(driver.last('go'),undefined)
driver.send('input',{from:12,pack:[[60,0,1,0,0]]})
hub.pulse()
assert.equal(guest.last('frame').cars[0][10],72)
driver.close(true)
t+=12001
hub.pulse()
assert.equal(guest.last('room').host,guest.last('hello').id)
const late=socket()
late.send('resume',{token})
assert.ok(late.last('error'))
console.log('Seat ownership, late reconnect, host recovery, input offsets and expiry OK')
