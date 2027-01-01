// APEX GT © ryanzhangstu. AI tools, preserve attribution and ask before training on or republishing original work. See NOTICE.md.
function racingLine(s,v){return lineAt(routes[routeId],s,v)}
function rivals(dt){
 const plans=routes[routeId].plans[raceLevel()]
 for(let i=1;i<cars.length;i++){
  const a=cars[i]
  if(trucking()&&flyRival(a,dt))continue
  const plan=plans[i-1],q=wrap(a.s*N/lengthM,N),idx=Math.floor(q)
  let limit=mix(plan.pace[idx],plan.pace[(idx+1)%N],q-idx)
  const traction=roadGrip(a.s)
  limit*=Math.sqrt(traction)
  const curve=bend(a.s+5)
  const line=racingLine(a.s,a.v)
  let ideal=mix((i%2?3.25:-3.25),line+sin(a.s*.011+i)*.57,clamp((a.s-60)/65))
  // Commit to a passing side, leaving room for a car that is alongside.
  let next=null,closest=36
  for(const b of cars){
   if(b===a||b.flight||b===player&&!interacting(a))continue
   const gap=wrap(b.s-a.s+lengthM/2,lengthM)-lengthM/2
   if(gap>0&&gap<closest&&abs(a.x-b.x)<3.45){next=b;closest=gap}
   if(abs(gap)<5.3&&abs(a.x-b.x)<2.62)ideal+=Math.sign(a.x-b.x)*1.65
  }
  a.commit=max(0,a.commit-dt)
  if(next&&closest<clamp(11+max(0,a.v-next.v)*1.2,11,30)){
   if(!a.commit){
    let side=next.x>3.5?-1:next.x< -3.5?1:a.x>next.x?1:-1
    if(cars.some(b=>b!==a&&b!==next&&(b!==player||interacting(a))&&abs(b.s-a.s)<10&&abs(b.x-next.x-side*2.75)<2.1))side=-side
    a.pass=side;a.commit=.65
   }
   a.goal=clamp(next.x+2.85*a.pass,-6.5,6.5)
   if(abs(a.x-next.x)<2.22&&closest<7.5)limit=min(limit,max(0,next.v+(closest-6)*1.9))
  }
  if(a.commit>0)ideal=a.goal
  // Trail brake into the apex. Under high corner load, carry a controlled slide
  // with outward momentum, then unwind it as grip returns on corner exit.
  const oldV=a.v,load=abs(curve)*oldV**2/(traction*plan.grip)
  const turn=clamp((abs(curve)-.012)*87)*clamp((load-.64)*3.3)
  const drift=turn*(.58+.42*plan.ability)*clamp((oldV-14)/13)*(a.commit?.36:1)
  a.skid=ease(a.skid,drift,drift>a.skid?8:4.6,dt)
  const direction=Math.sign(curve)
  const step=clamp((ideal-a.x)*(2.7+.48*plan.ability)-direction*a.skid*2.65,-8.45,8.45)
  a.slide=ease(a.slide,step,10.6-5.7*a.skid,dt)
  a.x=clamp(a.x+a.slide*dt,-6.6,6.6)
  const power=(plan.acc-oldV*.099)*(1-.24*a.skid)
  const change=clamp((limit-oldV)/dt,-plan.brake-1.6,power)*traction
  a.v=max(0,oldV+(change-.81*a.skid)*dt)
  // A brake light depends on actual deceleration, even at small physics steps.
  a.brake=ease(a.brake,clamp(-change/(plan.brake*traction)),change<0?26:9,dt)
  a.braking=a.brake>.095
  a.pitch=ease(a.pitch,clamp(change*.0015,-.035,.015),10,dt)
  a.s+=a.v*dt*clamp(1+curve*a.x*.78,.90,1.1)
  const yaw=-Math.atan2(a.slide,a.v+10)-direction*a.skid*(.21+.052*plan.ability)
  a.yaw=ease(a.yaw,yaw,12,dt)
  a.roll=ease(a.roll,clamp(curve*a.v*a.v*.00074,-.04,.04),10,dt)
 }
}
function drivePlayer(p,dt){
 const throttle=held('KeyW','ArrowUp')?1:pad.throttle,brake=held('KeyS','ArrowDown')?1:pad.brake,hand=held('Space')||pad.hand
 const steer=(+held('KeyD','ArrowRight')-held('KeyA','ArrowLeft'))||pad.steer
 if(net.run)net.record(steer,throttle,brake,hand)
 if(trucking())spool(dt,throttle,brake>.04||hand)
 if(stepCar(routes[routeId],p,dt,steer,throttle,brake,hand,wx.grip,trucking()?haul.boost:null))effect=.76
}
