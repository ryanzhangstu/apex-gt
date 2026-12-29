import {chromium} from 'playwright'
import fs from 'node:fs'
import {build} from 'esbuild'
import assert from 'node:assert/strict'
fs.mkdirSync('build',{recursive:true})
import {gameSource} from '../sources.mjs'
const code=gameSource()+fs.readFileSync('tests/probe.js','utf8')
const result=await build({stdin:{contents:code,resolveDir:process.cwd(),loader:"js"},bundle:true,write:false,minify:true,target:'es2020'})
const pageSrc=fs.readFileSync('ApexGT.html','utf8').split('<script>')[0]+'<script>'+result.outputFiles[0].text+'</script></body></html>'
fs.writeFileSync('build/raceChecks.html',pageSrc)
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
try{
const page=await browser.newPage({viewport:{width:1280,height:720}})
const errors=[]
page.on('pageerror',e=>{errors.push(e.message);console.log(e)})
page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,850))})
await page.goto('file://'+process.cwd()+'/build/raceChecks.html')
await page.waitForSelector('#loading',{state:'hidden'})
const saved=[]
for(const check of ['qualityCheck','renderCheck','inputCheck']){
 const info=await page.evaluate(name=>qa[name](),check)
 console.log(check,info)
 for(const [key,value] of Object.entries(info))assert.equal(value,true,check+' '+key)
}
for(const id of [3,2,0,1]){
 await page.evaluate(i=>qa.choose(i),id)
 const init=await page.evaluate(()=>qa.stat())
 assert.equal(init.routeId,id)
 assert.equal(init.trace,null)
 const hints=await page.evaluate(()=>qa.guideCheck())
 for(const [key,value] of Object.entries(hints))assert.equal(value,true,'guide '+id+' '+key)
 if(id===3){
  const baseline=await page.evaluate(()=>qa.duelStart(1))
  assert.equal(baseline.source,'基准幽灵')
  for(const k of ['matched','pose','sync','solo','heldAtLine'])assert.ok(baseline[k],k)
  await page.evaluate(()=>{qa.choose(3);document.getElementById('raceMode').click()})
 }
 const weather=await page.evaluate(()=>qa.weatherCheck())
 for(const key of ['wet','dries','tunnel','shelter','frozen'])assert.equal(weather[key],true,key)
 const [,base,light,storm,mist]=weather.modes
 assert.ok(base[1]===0&&light[1]<storm[1]&&storm[2]<light[2]&&mist[3]>storm[3])
 if(id===3){
  const contact=await page.evaluate(()=>qa.contactCheck())
  console.log('Contacts',contact)
  for(const [key,value] of Object.entries(contact))assert.ok(value,key)
 }
 const master=await page.evaluate(()=>qa.sim(0,2))
 const driven=await page.evaluate(i=>qa.sim([52,48,46,51][i],2),id)
 const normal=await page.evaluate(()=>qa.sim(0,0))
 const expert=await page.evaluate(()=>qa.sim(0,1))
 console.log(id,'AI times',normal.leadTime,expert.leadTime,master.leadTime,'player',driven.clock,driven.rank)
 assert.ok(normal.leadTime>expert.leadTime&&expert.leadTime>master.leadTime&&master.leadTime>0)
 assert.ok(master.brakes>100&&master.drifts>10,'braking and drifting')
 assert.ok(master.leadTime<[190.11,115.43,202.16,164.61][id],'faster than previous master')
 assert.ok(driven.clock<master.clock)
 assert.ok(driven.rank<=2)
 for(let race of [master,driven,normal,expert]){
  assert.equal(race.state,'finished')
  assert.equal(race.sectors,true,'sector timing on track '+id)
  assert.equal(race.lap,id===1||id===2?3:2)
  assert.equal(race.hadPlayback,true)
 }
 assert.ok(driven.trace<master.trace)
 assert.ok(Math.abs(driven.trace-driven.personal)<.001)
 assert.equal(driven.trace,expert.trace)
 saved[id]=driven.trace
}
await page.reload()
await page.waitForSelector('#loading',{state:'hidden'})
for(let id of [2,1,0,3]){
 await page.evaluate(i=>qa.choose(i),id)
 const reloaded=await page.evaluate(()=>qa.stat())
 assert.equal(reloaded.trace,saved[id])
 const status=await page.evaluate(()=>qa.chase())
 console.log('Ghost',id,status)
 assert.equal(status.actors,8)
 assert.ok(status.delta>0)
 for(const key of ['before','visible','off','resume','frozen','sampleOk'])assert.equal(status[key],true,key)
 await page.screenshot({path:'build/replay'+id+'.png'})
 const turns=[1,3,2,5][id]
 const start=await page.evaluate(([n,legacy])=>qa.duelStart(n,legacy),[turns,id===0])
 console.log('Flying start',id,start.speed,start.source)
 assert.equal(start.source,'个人幽灵')
 assert.equal(start.lapsChosen,turns)
 for(const key of ['recorded','heldAtLine','pose','matched','sync','solo'])assert.ok(start[key],key)
 if(id===2)await page.screenshot({path:'build/duel-start.png'})
 const finish=await page.evaluate(()=>qa.duelFinish())
 assert.equal(finish.sectors,true,'flying sector timing on track '+id)
 assert.equal(finish.lap,turns)
 assert.equal(finish.normalLaps,id===1||id===2?3:2)
 for(const key of ['done','frozen','firstLap','alone','logged','restart','cpu'])assert.ok(finish[key],key)
 const rates=await page.evaluate(()=>qa.clockCheck())
 assert.equal(new Set(rates.result).size,1)
 assert.ok(rates.identical&&rates.intervals,'fixed-step replay equality')
 console.log('30–165 Hz lap times in ms',rates.result)
}
assert.deepEqual(errors,[])
}finally{await browser.close()}
