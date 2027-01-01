// APEX GT © ryanzhangstu. Test the actual renderer and fixed-step simulation.
import {chromium} from 'playwright'
import {build} from 'esbuild'
import {gameSource} from '../sources.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
const probe=`
window.checkTruck=()=>{
 const fail=msg=>{throw Error(msg)}
 for(const id of [0,1,2,3]){
  if(!showPreview(id)||stills[id+4].parentElement.hidden)fail('Missing preview '+id)
 }
 preview.hidden=true
 startRace()
 const advance=n=>{for(let i=0;i<n;i++)tick(1/120)}
 keys.add('KeyW')
 advance(360)
 if(haul.door||haul.boost)fail('Boost during countdown')
 advance(60)
 if(haul.door)fail('Opened too early')
 advance(60)
 if(!(haul.door>0&&haul.door<1)||haul.boost)fail('Door motion')
 advance(88)
 if(haul.boost!==1||haul.door!==1)fail('No full thrust')
 const priorHits=haul.hits
 for(let i=0;i<230&&haul.hits===priorHits;i++)advance(1)
 advance(48)
 render(0)
 if(!hauler.jet.visible||player.roadCar.visible||!hauler.root.visible)fail('Incorrect geometry')
 if(!cars.some(c=>c.flight))fail('No launch after boost')
 const screenshot=renderer.domElement.toDataURL('image/png')
 const before=haul.hits,speed=player.v,oldBest=best
 for(const c of cars.slice(1))Object.assign(c,{immunity:0,flight:null,s:player.s+3,x:player.x})
 resolveContacts();resolveContacts()
 if(haul.hits-before!==7||player.v!==speed)fail('Blocked or duplicate hit')
 for(const c of cars.slice(1)){
  for(let j=0;j<320;j++)flyRival(c,1/120)
  if(c.immunity||c.flight)fail('Rival failed to recover')
 }
 keys.clear();advance(130);render(0)
 if(haul.door||haul.boost||hauler.jet.visible)fail('Throttle release')
 state='paused';changeHaul();render(0)
 if(hauler.root.visible||!player.roadCar.visible||!haul.exhibition||finishTrace(.01)||best!==oldBest)fail('Exhibition isolation')
 reset()
 if(haul.exhibition||haul.hits||trucking())fail('Stock race reset')
 return screenshot
}
`
const js=await build({stdin:{contents:gameSource()+probe,resolveDir:process.cwd(),loader:'js'},bundle:true,write:false,minify:true,target:'es2020'})
fs.mkdirSync('build',{recursive:true})
const path='build/truck.html'
fs.writeFileSync(path,fs.readFileSync('ApexGT.html','utf8').split('<script>')[0]+'<script>'+js.outputFiles[0].text+'</script></body></html>')
const browser=await chromium.launch({channel:'chrome',args:['--enable-webgl','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
try{
 const p=await browser.newPage({viewport:{width:1366,height:820}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(pathToFileURL(path).href)
 const ready=()=>p.waitForSelector('#loading',{state:'hidden',timeout:60000})
 await ready()
 assert.equal(await p.getAttribute('#truckToggle','aria-checked'),'false')
 await p.click('#settings');await p.click('#truckToggle');await p.click('#donePrefs')
 await p.reload();await ready()
 assert.equal(await p.getAttribute('#truckToggle','aria-checked'),'true')
 assert.ok(await p.isVisible('#haulBadge'))
 for(const key of ['1','2','3','4']){
  await p.keyboard.press(key)
  assert.ok(await p.evaluate(id=>document.querySelector('#gridPreview').hidden||
   !document.querySelectorAll('#gridPreview picture')[id+4].hidden,Number(key)-1))
 }
 const image=await p.evaluate(()=>window.checkTruck())
 fs.writeFileSync('build/truck-flight.png',Buffer.from(image.split(',')[1],'base64'))
 assert.deepEqual(errors,[])
 console.log('Dayun switching, previews, boost, flight, recovery and record isolation passed')
}finally{await browser.close()}
