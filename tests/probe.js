import {frontPace} from './src/sim.mjs'
window.qa={
 stat:()=>({state,lap,rank,routeId,lengthM,level,best,trace:routes[routeId].trace&&traceTime(routes[routeId].trace),count:cars.length}),
 choose,
 sim:(driveStyle,difficulty)=>{
  level=difficulty
  startRace();keys.clear();let leadTime=0,hadPlayback=false,brakes=0,drifts=0
  for(let i=0;i<80000&&state!=='finished';i++){
   let p=player,k=bend(p.s+10)
   keys.clear();keys.add('KeyW')
   if(driveStyle){
    let target=clamp(k*155,-4,4)
    if(p.x+p.slide*.11<target-.45)keys.add('KeyD')
    if(p.x+p.slide*.11>target+.45)keys.add('KeyA')
    let cap=77
    for(let a=3;a<110;a+=6)cap=min(cap,sqrt(driveStyle/max(.001,abs(bend(p.s+a)))+2*22*max(a-6,0)))
    if(p.v>cap)keys.add('KeyS')
   }
   tick(.01)
   if(cars[7].braking)brakes++
   if(cars[7].skid>.25&&abs(cars[7].yaw)>.07)drifts++
   if(!leadTime&&cars[7].s>=laps*lengthM+startLine)leadTime=clock
   if(lap>1&&playing)hadPlayback=true
   if(!Number.isFinite(p.s)||!Number.isFinite(p.x))throw Error('Invalid position')
  }
  return {sectors:verifyTimes(),brakes,drifts,leadTime,hadPlayback,rank,clock,state,lap,personal,best,trace:routes[routeId].trace&&traceTime(routes[routeId].trace)}
 },
 chase(){
  startRace()
  keys.clear();keys.add('KeyW')
  let before=true
  for(let i=0;i<1400;i++){
   tick(.01)
   if(lapStart===null&&playing)before=false
   if(lapStart!==null&&playing){
    const ms=1000*(clock-lapStart)
    const ahead=lookup(playing,0,ms)[1]/100+startLine-player.s
    if(ahead>8)break
   }
  }
  keys.clear();render(0)
  const first=ghostS,dt=ghostDelta,visible=ghostMesh.visible
  toggleGhost();displayGhost();const off=!ghostMesh.visible;toggleGhost();displayGhost()
  const resume=first===ghostS
  state='paused';prior='running'
  for(let i=0;i<300;i++)tick(.01)
  render(0)
  const idx=Math.floor(playing.length*.34),r=playing[idx]
  const sampleOk=abs(lookup(playing,0,r[0])[1]-r[1])<.001
  return {before,visible,off,resume,frozen:ghostS===first,delta:dt,sampleOk,actors:cars.length}
 }
}

window.qa.weatherCheck=()=>{
 startRace();keys.clear()
 state='running';prior='running'
 const values=[]
 for(let n=1;n<=Math.floor(6400*frontPace[routeId]);n++){
  clock=n*.01;updateWeather(.01)
  if(n%100===0)values.push([wx.cloud,wx.rain,wx.wet,wx.grip])
 }
 const wet=values.some(([,r,w,g])=>r>.9&&w>.85&&g<.87)
 const dries=values.some(([,r,w])=>r===0&&w>.23)&&values.at(-1)[2]<.12
 const modes=forecast.map((name,i)=>{selectWeather(i);return [name,wx.rain,wx.grip,wx.fog]})
 const tunnel=routeId!==0||covered(2377)===1&&roadGrip(2377)===1
 selectWeather(3)
 const shelter=routeId!==0||roadGrip(2377)>roadGrip(2701)&&roadWet(2377)<.12
 state='paused';clock=4.1
 const before=JSON.stringify(wx)
 tick(.06)
 const frozen=JSON.stringify(wx)===before
 selectWeather(0);state='running';reset()
 return {wet,dries,modes,tunnel,shelter,frozen}
}
window.qa.contactCheck=()=>{
 startRace();state='running';keys.clear()
 const other=cars[1]
 function align(){
  cars.forEach((c,i)=>Object.assign(c,{s:510+i*18,x:0,v:26}))
  player.v=48;other.s=514
 }
 align();resolveContacts()
 const hit=player.v<48&&other.v>26
 toggleContact();align();resolveContacts()
 const noImpact=player.v===48&&other.s===514&&other.v===26
 other.s=510;other.x=1
 resolveContacts()
 const noPush=player.x===0&&other.x===1
 state='paused';render(0)
 const hidden=!other.car.visible
 toggleContact();resolveContacts()
 const noKick=!interacting(other)&&other.x===1&&player.x===0
 state='running';other.s=519;drive(.01)
 const restored=interacting(other)
 toggleContact();align();player.x=8.99;player.slide=9;player.hit=0
 drive(.01)
 const walls=player.hit>0&&player.x<9
 align();other.s=player.s+4;render(0)
 const fading=other.visibility>0&&other.visibility<1&&other.car.visible
 toggleContact();reset();render(0)
 return {hit,noImpact,noPush,hidden,noKick,restored,walls,fading}
}

