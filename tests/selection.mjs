import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
mkdirSync('build',{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--enable-webgl','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
try{
 const p=await browser.newPage({viewport:{width:1280,height:800}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(pathToFileURL('ApexGT.html').href)
 await p.waitForSelector('#loading',{state:'hidden',timeout:45000})
 const expected=['落日海湾','阿尔卑斯','樱岚山道','赤岩峡谷']
 const settled=()=>p.waitForSelector('#gridPreview',{state:'hidden'})
 const shot=name=>p.screenshot({path:'build/selection-'+name+'.png'})
 const key=k=>p.keyboard.press(k)
 const samples=await p.evaluate(()=>{
  const rows=[]
  for(const n of '123412342'){
   const time=performance.now()
   window.dispatchEvent(new KeyboardEvent('keydown',{code:'Digit'+n,key:n}))
   const elapsed=performance.now()-time
   const pick=document.querySelector('.pick[aria-pressed=true]')
   const preview=document.querySelector('#gridPreview:not([hidden]) picture:not([hidden])')
   rows.push({n,title:document.getElementById('trackTitle').textContent,pick:pick.id,quick:!!preview,ms:+elapsed.toFixed(1)})
  }
  return rows
 })
 for(const {n,title,pick,quick} of samples){
  assert.equal(title,expected[n-1]);assert.equal(pick,'pick'+(n-1));assert.equal(quick,n!=='4')
 }
 console.log('Synchronous selection times in ms',samples.map(x=>x.ms))
 await shot('preview')
 await settled();await shot('world')
 await p.setViewportSize({width:390,height:844})
 await p.waitForFunction(()=>[...document.querySelectorAll('#gridPreview img')].every(img=>img.complete&&img.naturalWidth===1056))
 await key('3');await shot('mobile')
 await settled();await shot('mobile-world')
 await p.setViewportSize({width:1280,height:800})
 await key('v');await key('1');await key('l');await key('2')
 await key('ArrowLeft')
 assert.equal(await p.innerText('#lapCount'),'2')
 assert.equal(await p.innerText('#trackTitle'),expected[0])
 const target=await p.innerText('#targetTime')
 await settled()
 assert.equal(await p.innerText('#targetTime'),target)
 await p.click('#pick2');await key('t');await key('t');await key('t')
 await settled()
 assert.match(await p.innerText('#weather'),/雷雨.*月夜/)
 await key('4');await key('1');await key('2');await key('Space')
 await p.waitForSelector('#select',{state:'hidden'})
 await p.waitForFunction(()=>document.querySelector('#timer').textContent>'00:00.500')
 await key('Escape')
 assert.match(await p.innerText('#sessionName'),/阿尔卑斯/)
 assert.equal(await p.isVisible('#gridPreview'),false)
 await p.click('#back')
 await settled()
 assert.equal(await p.innerText('#trackTitle'),expected[1])
 assert.deepEqual(errors,[])
 console.log('Rapid input, live view, rotation, ghost laps, weather and immediate start OK')
}finally{await browser.close()}
