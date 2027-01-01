import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import fs from 'node:fs'
import {once} from 'node:events'
import {pathToFileURL} from 'node:url'
fs.mkdirSync('build',{recursive:true})
const folder=fs.mkdtempSync('build/races-')
const server=spawn(process.execPath,['server.cjs'],{env:{...process.env,PORT:'18787',HOST:'127.0.0.1',SCORE_FILE:folder+'/scores.json'},stdio:['ignore','pipe','inherit']})
const errors=[]
let browser
try{
 await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('server exited')})])
 browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-renderer-backgrounding','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows']})
 const shot=(p,n)=>p.screenshot({path:'build/net-'+n+'.png'})
 async function player(name){
  const p=await browser.newPage({viewport:{width:1100,height:680}})
  p.setDefaultTimeout(14000)
  p.on('pageerror',e=>{console.log('ERROR',e.message);errors.push(e.message)})
  p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('404')){errors.push(m.text().slice(0,500));console.log(m.text().slice(0,500))}})
  await p.addInitScript(()=>{
   const Native=window.WebSocket
   window.connections=0
   window.WebSocket=class extends Native{
    constructor(...args){super(...args);window.raceSocket=this;window.connections++}
   }
  })
  await p.goto('http://127.0.0.1:18787/')
  await p.waitForSelector('#loading',{state:'hidden',timeout:40000})
  await p.click('#settings')
  if(name==='极光')await p.click('#truckToggle')
  await p.click('#onlineToggle');await p.click('#donePrefs')
  await p.click('#onlineMode')
  await p.waitForSelector('#netLight.live')
  await p.fill('#alias',name)
  return p
 }
 const [a,b]=await Promise.all([player('极光'),player('追风')])
 await shot(a,'doors')
 await a.selectOption('#netLaps','1')
 await a.click('#nextTrack');await a.click('#nextTrack')
 await a.click('#createRoom');await a.waitForSelector('#pin')
 const pin=await a.innerText('#pin')
 // Paste a six-character code with a separator, as a phone may format it.
 await b.fill('#roomPin',pin.slice(0,3)+' '+pin.slice(3).toLowerCase());await b.click('#joinRoom')
 await a.waitForSelector('#seats .netRow:nth-child(2)')
 await b.waitForSelector('#seats .netRow:nth-child(2)')
 assert.equal(await b.innerText('#pin'),pin)
 await b.click('#readyBtn')
 assert.ok(await a.isDisabled('#raceBtn'))
 await a.click('#readyBtn')
 await a.waitForSelector('#raceBtn:enabled')
 const interrupt=async p=>{
  const before=await p.evaluate(()=>{raceSocket.close(4001);return window.connections})
  await p.waitForFunction(n=>window.connections>n&&raceSocket.readyState===1&&document.getElementById('netLight').classList.contains('live'),before)
  await p.waitForSelector('#rejoining',{state:'hidden'})
 }
 await interrupt(a)
 await a.waitForSelector('#raceBtn:enabled')
 assert.equal(await a.innerText('#pin'),pin)
 await shot(a,'lobby')
 console.log('Lobby ready',pin)
 await a.click('#raceBtn')
 await Promise.all([a,b].map(async p=>{
  await p.waitForSelector('#hall',{state:'hidden'})
  assert.ok(await p.isHidden('#haulMeter'))
  await p.keyboard.down('w')
  await p.waitForFunction(()=>document.querySelector('#timer').textContent>'00:00.500')
 }))
 const clock=p=>p.locator('#timer').innerText().then(s=>Number(s.slice(3)))
 const times=await Promise.all([clock(a),clock(b)])
 console.log('Synchronized',times)
 assert.ok(Math.abs(times[0]-times[1])<.35)
 await interrupt(b)
 await a.waitForTimeout(2300)
 assert.ok(await a.locator('#hall').isHidden()&&await b.locator('#hall').isHidden())
 console.log('Lobby and mid-race reconnect OK')
 await shot(a,'drive')
 await b.keyboard.up('w');await b.waitForTimeout(900);await b.keyboard.down('w')
 await shot(b,'chase')
 for(const p of [a,b]){
  assert.equal(await p.innerText('#gridCount'),'2')
  assert.equal(await p.locator('#netStandings div').count(),2)
 }
 if(!process.argv.includes('--quick')){
  await Promise.all([a,b].map(p=>p.waitForSelector('#netResult div:nth-child(2)',{timeout:100000})))
  await a.waitForSelector('#restart:enabled')
  await shot(a,'finish')
  assert.equal(await a.innerText('#netResult'),await b.innerText('#netResult'))
  console.log('Results',await a.innerText('#netResult'))
  await a.keyboard.up('w');await b.keyboard.up('w')
  await a.click('#restart')
  await b.waitForSelector('#hall[open]')
  await a.click('#closeHall')
  await b.waitForSelector('#seats .netRow:only-child')
  assert.ok(await b.isVisible('#raceBtn'))
  await b.click('#closeHall')
  await b.click('#ladderMode')
  await b.waitForSelector('#netLight.live')
  await b.click('#qualify')
  await b.waitForSelector('#hall',{state:'hidden'})
  await b.keyboard.down('w')
  await b.waitForTimeout(5600);await shot(b,'trial-start');console.log('Trial driving',await b.innerText('#timer'))
  await b.waitForSelector('#restart:enabled',{timeout:95000})
  await shot(b,'trial')
  await b.click('#restart')
  await b.waitForSelector('#boardRows button')
  await shot(b,'board')
  await a.click('#ladderMode')
  await a.click('#boardRows button')
  await a.waitForSelector('#hall',{state:'hidden'})
  await a.waitForFunction(()=>document.querySelector('#timer').textContent>'00:01.400')
  await shot(a,'ranked')
  assert.ok((await a.innerText('#record')).includes('追风'))
  console.log('Leaderboard and pursuit OK')
 }else{
  await a.click('#pause');await a.click('#exitOnline');await b.click('#pause');await b.click('#exitOnline')
 }
 assert.deepEqual(errors,[])
}catch(e){
 for(const p of browser?.contexts().flatMap(c=>c.pages())||[]){
  console.log((await p.locator('body').innerText()).slice(0,350))
  await p.screenshot({path:folder+'/failure'+Math.random()+'.png'})
 }
 throw e
}finally{await browser?.close();server.kill()}
