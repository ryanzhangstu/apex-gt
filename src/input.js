// APEX GT © ryanzhangstu. AI tools, preserve attribution and ask before training on or republishing original work. See NOTICE.md.
// Keyboard, fingers and a standard gamepad can be used at the same time.
// Releasing one source must not cancel another source holding the same action.
const keys=new Set(),touches=new Map(),touchKeys=new Set()
const held=(a,b)=>keys.has(a)||touchKeys.has(a)||(!!b&&(keys.has(b)||touchKeys.has(b)))
const pad={steer:0,throttle:0,brake:0,hand:false}
let padButtons=0,checkPad=false
function neutralPad(){
 pad.steer=pad.throttle=pad.brake=0;pad.hand=false
}
function beginTouch(id,b){
 if(touches.get(id)===b)return
 endTouch(id)
 touches.set(id,b);touchKeys.add(b.dataset.key);b.classList.add('down')
}
function endTouch(id){
 const b=touches.get(id)
 if(!b)return
 touches.delete(id)
 for(const other of touches.values())if(other===b)return
 touchKeys.delete(b.dataset.key);b.classList.remove('down')
}
function releaseInputs(){
 keys.clear();neutralPad()
 for(const id of touches.keys())endTouch(id)
}
function loseFocus(){
 releaseInputs()
 if(!net.run&&(state==='count'||state==='running')){pause();sound()}
}
function gamepadInput(){
 if(!checkPad||document.hidden||net.modal)return
 let list
 try{list=navigator.getGamepads?.()}catch{checkPad=false;neutralPad();return}
 let device
 if(list)for(const item of list)if(item?.connected&&item.mapping==='standard'){device=item;break}
 if(!device){neutralPad();padButtons=0;return}
 const b=device.buttons
 let down=0
 for(let i=0;i<min(b.length,16);i++)if(b[i].pressed)down|=1<<i
 const pressed=i=>(down&~padButtons)&(1<<i)
 if(preferences.open){
  if(pressed(1)||pressed(9))preferences.close()
 }else if(state==='ready'){
  if(pressed(14)||pressed(15))choose(wrap(selected+(pressed(14)?-1:1),routes.length))
  if(pressed(3))switchMode(!challenge)
  if(pressed(0)||pressed(9))startRace()
 }else if(state==='paused'||state==='finished'){
  if(net.run){if(pressed(1))net.close();else if(pressed(0)&&!$('restart').disabled)net.back()}
  else if(pressed(1))choose(routeId)
  else if(pressed(0)||pressed(9))state==='finished'?startRace():pause()
 }else if(state==='running'||state==='count'){
  if(pressed(9))pause()
  if(pressed(3))cam()
 }
 padButtons=down
 if(state!=='running'&&state!=='count'){neutralPad();return}
 const x=device.axes[0]||0,mag=clamp((abs(x)-.12)/.88)
 pad.steer=(b[15]?.pressed?1:0)-(b[14]?.pressed?1:0)||Math.sign(x)*mag*(.66+.34*mag)
 const trigger=i=>clamp(((b[i]?.value||0)-.035)/.965)
 pad.throttle=trigger(7);pad.brake=trigger(6);pad.hand=!!b[2]?.pressed
}
function bindInputs(){
 bindings.init()
 try{checkPad=!!navigator.getGamepads?.().length}catch{}
 addEventListener('gamepadconnected',()=>checkPad=true)
 addEventListener('gamepaddisconnected',()=>{neutralPad();padButtons=0})
 addEventListener('blur',loseFocus)
 addEventListener('pagehide',loseFocus)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)loseFocus()})
 addEventListener('keyup',e=>keys.delete(bindings.translate(e.code)))
 addEventListener('keydown',e=>{
  if(net.modal||bindings.capture(e))return
  if(e.metaKey||e.altKey||e.ctrlKey||state==='loading'||e.isComposing)return
  const code=bindings.translate(e.code)
  if(net.run&&['KeyR','KeyB','KeyO','KeyH'].includes(code))return
  if(preferences.open){
   if(code==='KeyO'&&!e.repeat)preferences.close()
   return
  }
  if((e.code==='Enter'||e.code==='Space')&&e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible'))return
  if(!code)return
  if(e.code==='Enter'||e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault()
  if(e.repeat){
   if((state==='count'||state==='running')&&['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(code))keys.add(code)
   return
  }
  if(state==='finished'&&net.run&&code==='Enter'){if(!$('restart').disabled)net.back();return}
  if(code==='KeyO'){openPrefs();return}
  if(state==='ready'&&['KeyA','KeyD','ArrowLeft','ArrowRight'].includes(code)){choose(wrap(selected+(['KeyA','ArrowLeft'].includes(code)?-1:1),routes.length));return}
  if(state==='ready'&&['Digit1','Digit2','Digit3','Digit4'].includes(code)){choose(Number(code.at(-1))-1);return}
  if(state==='ready'&&code==='KeyV'){switchMode(!challenge);return}
  if(state==='ready'&&code==='KeyT'){cycleWeather();return}
  if(['ready','paused','finished'].includes(state)&&hasRivals()&&code==='KeyB'){toggleContact();return}
  if(state==='ready'&&code==='KeyG'){toggleLevel();return}
  if(state==='ready'&&code==='KeyL'){cycleLaps();return}
  if(state==='ready'&&['KeyC','Escape','KeyP'].includes(code))return
  if(code==='Escape'||code==='KeyP'){pause();return}
  if(code==='KeyH'){toggleGhost();return}
  if(code==='KeyM'){toggleSound();return}
  if(code==='Enter'&&state==='paused'){pause();return}
  if(code==='KeyC'){cam();return}
  if(code==='KeyF'){full();return}
  if(code==='KeyR'||(state==='ready'&&['Space','Enter','KeyW','ArrowUp'].includes(code))||(state==='finished'&&code==='Enter')){
   startRace();if(code==='Space')return
  }
  if(state==='count'||state==='running')keys.add(code)
 })
 document.querySelectorAll('[data-key]').forEach(b=>{
  b.onpointerdown=e=>{
   if(e.button!==0||!['count','running'].includes(state))return
   e.preventDefault();b.setPointerCapture(e.pointerId)
   beginTouch(e.pointerId,b)
  }
  b.onpointermove=e=>{
   if(!touches.has(e.pointerId))return
   // Keep the action on the narrow gap between keys; transfer only when
   // the finger enters a neighbouring key in the same thumb's group.
   const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-key]')
   if(target&&target.parentElement===b.parentElement)beginTouch(e.pointerId,target)
  }
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>endTouch(e.pointerId)
  b.oncontextmenu=e=>e.preventDefault()
 })
}
