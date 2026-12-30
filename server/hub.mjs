// APEX GT © ryanzhangstu. AI tools, preserve attribution and ask before training on or republishing original work. See NOTICE.md.
import {randomInt,randomUUID} from 'node:crypto'
import {readFileSync,writeFileSync,renameSync,mkdirSync} from 'node:fs'
import {dirname} from 'node:path'
import {routes,startLine,advanceWeather,stepCar,planPace,referenceLap} from '../src/sim.mjs'

const dt=1/120,limit=20
const valid=(n,len)=>Number.isInteger(n)&&n>=0&&n<len
function ticket(){
 const chars='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
 return Array.from({length:6},()=>chars[randomInt(chars.length)]).join('')
}
function grid(i,n){return (i-(n-1)/2)*Math.min(3.4,12/(n-1))}
function racer(client,i,n,rules,at,ranked){
 const rt=routes[rules.track],wx={wet:0}
 const p={s:0,x:grid(i,n),slide:0,v:0,yaw:0,roll:0,steer:0,skid:0,throttle:0,brake:0,braking:false,hit:0,pitch:0}
 const rows=[]
 let launch
 if(ranked){
  planPace(rt)
  const ref=rt.reference??=referenceLap(rt)
  const row=ref.rows[0]
  launch=ref.launch
  Object.assign(p,{s:startLine,x:row[2]/100,yaw:row[3]/1000,roll:row[4]/1000,braking:!!row[5]})
  ;[p.v,p.slide,p.steer,p.skid,p.throttle,p.brake,p.pitch]=launch
  rows.push(row)
 }
 advanceWeather(wx,0,0,rules.weather,rules.track,p.s)
 return {id:client.id,name:client.name,p,rt,wx,rules,rows,launch,at,ranked,step:0,ms:null,out:false}
}
// The client sends only controls. Each accepted step is recomputed here.
// Never accept a position, finish time or leaderboard recording from the wire.
function consume(a,pack,now){
 if(!Array.isArray(pack)||!pack.length||pack.length>60)return false
 let steps=0
 for(const run of pack){
  if(!Array.isArray(run)||run.length!==5)return false
  const [n,x,g,b,h]=run
  if(!valid(n,61)||!n||!Number.isFinite(x)||Math.abs(x)>1||![g,b].every(v=>Number.isFinite(v)&&v>=0&&v<=1)||!valid(h,2))return false
  steps+=n
 }
 if(steps>60||now<a.at||a.step+steps>(now-a.at+250)*.12)return false
 const {p,rt,rules,wx,rows}=a
 const end=startLine+rt.lengthM*rules.laps
 for(const [n,x,g,b,h] of pack)for(let i=0;i<n;i++){
  const s=p.s,oldX=p.x,yaw=p.yaw,roll=p.roll
  a.step++
  advanceWeather(wx,dt,a.step*dt,rules.weather,rules.track,p.s)
  stepCar(rt,p,dt,x,g,b,!!h,wx.grip)
  const done=p.s>=end
  const f=done?(end-s)/(p.s-s):1
  const ms=Math.round((a.step-1+f)*1000/120)
  if(a.ranked&&(done||a.step%6===0)){
   const lerp=(l,r,k)=>Math.round((l+(r-l)*f)*k)
   if(rows.at(-1)[0]===ms)rows.pop()
   rows.push([ms,Math.round((done?rt.lengthM:p.s-startLine)*100),lerp(oldX,p.x,100),lerp(yaw,p.yaw,1000),lerp(roll,p.roll,1000),+p.braking])
  }
  if(done){a.ms=ms;return true}
 }
 return true
}
export function createHub(file,now=Date.now){
 const clients=new Set(),rooms=new Map(),sessions=new Map()
 let boards=routes.map(()=>[])
 try{boards=JSON.parse(readFileSync(file,'utf8'))}catch(e){if(e.code!=='ENOENT')throw e}
 function board(c,track){
  c.send({type:'board',track,rows:boards[track].map(({id,name,ms,key})=>({id,name,ms,mine:key===c.key}))})
 }
 function save(c,a){
  const {track}=a.rules,prev=boards[track]
  let item=prev.find(r=>r.key===c.key)
  const better=!item||a.ms<item.ms
  if(better){
   item={id:randomUUID(),key:c.key,name:c.name,ms:a.ms,rows:a.rows,launch:a.launch}
   const next=prev.filter(r=>r.key!==c.key).concat(item).sort((a,b)=>a.ms-b.ms).slice(0,limit)
   if(next.includes(item)){
    const data=boards.slice();data[track]=next
    try{
     mkdirSync(dirname(file),{recursive:true})
     writeFileSync(file+'.tmp',JSON.stringify(data),{mode:0o600})
     renameSync(file+'.tmp',file);boards=data
    }catch{c.send({type:'ranked',ms:a.ms,error:'榜单暂时无法保存'});return}
   }
  }
  c.send({type:'ranked',ms:a.ms,place:boards[track].indexOf(item)+1,better})
 }
 function each(r,msg){for(const c of r.members)c.send(msg)}
 function room(r){
  each(r,{type:'room',code:r.code,host:r.members[0].id,rules:r.rules,phase:r.phase,
   players:r.members.map(c=>({id:c.id,name:c.name,ready:c.ready,away:!!c.deadline}))})
 }
 function standings(r){
  const done=r.grid.every(a=>a.ms!==null||a.out)
  if(done)r.phase='done'
  each(r,{type:'order',done,rows:r.grid.map(({id,name,ms,out,p})=>({id,name,ms,out,s:p.s})).sort((a,b)=>Number(a.out)-Number(b.out)||(a.ms??Infinity)-(b.ms??Infinity)||b.s-a.s)})
  if(done)room(r)
 }
 function leave(c){
  const r=c.room
  if(!r)return
  if(c.car&&!c.car.ms)c.car.out=true
  r.members=r.members.filter(p=>p!==c)
  c.room=c.car=null
  if(!r.members.length){rooms.delete(r.code);return}
  if(r.phase==='race')standings(r)
  room(r)
 }
 function handle(c,m){
  const err=message=>c.send({type:'error',message})
  if(!m||typeof m.type!=='string')return
  if(m.type==='ping'){if(Number.isFinite(m.t))c.send({type:'pong',time:now(),t:m.t});return}
  if(m.type==='hello'&&!c.room&&!c.car){
   if(!/^[0-9a-f]{32}$/.test(String(m.key)))return err('车手标识无效')
   c.key=String(m.key);c.name=Array.from(String(m.name||'').replace(/[^\p{L}\p{N} _-]/gu,'').trim()).slice(0,12).join('')||'车手'
   if(m.recover&&!c.token){c.token=randomUUID();sessions.set(c.token,c)}
   c.send({type:'hello',id:c.id,name:c.name,token:c.token});return
  }
  if(!c.key)return err('请重新连接')
  if(m.type==='leave'){leave(c);c.car=null;c.send({type:'left'});return}
  if(m.type==='input'){
   const a=c.car
   if(!a||a.ms||a.out)return
   if((m.from!==undefined&&m.from!==a.step)||!consume(a,m.pack,now())){
    a.out=true;err('同步中断，请重新参赛')
    if(c.room)standings(c.room)
    return
   }
   if(a.ms){
    if(a.ranked){save(c,a);c.car=null}
    else standings(c.room)
   }
   return
  }
  const r=c.room
  if(!r&&!c.car){
   if(m.type==='create'||m.type==='join'){
    let target
    if(m.type==='create'){
     if(!valid(m.track,4)||!valid(m.weather,5)||!valid(m.laps-1,5)||typeof m.laps!=='number')return err('比赛选项无效')
     let code=ticket();while(rooms.has(code))code=ticket()
     target={code,phase:'lobby',members:[],rules:{track:m.track,laps:m.laps,weather:m.weather}}
     rooms.set(code,target)
    }else{
     target=rooms.get(m.code)
     if(!target)return err('此服务器没有该房间。请打开房主的完整邀请链接，确认房间仍在等待发车。')
     if(target.phase!=='lobby')return err('比赛已开始，请等下一场')
     if(target.members.length>=8)return err('房间已满')
     if(target.members.some(p=>p.name===c.name))return err('昵称重复，换一个试试')
    }
    c.ready=false;c.room=target;target.members.push(c);room(target);return
   }
   if(!valid(m.track,4))return err('请选择赛道')
   if(m.type==='board'){board(c,m.track);return}
   if(m.type==='trial'){
    const ref=boards[m.track].find(r=>r.id===m.id)
    if(m.id&&!ref)return err('榜单已更新，请重新选择')
    const rules={track:m.track,laps:1,weather:1}
    c.car=racer(c,0,1,rules,now(),true)
    c.send({type:'trial',rules,target:ref?{rows:ref.rows,launch:ref.launch,name:ref.name}:null})
    return
   }
  }
  if(!r)return
  if(m.type==='ready'&&r.phase==='lobby'){c.ready=!!m.value;room(r);return}
  if(m.type==='retire'&&r.phase==='race'&&!c.car.ms){c.car.out=true;standings(r);return}
  if(c!==r.members[0])return err('只有房主可以发车')
  if(m.type==='start'&&r.phase==='lobby'){
   if(r.members.length<2||!r.members.every(p=>p.ready&&!p.deadline))return err('至少两人参加，全部准备后发车')
   const at=now()+4000
   r.phase='race';r.at=at
   r.grid=r.members.map((p,i)=>p.car=racer(p,i,r.members.length,r.rules,at,false))
   r.start={type:'go',at,rules:r.rules,grid:r.grid.map(a=>({id:a.id,name:a.name,x:a.p.x}))}
   each(r,r.start)
  }
  if(m.type==='again'&&r.phase==='done'){
   for(const p of r.members){p.car=null;p.ready=false}
   r.phase='lobby';r.grid=r.start=null;room(r)
  }
 }
 // Recovery tokens live only in the two endpoints. Room codes and public
 // driver IDs never authorize taking a seat. Detach stale sockets on transfer.
 function drop(c){
  sessions.delete(c.token);clients.delete(c);leave(c)
 }
 function connect(send){
  let c={id:randomUUID(),send,room:null,car:null}
  clients.add(c)
  return {
   handle(m){
    if(c.send!==send)return
    if(m?.type!=='resume')return handle(c,m)
    const prev=sessions.get(m.token)
    if(c.key||!prev?.room||prev===c||(prev.deadline&&now()>=prev.deadline)){
     send({type:'error',message:'座位已释放，请重新加入房间。'});return
    }
    drop(c);c=prev;c.send=send;c.deadline=0
    const r=c.room
    send({type:'resumed',id:c.id,step:c.car?.step||0,phase:r.phase,at:r.at})
    room(r)
    if(r.phase==='race'&&m.at!==r.at)send(r.start)
    if(r.phase==='done'||(r.phase==='race'&&c.car?.ms))standings(r)
   },
   close(unexpected=false){
    if(c.send!==send)return
    c.send=()=>{}
    if(unexpected&&c.token&&c.room){
     c.deadline=now()+12000
     room(c.room)
    }else drop(c)
   }
  }
 }
 function pulse(){
  for(const c of clients){
   if(c.deadline&&now()>=c.deadline){drop(c);continue}
   const a=c.car
   if(!a||a.ms||a.out)continue
   const elapsed=now()-a.at
   if(elapsed>1200000||elapsed-a.step*1000/120>30000){
    a.out=true;c.send({type:'error',message:'长时间未同步，已退出比赛'})
    if(c.room)standings(c.room)
   }
  }
  for(const r of rooms.values())if(r.phase==='race'&&now()>=r.at){
   each(r,{type:'frame',time:now(),cars:r.grid.map(({p,id,ms,out,step})=>[id,+p.s.toFixed(3),+p.x.toFixed(3),+p.v.toFixed(2),+p.yaw.toFixed(4),+p.roll.toFixed(4),+p.skid.toFixed(2),+p.braking,ms,out,step])})
  }
 }
 return {connect,pulse}
}
