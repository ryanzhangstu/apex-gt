import fs from 'node:fs'
import {build} from 'esbuild'
import {gameSource} from './sources.mjs'
// Embed the engine, fonts and track textures so the offline file works without a network.
const code=gameSource()
const result=await build({stdin:{contents:code,resolveDir:process.cwd(),loader:"js"},bundle:true,write:false,minify:true,legalComments:'inline',target:'es2020'})
let page=fs.readFileSync('src/game.html','utf8').replace('/*ONLINE_CSS*/',()=>fs.readFileSync('src/online.css','utf8')).replace('<!--ONLINE-->',()=>fs.readFileSync('src/online.html','utf8')).replace('/*GAME*/',()=>result.outputFiles[0].text.replaceAll('</script','<\\/script')).replace(/#ASSET\((.*?)\)/g,(_,name)=>'data:'+(name.endsWith('jpg')?'image/jpeg':'font/woff2')+';base64,'+fs.readFileSync('assets/'+name).toString('base64'))
page=page.replace('<!--LICENSE-->','<!--\n'+['node_modules/three/LICENSE','node_modules/@fontsource/barlow-condensed/LICENSE'].map(x=>fs.readFileSync(x,'utf8')).join('\n')+'\n-->')
fs.writeFileSync('ApexGT.html',page)

// Project Pages needs a root index. Its small public config is separate from the offline build.
if(fs.existsSync('server-url.js'))fs.writeFileSync('index.html',page.replace('<script>window.onerror','<script src="./server-url.js"></script>\n<script>window.onerror'))
