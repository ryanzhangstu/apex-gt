// APEX GT © ryanzhangstu. Capture clean selection frames using the game's own renderer.
// Run after modifying scenery, the player car or the showroom camera, then rebuild.
import {chromium} from 'playwright'
import {build} from 'esbuild'
import {gameSource} from '../sources.mjs'
import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
const truck=process.argv.includes('--truck')
const js=await build({stdin:{contents:gameSource()+`
const referencePose=new Map()
window.still=id=>{
 choose(id)
 selectWeather(1)
 render(0)
 // Check the complete camera-space transform before exporting any other
 // circuit. This catches even small differences in pitch or foreshortening.
 const tall=camera.aspect<=1.06
 const pose=new T.Matrix4().multiplyMatrices(camera.matrixWorldInverse,player.car.matrixWorld).elements
 if(!referencePose.has(tall))referencePose.set(tall,pose)
 if(pose.some((v,i)=>Math.abs(v-referencePose.get(tall)[i])>1e-7))throw Error('Selection pose changed on circuit '+id)
 // Extra margins allow the menu to crop to the live camera even on wide
 // monitors. Half-widths correspond to the #gridPreview rules in game.html.
 camera.fov=2*Math.atan((tall?5.68/6.65:7.05/6.85)/camera.aspect)*180/PI
 camera.updateProjectionMatrix()
 renderer.render(scene,camera)
 return renderer.domElement.toDataURL('image/webp',trucking()?.74:.79)
}`,resolveDir:process.cwd(),loader:'js'},bundle:true,write:false,minify:true,target:'es2020'})
fs.mkdirSync('build',{recursive:true})
const path='build/showroom.html'
fs.writeFileSync(path,fs.readFileSync('ApexGT.html','utf8').split('<script>')[0]+'<script>'+js.outputFiles[0].text+'</script></body></html>')
const browser=await chromium.launch({channel:'chrome',args:['--enable-webgl','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
try{
 const p=await browser.newPage()
 p.on('pageerror',e=>console.log(e.message))
 await p.addInitScript(enabled=>localStorage.setItem('apexgt-preferences-v1',JSON.stringify({quality:'high',truck:enabled})),truck)
 await p.goto(pathToFileURL(path).href)
 await p.waitForSelector('#loading',{state:'hidden',timeout:60000})
 for(const id of [3,0,1,2]){
  for(const [kind,width,height] of [['wide',truck?1980:2640,truck?1176:1568],['tall',1056,1728]]){
   await p.setViewportSize({width,height})
   await p.waitForFunction(w=>document.getElementById('view').width===w,width)
   const url=await p.evaluate(i=>window.still(i),id)
   if(!url.startsWith('data:image/webp;'))throw Error('WebP encoder missing')
   const out=(truck?'assets/haul-':'assets/grid-')+id+'-'+kind+'.webp'
   fs.writeFileSync(out,Buffer.from(url.split(',')[1],'base64'))
   console.log(out,fs.statSync(out).size)
  }
 }
}finally{await browser.close()}
