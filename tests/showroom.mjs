// APEX GT © ryanzhangstu. Capture clean selection frames using the game's own renderer.
// Run after modifying scenery, the player car or the showroom camera, then rebuild.
import {chromium} from 'playwright'
import {build} from 'esbuild'
import {gameSource} from '../sources.mjs'
import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
const js=await build({stdin:{contents:gameSource()+`
window.still=id=>{
 choose(id)
 selectWeather(1)
 render(0)
 // Overscan both axes so tall phones and near-square tablets can crop
 // the very same camera frame without changing apparent car size.
 if(camera.aspect<=1.06){
  camera.fov=2*Math.atan(5.68/6.65/camera.aspect)*180/PI
  camera.updateProjectionMatrix()
  renderer.render(scene,camera)
 }
 return renderer.domElement.toDataURL('image/webp',.79)
}`,resolveDir:process.cwd(),loader:'js'},bundle:true,write:false,minify:true,target:'es2020'})
fs.mkdirSync('build',{recursive:true})
const path='build/showroom.html'
fs.writeFileSync(path,fs.readFileSync('ApexGT.html','utf8').split('<script>')[0]+'<script>'+js.outputFiles[0].text+'</script></body></html>')
const browser=await chromium.launch({channel:'chrome',args:['--enable-webgl','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
try{
 const p=await browser.newPage()
 p.on('pageerror',e=>console.log(e.message))
 await p.addInitScript(()=>localStorage.setItem('apexgt-preferences-v1',JSON.stringify({quality:'high'})))
 await p.goto(pathToFileURL(path).href)
 await p.waitForSelector('#loading',{state:'hidden',timeout:60000})
 for(const id of [3,0,1,2]){
  for(const [kind,width,height] of [['wide',1664,1560],['tall',1056,1560]]){
   await p.setViewportSize({width,height})
   await p.waitForFunction(w=>document.getElementById('view').width===w,width)
   const url=await p.evaluate(i=>window.still(i),id)
   if(!url.startsWith('data:image/webp;'))throw Error('WebP encoder missing')
   const out='assets/grid-'+id+'-'+kind+'.webp'
   fs.writeFileSync(out,Buffer.from(url.split(',')[1],'base64'))
   console.log(out,fs.statSync(out).size)
  }
 }
}finally{await browser.close()}
