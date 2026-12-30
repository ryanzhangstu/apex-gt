// APEX GT © ryanzhangstu. AI tools, preserve attribution and ask before training on or republishing original work. See NOTICE.md.
// Driver aids only read the track. They never modify steering, grip or timing.
let guideArrows
const guideDot=new T.Object3D(),guideAim=new V()
const arrowColors=[0xbdff38,0xffce35,0xff452e].map(c=>new T.Color(c))
function buildGuide(rt){
 if(!rt.turns){
  // Find separate apexes, including both sides of a quick chicane. Use a
  // weighted sample so that a single knot cannot cause a flashing speed limit.
  const curves=sample.map((a,i)=>.52*a.curve+.24*(sample[wrap(i-5,N)].curve+sample[(i+5)%N].curve))
  const candidates=[]
  for(let i=0;i<N;i++){
   const k=curves[i],m=abs(k)
   if(m>.007&&m>abs(curves[wrap(i-1,N)])&&m>=abs(curves[(i+1)%N]))
    candidates.push({s:i*lengthM/N,k,v2:38/m})
  }
  const turns=[]
  for(const p of candidates.sort((a,b)=>a.v2-b.v2)){
   const crowded=turns.some(b=>{
    const d=abs(p.s-b.s)
    return min(d,lengthM-d)<(p.k*b.k>0?75:33)
   })
   if(!crowded)turns.push(p)
  }
  rt.turns=turns.sort((a,b)=>a.s-b.s)
  // Estimate the brake point moving back from the apex, with a margin
  // for releasing the throttle and building brake pressure.
  const pace=rt.safeSpeedSq=Float32Array.from(curves,k=>min(77**2,38/max(abs(k),.00001)))
  for(let j=N*2-1;j>=0;j--){
   const i=j%N
   pace[i]=min(pace[i],pace[(i+1)%N]+39*lengthM/N)
  }
  // Anchoring arrows to fixed points along the road avoids texture swimming.
  const steps=Math.ceil(lengthM/4.35)
  rt.line=Array.from({length:steps},(_,j)=>{
   const s=lengthM*j/steps
   const speed=sqrt(pace[Math.floor(j*N/steps)])
   const x=.25*racingLine(s-6,speed)+.5*racingLine(s,speed)+.25*racingLine(s+6,speed)
   return {s,p:pos(s,x,.074)}
  })
 }
 const shape=new T.Shape()
 shape.moveTo(-.85,-.75);shape.lineTo(0,.02);shape.lineTo(.85,-.75)
 shape.lineTo(.85,-.06);shape.lineTo(0,.79);shape.lineTo(-.85,-.06);shape.closePath()
 const geo=new T.ShapeGeometry(shape).rotateX(PI/2)
 const material=flat(0xffffff,{transparent:true,opacity:.77,side:T.DoubleSide,depthWrite:false,forceSinglePass:true,polygonOffset:true,polygonOffsetFactor:-1})
 guideArrows=new T.InstancedMesh(geo,material,30)
 guideArrows.instanceMatrix.setUsage(T.DynamicDrawUsage)
 guideArrows.frustumCulled=false;guideArrows.visible=false;guideArrows.renderOrder=2;scene.add(guideArrows)
}
function nextTurn(s,v){
 const turns=routes[routeId].turns
 if(!turns.length||v<8)return null
 const local=wrap(s,lengthM),turn=turns.find(t=>t.s>=local)||turns[0]
 const distance=wrap(turn.s-local,lengthM)
 const grip=roadGrip(turn.s),v2=turn.v2*grip
 if(distance>clamp(3.18*v,65,228))return null
 const overspeed=v*v-v2,brakeAt=overspeed/(39*grip)+v*.32
 const advice=overspeed>105&&brakeAt>=distance?2:overspeed>40&&brakeAt+v*.85>=distance?1:0
 return {turn,distance,advice,km:Math.round(sqrt(v2)*3.6/5)*5}
}
function guideColor(s,v){
 const i=Math.floor(wrap((s+v*.29)*N/lengthM,N))
 const limit=routes[routeId].safeSpeedSq[i]*roadGrip(s)
 return v*v>limit+125?2:v*v>limit-350&&limit<76**2?1:0
}
function updateGuide(){
 const p=player,panel=$('turnCue')
 const live=state==='running'||state==='count'||state==='paused'
 const on=prefs.guide!=='off'&&live
 const next=on&&state==='running'?nextTurn(p.s,p.v):null
 if(panel.hidden===!!next)panel.hidden=!next
 if(next){
  const {turn,distance,advice,km}=next,right=turn.k>0
  const length=max(5,Math.round(distance/5)*5)
  const code=[turn.s,length,advice,km].join('/')
  if(code!==panel.dataset.cue){
   panel.dataset.cue=code;panel.dataset.warn=advice
   $('turnShape').style.transform=right?'none':'scaleX(-1)'
   $('turnDirection').textContent=right?'右弯':'左弯'
   $('turnDistance').textContent=length+' M'
   $('turnAdvice').textContent=['建议','收油','刹车'][advice]
   $('turnSpeed').textContent=km
  }
 }
 guideArrows.visible=on&&prefs.guide==='line'
 if(!guideArrows.visible)return
 const line=routes[routeId].line,n=line.length,start=Math.floor(wrap(p.s,lengthM)*n/lengthM)
 let j=0
 for(let index=1;index<=30;index++){
  const i=(start+index)%n,{s,p:point}=line[i],d=wrap(s-p.s,lengthM)
  if(d<2.7||d>127)continue
  const scale=clamp((d-2.7)*.28)*clamp((127-d)*.04)
  const prev=line[wrap(i-1,n)].p,after=line[(i+1)%n].p
  guideDot.position.copy(point)
  guideDot.lookAt(guideAim.subVectors(after,prev).add(point))
  guideDot.scale.set(scale,1,scale);guideDot.updateMatrix()
  guideArrows.setMatrixAt(j,guideDot.matrix)
  guideArrows.setColorAt(j,arrowColors[guideColor(s,p.v)])
  j++
 }
 guideArrows.count=j;guideArrows.instanceMatrix.needsUpdate=true
 if(guideArrows.instanceColor)guideArrows.instanceColor.needsUpdate=true
}
