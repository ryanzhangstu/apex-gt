import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-webgl','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
try{
 const p=await browser.newPage({viewport:{width:1366,height:820}})
 const errors=[],requests=[]
 p.on('pageerror',e=>errors.push(e.message))
 const pages='https://ryanzhangstu.github.io/apex-gt/'
 await p.route('**/*',route=>{
  const url=route.request().url()
  if(url===pages||url===pages+'server-url.js')return route.fulfill({path:url===pages?'index.html':'server-url.js'})
  return route.abort()
 })
 await p.routeWebSocket('**/*',socket=>{
  requests.push(socket.url())
  const reply=m=>socket.send(JSON.stringify(m))
  socket.onMessage(raw=>{
   const m=JSON.parse(raw)
   if(m.type==='ping')reply({type:'pong',time:Date.now(),t:m.t})
   if(m.type==='hello')reply({type:'hello',id:'p',name:'青岚'})
   if(m.type==='create')reply({type:'room',phase:'lobby',code:'ABC234',host:'p',players:[{id:'p',name:'青岚',ready:false}],rules:{track:m.track,weather:m.weather,laps:m.laps}})
  })
 })
 await p.goto(pages);await p.click('#settings');await p.click('#onlineToggle');await p.click('#donePrefs')
  await p.click('#onlineMode');await p.waitForSelector('#netSetup')
 const select=async url=>{await p.fill('#relayURL',url);await p.click('#useRelay')}
 await p.screenshot({path:'build/pages-new.png'})
 await p.setViewportSize({width:390,height:844});await p.screenshot({path:'build/pages-mobile.png'})
 for(const bad of ['http://rooms.example.org','https://rooms.example.org/?q=1','https://user@rooms.example.org/','wss://rooms.example.org/other']){
  await select(bad)
  assert.match(await p.innerText('#onlineStatus'),/请填写/)
 }
 assert.deepEqual(requests,[])
 await select('https://rooms.example.org/');await p.waitForSelector('#netLight.live')
 await p.click('#changeRelay');await p.waitForSelector('#netSetup')
 await p.setViewportSize({width:1366,height:820})
 await select('wss://rooms.example.org/race');await p.waitForSelector('#netLight.live')
 await p.fill('#roomPin','https://elsewhere.example.org/#room=ABC234');await p.click('#joinRoom')
 assert.match(await p.innerText('#onlineStatus'),/另一台/)
 await p.click('#createRoom');await p.waitForSelector('#inviteQR')
 assert.equal(await p.inputValue('#inviteLink'),'https://rooms.example.org/#room=ABC234')
 await p.screenshot({path:'build/room-new.png'})
 assert.deepEqual(requests,Array(2).fill('wss://rooms.example.org/race'))
 assert.deepEqual(errors,[])
 console.log('Pages setup, relay validation, server switching and room invitations OK')
}finally{await browser.close()}
