// APEX GT © ryanzhangstu. AI tools, preserve attribution and ask before training on or republishing original work. See NOTICE.md.
import http from 'node:http'
import {spawn} from 'node:child_process'
import {readFileSync,existsSync} from 'node:fs'
import {networkInterfaces} from 'node:os'
import {WebSocketServer} from 'ws'
import {createHub} from './hub.mjs'
import {lanHosts} from './lan.mjs'
const bind=process.env.HOST||'0.0.0.0'
const invites=()=>lanHosts(networkInterfaces(),bind,port)
const port=Number(process.env.PORT||8787)
const hub=createHub(process.env.SCORE_FILE||'data/leaderboard.json')
const game=existsSync('ApexGT.html')?readFileSync('ApexGT.html'):Buffer.from(readFileSync('index.html','utf8').replace('<script src="./server-url.js"></script>',''))
const server=http.createServer((req,res)=>{
 const path=req.url.split('?')[0]
 if(path==='/favicon.ico'){res.writeHead(204);return res.end()}
 if(path==='/health'){res.writeHead(200,{'Content-Type':'text/plain'});return res.end('OK')}
 if(!['/','/ApexGT.html','/index.html'].includes(path)){res.writeHead(404);return res.end()}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache','Content-Length':game.length,'Referrer-Policy':'no-referrer'})
 res.end(game)
})
const wss=new WebSocketServer({noServer:true,maxPayload:8192,perMessageDeflate:false})
const allowed=(process.env.ALLOWED_ORIGINS||'').split(',').map(v=>v.trim()).filter(Boolean)
server.on('upgrade',(req,socket,head)=>{
 const origin=req.headers.origin
 const local=origin==='null'&&['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress)
 const same=['https://','http://'].some(s=>s+req.headers.host===origin)
 if(req.url!=='/race'||!local&&!same&&!allowed.includes(origin)||wss.clients.size>=128){socket.destroy();return}
 wss.handleUpgrade(req,socket,head,ws=>wss.emit('connection',ws,req))
})
wss.on('connection',(ws,req)=>{
 const onHost=['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress)
  &&['127.0.0.1:'+port,'localhost:'+port,'[::1]:'+port].includes(req.headers.host)
  &&['null','http://'+req.headers.host].includes(req.headers.origin)
 const client=hub.connect(m=>{
  if(ws.readyState!==1)return
  if(ws.bufferedAmount>1024*1024)return ws.terminate()
  if(onHost&&m.type==='hello')m.lan=invites()
  ws.send(JSON.stringify(m))
 })
 let tokens=100,last=Date.now()
 ws.alive=true
 ws.on('pong',()=>ws.alive=true)
 ws.on('message',(raw,binary)=>{
  try{
   const now=Date.now(),msg=JSON.parse(raw.toString())
   tokens=Math.min(100,tokens+(now-last)*.05)-(msg.type==='input'?1:5);last=now
   if(binary||tokens<0)return ws.close(1008)
   client.handle(msg)
  }catch{ws.close(1007)}
 })
 ws.on('close',code=>client.close(code===4001||code===1006||code===1012||code===1013))
 ws.on('error',()=>ws.terminate())
})
setInterval(hub.pulse,50)
setInterval(()=>{for(const ws of wss.clients){if(!ws.alive)ws.terminate();else{ws.alive=false;ws.ping()}}},15000)
server.on('error',err=>{
 console.error(err.code==='EADDRINUSE'?'端口已被占用。若已开启联机，请使用原来的窗口。':err.message)
 process.exit(1)
})
server.listen(port,bind,()=>{
 console.log('APEX GT  ·  http://127.0.0.1:'+port+'/')
 const urls=invites()
 for(const url of urls)console.log('朋友用同一 Wi-Fi 打开 '+url+'   连通性检查 '+url+'health')
 if(!urls.length)console.log('未检测到可分享的局域网地址。127.0.0.1 只供本机使用。')
 if(process.argv.includes('--open')){
  const url='http://127.0.0.1:'+port+'/'
  const [cmd,...args]=process.platform==='darwin'?['open',url]:process.platform==='win32'?['explorer.exe',url]:['xdg-open',url]
  spawn(cmd,args,{stdio:'ignore'}).on('error',()=>console.log('请在浏览器打开 '+url))
 }
 console.log('保持此窗口开启，按 Control + C 停止联机。')
})
