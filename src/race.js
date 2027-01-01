// APEX GT © ryanzhangstu. AI tools, preserve attribution and ask before training on or republishing original work. See NOTICE.md.
const cars=[],gridX=-3.25
let level=2,laps=2,bestKey,assets=[],trackWorld=null,selected=0
let redraw=true
let player,state='loading',clock=0,lapStart=0,count=0,lap=1,rank=8,mode=0,effect=0,goTime=0,lapTime=0,prior,best=0,personal=0
function fmt(t){
 const ms=Math.round(1000*t)
 return [Math.floor(ms/60000),Math.floor(ms/1000)%60].map(x=>String(x).padStart(2,'0')).join(':')+'.'+String(ms%1000).padStart(3,'0')
}
const map=$('map').getContext('2d'),dial=$('dial').getContext('2d')
map.scale(2,2);dial.scale(2,2)
function layerFor(ctx){
 const c=document.createElement('canvas')
 c.width=ctx.canvas.width;c.height=ctx.canvas.height
 const g=c.getContext('2d');g.scale(2,2);return g
}
const mapBase=layerFor(map),dialBase=layerFor(dial)
function drawMapBase(){
 const g=mapBase
 g.clearRect(0,0,250,194);g.lineJoin='round'
 for(const [w,c] of [[8,'#06101b8c'],[4.3,'#f8fafde6']]){g.strokeStyle=c;g.lineWidth=w;g.stroke(outline)}
 for(let i=0;i<3;i++){
  const a=frame(startLine+lengthM*i/3),[x,y]=coord(a.p)
  g.save();g.translate(x,y);g.rotate(Math.atan2(a.r.z,a.r.x))
  g.fillStyle='#081423';g.fillRect(-6,-2.45,12,4.9)
  g.fillStyle=i?'#76eaff':'#d4ff4f';g.fillRect(-5,-1.4,10,2.8);g.restore()
 }
}
function plotted(s){
 const p=sample[wrap(Math.round(s*N/lengthM),N)].mapPoint
 return p
}
function mapHUD(){
 let g=map;g.clearRect(0,0,250,194);g.lineJoin='round'
 g.drawImage(mapBase.canvas,0,0,250,194)
 if(ghostS!==null){
  let [x,y]=plotted(ghostS)
  g.beginPath();g.arc(x,y,8.2,0,TAU);g.lineWidth=3.5;g.strokeStyle='#50eeff';g.stroke()
 }
 if(state==='running'&&player.v>16){
  // Project the next seconds of road on the map. Red marks a bend that needs braking.
  g.lineWidth=4.7;g.lineCap='round'
  for(let d=0;d<min(player.v*2,144);d+=5){
   const s=player.s+d
   g.strokeStyle=['#cefb47','#ffe366','#ff6044'][guideColor(s,player.v)]
   g.beginPath();g.moveTo(...plotted(s));g.lineTo(...plotted(s+5));g.stroke()
  }
 }
 for(let i=hasRivals()?cars.length-1:0;i>=0;i--){
  if(cars[i].netOff)continue
  let a=frame(cars[i].s),[x,y]=coord(a.p)
  g.save();g.translate(x,y);g.beginPath()
  if(i)g.arc(0,0,3.7,0,TAU)
  else{
   let [u,v]=coord(a.p.add(a.f));g.rotate(Math.atan2(v-y,u-x))
   g.moveTo(11,0);g.lineTo(-7,7);g.lineTo(-4,0);g.lineTo(-7,-7);g.closePath()
  }
  g.lineWidth=2.6;g.strokeStyle='#101720';g.stroke();g.fillStyle=i?'#fff':'#d0ff29';g.fill();g.restore()
 }
}
let gear=1,rpm=.108,lastSpeed=-1
const bounds=[0,59,105,151,198,236,290]
function buildDial(){
 const g=dialBase
 g.clearRect(0,0,282,228);g.save();g.translate(141,141)
 const start=.82*PI,span=1.36*PI
 function arc(r,from,to,w,c){g.beginPath();g.arc(0,0,r,start+span*from,start+span*to);g.lineWidth=w;g.strokeStyle=c;g.stroke()}
 let bg=g.createRadialGradient(0,0,24,0,0,128)
 bg.addColorStop(0,'#05101bba');bg.addColorStop(.68,'#0b1423a2');bg.addColorStop(1,'#0b152100')
 g.fillStyle=bg;g.fillRect(-132,-132,264,228)
 arc(113,0,1,13,'#0b14239d');arc(113,0,.841,8,'#e4edf14f');arc(113,.848,1,8,'#ff473cbe')
 g.textAlign='center';g.textBaseline='middle'
 for(let i=0;i<=40;i++){
  let a=start+span*i/40
  g.save();g.rotate(a);g.fillStyle=i>33?'#ff6755':'#fff';g.fillRect(i%5===0?97:101,-1,i%5===0?10:5,i%5===0?2.5:1.3);g.restore()
  if(i%5===0){g.fillStyle=i>33?'#ff7661':'#fff';g.font='600 15px Text';g.fillText(i/5,86*cos(a),86*sin(a))}
 }
 g.restore()
}
function instruments(){
 let g=dial,v=Math.round(player.v*3.6)
 if(lastSpeed===v)return
 lastSpeed=v
 gear=1;while(gear<6&&v>bounds[gear])gear++
 rpm=gear===1?.11+v*.0136:.57+.35*(v-bounds[gear-1])/(bounds[gear]-bounds[gear-1])
 g.clearRect(0,0,282,228);g.drawImage(dialBase.canvas,0,0,282,228)
 g.save();g.translate(141,141)
 const lime='#d2ff39'
 g.beginPath();g.arc(0,0,113,PI*.82,PI*(.82+1.36*rpm));g.lineWidth=9;g.strokeStyle=lime;g.stroke()
 g.textAlign='center';g.textBaseline='middle'
 g.fillStyle='#fff';g.font='italic 800 81px Race';g.fillText(v,0,-1)
 g.font='600 17px Text';g.fillText('KM/H',0,42)
 g.save();g.transform(1,0,-.14,1,0,0);g.fillStyle=lime;g.beginPath();g.roundRect(-17,-70,34,26,4);g.fill();g.restore()
 g.fillStyle='#08101a';g.font='italic 800 22px Race';g.fillText(v?gear:'N',8,-56)
 g.restore()
}
function hud(offset=0){
 if(state==='ready')return
 if($('position').textContent!==String(rank))$('position').textContent=rank
 if($('lap').textContent!==String(lap))$('lap').textContent=lap
 $('timer').textContent=fmt(clock+offset)
 $('flash').style.opacity=effect*(prefs.camera==='steady'?.26:1)
 if(clock>=stint.noteUntil&&!$('sectorNote').hidden)$('sectorNote').hidden=true
 conditionsHUD();mapHUD();instruments()
}
function reset(){
 playTime=remainder=0;rig.mode=-1;clearGhost();resetStint();passing.clear()
 resetTrails();resetHaul()
 cars.forEach((c,i)=>Object.assign(c,{tracks:null,s:i*5.15,x:i%2?3.25:gridX,v:0,slide:0,steer:0,braking:false,skid:0,throttle:0,brake:0,yaw:0,roll:0,pitch:0,hit:0,commit:0,goal:0,pass:0}))
 lap=1;clock=personal=effect=0;updateWeather(0);rank=8;count=3;goTime=lapTime=0
 $('record').textContent=best?'最佳圈速  '+fmt(best):''
 $('notice').textContent='';$('notice').className='race'
 lights.forEach(l=>l.material.color.set(0x461419))
}
function startRace(){
 cancelWorld()
 loadTrack(selected)
 preview.hidden=true
 camera.clearViewOffset()
 startAudio();resetWindow();reset();syncHaul()
 if(challenge){
  flyingStart()
  $('record').textContent=(net.run?.target?.name||targetLap.source)+'  '+fmt(targetLap.time)
 }
 if(haul.exhibition)$('record').textContent='娱乐赛 · 不计纪录'
 $('hud').inert=false;$('select').hidden=true;$('hud').classList.remove('choosing');state='count';hud();$('menu').hidden=true
 $('hud').classList.add('driving');$('notice').textContent='3'
}
function showMenu(finished){
 redraw=true
 prior=state;state=finished?'finished':'paused';releaseInputs()
 ghostInfo();$('menu').hidden=false;$('resume').hidden=finished;$('hud').classList.remove('driving')
 $('title').textContent=finished?'完赛 · 第 '+rank+' 名':'比赛暂停'
 $('hud').inert=true
 $('menu').classList.toggle('complete',finished)
 $('menu').scrollTop=0
 $('summary').hidden=!finished
 $('menu').querySelector('.panel').scrollTop=0
 $('restart').textContent=finished?(challenge?'再挑战一次':'再赛一场'):'重新比赛'
 $('sessionName').textContent=(haul.exhibition?'大运娱乐赛　':'')+routes[routeId].name+'  /  '+laps+' 圈'
 if(finished){results();if(net.run)net.finish()}
 else $('result').textContent=routes[routeId].name+'　/　'+routes[routeId].km+' KM　/　'+laps+' 圈'
}
function pause(){
 if(net.run){if(state!=='finished')net.confirmQuit();return}
 redraw=true
 if(state==='paused'){
  $('hud').inert=false;resetWindow();state=prior;$('menu').hidden=true
  if(state!=='ready')$('hud').classList.add('driving')
 }else if(['ready','running','count'].includes(state))showMenu(false)
}
let audio,master,osc=[],wind,filter,tires,revCut=0,prevGear=1
function startAudio(){
 try{
  if(!audio){
   audio=new AudioContext();master=audio.createGain();master.gain.value=0;master.connect(audio.destination)
   filter=audio.createBiquadFilter();filter.frequency.value=720;filter.connect(master)
   for(let i=0;i<5;i++){
    let o=audio.createOscillator(),gain=audio.createGain();o.type=i<2?'sawtooth':'triangle'
    gain.gain.value=[.19,.14,.22,.1,.07][i];o.connect(gain);gain.connect(filter);o.start();osc.push(o)
   }
   let noise=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate),arr=noise.getChannelData(0)
   for(let i=0;i<arr.length;i++)arr[i]=2*Math.random()-1
   let n=audio.createBufferSource();n.buffer=noise;n.loop=true;wind=audio.createGain();wind.gain.value=0;n.connect(wind);wind.connect(filter);n.start()
   const rainFilter=audio.createBiquadFilter();rainFilter.type='highpass';rainFilter.frequency.value=2300
   rainGain=audio.createGain();rainGain.gain.value=0;n.connect(rainFilter);rainFilter.connect(rainGain);rainGain.connect(master)
   const rumble=audio.createBiquadFilter();rumble.type='lowpass';rumble.frequency.value=112
   thunderGain=audio.createGain();thunderGain.gain.value=0;n.connect(rumble);rumble.connect(thunderGain);thunderGain.connect(master)
   const exhaust=audio.createBiquadFilter();exhaust.type='bandpass';exhaust.frequency.value=750;exhaust.Q.value=.8
   haul.roar=audio.createGain();haul.crash=audio.createGain()
   haul.roar.gain.value=haul.crash.gain.value=0
   n.connect(exhaust);exhaust.connect(haul.roar);haul.roar.connect(master)
   rumble.connect(haul.crash);haul.crash.connect(master)
   const squeal=audio.createBiquadFilter();squeal.type='bandpass';squeal.frequency.value=1520;squeal.Q.value=4.6
   tires=audio.createGain();tires.gain.value=0;n.connect(squeal);squeal.connect(tires);tires.connect(master)
  }
  audio.resume()
 }catch{}
}
function beep(f,t){
 if(!audio||prefs.mute||!prefs.volume)return
 let o=audio.createOscillator(),g=audio.createGain();o.frequency.value=f;o.connect(g);g.connect(audio.destination)
 g.gain.setValueAtTime(.09*prefs.volume/100,audio.currentTime);g.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+t);o.start();o.stop(audio.currentTime+t)
}
function sound(){
 if(!audio||!tires)return
 let t=audio.currentTime,live=!prefs.mute&&(state==='running'||state==='count')
 if(gear>prevGear)revCut=t+.093
 prevGear=gear
 const cut=t<revCut?.45:1
 haul.roar?.gain.setTargetAtTime(haul.door*.09+haul.boost*.77,t,.07)
 filter.frequency.setTargetAtTime(470+rpm*800+player.throttle*520,t,.055)
 tires.gain.setTargetAtTime(player.skid*.93+max(0,abs(player.slide)-10)*.027,t,.04)
 master.gain.setTargetAtTime(live?prefs.volume*.01*cut*(.136+.119*player.throttle):0,t,.04)
 osc.forEach((o,i)=>o.frequency.setTargetAtTime((24+rpm*123+.77*sin(31*t))*[1,2.012,3,4.001,6.03][i],t,.042))
 rainGain.gain.setTargetAtTime(wx.localRain*.34+roadWet(player.s)*player.v*.0023,t,.12)
 thunderGain.gain.setTargetAtTime(wx.light*5,t,wx.light>.25?.15:.71)
 wind.gain.setTargetAtTime(.05+player.v*.006+effect*.8+player.skid*.9,t,.06)
}
function toggleSound(){
 if(!prefs.volume){prefs.volume=85;prefs.mute=false}
 else prefs.mute=!prefs.mute
 syncPrefs();savePrefs();redraw=true
}
function cam(){mode=(mode+1)%3;redraw=true}
async function full(){
 try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else document.documentElement.webkitRequestFullscreen()}catch{}
}
for(let [id,fn] of Object.entries({sound:toggleSound,pause,cam,full,resume:pause,restart:()=>net.run?net.back():startRace()})){
 $(id).onclick=e=>{e.currentTarget.blur();fn()}
}
const ease=(a,b,k,dt)=>mix(a,b,1-Math.exp(-dt*k))
function drive(dt){
 const p=player
 updateWeather(dt)
 for(const c of passing)if(abs(gapToPlayer(c))>5||abs(c.x-p.x)>2.4)passing.delete(c)
 drivePlayer(p,dt)
 if(hasRivals()&&!net.run?.grid){
  rivals(dt);resolveContacts()
  rank=1;for(let i=1;i<cars.length;i++)if(cars[i].s>p.s)rank++
 }else if(!net.run?.grid)rank=1
 trackLap()
}
function resolveContacts(){
 for(let i=0;i<cars.length;i++)for(let j=i+1;j<cars.length;j++){
  let a=cars[i],b=cars[j],ds=wrap(b.s-a.s+lengthM/2,lengthM)-lengthM/2,dx=b.x-a.x
  if(a.flight||b.flight)continue
  if(!i&&trucking()){
   if(abs(ds)<6.04&&abs(dx)<2.56&&a.v>1.5)loft(b,abs(dx)>.2?Math.sign(dx):a.x>0?-1:1)
   continue
  }
  if(!i&&!interacting(b))continue
  if(abs(ds)>=4.55||abs(dx)>=2.14)continue
  if(4.55-abs(ds)<(2.14-abs(dx))*1.45){
   let front=ds>0?b:a,back=ds>0?a:b,delta=back.v-front.v
   if(delta>0){back.v-=delta*.72;front.v+=delta*.26;if(!i&&delta>2)effect=.56}
   front.s+=4.55-abs(ds)
  }else{
   let push=(dx>=0?1:-1)*(2.15-abs(dx))*.5
   a.x-=push;b.x+=push;if(!i){a.slide*=.5;effect=.26}
  }
 }
}
function tick(dt){
 if(state==='count'){
  let old=Math.ceil(count-1e-9);count-=dt;let n=max(0,Math.ceil(count-1e-9))
  if(n!==old){beep(n?490:980,.38);$('notice').textContent=n||'GO!'}
  lights.forEach((l,i)=>l.material.color.set(i<(3.1-count)*1.67?0xff2009:0x531018))
  if(count<=1e-9){count=0;$('notice').textContent='GO!';state='running';goTime=1;lights.forEach(l=>l.material.color.set(0x2eff75))}
 }else if(state==='running'){
  clock+=dt;effect=max(0,effect-dt*2.5)
  if(goTime>0&&(goTime-=dt)<=0){$('notice').textContent='';lights.forEach(l=>l.material.color.set(0x25090b))}
  if(lapTime>0&&(lapTime-=dt)<=0)$('notice').textContent=''
  drive(dt)
 }
}
// Temporary translucent copies keep shared paint and trim on the other cars intact.
function fadeOpponent(c,alpha){
 if(c.visibility===alpha)return
 c.visibility=alpha
 if(!c.fades&&alpha===1)return
 if(!c.fades){
  c.fades=[]
  const variants=new Map()
  c.car.traverse(o=>{
   if(!o.isMesh)return
   const solid=o.material
   if(!variants.has(solid)){
    const faded=solid.clone()
    faded.transparent=true;faded.forceSinglePass=true
    variants.set(solid,faded)
   }
   c.fades.push({o,solid,faded:variants.get(solid),casts:o.castShadow})
  })
 }
 for(const {o,solid,faded,casts} of c.fades){
  faded.opacity=solid.opacity*alpha
  faded.envMap=solid.envMap
  faded.envMapIntensity=solid.envMapIntensity
  o.material=alpha<1?faded:solid
  o.castShadow=casts&&alpha>.55
 }
}
// Resolve the same sequence of physics steps for a given time and controls,
// regardless of the screen's refresh rate. Never accumulate time while paused.
const stepSeconds=1/120
let remainder=0
function advance(dt){
 if(state!=='running'&&state!=='count')return
 remainder+=dt
 const steps=Math.floor((remainder+1e-10)/stepSeconds)
 remainder=max(0,remainder-steps*stepSeconds)
 for(let i=0;i<steps;i++){
  tick(stepSeconds)
  if(state==='finished'){remainder=0;break}
 }
}
// Project only the visual pose across the fractional step (<8.34 ms). This
// never feeds back into contacts, lap records or the next physics update.
function render(dt,offset=0){
 if(net.run?.grid)net.syncCars(dt)
 for(let c of cars){
  if(c!==player&&(!hasRivals()||c.netOff)){c.car.visible=false;continue}
  const gap=abs(wrap(c.s-player.s+lengthM/2,lengthM)-lengthM/2)
  const opacity=c===player||interacting(c)?1:clamp(max((gap-2.8)/3.65,(abs(c.x-player.x)-1.18)/1.26))
  if(c!==player)fadeOpponent(c,opacity)
  c.car.visible=gap<415&&opacity>.015
  if(!c.car.visible)continue
  // Switch only beyond the close pack. Hysteresis avoids flicker in a draft.
  const nearby=!c.far||gap<(c.body.visible?26:22)
  c.body.visible=nearby
  if(c.far)c.far.visible=!nearby
  for(let wheel of c.wheels)wheel.visible=nearby
  c.drawS=c.s
  c.drawX=c.x
  if(offset){
   const k=bend(c.s+(c===player?2.6:5))
   const progress=c===player?clamp(1+k*c.x,.87,1.13)*(1-c.skid*.045):clamp(1+k*c.x*.78,.90,1.1)
   c.drawS+=offset*c.v*progress
   c.drawX=clamp(c.x+offset*c.slide,-9,9)
  }
  place(c.car,c.drawS,c.drawX)
  c.car.rotateY(c.yaw)
  if(c!==player){
   c.contactPatch??=c.car.children.find(o=>o.material===contact)
   if(c.contactPatch)c.contactPatch.visible=!c.flight
   if(c.flight)flightPose(c)
  }
  const chassis=nearby?c.body:c.far
  chassis.rotation.z=c.roll
  chassis.rotation.x=c.pitch
  c.rearLED.emissiveIntensity=c.braking?5.8:1.45
  c.glow.opacity=opacity*(c.braking?1:.51)
  if(!nearby)continue
  const steer=c===player?-c.steer*.28:clamp(c.yaw*(.65-1.42*c.skid),-.29,.29)
  c.wheels[0].rotation.y=c.wheels[2].rotation.y=steer
  for(let w of c.wheels)w.rotation.x=state==='ready'?0:w.rotation.x-dt*c.v/.36
 }
 drawHauler(dt)
 if(dt>0)trailEffects(dt,player)
 const p=player
 if(state==='ready')showroom()
 else followCar(p,dt)
 if(dt>0||smoke.visible)showTrails(dt)
 playTime+=dt
 const viewS=state==='ready'?displayS:p.drawS
 updateLighting(viewS,state==='ready'?displayLightAnchor:p.car.position)
 renderWeather(viewS)
 displayGhost(offset);updateGuide();updateCarLights();visibleScenery(viewS)
 renderer.render(scene,camera)
 hud(offset);sound()
}
let last=0
function loop(t){
 const delta=max(0,(t-last)*.001);last=t
 gamepadInput()
 if(state==='ready'&&selected!==routeId){requestAnimationFrame(loop);return}
 if(!redraw&&state!=='running'&&state!=='count'){requestAnimationFrame(loop);return}
 redraw=false
 if(state==='running')autoScale(delta)
 const dt=min(.15,delta)
 if(net.run)net.advanceOnline()
 else advance(dt)
 const moving=state==='running'||(state==='paused'&&prior==='running')
 render(state==='running'?dt:0,moving?remainder:0)
 requestAnimationFrame(loop)
}
let displayS=0
const displayLightAnchor=new V()
function showroom(){
 displayS=canyon?58:sakura?53:bay?67:86
 for(let i=1;i<cars.length;i++)cars[i].car.visible=false
 const portrait=camera.aspect<=1.06
 const anchor=pos(displayS,0,.03)
 displayLightAnchor.copy(pos(displayS,0,.014))
 const heavy=trucking(),size=heavy?1.93:1
 const len=(portrait?6.65:6.85)*size
 const height=heavy?3.38:1.37,aim=heavy?1.75:.71
 const angle=bay?.34:.39
 const dir=frame(displayS)
 camera.position.copy(anchor).addScaledVector(dir.f,-len*cos(angle)).addScaledVector(dir.r,-len*sin(angle)).addScaledVector(up,height)
 camera.fov=2*Math.atan((portrait?max(3.63,5.35*camera.aspect):max(4.42,1.98*camera.aspect))*size/len/camera.aspect)*180/PI
 camera.lookAt(anchor.clone().addScaledVector(up,aim))
 // Keep the canyon's camera-relative pose on every circuit. Undo its flat-road
 // camera pitch in the local frame, leaving the actual camera and sun untouched.
 const car=player.car
 car.quaternion.copy(camera.quaternion)
 car.rotateX(Math.atan2(height-aim,len))
 car.position.set(0,.014-.03-height,-len).applyQuaternion(car.quaternion).add(camera.position)
 car.rotateY(heavy?.82:.39+.31)
 camera.setViewOffset(innerWidth,innerHeight,innerWidth*(portrait?-.035:-.152),innerHeight*(portrait?-.044:.025),innerWidth,innerHeight)
}
function clearTrack(){
 if(!trackWorld)return
 scene.remove(sun,sun.target,hemisphere,ghostMesh,...cars.map(c=>c.car),smoke,marks)
 let mats=new Set(),geos=new Set(),textures=new Set()
 scene.traverse(o=>{
  if(o.isInstancedMesh)o.dispose()
  if(o.geometry&&!o.isSprite&&o.geometry!==unit)geos.add(o.geometry)
  if(o.material)mats.add(o.material)
 })
 for(let m of mats){
  if([black,dark,silver,white,rubber].includes(m))continue
  for(let k of ['map','emissiveMap','bumpMap'])if(m[k]&&m[k]!==haloTex&&!assets.includes(m[k]))textures.add(m[k])
  m.dispose()
 }
 for(let o of [...geos,...textures])o.dispose()
 reflector.dispose()
 scene.clear();lights.length=ranges.length=stripes.length=0
}
function loadTrack(id){
 if(routeId===id)return
 clearTrack()
 animators=[];canyon=id===3
 routeId=id;bay=id===0;sakura=id===2;seed=canyon?3401:sakura?1507:bay?171:781
 scene=new T.Scene();trackWorld=scene
 const rt=routes[id];loadPB(rt);planPace(rt)
 ;({lengthM,N,sample,coord,best,key:bestKey}=rt)
 outline=new Path2D()
 for(const a of sample)outline.lineTo(...(a.mapPoint??=coord(a.p)))
 outline.closePath();drawMapBase()
 wetRoad.value=0
 routeLighting();skybox(assets[bay?4:0]);if(!sakura)sunGlare()
 track(assets[1],assets[2],assets[3]);signage()
 if(canyon)canyonScenery(assets[3]);else if(sakura)passScenery();else if(bay){coast();marina()}else{forest();mountains();gondolas()}
 if(!player){
  ;[0xfb0b0c,0xfbc400,0x1684eb,0xf0f4f8,0xff5511,0x39239c,0x06c0a9,0xf7f7f7].forEach((color,i)=>cars.push(i<2?coupe(color,i===0):cloneRival(cars[1],color)))
  player=cars[0];buildGhost();initTrails()
  player.roadCar=player.car
  player.car=new T.Group()
  player.car.add(player.roadCar)
  scene.remove(...cars.map(c=>c.car),smoke,marks)
 }
 captureFinish();buildWeather();buildGuide(rt)
 scene.add(ghostMesh,...cars.map(c=>c.car),smoke,marks);initCarLights()
 mode=0;scaleIndex=0;resize()
}
// selected drives the menu immediately. routeId identifies the one live 3D world.
// Only the final selection needs geometry, reflections, car lights and weather.
const preview=$('gridPreview'),stills=[...preview.querySelectorAll('img')]
let worldTimer=0,idleJob=0
function cancelWorld(){
 clearTimeout(worldTimer)
 if(idleJob)cancelIdleCallback(idleJob)
 worldTimer=idleJob=0
}
function queueWorld(){
 cancelWorld()
 const id=selected
 const prepare=()=>{
  idleJob=0
  if(state!=='ready'||id!==selected||id===routeId)return
  loadTrack(id);reset()
  render(0);redraw=false
  preview.hidden=true
 }
 worldTimer=setTimeout(()=>{
  if(window.requestIdleCallback&&window.cancelIdleCallback)idleJob=requestIdleCallback(prepare,{timeout:220})
  else prepare()
 },weatherMode>1?260:700)
}
function showPreview(id){
 const idx=id+(trucking()?4:0)
 if(!stills[idx]?.naturalWidth)return false
 stills.forEach((img,i)=>img.parentElement.hidden=i!==idx)
 preview.hidden=false
 return true
}
function browse(id){
 if(state!=='ready'||id===selected)return
 choose(id,true)
}
function choose(id,quick=false){
 if(id===selected&&id===routeId&&state==='ready')return
 cancelWorld()
 const rt=routes[id]
 selected=id;state='ready';releaseInputs()
 $('flash').style.opacity=0;$('hud').inert=false
 $('menu').hidden=true;$('hud').classList.remove('driving');$('hud').classList.add('choosing')
 loadPB(rt)
 $('select').hidden=false
 $('trackTitle').textContent=rt.name
 $('trackEn').textContent=['SUNSET BAY','ALPINE CIRCUIT','SAKURA PASS','REDROCK CANYON'][id]
 $('distance').textContent=rt.km
 syncContact();ghostInfo()
 routes.forEach((_,i)=>$('pick'+i).setAttribute('aria-pressed',String(id===i)))
 rt.laps??=id===0||id===3?2:3
 laps=challenge?(rt.duelLaps||1):rt.laps
 syncLaps();syncMode()
 if(quick&&id!==routeId&&showPreview(id)){
  selectWeather(weatherMode)
  queueWorld()
  return
 }
 preview.hidden=true
 loadTrack(id);reset();syncHaul()
 selectWeather(weatherMode)
 render(0);redraw=false
}
function syncLaps(){
 $('lapCount').textContent=laps
 $('raceLaps').textContent=laps
 routes[selected][challenge?'duelLaps':'laps']=laps
}
function toggleLevel(){
 if(challenge)challengeLevel=challengeLevel===2?-1:challengeLevel+1
 else level=(level+1)%3
 syncMode()
}
function cycleLaps(){laps=laps%(challenge?5:3)+1;syncLaps()}
async function init(){
 initPrefs();bindInputs();resize()
 assets=(await Promise.all(['sky','road','grass','rock','dusk'].map(tex).concat([document.fonts.load('italic 800 24px Race'),document.fonts.load('600 24px Text')]))).slice(0,5)
 buildDial()
 // Decode only the orientation the browser selected. A missing still falls back to 3D.
 await Promise.all(stills.slice(prefs.truck?4:0,prefs.truck?8:4).map(img=>img.decode?.().catch(()=>{})))
 routes.forEach((rt,i)=>{
  const button=$('pick'+i),map=button.querySelector('canvas').getContext('2d')
  map.scale(1.25,1.25);map.lineWidth=7;map.strokeStyle='white';map.lineJoin='round';map.beginPath()
  for(let j=0;j<rt.N;j+=7)map.lineTo(...rt.coord(rt.sample[j].p))
  map.closePath();map.stroke()
  button.onclick=()=>{button.blur();browse(i)}
  button.querySelector('small').textContent=rt.km+' KM'
 })
 for(const id of ['raceMode','challengeMode'])$(id).onclick=e=>{e.currentTarget.blur();switchMode(id==='challengeMode')}
 $('aiLevel').onclick=e=>{e.currentTarget.blur();toggleLevel()}
 $('setLaps').onclick=e=>{e.currentTarget.blur();cycleLaps()}
 for(const id of ['shadowMode','shadowPause'])$(id).onclick=e=>{e.currentTarget.blur();toggleGhost()}
 $('weatherMode').onclick=e=>{e.currentTarget.blur();cycleWeather()}
 for(const id of ['collisionMode','collisionPause'])$(id).onclick=e=>{e.currentTarget.blur();toggleContact()}
 $('back').onclick=e=>{e.currentTarget.blur();if(net.run)net.close();else choose(routeId)}
 $('launch').onclick=e=>{e.currentTarget.blur();startRace()}
 choose(3);$('loading').hidden=true;net.init()
 requestAnimationFrame(loop)
}
init().catch(e=>{console.error(e);$('status').textContent='载入失败　'+e.message})
