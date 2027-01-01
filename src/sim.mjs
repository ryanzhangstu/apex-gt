// APEX GT © ryanzhangstu. AI tools, preserve attribution and ask before training on or republishing original work. See NOTICE.md.
// Identical route samples, tire physics and weather for local play and race verification.
import * as T from 'three'
const {sin,cos,PI,min,max,abs,pow,sqrt}=Math,V=T.Vector3
const clamp=(a,l=0,h=1)=>max(l,min(h,a)),mix=(a,b,t)=>a+(b-a)*t,wrap=(x,n)=>((x%n)+n)%n
const ease=(a,b,k,dt)=>mix(a,b,1-Math.exp(-dt*k))
export const startLine=40.8
export function curveAt({lengthM,N,sample},s){
 const j=wrap(s*N/lengthM,N),i=Math.floor(j)
 return mix(sample[i].curve,sample[(i+1)%N].curve,j-i)
}
const alpineNodes=[
 [0,0,0],[0,0,-112],[22,2,-204],[120,7,-264],[196,11,-351],[285,14,-352],[345,15,-268],[315,12,-177],[205,8,-124],[184,5,-48],[245,3,3],[394,1,-39],[483,0,12],[485,0,99],[406,1,167],[293,4,163],[181,5,113],[92,1,155],[22,0,131],[0,0,72]
]
const sunsetNodes=[
 [0,0,0],[0,0,-145],[0,6,-335],[0,3,-548],[16,0,-690],[132,-1,-814],[308,-1,-827],[556,2,-739],[709,6,-812],[892,10,-971],[1032,11,-951],[1085,6,-825],[1014,2,-705],[816,0,-601],[768,0,-484],[892,1,-374],[1120,4,-405],[1268,8,-318],[1285,9,-156],[1196,7,-62],[1013,4,-75],[891,0,-185],[705,-2,-233],[562,0,-162],[514,4,-31],[597,8,84],[843,10,153],[934,7,277],[856,4,405],[682,0,464],[483,0,401],[340,2,255],[229,4,234],[121,2,311],[28,0,271],[0,0,174],[0,0,74]
]
function route(nodes,name,key){
 let course=new T.CatmullRomCurve3(nodes.map(p=>new V(...p)),true)
course.arcLengthDivisions=12000
const lengthM=course.getLength(),N=Math.ceil(lengthM),sample=[]
for(let i=0;i<N;i++){
 let p=course.getPointAt(i/N),f=course.getTangentAt(i/N),r=new V().crossVectors(f,up).normalize()
 sample.push({p,f,r})
}
for(let i=0;i<N;i++)sample[i].curve=sample[wrap(i-8,N)].r.dot(sample[(i+8)%N].f)*N/(16*lengthM)
const bounds=new T.Box3().setFromPoints(sample.map(a=>a.p))
const center=bounds.getCenter(new V()),size=bounds.getSize(new V()),scale=min(210/size.x,161/size.z)
const coord=p=>[125+(p.x-center.x)*scale,97+(p.z-center.z)*scale]
let best=0;try{if(typeof window!=="undefined")best=Number(localStorage.getItem(key))||0}catch{}
return {lengthM,N,sample,coord,name,key,best,km:(lengthM/1000).toFixed(2)}
}
// Subdivision rounds the short switchbacks without removing the quick changes of direction.
let passNodes=[
 [0,0,0],[0,0,-124],[66,2,-176],[67,5,-219],[-18,7,-268],[-25,9,-332],[45,11,-381],[117,13,-339],[150,14,-264],[196,16,-247],[246,17,-303],[218,18,-382],[257,20,-440],[322,21,-445],[374,20,-378],[459,18,-419],[514,17,-379],[507,15,-322],[406,13,-265],[385,11,-213],[437,9,-175],[512,7,-207],[573,5,-171],[585,4,-101],[519,2,-40],[451,1,-63],[399,1,-126],[321,0,-109],[267,0,-169],[200,1,-150],[186,3,-80],[262,4,-26],[311,6,40],[399,9,26],[459,11,81],[436,10,150],[358,9,193],[279,8,141],[208,6,185],[132,4,168],[136,3,93],[86,1,57],[0,0,115]
]
for(let it=0;it<2;it++)passNodes=passNodes.flatMap((v,i)=>{
 const next=passNodes[(i+1)%passNodes.length]
 return [.25,.75].map(t=>v.map((x,k)=>mix(x,next[k],t)))
})
// Keep the grid and timing stripe on the straight.
const canyonNodes=[
 [0,0,0],[0,0,-157],[0,0,-305],[52,3,-423],[213,9,-501],[279,15,-621],
 [409,22,-688],[535,29,-621],[571,35,-468],[662,39,-431],[770,42,-523],
 [935,40,-549],[1010,33,-455],[973,27,-331],[840,22,-273],[619,18,-308],
 [480,14,-262],[386,11,-370],[293,9,-375],[236,6,-277],[319,4,-153],
 [500,2,-99],[710,0,-123],[885,-3,-48],[908,-4,84],[791,-3,201],
 [610,0,222],[460,5,155],[331,7,224],[206,4,196],[91,0,255],[8,0,186],[0,0,88]
]
export const up=new V(0,1,0);export const routes=[route(sunsetNodes,'落日海湾','apexgt-sunset-v1'),route(alpineNodes,'阿尔卑斯','apexgt-best-v1'),route(passNodes,'樱岚山道','apexgt-sakura-v1'),route(canyonNodes,'赤岩峡谷','apexgt-canyon-v1')]
// Plan each driver's approach speed by looking backward from every apex.
export function planPace(rt){
 if(rt.plans)return
 const rows=rt.sample,n=rt.N
 rt.plans=[0,1,2].map(level=>Array.from({length:7},(_,j)=>{
  const pace=new Float32Array(n),ability=j/6
  const grip=[21+6*ability,26+6*ability,32+8.1*ability**1.55][level]
  const top=[53+12*ability,58+12*ability,64+11.6*ability][level]
  const brake=[15.6,18.2,22.4][level],acc=[9.45,10.65,12.9][level]+ability*2.02
  for(let i=0;i<n;i++){
   const k=abs(rows[i].curve)*.65+abs(rows[(i+8)%n].curve)*.35
   pace[i]=min(top,sqrt(grip/max(.0001,k)))
  }
  for(let j=n*2-1;j>=0;j--){
   const i=j%n
   pace[i]=min(pace[i],sqrt(pace[(i+1)%n]**2+2*brake*rt.lengthM/n))
  }
  return {pace,acc,brake,grip,ability}
 }))
}
// Read the next apex and set up on the outside before turning in.
export function lineAt(rt,s,v){
 const here=curveAt(rt,s+6),next=curveAt(rt,s+clamp(v*.82,21,58)),exit=curveAt(rt,s+clamp(v*1.36,38,96))
 return clamp(here*218-next*97-exit*42,-4.75,4.75)
}
export function referenceLap(rt){
 const {lengthM,N}=rt
 const bend=s=>curveAt(rt,s),racingLine=(s,v)=>lineAt(rt,s,v)
 // One independent pace lap for tracks without a saved recording. Never write it as a PB.
 const plan=rt.plans[1][4],pace=plan.pace.slice(),rows=[],n=Math.ceil(lengthM/2)
 // Forward sweep bounds acceleration between turns across the timing seam.
 for(let i=0;i<2*N;i++){
  const j=i%N,v=pace[(j+N-1)%N]
  pace[j]=min(pace[j],sqrt(v*v+2*(plan.acc-v*.099)*lengthM/N))
 }
 let time=0,previous,launch
 for(let i=0;i<=n;i++){
  const d=i*lengthM/n,s=startLine+d,j=Math.floor(wrap(s*N/lengthM,N))
  const v=pace[j],x=racingLine(s,v),k=bend(s)
  const slide=(racingLine(s+1,v)-racingLine(s-1,v))*v*.5
  const braking=pace[(j+4)%N]<v-.22
  if(i)time+=2*(lengthM/n)/((v+previous)*clamp(1+k*x,.9,1.1))
  else launch=[v,slide,0,0,braking?0:1,braking?1:0,0]
  rows.push([Math.round(time*1000),Math.round(d*100),Math.round(x*100),Math.round(-Math.atan2(slide,v+10)*1000),Math.round(clamp(k*v*v*.6,-36,36)),+braking])
  previous=v
 }
 return {rows,launch,source:'基准幽灵'}
}
// Continuous phases follow race time so pausing freezes the front and a restart repeats it.
export const frontPace=[1.14,.84,.94,1.03]
const fronts=[
 // seconds, cloud, precipitation, mist
 [0,0,0,0],[5,.12,0,0],[13,.78,.14,.12],[20,.89,.56,.18],
 [28,1,1,.34],[33,.99,.98,.29],[40,.85,.32,.26],[46,.61,0,.42],
 [56,.26,0,.1],[64,0,0,0]
]
export function advanceWeather(wx,dt,clock,weatherMode,routeId,s){
 let t=clock,cloud=0,rain=0,fog=0
 if(weatherMode===0){
  t=wrap(clock/frontPace[routeId],64)
  let j=1
  while(j<fronts.length-1&&fronts[j][0]<t)j++
  const a=fronts[j-1],b=fronts[j],k=clamp((t-a[0])/(b[0]-a[0])),u=k*k*(3-2*k)
  cloud=mix(a[1],b[1],u);rain=mix(a[2],b[2],u);fog=mix(a[3],b[3],u)
 }else if(weatherMode===2){cloud=.83;rain=.43;fog=.14}
 else if(weatherMode===3){cloud=1;rain=.98;fog=.35}
 else if(weatherMode===4){cloud=.74;fog=.93}
 wx.cloud=cloud;wx.fog=fog;wx.rain=rain
 const moisture=clamp(rain*1.46)
 wx.wet=dt?ease(wx.wet,moisture,moisture>wx.wet?.35:.148,dt):moisture
 if(wx.wet<.003&&!rain)wx.wet=0
 wx.grip=1-.18*surfaceWet(wx,routeId,s)
 const since=wrap(clock-3.7,9.8)
 wx.light=clamp((rain-.74)*4)*Math.exp(-(((since-1)*4.6)**2))
}
export function surfaceWet(wx,id,s){
 if(!wx.wet)return 0
 const at=wrap(s,routes[id].lengthM)
 return wx.wet*(id===0?1-clamp(min(at-2170,2670-at)/28)*.92:1)
}
export function stepCar(rt,p,dt,steer,throttle,brake,hand,traction,boost=null){
 let hit=false
 const k=curveAt(rt,p.s+2.6),dirt=abs(p.x)>7.6,speed=clamp(p.v/72)
 // Distinguish tap, sustained input, recenter and countersteer.
 const gain=!steer?16:steer*p.steer<0?19:12.4-speed*4.5
 p.steer=ease(p.steer,steer,gain,dt)
 p.throttle=ease(p.throttle,brake?0:throttle,brake?38:13,dt)
 p.brake=ease(p.brake,brake,brake?21:16,dt)
 p.braking=brake>.05||hand
 const load=p.v*p.v*abs(k)/traction
 p.skid=ease(p.skid,hand&&p.v>9?1:clamp((load-35)/38,0,.46),hand?9:5,dt)
 const accel=mix(-3.1,(14.7-.086*p.v)*traction,p.throttle)-p.brake*24*traction-.00129*p.v*p.v-(hand?10:0)-(dirt?min(30,p.v*.76):0)-abs(p.steer)*1.15-min(18,max(0,load-47)*.58)
 // Single-player exhibition boost. Server races use the default zero thrust.
 const limit=boost===null?77:boost>0?100:max(77,p.v)
 const thrust=boost&&!brake&&!hand?27*boost*throttle:0
 p.v=clamp(p.v+(accel+thrust)*dt,0,limit)
 const inward=Math.sign(k)*p.steer
 const grip=28+max(0,inward)*2.4+2.4*p.brake
 const understeer=min(25,max(0,load-grip)*.65)
 const outward=Math.sign(k)*(min(8.8,load*.223)+understeer)
 const steering=p.steer*(.68+.32*abs(p.steer))*min(15.55,p.v*.53)*(1.06-.16*speed)
 let target=steering*(1+p.skid*(hand?.67:.16))-outward
 if(dirt&&!steer)target+=-Math.sign(p.x)*min(4.5,p.v*.23)
 p.slide=ease(p.slide,target,((p.slide*target<0?14:10.6)-6.3*p.skid)*traction,dt)
 p.x+=p.slide*dt
 if(abs(p.x)>9){
  if(p.v>5&&abs(p.slide)>1.4&&p.hit<=0){hit=true;p.v*=.70;p.hit=.29}
  p.x=Math.sign(p.x)*8.96;p.slide=-Math.sign(p.x)*max(2.4,abs(p.slide)*.53)
 }
 p.hit=max(0,p.hit-dt)
 p.s+=p.v*dt*clamp(1+k*p.x,.87,1.13)*(1-p.skid*.045)
 p.yaw=ease(p.yaw,-Math.atan2(p.slide,p.v+10)*.76-p.steer*(.035+.26*p.skid)*clamp(p.v/9),10,dt)
 p.roll=ease(p.roll,clamp(k*p.v*p.v*.00059+p.steer*.025,-.052,.052)*clamp(p.v/10),8,dt)
 p.pitch=ease(p.pitch,clamp(accel*.0013,-.032,.013)*clamp(p.v/9),10,dt)
 return hit
}