window.qa.duelStart=(n,legacy=false)=>{
 const rt=routes[routeId],recorded=!!rt.trace
 if(legacy){
  const copy={key:rt.key+'-legacy-check',lengthM}
  localStorage.setItem(copy.key+'-path2',JSON.stringify(rt.trace))
  loadPB(copy);localStorage.removeItem(copy.key+'-path2')
  if(!copy.trace||copy.launch)throw Error('Legacy load failed')
  rt.trace=copy.trace;rt.launch=copy.launch
 }
 switchMode(true)
 for(let i=1;i<n;i++)cycleLaps()
 const lapsChosen=laps
 startRace()
 for(let i=0;i<200;i++)tick(.01)
 const heldAtLine=clock===0&&player.s===startLine
 while(state==='count')tick(.01)
 render(0)
 const first=playing[0],speed=player.v
 const info={heldAtLine,lapsChosen,recorded,speed,source:targetLap.source,
  pose:ghostMesh.position.distanceTo(player.car.position)<1e-5&&player.x===first[2]/100&&player.yaw===first[3]/1000&&player.roll===first[4]/1000,
  matched:rt.launch?rt.launch[0]===speed:abs(speed-10*playing[1][1]/playing[1][0])<1.6,
  sync:clock===0&&ghostDelta===0&&ghostS===startLine&&lapStart===0&&playing===targetLap.rows,
  solo:!hasRivals()&&cars.slice(1).every(c=>!c.car.visible)}
 keys.clear()
 state='paused';prior='running';redraw=false
 return info
}
window.qa.duelFinish=()=>{
 const chosen=playing,orig=cars.map(c=>c.s),speed=player.v
 state='running';keys.clear();keys.add('KeyW')
 let frozen=true,firstLap=true
 for(let i=0;i<85000&&state!=='finished';i++){
  tick(.01)
  if(playing!==chosen)frozen=false
  if(lap===1&&lapStart!==0)firstLap=false
 }
 const result={sectors:verifyTimes(),lap,done:state==='finished',frozen,firstLap,alone:cars.slice(1).every((c,i)=>c.s===orig[i+1]),logged:!!routes[routeId].trace}
 startRace();const v=player.v,s=player.s
 keys.clear();tick(.1)
 result.restart=lapStart===0&&clock===0&&v===player.v&&s===startLine
 choose(routeId);toggleLevel();startRace();tick(3.01);tick(.01);render(0)
 result.cpu=hasRivals()&&cars.slice(1).every(c=>c.car.visible&&c.v>0)
 choose(routeId);switchMode(false)
 result.normalLaps=laps
 return result
}

function verifyTimes(){
 const rows=stint.laps
 if(rows.length!==laps||!rows.length)return false
 const table=$('lapRows').querySelectorAll('tr:not(.ref)')
 if(table.length!==laps||$('summary').hidden)return false
 if(min(...rows.map(l=>l.total))!==Math.round(personal*1000))return false
 for(const [i,l] of rows.entries()){
  if(l.times.length!==3||l.times.some(t=>t<=0)||l.times.reduce((a,b)=>a+b)!==l.total)return false
  const cells=[...table[i].querySelectorAll('td')].map(el=>el.textContent)
  if(![...l.times,l.total].every((v,j)=>fmt(v/1000)===cells[j]))return false
  if(challenge&&JSON.stringify(l.reference)!==JSON.stringify(traceSplits(targetLap.rows)))return false
 }
 return true
}

