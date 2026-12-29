// Measure scene complexity, not FPS. Freeze camera, car positions and lighting
// so the result does not depend on the machine's display rate or input timing.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {gameSource} from '../sources.mjs'

fs.mkdirSync('build',{recursive:true})
const probe=`
followCar=function(p){
 const a=frame(p.s),speed=clamp(p.v/72)
 const f=a.f.clone().lerp(frame(p.s+min(18,7+p.v*.2)).f,.47)
 const look=p.car.position.clone().addScaledVector(f,10).addScaledVector(up,.19)
 camera.position.copy(p.car.position).addScaledVector(a.f,-6.92-speed*.22).addScaledVector(up,2.28-speed*.13)
 camera.fov=54+p.v*.145;camera.updateProjectionMatrix();camera.lookAt(look)
}
window.benchmark=(id,s,weather)=>{
 choose(id);state='paused';prior='running';redraw=false;camera.clearViewOffset()
 $('select').hidden=true;$('hud').classList.remove('choosing')
 const start=s>0&&s<1?s*lengthM:s
 selectWeather(weather);clock=weather===0?24:5;playTime=clock
 cars.forEach((c,i)=>Object.assign(c,{s:start+(s?i*16:i*5.15),x:i%2?3.25:-3.25,v:s?54:0}))
 updateWeather(0);render(0);render(0)
 redraw=false
 const {calls,triangles}=renderer.info.render
 return {track:routes[id].name,metres:Math.round(start),weather:forecast[weather],calls,triangles}
}
`
const source=gameSource()+'\n'+probe
const js=await build({stdin:{contents:source,resolveDir:process.cwd(),loader:'js'},bundle:true,write:false,minify:true,target:'es2020'})
const game=fs.readFileSync('ApexGT.html','utf8').split('<script>')[0]
fs.writeFileSync('build/benchmark.html',game+'<script>'+js.outputFiles[0].text+'</script></body></html>')
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
try{
 const page=await browser.newPage({viewport:{width:1280,height:800}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,480))})
 await page.goto(pathToFileURL('build/benchmark.html').href)
 await page.waitForSelector('#loading',{state:'hidden',timeout:45000})
 const rows=[]
 for(const id of [3,0,1,2]){
  for(const [s,w] of [[0,1],[83,3],[.45,0],[.78,1]]){
   const result=await page.evaluate(args=>window.benchmark(...args),[id,s,w])
   assert.ok(result.calls>0&&result.triangles>0)
   rows.push(result)
   if(process.argv.includes('--screens'))await page.screenshot({path:'build/fixed-'+id+'-'+w+'-'+s+'.jpg',quality:93})
  }
 }
 assert.deepEqual(errors,[])
 const mean=k=>rows.reduce((a,v)=>a+v[k],0)/rows.length
 const summary={calls:mean('calls'),triangles:mean('triangles')}
 fs.writeFileSync('build/benchmark.json',JSON.stringify({rows,summary},null,2))
 console.table(rows);console.log('Mean of 16 views',summary)
}finally{await browser.close()}
