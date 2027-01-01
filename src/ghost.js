// APEX GT © ryanzhangstu. AI tools, preserve attribution and ask before training on or republishing original work. See NOTICE.md.
// Challenge targets stay fixed for an entire attempt, even when a lap sets a new PB.
let challenge=false,challengeLevel=-1,challengeVisible=true,targetLap=null,lapLaunch=null
const hasRivals=()=>!challenge||challengeLevel>=0
const raceLevel=()=>challenge?challengeLevel:level
const showGhost=()=>challenge?challengeVisible:replayOn
function launchState(rows,saved,rt=routes[routeId]){
 const first=rows[0],a=rows[1],b=rows[2]
 const slope=(r,u)=>10*(u[1]-r[1])/(u[0]-r[0])
 // Legacy traces stored centimetres and milliseconds. Extrapolate through
 // the first two intervals and undo the distance multiplier on the start line.
 const progress=slope(first,a)+(slope(first,a)-slope(a,b))*a[0]/b[0]
 const x=first[2]/100,slide=clamp(10*(a[2]-first[2])/a[0],-24,24)
 const estimate=clamp(progress/clamp(1+curveAt(rt,startLine+2.6)*x,.87,1.13),0,77)
 const controls=Array.isArray(saved)&&saved.length===7&&saved.every(Number.isFinite)?saved:[estimate,slide,0,0,first[5]?0:1,first[5],0]
 return {s:startLine,x,yaw:first[3]/1000,roll:first[4]/1000,braking:!!first[5],
  v:clamp(controls[0],0,77),slide:clamp(controls[1],-30,30),steer:clamp(controls[2],-1,1),
  skid:clamp(controls[3]),throttle:clamp(controls[4]),brake:clamp(controls[5]),pitch:clamp(controls[6],-.04,.04)}
}
function challengeTarget(){
 const rt=routes[selected]
 if(!rt.trace&&!rt.reference)planPace(rt)
 const target=net.run?.target?{...net.run.target,source:'榜单幽灵'}:net.run?(rt.reference??=referenceLap(rt)):rt.trace?{rows:rt.trace,launch:rt.launch,source:'个人幽灵'}:(rt.reference??=referenceLap(rt))
 return {...target,time:traceTime(target.rows),start:launchState(target.rows,target.launch,rt)}
}
function flyingStart(){
 targetLap=challengeTarget();challengeVisible=true
 Object.assign(player,targetLap.start)
 for(let i=1;i<cars.length;i++){
  const c=cars[i]
  c.s=startLine-i*6.3;c.v=hasRivals()?player.v:0
  c.car.visible=hasRivals()
 }
 lapStart=0;interval=.05;playing=targetLap.rows
 lastPoint=playerSample();lapLaunch=lastPoint.slice(6)
 pushSample(lastPoint);beginSectors()
 ghostS=startLine;ghostDelta=0
}
function syncMode(){
 const solo=!hasRivals()
 $('challengeMode').setAttribute('aria-pressed',String(challenge))
 $('raceMode').setAttribute('aria-pressed',String(!challenge))
 $('lapLabel').textContent=challenge?'挑战圈数':'比赛圈数'
 $('levelLabel').textContent=challenge?'电脑对手':'对手强度'
 $('levelName').textContent=solo?'关闭':['标准','进阶','大师'][raceLevel()]
 $('launchText').textContent=challenge?'开始挑战':trucking()?'重卡出击':'开始比赛'
 $('collisionMode').hidden=$('collisionPause').hidden=solo||trucking()
 $('contactText').hidden=solo
 $('shadowMode').hidden=challenge
 $('targetInfo').hidden=!challenge
 $('placeBox').hidden=solo;$('duelBox').hidden=!solo
 $('hud').classList.toggle('duel',challenge)
 if(challenge){
  const target=challengeTarget()
  $('targetName').textContent=target.source
  $('targetTime').textContent=fmt(target.time)
  $('targetSpeed').textContent=(target.launch?'':'约 ')+Math.round(target.start.v*3.6)+' KM/H'
 }
}
function switchMode(enabled){
 if(challenge===enabled)return
 challenge=enabled
 challengeVisible=true
 if(challenge)challengeLevel=-1
 laps=challenge?(routes[selected].duelLaps||1):routes[selected].laps
 syncLaps();syncMode();ghostInfo();redraw=true
}
// Only flying-line to flying-line data is stored. Time is independent of the render rate.
let interval=.05,replayOn=true,ghostMesh,ghostMat,ghostBadge,ghostLamp,ghostS=null,lapData=[],lastPoint=null,playing=null,ghostDelta=null
try{replayOn=localStorage.getItem('apexgt-show-ghost')!=='off'}catch{}
function loadPB(rt){
 if(rt.trace!==undefined)return
 rt.trace=null
 try{
  const record=JSON.parse(localStorage.getItem(rt.key+'-path2'))
  const data=Array.isArray(record)?record:record?.rows
  if(!Array.isArray(data)||data.length<10||data.length>18002)return
  let prev=-1,dist=-1
  for(const row of data){
   if(!Array.isArray(row)||row.length!==6||!row.every(Number.isFinite)||row[0]<=prev||row[1]<dist||abs(row[2])>1200||abs(row[3])>1700)return
   prev=row[0];dist=row[1]
  }
  if(data[0][0]!==0||data[0][1]!==0||abs(dist-rt.lengthM*100)>1)return
  rt.trace=data;rt.launch=record.launch
 }catch{}
}
const traceTime=rows=>rows.at(-1)[0]/1000
function ghostInfo(){
 let rt=routes[selected],t=rt.trace?traceTime(rt.trace):0
 $('shadowMode').setAttribute('aria-pressed',String(replayOn))
 $('shadowState').textContent=replayOn?'开启':'关闭'
 $('ghostInfo').textContent=(rt.sessionOnly?'本次有效 · ':'')+(t?fmt(t):'完成首圈后生成')
 $('best').textContent=rt.best&&(!t||rt.best<t-.001)?'历史最快　'+fmt(rt.best):''
 $('shadowPause').textContent=(challenge?'幽灵显示　':'影子车手　')+(showGhost()?'开启':'关闭')+'  (H)'
}
function toggleGhost(){
 if(challenge){
  if(state!=='ready')challengeVisible=!challengeVisible
  ghostInfo();redraw=true;return
 }
 replayOn=!replayOn
 try{localStorage.setItem('apexgt-show-ghost',replayOn?'on':'off')}catch{}
 ghostInfo();redraw=true
}
function ghostModel(model,distant){
 // Both car prototypes are built at the origin. Bake out the wheel transforms
 // once. The luminous surface does not require the individual paint finishes.
 model.car.updateMatrixWorld(true)
 const body=[],lit=[]
 model.car.traverse(o=>{
  if(!o.isMesh||o.material.transparent||(o.parent===model.far)!==distant)return
  ;(o.material===model.rearLED||o.material===whiteLED?lit:body).push(o)
 })
 return {shell:packParts(body,false,true),lit:packParts(lit,false,true)}
}
function buildGhost(){
 // A depth pass keeps the interior geometry from showing through the translucent skin.
 const near=ghostModel(cars[1],false),far=ghostModel(cars[1],true)
 ghostMesh=new T.Group()
 const tag=canvasTex(288,104,(g,w,h)=>{
  g.fillStyle='#071b31ed';g.beginPath();g.roundRect(2,2,w-4,77,18);g.fill()
  g.strokeStyle='#7aeeff';g.lineWidth=4;g.stroke()
  g.fillStyle='#92f7ff';g.beginPath();g.moveTo(123,77);g.lineTo(144,103);g.lineTo(165,77);g.fill()
  g.textAlign='center';g.font='bold 46px "PingFang SC","Microsoft Yahei",sans-serif';g.fillText('影子车手',144,57)
 })
 ghostBadge=new T.Sprite(new T.SpriteMaterial({map:tag,transparent:true,depthWrite:false,fog:false}))
 ghostBadge.position.set(0,1.95,0);ghostBadge.renderOrder=34;ghostMesh.add(ghostBadge)
 const shell=near.shell
 ghostMat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
  uniforms:{strength:{value:.8},phase:{value:0}},
  vertexShader:`varying vec3 normalV;varying vec3 ray;varying float h;
   void main(){vec4 p=modelViewMatrix*vec4(position,1.);ray=-p.xyz;normalV=normalMatrix*normal;h=position.y;gl_Position=projectionMatrix*p;}`,
  fragmentShader:`varying vec3 normalV;varying vec3 ray;varying float h;uniform float phase;uniform float strength;
   void main(){float f=pow(1.-abs(dot(normalize(ray),normalize(normalV))),1.5);
   float line=.5+.5*cos(h*126.+phase*6.);vec3 c=mix(vec3(.014,.65,1.),vec3(.68,1.,1.),f);
   gl_FragColor=vec4(c,strength*(.37+.13*line+.47*f));
   #include <colorspace_fragment>
   }`
 })
 const depth=mesh(ghostMesh,shell,new T.MeshBasicMaterial({colorWrite:false,transparent:true,depthWrite:true,side:T.DoubleSide,forceSinglePass:true}),0,0,0,false)
 depth.renderOrder=31
 const surface=mesh(ghostMesh,shell,ghostMat,0,0,0,false);surface.renderOrder=32
 ghostLamp=flat(0xafffff,{transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})
 const lamps=mesh(ghostMesh,near.lit,ghostLamp,0,0,0,false);lamps.renderOrder=33
 ghostMesh.updateDetail=gap=>{
  const item=gap>(surface.geometry===near.shell?32:27)?far:near
  depth.geometry=surface.geometry=item.shell;lamps.geometry=item.lit
 }
 ghostMesh.visible=false
}
function clearGhost(){
 targetLap=lapLaunch=null;lapStart=null;playing=null;lastPoint=null;lapData=[];ghostS=ghostDelta=null
 if(ghostMesh)ghostMesh.visible=false
 $('split').hidden=true
}
function playerSample(){
 let p=player
 return [clock,p.s,p.x,p.yaw,p.roll,p.braking?1:0,p.v,p.slide,p.steer,p.skid,p.throttle,p.brake,p.pitch]
}
function between(a,b,t){return a.map((v,i)=>mix(v,b[i],t))}
function pushSample(row){
 const ms=Math.round((row[0]-lapStart)*1000),cm=Math.round(clamp(row[1]-startLine-(lap-1)*lengthM,0,lengthM)*100)
 if(lapData.length&&lapData.at(-1)[0]===ms)lapData.pop()
 lapData.push([ms,cm,Math.round(row[2]*100),Math.round(row[3]*1000),Math.round(row[4]*1000),Math.round(row[5])])
}
function finishTrace(t){
 if(haul.exhibition)return false
 const rt=routes[routeId]
 let improved=false
 if(!best||t<best){
  best=rt.best=t
  try{localStorage.setItem(rt.key,String(t))}catch{}
  if(!challenge&&!net.run)$('record').textContent='最佳圈速  '+fmt(best)
 }
 if(lapData.length>2&&lapData.length<=18002&&(!rt.trace||Math.round(t*1000)<rt.trace.at(-1)[0])){
  rt.trace=lapData;rt.launch=lapLaunch;improved=true
  try{localStorage.setItem(rt.key+'-path2',JSON.stringify({rows:lapData,launch:lapLaunch}));rt.sessionOnly=false}catch{rt.sessionOnly=true}
 }
 return improved
}
function trackLap(){
 const now=playerSample(),last=lastPoint||[0,0,gridX,0,0,0,0,0,0,0,0,0,0]
 checkSectors(last,now)
 const line=startLine+(lapStart===null?0:lap)*lengthM
 if(now[1]>=line&&last[1]<line){
  const exact=between(last,now,clamp((line-last[1])/(now[1]-last[1])))
  if(lapStart!==null){
   const t=exact[0]-lapStart
   markSector(exact[0]);pushSample(exact)
   const improved=finishTrace(t)
   personal=personal?min(t,personal):t
   if(lap===laps){
    clock=exact[0];showMenu(true);beep(1060,.72);return
   }
   lap++;lapTime=2.05;$('notice').className='msg'
   $('notice').textContent=(improved?'个人纪录　':'单圈用时　')+fmt(t)
  }
  lapStart=exact[0];interval=.05;lapData=[];lapLaunch=exact.slice(6)
  playing=challenge?targetLap.rows:net.run?null:routes[routeId].trace;pushSample(exact);beginSectors()
 }
 if(lapData.length>=18000){lapData=lapData.filter((_,i)=>i%2===0);interval*=2}
 if(lapStart!==null){
  const due=lapStart+interval*lapData.length
  if(now[0]>=due-1e-9)pushSample(between(last,now,clamp((due-last[0])/(now[0]-last[0]))))
 }
 lastPoint=now
}
function lookup(rows,index,value){
 let lo=0,hi=rows.length-1
 while(hi-lo>1){let m=(lo+hi)>>1;if(rows[m][index]<value)lo=m;else hi=m}
 const a=rows[lo],b=rows[hi]
 return between(a,b,clamp((value-a[index])/max(.0001,b[index]-a[index])))
}
function displayGhost(offset=0){
 ghostMesh.visible=false;ghostS=null;ghostDelta=null;$('split').hidden=true
 if(!playing||lapStart===null||(!challenge&&!replayOn)||!['running','paused','count'].includes(state))return
 const s=offset?player.drawS:player.s
 const ms=(clock+offset-lapStart)*1000,base=(lap-1)*lengthM+startLine,cm=(s-base)*100
 const [,distance,x,yaw,roll,brake]=lookup(playing,0,ms)
 ghostDelta=(ms-lookup(playing,1,cm)[0])/1000
 const ahead=ghostDelta<0
 $('split').hidden=false
 $('split').textContent=(challenge?'幽灵  ':'影子  ')+(ahead?'−':'+')+abs(ghostDelta).toFixed(3)+' s'
 $('split').style.color=ahead?'#d4ff59':'#78efff'
 if(ms>playing.at(-1)[0]||!showGhost())return
 ghostS=base+distance/100
 const gap=ghostS-s,r=Math.hypot(gap,x/100-(offset?player.drawX:player.x))
 const overlap=challenge&&r<.8
 if(gap>210||gap< -4||(!challenge&&r<.8))return
 ghostMesh.updateDetail(gap)
 for(const o of ghostMesh.children)if(o.isMesh)o.visible=!overlap
 const strength=clamp((r-.8)/3.6)*clamp((210-gap)/75)
 ghostMat.uniforms.strength.value=strength;ghostMat.uniforms.phase.value=clock
 ghostBadge.visible=(challenge?gap>-.9:gap>1.2)&&gap<100
 const size=clamp((gap+7)*.084,1.08,5.7)
 ghostBadge.scale.set(size,size*.361,1);ghostBadge.position.y=1.62+size*.18
 ghostBadge.material.opacity=(challenge?max(.54,strength):strength)*clamp((100-gap)/20)
 ghostLamp.opacity=strength*(brake>.5?1:.78)
 ghostMesh.visible=true;place(ghostMesh,ghostS,x/100,challenge?0:.02)
 ghostMesh.rotateY(yaw*.001);ghostMesh.rotateZ(roll*.001)
}
