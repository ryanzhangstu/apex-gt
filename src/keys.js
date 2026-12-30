// APEX GT © ryanzhangstu. AI tools, preserve attribution and ask before training on or republishing original work. See NOTICE.md.
// Keep the simulation's original action codes independent of physical keys.
// The two steering/throttle slots map separately so releasing one leaves the other held.
const bindings=(()=>{
 const rows=[
  ['加速','KeyW','ArrowUp'],['刹车','KeyS','ArrowDown'],['左转','KeyA','ArrowLeft'],['右转','KeyD','ArrowRight'],
  ['手刹 / 发车','Space'],['发车 / 继续','Enter'],['切换视角','KeyC'],['暂停 / 继续','KeyP'],
  ['重新比赛','KeyR'],['影子车手','KeyH'],['驾驶设置','KeyO'],['音效','KeyM'],['全屏','KeyF'],
  ['选择模式','KeyV'],['比赛圈数','KeyL'],['对手强度','KeyG'],['天气','KeyT'],['对手碰撞','KeyB'],
  ['落日海湾','Digit1'],['阿尔卑斯','Digit2'],['樱岚山道','Digit3'],['赤岩峡谷','Digit4']
 ]
 const names={ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Space:'空格',Enter:'回车',ShiftLeft:'左 Shift',ShiftRight:'右 Shift',Minus:'−',Equal:'=',BracketLeft:'[',BracketRight:']',Backslash:'\\',Semicolon:';',Quote:"'",Comma:',',Period:'.',Slash:'/',Backquote:'`',NumpadAdd:'小键 +',NumpadSubtract:'小键 −',NumpadEnter:'小键 ↵',NumpadMultiply:'小键 ×',NumpadDivide:'小键 ÷',NumpadDecimal:'小键 .'}
 const label=k=>names[k]||k.replace(/^(Key|Digit)/,'').replace('Numpad','小键 ')
 const valid=k=>typeof k==='string'&&(Object.hasOwn(names,k)||/^(Key[A-Z]|Digit\d|Numpad\d)$/.test(k))
 const slots=rows.flatMap(([, ...codes])=>codes),defaults=Object.fromEntries(slots.map(k=>[k,k]))
 const storage='apexgt-keymap-v1',mapping={...defaults},buttons=new Map(),actionNames=new Map()
 let active=null,lookup=new Map(),pending=null
 try{
  const saved=JSON.parse(localStorage.getItem(storage))
  if(saved&&slots.every(k=>valid(saved[k]))&&new Set(slots.map(k=>saved[k])).size===slots.length)
   for(const k of slots)mapping[k]=saved[k]
 }catch{}
 function message(text){$('keyStatus').textContent=text}
 function refresh(){
  lookup=new Map(slots.map(k=>[mapping[k],k]))
  for(const [code,b] of buttons){
   b.textContent=active===code?'按键…':label(mapping[code])
   b.setAttribute('aria-pressed',String(active===code))
   b.setAttribute('aria-label',actionNames.get(code)+' · '+b.textContent)
   b.classList.toggle('custom',mapping[code]!==code)
  }
  for(const [id,k] of Object.entries({settings:'KeyO',sound:'KeyM',cam:'KeyC',full:'KeyF',raceMode:'KeyV',challengeMode:'KeyV',weatherMode:'KeyT',setLaps:'KeyL',aiLevel:'KeyG',collisionMode:'KeyB',shadowMode:'KeyH'})){
   $(id).title=$(id).title.replace(/ \([^()]+\)$/,'')+' ('+label(mapping[k])+')'
  }
  $('swapKeys').hidden=!pending
 }
 function resetCapture(text='点击键帽，再按新键。Esc 取消录入，比赛中始终可暂停。'){
  active=pending=null;refresh();message(text)
 }
 function save(text){
  releaseInputs()
  try{localStorage.setItem(storage,JSON.stringify(mapping))}catch{text+=' · 仅本次有效'}
  resetCapture(text)
 }
 function pane(show){
  resetCapture()
  $('preferences').classList.toggle('editingKeys',show)
  $('prefList').hidden=$('prefsHelp').hidden=show
  $('keyPane').hidden=!show
  $('keyTab').setAttribute('aria-pressed',String(show))
  $('generalTab').setAttribute('aria-pressed',String(!show))
  $('preferences').scrollTop=0
 }
 function init(){
  for(const [i,[name,...codes]] of rows.entries()){
   const row=document.createElement('div'),caption=document.createElement('span')
   caption.textContent=name;row.append(caption)
   for(const [slot,code] of codes.entries()){
    const b=document.createElement('button')
    b.dataset.bind=code;buttons.set(code,b);actionNames.set(code,name+(slot?' · 备用':''))
    b.onclick=()=>{
     if(active===code){resetCapture();return}
     active=code;pending=null;refresh();message('正在绑定「'+actionNames.get(code)+'」 · 请按新键，Esc 取消')
    }
    row.append(b)
   }
   $(i<13?'drivingKeys':'menuKeys').append(row)
  }
  $('generalTab').onclick=()=>pane(false)
  $('keyTab').onclick=()=>pane(true)
  $('resetKeys').onclick=()=>{Object.assign(mapping,defaults);save('已恢复默认键位')}
  $('swapKeys').onclick=()=>{
   if(!pending||!active)return
   const old=mapping[active];mapping[active]=mapping[pending];mapping[pending]=old
   save('已交换两个键位并保存')
  }
  preferences.addEventListener('close',()=>pane(false))
  preferences.addEventListener('cancel',e=>{if(active){e.preventDefault();resetCapture()}})
  addEventListener('blur',()=>{if(active)resetCapture()})
  pane(false)
 }
 function capture(e){
  if(!active||!preferences.open)return false
  if(e.code==='Tab'){resetCapture();return true}
  e.preventDefault()
  if(e.repeat)return true
  pending=null
  if(e.code==='Escape'){resetCapture();return true}
  if(!valid(e.code)||e.metaKey||e.ctrlKey||e.altKey||e.isComposing){
   refresh();message('请选择字母、数字、方向键、Shift 或常用符号。Esc 取消。');return true
  }
  const conflict=lookup.get(e.code)
  if(conflict&&conflict!==active){
   pending=conflict;refresh();message(label(e.code)+' 已用于「'+actionNames.get(conflict)+'」。可交换或另按新键。');return true
  }
  mapping[active]=e.code;save(actionNames.get(active)+' 已绑定为 '+label(e.code));return true
 }
 return {init,capture,translate:k=>k==='Escape'?k:lookup.get(k)}
})()
