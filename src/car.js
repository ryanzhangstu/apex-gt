// APEX GT © ryanzhangstu. AI tools, preserve attribution and ask before training on or republishing original work. See NOTICE.md.
const carbon=mat(0x10131a,{metalness:.44,roughness:.32}),glass=mat(0x0a161e,{metalness:.57,roughness:.1,envMapIntensity:1.25})
const whiteLED=flat(0xfffadc),night=flat(0x080a0f),rimMat=mat(0x565961,{metalness:.8,roughness:.29})
const contact=flat(0xffffff,{map:canvasTex(128,256,(g,w,h)=>{
 for(let i=0;i<22;i++){
  g.fillStyle='rgba(3,1,6,.134)';g.beginPath();g.roundRect(5+i,8+i*1.5,w-10-2*i,h-16-3*i,22);g.fill()
 }
}),transparent:true,depthWrite:false})
const grilleMat=mat(0xb3b4bb,{map:canvasTex(512,128,(g,w,h)=>{
 g.fillStyle='#07090b';g.fillRect(0,0,w,h);g.strokeStyle='#36373b';g.lineWidth=1.9
 for(let i=0;i<36;i++)for(let j=-1;j<10;j++){
  g.beginPath();for(let q=0;q<=6;q++)g.lineTo(i*15+10*cos(q*PI/3),j*17.32+(i%2)*8.66+10*sin(q*PI/3));g.stroke()
 }
})})
const backLogo=flat(0xffffff,{map:canvasTex(512,128,(g,w,h)=>{
 g.fillStyle='#12151a';g.fillRect(0,0,w,h);g.fillStyle='white';g.font='italic 800 107px Race';g.textAlign='center';g.fillText('APEX',208,100);g.fillStyle='#d1ff36';g.fillText('GT',379,100)
 // A subtle factory serial along the lower edge of the rear badge.
 g.fillStyle='#1a1e23'
 Array.from('f892b29e50f170132a61cf1a',(n,i)=>{
  for(let bit=0;bit<4;bit++)if(parseInt(n,16)&(1<<bit))g.fillRect(16+i*20+bit*5,119,3,3)
 })
})})
const haloTex=canvasTex(128,128,(g,w,h)=>{
 let light=g.createRadialGradient(64,64,0,64,64,64)
 light.addColorStop(0,'#fff');light.addColorStop(.23,'#fffa');light.addColorStop(.56,'#fff3');light.addColorStop(1,'#fff0')
 g.fillStyle=light;g.fillRect(0,0,w,h)
})
function tube(root,m,pts,r,n=16){
 return mesh(root,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>new V(...a))),n,r,7,false),m)
}
function skin(root,m,sections){
 const p=[],idx=[],uv=[],w=sections[0].length
 sections.forEach((arr,j)=>arr.forEach(([x,y,z],i)=>{
  p.push(x,y,z);uv.push(i/(w-1),1-j/(sections.length-1))
  let q=j*w+i
  if(i*j)idx.push(q-w-1,q-1,q-w,q-1,q,q-w)
 }))
 m.side=T.DoubleSide
 return mesh(root,geom(p,uv,idx),m)
}
function cyl(root,m,r,l,x,y,z,segments=28){
 const c=mesh(root,new T.CylinderGeometry(r,r,l,segments),m,x,y,z)
 c.rotation.x=PI/2;return c
}
// Rivals keep their own paint, lights and poses, but share the immutable geometry.
function cloneRival(source,color){
 const car=source.car.clone()
 const paint=source.paint.clone(),rearLED=source.rearLED.clone(),glow=source.glow.clone()
 paint.color.setHex(color)
 const finishes=new Map([[source.paint,paint],[source.rearLED,rearLED],[source.glow,glow]])
 car.traverse(o=>{if(finishes.has(o.material))o.material=finishes.get(o.material)})
 const counterpart=group=>car.children[source.car.children.indexOf(group)]
 return {car,body:counterpart(source.body),far:counterpart(source.far),
  wheels:source.wheels.map(counterpart),glow,rearLED,paint}
}
// A single indexed draw per wheel, keeping the individual spokes and rim colours.
const wheelFinish=mat(0xffffff,{vertexColors:true,metalness:.36,roughness:.46})
function distantCoupe(car,shell,cabin,paint,rearLED){
 // Use the same profile and light positions as the full car so transitions
 // don't change the apparent width or the driver's braking cue.
 const far=group(car)
 skin(far,paint,shell.filter((r,i)=>i%2===0).map(r=>r.filter((p,i)=>[0,2,4,6,11,16,18,20,22].includes(i))))
 skin(far,glass,cabin)
 box(far,paint,0,.55,2.046,2.01,.46,.23)
 box(far,paint,0,1.234,.06,1.09,.044,.7)
 box(far,carbon,0,.265,2.045,1.98,.26,.24)
 box(far,carbon,0,.614,2.139,1.98,.144,.054)
 box(far,carbon,0,1.15,1.889,2.176,.066,.326).rotation.x=-.104
 box(far,carbon,0,.324,-2.095,1.72,.31,.26)
 for(const side of [-1,1]){
  for(const z of [-1.452,1.405])cyl(far,carbon,.365,.32,side*(z<0?.92:.966),.36,z,10).rotation.set(0,0,PI/2)
  box(far,carbon,side*.581,.981,1.799,.05,.393,.16).rotation.x=.32
  box(far,carbon,side*1.087,1.166,1.859,.047,.19,.427)
  box(far,paint,side*1.046,.91,-.69,.244,.106,.155)
  box(far,rearLED,side*.572,.63,2.182,.817,.06,.044).rotation.z=side*.018
  box(far,rearLED,side*.77,.566,2.18,.51,.026,.032)
 }
 batch(far);far.visible=false
 for(const o of far.children)o.castShadow=false
 return far
}
const detailBox=box
function coupe(color,own){
 const car=group(scene),body=group(car)
 const box=own?detailBox:(parent,m,x,y,z,w,h,d,r)=>{
  if(!r||r<.018)return detailBox(parent,m,x,y,z,w,h,d)
  return mesh(parent,new RoundedBoxGeometry(w,h,d,1,r),m,x,y,z)
 }
 let paint=new T.MeshPhysicalMaterial({color,roughness:.16,metalness:.34,clearcoat:1,clearcoatRoughness:.07,envMapIntensity:.85})
 let rearLED=mat(0xf10704,{emissive:0xff1103,emissiveIntensity:1.65}),lit=flat(0xff6753)
 // z position, half width, belt line, shoulder height, centre height
 let rows=[
 [-2.32,.74,.28,.37,.42],[-2.25,.91,.34,.465,.46],[-2.09,1.005,.445,.56,.51],[-1.79,1.042,.54,.698,.566],[-1.45,1.048,.59,.768,.625],[-1.2,1.027,.61,.761,.663],[-.93,.996,.58,.719,.692],[-.54,.966,.57,.692,.71],[.03,.967,.58,.729,.716],[.41,1.001,.619,.826,.758],[.78,1.06,.674,.895,.796],[1.14,1.1,.68,.938,.819],[1.45,1.102,.675,.928,.832],[1.79,1.087,.651,.855,.814],[2.016,1.056,.62,.81,.793],[2.113,.985,.604,.772,.77],[2.133,.931,.59,.71,.705]]
 const shell=rows.map(([z,w,l,h,c])=>{
  let half=[[0,c,z],[.36*w,c-.005,z],[.58*w,c+.018,z],[.7*w,mix(c,h,.57),z],[.81*w,h-.009,z],[.875*w,h,z],[.946*w,h-.027,z],[.982*w,mix(l,h,.59),z],[w,l,z],[w*.992,l-.115,z],[w*.946,.213,z],[w*.91,.151,z]]
  return [...half.slice(1).reverse().map(([x,y,z])=>[-x,y,z]),...half]
 })
 skin(body,paint,shell)
 box(body,carbon,0,.161,0,1.89,.114,4.13,.047)
 box(body,black,0,.321,2.025,1.933,.415,.21,.095)
 box(body,paint,0,.558,2.054,1.973,.277,.167,.076)
 box(body,carbon,0,.612,2.118,1.994,.188,.087,.042)
 box(body,night,0,.625,2.16,1.908,.14,.018,.008)
 box(body,carbon,0,.207,2.058,2.051,.117,.348,.053)
 box(body,paint,0,.281,2.13,1.98,.066,.112,.031)
 box(body,grilleMat,0,.412,2.154,1.733,.183,.024)
 // greenhouse with crown, front screen and engine cover
 const cabin=[[-1.054,.825,.679,.711],[-.89,.795,.69,.824],[-.365,.686,.719,1.158],[-.238,.685,.728,1.215],[-.055,.686,.74,1.246],[.35,.686,.776,1.245],[.502,.711,.792,1.207],[.83,.757,.816,1.093],[1.39,.774,.864,.919],[1.63,.74,.837,.858]]
 function canopy([z,w,y,h]){
  let half=[[0,h,z],[w*.56,h-.009,z],[w*.787,h-.028,z],[w*.865,h-.056,z],[w*.922,mix(y,h,.66),z],[w,y,z],[w,.681,z]]
  return [...half.slice(1).reverse().map(([x,y,z])=>[-x,y,z]),...half]
 }
 skin(body,glass,cabin.map(canopy))
 skin(body,paint,cabin.slice(3,7).map(r=>canopy(r).slice(3,10).map(([x,y,z])=>[x,y+.016,z])))
 for(let i=0;i<7;i++){
  let z=.658+i*.133
  box(body,carbon,0,1.184-i*.042,z,1.06+i*.015,.031,.122,.012).rotation.x=.23
 }
 for(let sign of [-1,1]){
  const b=(m,x,y,z,w,h,d,r=0)=>box(body,m,sign*x,y,z,w,h,d,r)
  const pipe=(m,points,r)=>tube(body,m,points.map(([x,y,z])=>[x*sign,y,z]),r)
  pipe(paint,[[.779,.715,-.985],[.659,.94,-.64],[.589,1.19,-.245],[.588,1.227,.1],[.591,1.202,.478],[.651,1.075,.877],[.753,.87,1.52]],.035)
  pipe(paint,[[.876,.962,1.18],[.775,.996,.948],[.646,1.142,.61],[.603,1.185,.472]],.057)
  pipe(black,[[.68,.806,-.71],[.867,.832,-.672],[1.002,.9,-.69]],.023)
  b(paint,1.046,.91,-.69,.244,.106,.155,.049)
  b(glass,1.052,.906,-.614,.193,.074,.028,.012)
  b(carbon,.992,.186,.02,.114,.125,2.1,.048)
  b(black,.994,.434,.658,.088,.27,.42,.047).rotation.x=.18
  if(own){
   b(paint,.993,.222,-.03,.101,.064,1.96,.024)

   b(carbon,.978,.633,.18,.028,.042,.192,.01)
   for(let j=0;j<3;j++)b(black,1.025,.609-j*.06,-1.005,.022,.034,.18,.011)
   for(let z of [-1.452,1.405]){
    const x=z<0?1.055:1.104
    pipe(carbon,Array.from({length:17},(_,j)=>[x,.35+.38*sin(j*PI/16),z+.384*cos(j*PI/16)]),.025)
   }
  }
  b(carbon,.854,.307,-2.174,.26,.26,.148,.065)
  b(whiteLED,.797,.495,-2.147,.308,.052,.081,.019).rotation.y=-sign*.39
  b(paint,.92,.457,2.06,.181,.207,.175,.058)
  let pts=[[.162,.626,2.175],[.46,.626,2.175],[.762,.631,2.174],[.909,.648,2.168],[.989,.659,2.119],[1.045,.671,1.997],[1.067,.691,1.866]]
  pipe(rearLED,pts,.025)
  pipe(lit,pts.map(([x,y,z])=>[x,y,z+.019]),.009)
  pipe(rearLED,[[.52,.564,2.173],[.79,.57,2.173],[.933,.602,2.157],[.987,.651,2.12]],.012)
  for(let i=0;i<3;i++)b(black,.847,.839+i*.019,1.809-i*.09,.196,.013,.044,.005).rotation.x=.18
  b(carbon,.581,.981,1.799,.047,.393,.159,.014).rotation.x=.32
  b(silver,.583,.848,1.762,.071,.052,.259,.015)
  b(carbon,1.087,1.166,1.859,.047,.19,.427,.021).rotation.x=-.14
  b(paint,1.111,1.163,1.86,.008,.051,.359).rotation.x=-.14
  for(let i=0;i<2;i++){
   let x=sign*(.69+.175*i)
   cyl(body,rimMat,.084,.11,x,.343,2.159)
   cyl(body,night,.069,.115,x,.343,2.162)
  }
  for(let i=0;i<4;i++)b(carbon,.129+i*.154,.181,2.15,.032,.134,.245).rotation.x=.15
 }
 if(own){
  const cf=canvasTex(128,128,(g,w,h)=>{
   g.fillStyle='#15171b';g.fillRect(0,0,w,h)
   g.fillStyle='#262932'
   for(let i=-16;i<32;i++)for(let j=-2;j<18;j++)g.fillRect(i*8,j*8+4*(i%2),7,4)
  })
  cf.wrapS=cf.wrapT=T.RepeatWrapping;cf.repeat.set(7,1)
  const wing=mat(0xeeeeee,{map:cf,roughness:.38,metalness:.28})
  box(body,wing,0,1.177,1.889,2.13,.025,.306,.012).rotation.x=-.104
  
 }
 box(body,carbon,0,1.15,1.889,2.176,.066,.326,.03).rotation.x=-.104
 box(body,black,0,1.184,2.042,2.133,.042,.036,.013)
 box(body,paint,0,.785,2.064,1.914,.056,.122,.024)
 box(body,silver,0,.617,2.186,.083,.071,.021,.01).rotation.z=PI/4
 box(body,backLogo,0,.403,2.184,.527,.136,.018)
 box(body,black,0,.302,-2.253,1.658,.295,.118,.049)
 box(body,carbon,0,.154,-2.013,2.008,.083,.729,.04)
 batch(body)
 let wheels=[]
 for(let side of [-1,1])for(let front of [true,false]){
  let z=front?-1.452:1.405,w=front?.92:.966
  const wheel=group(car);wheel.rotation.order="YXZ";wheel.position.set(w*side,.357,z);wheels.push(wheel)
  let tire=cyl(wheel,rubber,.363,.344,0,0,0)
  tire.rotation.set(0,0,PI/2)
  for(let [m,r,x] of [[black,.316,.17],[silver,.294,.177],[night,.279,.18],[rimMat,.215,.186],[black,.083,.204],[silver,.049,.215]]){
   cyl(wheel,m,r,.013,x*side,0,0).rotation.set(0,0,PI/2)
  }
  if(own){
   const ring=mesh(wheel,new T.TorusGeometry(.269,.008,7,48),silver,.209*side)
   ring.rotation.y=PI/2
   for(let j=0;j<5;j++){
    let a=j*TAU/5
    cyl(wheel,silver,.012,.024,.214*side,.064*cos(a),.064*sin(a),8).rotation.set(0,0,PI/2)
   }
   box(car,mat(0xf34b10),side*(w+.183),.358,z+.166,.039,.224,.073,.019)
  }
  for(let i=0;i<10;i++){
   let a=i*PI/5
   box(wheel,rimMat,.2*side,.165*cos(a),.165*sin(a),.023,.235,.029).rotation.x=a+(i%2?.19:-.19)
  }
  if(own)batch(wheel);else batch(wheel,wheelFinish)
 }
 let shadow=mesh(car,new T.PlaneGeometry(3.23,5.94),contact,0,.032,0,false);shadow.rotation.x=-PI/2
 let glow=new T.SpriteMaterial({map:haloTex,color:0xff2004,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.56})
 for(let sign of [-1,1]){
  let flare=new T.Sprite(glow);flare.position.set(.665*sign,.626,2.236);flare.scale.set(1.01,.31,1);body.add(flare)
 }
 const far=own?null:distantCoupe(car,shell,cabin.map(canopy),paint,rearLED)
 return {car,body,far,wheels,glow,rearLED,paint}
}
const dust=[]
let trailTimer=0,skidCursor=0,dustCursor=0,smoke,marks
const stroke=new T.Object3D()
function initTrails(){
 const mist=canvasTex(96,96,(g,w,h)=>{
  for(let i=0;i<54;i++){
   let x=24+48*rnd(),y=24+48*rnd(),r=rnd()*16+6
   let grad=g.createRadialGradient(x,y,0,x,y,r)
   grad.addColorStop(0,'#fff6');grad.addColorStop(1,'#fff0')
   g.fillStyle=grad;g.fillRect(0,0,w,h)
  }
 })
 smoke=layerInstances(new T.PlaneGeometry(1,1),flat(0xffffff,{map:mist,transparent:true,depthWrite:false}),64)
 for(let i=0;i<64;i++)dust.push({life:0,position:new V(),color:new T.Color(),angle:0})
 const streak=flat(0x0a090a,{side:T.DoubleSide,transparent:true,opacity:.56,depthWrite:false})
 const geo=new T.PlaneGeometry(1,1);geo.rotateX(-PI/2)
 marks=new T.InstancedMesh(geo,streak,142)
 marks.instanceMatrix.setUsage(T.DynamicDrawUsage)
 marks.frustumCulled=false;marks.count=0;marks.visible=false
 marks.material.forceSinglePass=true
 scene.add(marks)
}
function resetTrails(){
 trailTimer=skidCursor=dustCursor=marks.count=smoke.count=0
 smoke.visible=marks.visible=false
 for(const part of dust)part.life=0
}
function showTrails(dt){
 // Orient plumes after the camera moves. The ring is drawn oldest first.
 smoke.count=0
 for(let j=0;j<dust.length;j++){
  const part=dust[(j+dustCursor)%dust.length]
  if(part.life<=0||(part.life-=dt)<=0)continue
  part.position.y+=dt*.72
  stroke.position.copy(part.position)
  stroke.scale.setScalar(2.05-1.82*part.life)
  stroke.quaternion.copy(camera.quaternion);stroke.rotateZ(part.angle);stroke.updateMatrix()
  const i=smoke.count++
  smoke.setMatrixAt(i,stroke.matrix);smoke.setColorAt(i,part.color)
  smoke.geometry.attributes.strength.setX(i,part.life*.55)
 }
 finishLayer(smoke)
}
function trailEffects(dt,p){
 trailTimer-=dt
 if(trailTimer>0)return
 trailTimer=.035
 for(const c of cars){
  const own=c===p,dirty=abs(c.x)>7.7
  if(c.flight||!c.car.visible||(!own&&abs(gapToPlayer(c))>58)||c.v<=7||roadWet(c.s)>.42||
    (own?c.skid<=.25&&!dirty&&abs(c.slide)<=12:c.skid<.44)){
   c.tracks=null;continue
  }
  if(!c.tracks)c.tracks=[]
  for(let i=0;i<2;i++){
   const w=own&&trucking()?hauler.wheels[i*3+2]:c.wheels[i*2+1],point=c.car.localToWorld(new V(w.position.x,.029,w.position.z))
   const part=dust[dustCursor];dustCursor=(dustCursor+1)%dust.length
   part.position.copy(point);part.life=own?.68:.24+.22*c.skid
   part.color.set(dirty?0xb59763:0xdfe4ea);part.angle=rnd()*TAU
   const last=c.tracks[i]
   if(last&&!dirty){
    const delta=point.clone().sub(last),len=delta.length()
    if(len<5&&len>.04){
     stroke.position.copy(point).lerp(last,.5)
     stroke.rotation.set(-Math.asin(clamp(delta.y/len,-1,1)),Math.atan2(delta.x,delta.z),0,'YXZ')
     stroke.scale.set(.265,1,len+.02)
     stroke.updateMatrix();marks.setMatrixAt(skidCursor,stroke.matrix)
     marks.count=min(marks.count+1,marks.instanceMatrix.count)
     skidCursor=(skidCursor+1)%marks.instanceMatrix.count
     marks.instanceMatrix.needsUpdate=true;marks.visible=true
    }
   }
   c.tracks[i]=point
  }
 }
}
