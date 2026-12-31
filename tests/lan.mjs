import {chromium} from 'playwright'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'
const child=spawn(process.execPath,['server.cjs'],{env:{...process.env,PORT:'18789',HOST:'127.0.0.1',SCORE_FILE:'build/unused.json'}})
let browser
try{
 await once(child.stdout,'data')
 browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
 const a=await browser.newPage()
 const b=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
 const url='http://127.0.0.1:18789/'
 // Exercise a host offer on loopback without broadcasting a new service.
 await a.routeWebSocket('**/race',socket=>{
  const server=socket.connectToServer()
  server.onMessage(raw=>{
   const msg=JSON.parse(raw)
   if(msg.type==='hello')msg.lan=[url]
   socket.send(JSON.stringify(msg))
  })
 })
 await a.goto(url)
 await a.click('#settings');await a.click('#onlineToggle');await a.click('#donePrefs')
  await a.click('#onlineMode');await a.waitForSelector('#netLight.live');await a.fill('#alias','测试甲');await a.click('#createRoom')
 await a.waitForSelector('#inviteLink')
 const link=await a.inputValue('#inviteLink'),pin=await a.innerText('#pin')
 assert.ok(await a.isVisible("#inviteQR"))
 assert.ok(await a.locator("#inviteQR").evaluate(el=>el.width>160))
 assert.equal(link,url+'#room='+pin)
 await b.goto(link);await b.waitForSelector('#loading',{state:'hidden'})
 assert.ok(!await b.isVisible('#hall'))
 await b.tap('#settings');await b.tap('#onlineToggle');await b.tap('#donePrefs')
 await b.tap('#onlineMode');await b.waitForSelector('#netLight.live')
 assert.equal(await b.inputValue('#roomPin'),pin)
 await b.fill('#alias','测试乙');await b.tap('#joinRoom')
 await b.waitForSelector('#seats .netRow:nth-child(2)')
 assert.equal(await b.innerText('#pin'),pin)
 console.log('Invitation link, mobile join and autofill OK')
 await b.click('#closeHall')
 await b.reload()
 await b.waitForSelector('#netLight.live')
 assert.equal(await b.inputValue('#roomPin'),pin)
 await b.click('#closeHall')
 await b.click('#ladderMode');await b.waitForSelector('#netLight.live')
 assert.ok(await b.isVisible('#ladderBox'))
 await b.click('#closeHall')
 await b.tap('#settings');await b.tap('#onlineToggle');await b.tap('#donePrefs')
 await b.reload();await b.waitForSelector('#loading',{state:'hidden'})
 assert.ok(!await b.isVisible('#hall')&&!await b.isVisible('#ladderMode'))
 console.log('Enabled invitation, leaderboard access and opt-out OK')
 await a.close();await b.close()
 const p=await browser.newPage()
 await p.route('http://192.168.1.2:18789/**',route=>route.request().url().endsWith('/health')?route.abort():route.fulfill({path:'ApexGT.html',contentType:'text/html'}))
 await p.routeWebSocket('**/race',socket=>socket.close())
 await p.goto('http://192.168.1.2:18789/')
 await p.click('#settings');await p.click('#onlineToggle');await p.click('#donePrefs')
  await p.click('#onlineMode');await p.waitForFunction(()=>document.querySelector('#onlineStatus').textContent.includes('无法访问'))
 console.log('Network error message OK')
}finally{await browser?.close();child.kill()}
