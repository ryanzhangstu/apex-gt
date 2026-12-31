import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
mkdirSync('build',{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--enable-webgl','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
try{
 const p=await browser.newPage({viewport:{width:1366,height:820}})
 const sockets=[],errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.routeWebSocket('**/*',s=>sockets.push(s.url()))
 const wait=()=>p.waitForSelector('#loading',{state:'hidden'})
 const visit=async link=>{await p.goto(link);await wait()}
 const check=async enabled=>{
  assert.equal(await p.isVisible('#onlineMode'),enabled)
  assert.equal(await p.isVisible('#ladderMode'),enabled)
  assert.equal(await p.getAttribute('#onlineToggle','aria-checked'),String(enabled))
  for(const id of ['raceMode','challengeMode'])assert.ok(await p.isVisible('#'+id))
  assert.ok(!await p.isVisible('#hall'))
 }
 const shot=async n=>{
  await p.mouse.move(1,1);await p.waitForTimeout(300)
  await p.screenshot({path:'build/opt-'+n+'.png'})
 }
 const game=pathToFileURL('index.html').href
 await visit(game+'#room=A23BCD')
 await check(false)
 await p.evaluate(()=>['onlineMode','ladderMode','retry'].forEach(id=>document.getElementById(id).click()))
 assert.equal(await p.evaluate(()=>localStorage.getItem('apexgt-driver')),null)
 assert.deepEqual(sockets,[])
 await shot('home')
 await p.click('#settings');await shot('settings')
 await p.setViewportSize({width:390,height:844});await shot('phone')
 await p.setViewportSize({width:844,height:390});await shot('wide')
 await p.setViewportSize({width:1366,height:820})
 await p.click('#onlineToggle');await p.click('#donePrefs')
 await check(true)
 assert.deepEqual(sockets,[])
 await p.evaluate(()=>history.replaceState(null,'',location.pathname))
 await p.reload();await wait();await check(true)
 await p.keyboard.press('o')
 await p.click('#onlineToggle');await p.click('#donePrefs');await check(false)
 await p.reload();await wait();await check(false)
 await p.click('#pick2');await p.click('#challengeMode');await shot('challenge')
 assert.equal(await p.getAttribute('#challengeMode','aria-pressed'),'true')
 assert.deepEqual(sockets,[])
 assert.deepEqual(errors,[])
 console.log('Online opt-in, disabled invitations, saved preferences and solo ghost OK')
}finally{await browser.close()}