window.qa.qualityCheck=()=>{
 const report={}
 prefs.quality='auto';scaleIndex=0;resize()
 const full=renderer.getPixelRatio()
 const frames=(n,dt)=>{for(let i=0;i<n;i++)autoScale(dt)}
 frames(150,1/60);autoScale(.12)
 report.ignoresHitch=renderer.getPixelRatio()===full
 frames(300,1/30)
 report.reduced=scaleIndex===3&&renderer.getPixelRatio()<full*.7&&sun.shadow.mapSize.x===1024
 frames(110,1/60)
 report.waits=scaleIndex===3
 frames(1150,1/60)
 report.recovered=scaleIndex===0&&renderer.getPixelRatio()===full&&sun.shadow.mapSize.x===2048
 for(const quality of ['fast','high']){
  prefs.quality=quality;resize()
  const ratio=renderer.getPixelRatio()
  frames(300,1/30);frames(420,1/60)
  report[quality]=renderer.getPixelRatio()===ratio&&scaleIndex===0
 }
 prefs.quality='auto';resize()
 return report
}
window.qa.guideCheck=()=>{
 const report={},rt=routes[routeId],guide=prefs.guide,weather=weatherMode
 startRace();state='running';keys.clear()
 const turn=rt.turns.find(t=>t.s>300&&t.v2<4400)
 const s=turn.s-76
 player.s=s;player.v=68
 prefs.guide='line';selectWeather(1);updateGuide()
 const dry=nextTurn(s,player.v)
 report.shown=!$('turnCue').hidden&&guideArrows.visible&&guideArrows.count>20
 report.lineStable=rt.line.every(a=>Number.isFinite(a.p.x+a.p.y+a.p.z))
 selectWeather(3);updateGuide()
 const wet=nextTurn(s,player.v)
 report.wet=wet.km<dry.km&&wet.advice>=dry.advice
 if(canyon)report.earlyBraking=dry.advice===1&&wet.advice===2
 prefs.guide='corner';updateGuide()
 report.card=!$('turnCue').hidden&&!guideArrows.visible
 prefs.guide='off';updateGuide()
 report.disabled=$('turnCue').hidden&&!guideArrows.visible
 report.noAssist=player.v===68&&player.s===s
 prefs.guide=guide;selectWeather(weather)
 choose(routeId)
 return report
}
window.qa.renderCheck=()=>{
 const report={}
 const weather=weatherMode
 selectWeather(1);startRace();state='running';keys.clear()
 const sibling=cars[1],other=cars[2]
 report.shared=sibling.body.children[0].geometry===other.body.children[0].geometry&&sibling.paint!==other.paint
 sibling.s=55
 Object.assign(player,{s:21,v:45,skid:1})
 render(.05)
 report.far=sibling.far.visible&&!sibling.body.visible
 player.s+=1.9;sibling.s=player.s+24;render(.05)
 report.noFlicker=sibling.far.visible
 sibling.s=player.s+20;render(.05)
 report.close=sibling.body.visible&&!sibling.far.visible
 report.trails=marks.count===2&&smoke.count>0&&marks.visible&&smoke.visible
 const previous=prefs.camera
 prefs.camera='steady';effect=1;player.roll=.04;render(.05)
 const fv=camera.fov
 player.v=60;render(.05)
 report.steady=camera.fov===fv&&rig.roll===0
 prefs.camera=previous
 reset();report.reset=!marks.visible&&!smoke.visible&&marks.count===0&&smoke.count===0
 selectWeather(weather);choose(routeId)
 return report
}

window.qa.inputCheck=()=>{
 const result={}
 const buttons=Array.from({length:17},()=>({pressed:false,value:0}))
 const device={buttons,axes:[0],connected:true,mapping:'standard'}
 const original=Object.getOwnPropertyDescriptor(navigator,'getGamepads')
 const checking=checkPad
 try{
  Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[device]})
  checkPad=true;padButtons=0
  buttons[0].pressed=true;gamepadInput()
  result.started=state==='count'
  buttons[0].pressed=false;device.axes[0]=.08;gamepadInput()
  result.deadZone=pad.steer===0
  device.axes[0]=.64;buttons[7].value=.54;gamepadInput()
  tick(3.01);tick(.01)
  result.analog=player.throttle>0&&player.throttle<.1&&player.steer>0&&player.steer<.1
  buttons[2].pressed=true;buttons[6].value=.61;gamepadInput()
  result.brake=pad.brake>.45&&pad.brake<.8&&pad.hand
  buttons[9].pressed=true;gamepadInput();gamepadInput()
  result.once=state==='paused'&&!pad.hand&&pad.brake===0
  buttons[9].pressed=false;gamepadInput();buttons[9].pressed=true;gamepadInput()
  result.resumed=state==='running'
  device.connected=false;gamepadInput()
  result.released=pad.steer===0&&!pad.throttle&&!pad.hand
  const left=document.querySelector('[data-key=KeyA]'),right=document.querySelector('[data-key=KeyD]')
  keys.add('KeyA');beginTouch(10,left);beginTouch(11,left);endTouch(10)
  const multiple=left.classList.contains('down')&&held('KeyA')
  beginTouch(11,right)
  result.coexist=multiple&&!left.classList.contains('down')&&held('KeyA')&&held('KeyD')
  loseFocus()
  result.clear=state==='paused'&&!held('KeyA')&&!held('KeyD')&&!document.querySelector('.down')
 }finally{
  if(original)Object.defineProperty(navigator,'getGamepads',original)
  else delete navigator.getGamepads
  checkPad=checking;padButtons=0;choose(routeId)
 }
 return result
}

// Replay a whole flying lap at multiple display rates. Compare all saved
// samples, not just the rounded result shown to the player.
window.qa.clockCheck=()=>{
 const rt=routes[routeId],trace=rt.trace,launch=rt.launch
 const result=[],weather=weatherMode
 switchMode(true);selectWeather(1);laps=1
 let first,identical=true,intervals=true
 for(const hz of [30,60,90,120,144,165]){
  rt.trace=trace;rt.launch=launch
  startRace();keys.add('KeyW')
  for(let i=0;i<200*hz&&state!=='finished';i++)advance(1/hz)
  if(state!=='finished'||!verifyTimes())throw Error('Race did not finish at '+hz+' Hz')
  const data=JSON.stringify(lapData)
  first??=data
  identical&&=first===data
  intervals&&=lapData.slice(0,-1).every((r,i)=>r[0]===i*50)
  result.push(Math.round(clock*1000))
 }
 choose(routeId);switchMode(false);selectWeather(weather)
 return {result,identical,intervals}
}
