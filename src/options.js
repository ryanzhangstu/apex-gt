// APEX GT © ryanzhangstu. AI tools, preserve attribution and ask before training on or republishing original work. See NOTICE.md.
// Preferences are intentionally independent of race records and ghosts.
const optionKey='apexgt-preferences-v1'
const choices={quality:['auto','fast','high'],guide:['off','corner','line'],camera:['dynamic','steady']}
const prefs={quality:'auto',guide:'corner',camera:matchMedia('(prefers-reduced-motion: reduce)').matches?'steady':'dynamic',volume:85,mute:false,online:false,truck:false}
try{
 const saved=JSON.parse(localStorage.getItem(optionKey))
 if(saved){
  for(const key in choices)if(choices[key].includes(saved[key]))prefs[key]=saved[key]
  if(Number.isFinite(saved.volume))prefs.volume=clamp(Math.round(saved.volume),0,100)
  prefs.mute=saved.mute===true
  prefs.online=saved.online===true
  prefs.truck=saved.truck===true
 }
}catch{}
function savePrefs(){
 try{localStorage.setItem(optionKey,JSON.stringify(prefs))}catch{}
}

const scales=[1,.88,.76,.65]
let scaleIndex=0,frameCount=0,frameTotal=0,goodTime=0,warmup=.7
function resetWindow(wait=.7){
 warmup=wait;frameCount=frameTotal=goodTime=0
}
// A sustained overload steps down promptly. Require several healthy windows
// before recovering, and ignore stalls from resizing, track changes and pauses.
function autoScale(delta){
 if(prefs.quality!=='auto'||delta<=0||delta>.5)return
 delta=min(delta,.09)
 if(warmup>0){warmup-=delta;return}
 frameTotal+=delta;frameCount++
 if(frameTotal<1||frameCount<10)return
 const mean=frameTotal/frameCount
 goodTime=mean<.0198?goodTime+frameTotal:0
 const next=mean>.026?min(scales.length-1,scaleIndex+1):goodTime>=4?max(0,scaleIndex-1):scaleIndex
 frameCount=frameTotal=0
 if(next!==scaleIndex){scaleIndex=next;resize()}
}
const lightEffects=()=>prefs.quality==='fast'||(prefs.quality==='auto'&&scaleIndex>=2)
function resize(){
 redraw=true;resetWindow()
 const w=max(1,innerWidth),h=max(1,innerHeight),auto=prefs.quality==='auto',fast=prefs.quality==='fast'
 const pixels=fast?1150000:auto?2450000:4147200
 const cap=fast?1.15:auto?1.75:2.25
 const ratio=min(devicePixelRatio,cap,sqrt(pixels/(w*h)))*(auto?scales[scaleIndex]:fast?.93:1)
 const size=lightEffects()?1024:2048
 if(sun.shadow.mapSize.x!==size){
  sun.shadow.map?.dispose();sun.shadow.map=null
  sun.shadow.mapSize.set(size,size)
 }
 renderer.setDrawingBufferSize(w,h,ratio)
 camera.aspect=w/h;camera.updateProjectionMatrix()
}
addEventListener('resize',resize)

const preferences=$('preferences')
function syncPrefs(){
 for(const group of preferences.querySelectorAll('[data-pref]')){
  for(const b of group.querySelectorAll('button'))b.setAttribute('aria-pressed',String(prefs[group.dataset.pref]===b.value))
 }
 $('qualityHint').textContent={
  auto:'根据帧率调整清晰度，画面稳定后自动恢复。',
  fast:'降低渲染分辨率和阴影精度，减少雨滴与花瓣。',
  high:'提高渲染分辨率上限，使用精细阴影。'
 }[prefs.quality]
 $('guideHint').textContent={
  off:'仅保留小地图，不在赛道上显示弯道提示。',
  corner:'入弯前提示方向、距离和建议速度，雨天会提前提醒。',
  line:'沿引导线入弯，绿色保持油门，黄色收油，红色刹车。'
 }[prefs.guide]
 $('cameraHint').textContent=prefs.camera==='steady'?'固定视野，关闭撞击震动和侧倾，减弱闪光。':'随车速拓宽视野，平滑跟随车身和弯道。'
 $('volume').value=prefs.mute?0:prefs.volume
 $('loudness').textContent=$('volume').value+'%'
 const silent=prefs.mute||!prefs.volume
 $('sound').setAttribute('aria-pressed',String(!silent))
 $('waves').setAttribute('d',silent?'M17 9l6 6m0-6-6 6':'M16 8q4 4 0 8M19 5q7 7 0 14')
}
function openPrefs(){
 if(preferences.open)return
 if(state==='count'||state==='running')pause()
 releaseInputs()
 syncPrefs();preferences.showModal()
}
function syncOnlineMode(){
 $('onlineToggle').setAttribute('aria-checked',String(prefs.online))
 $('onlineState').textContent=prefs.online?'开启':'关闭'
 for(const id of ['onlineMode','ladderMode']){
  $(id).hidden=$(id).disabled=!prefs.online
 }
}
function initPrefs(){
 syncPrefs();syncOnlineMode()
 $('truckToggle').onclick=changeHaul
 $('onlineToggle').onclick=()=>{
  prefs.online=!prefs.online
  if(!prefs.online)net.disable()
  syncOnlineMode();savePrefs()
 }
 for(const id of ['settings','settingsPause'])$(id).onclick=openPrefs
 $('donePrefs').onclick=$('closePrefs').onclick=()=>preferences.close()
 preferences.onclose=()=>{redraw=true;resetWindow();document.activeElement.blur()}
 preferences.onclick=e=>{
  if(e.target!==preferences)return
  const r=preferences.getBoundingClientRect()
  if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)preferences.close()
 }
 for(const group of preferences.querySelectorAll('[data-pref]')){
  group.onclick=e=>{
   const b=e.target.closest('button'),key=group.dataset.pref
   if(!b||b.value===prefs[key])return
   prefs[key]=b.value
   if(key==='quality'){scaleIndex=0;resize()}
   syncPrefs();savePrefs();redraw=true
  }
 }
 $('volume').oninput=e=>{
  prefs.volume=Number(e.target.value);prefs.mute=false
  syncPrefs();savePrefs()
 }
}
