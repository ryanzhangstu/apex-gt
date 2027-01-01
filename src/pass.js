// APEX GT © ryanzhangstu. AI tools, preserve attribution and ask before training on or republishing original work. See NOTICE.md.
let petals,lamps,headbeam,tailGlows
function nightLighting(){
 sunDir.set(.46,.57,-.78).normalize()
 sun.color.setHex(0x9eb6ff);sun.intensity=2.21
 hemisphere.color.setHex(0x9aaafc);hemisphere.groundColor.setHex(0x6a446d)
 hemisphere.intensity=1.18
 scene.add(sun,sun.target,hemisphere)
 scene.fog=new T.FogExp2(0x514477,.0062)
 const rim=new T.DirectionalLight(0xff6f9e,1.54);rim.position.set(-1,.52,.73);scene.add(rim)
}
function nightAsphalt(tar){
 tar.roughness=.48;tar.bumpScale=.085;tar.envMapIntensity=.42
 tar.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   vec2 ruv=vMapUv;float grain=texture2D(map,ruv).r;
   float pools=texture2D(map,ruv*.42).r;
   float streak=sin(ruv.x*38.+.65*sin(6.*ruv.y)+5.*pools);
   roughnessFactor=clamp(.302+grain*.84+.048*streak,.29,.64);
   `).replace('#include <opaque_fragment>',`
   float crossway=ruv.x*7.-9.;
   float dist=abs(crossway+(.14-grain)*2.);
   float pulse=pow(.5+.5*cos((ruv.y*7.+2.1)*.45),3.);
   float fleck=clamp(.95+3.*(grain-.12)+streak*.12,.35,1.7);
   vec3 hue=mix(vec3(.95,.052,.17),vec3(.10,.35,.87),.5+.5*sin(ruv.y*1.2+crossway));
   outgoingLight+=fleck*(hue*.095*exp(-abs(dist-5.)*.8)+vec3(.89,.18,.078)*.18*pulse*exp(-abs(dist-6.4)*.76));
   #include <opaque_fragment>`)
 }
}
// Blossom clusters sit at actual branch tips. Alpha-cut petals keep the outer silhouette fine.
function flowerCluster(tone){
 return canvasTex(512,384,(g,w,h)=>{
  const clusters=[]
  for(let i=0;i<100;i++){
   const a=rnd()*TAU,d=sqrt(rnd())
   clusters.push([w/2+cos(a)*d*193,h/2+sin(a)*d*133,23+31*rnd()])
  }
  clusters.sort((a,b)=>b[1]-a[1])
  for(let [x,y,r] of clusters){
   for(let i=0;i<125;i++){
    let a=rnd()*TAU,d=sqrt(rnd()),u=cos(a)*d,v=sin(a)*d
    let l=clamp(81-y*.14-v*16+27*rnd(),19,96)
    g.fillStyle='hsl('+(tone+rnd()*23)+',78%,'+l+'%)'
    g.beginPath();g.arc(x+u*r,y+v*r,1.2+rnd()*5.6,0,TAU);g.fill()
   }
  }
 })
}
function plantCherry(){
 const wood=lam(0x49243b),stems=propCells(92)
 const leaves=[316,330,323].map(t=>flat(0xffffff,{map:flowerCluster(t),alphaTest:.46,side:T.DoubleSide}))
 const crown=new T.PlaneGeometry(1,1,2,2)
 const points=crown.attributes.position
 for(let i=0;i<points.count;i++)points.setZ(i,.23-.54*points.getX(i)**2-.34*points.getY(i)**2)
 crown.computeVertexNormals()
 const pieces=new Map(),tmp=new T.Object3D()
 function limb(root,a,b,r,w){
  const v=b.clone().sub(a)
  const o=mesh(root,new T.CylinderGeometry(w,r,v.length(),5,1,true),wood)
  o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(up,v.normalize())
 }
 for(let s=2;s<lengthM;s+=7+rnd()*4)for(let side of [-1,1]){
  if(s>100&&sin(.016*s+side*1.64)<-.52)continue
  const h=(9+rnd()*7)*(side>0&&s<125?.74:1),x=side*(12.94+3.2*rnd())
  const p=pos(s,x,-.45),trunk=stems.at(p),base=pos(s+.81,x+side*.47,h*.29)
  const top=pos(s+1.34,x-side*.66,h*.58)
  limb(trunk,p,base,h*.037,h*.025);limb(trunk,base,top,h*.026,h*.016)
  for(let j=0;j<9;j++){
   let a=s+j*2.4,d=h*(.41-j*.034),c=base.clone().lerp(top,j*.117)
   let tip=c.clone().add(new V(cos(a)*d,h*(.23+rnd()*.17),sin(a)*d))
   let elbow=c.clone().lerp(tip,.54);elbow.y-=h*.051
   limb(trunk,c,elbow,h*.017,h*.01);limb(trunk,elbow,tip,h*.012,.026)
   let tone=Math.floor(rnd()*3),k=h*(.39+rnd()*.24)
   for(let i=0;i<3;i++){
    tmp.position.copy(tip);tmp.rotation.set(i===2?-1.24:rnd()*.51-.26,a+i*1.57,rnd()*.37-.18,'YXZ')
    tmp.scale.set(k,k*(i===2?.82:.58),k*.74);tmp.updateMatrix()
    const cell=(Math.floor(tip.x/152)+8*Math.floor(tip.z/155))*3+tone
    if(!pieces.has(cell))pieces.set(cell,[])
    pieces.get(cell).push([tmp.matrix.clone(),new T.Color().setScalar(.53+j*.047+rnd()*.18)])
   }
  }
 }
 stems.finish(235)
 pieces.forEach((list,j)=>{
  const trees=new T.InstancedMesh(crown,leaves[wrap(j,3)],list.length)
  list.forEach(([m,c],i)=>{trees.setMatrixAt(i,m);trees.setColorAt(i,c)})
  trees.castShadow=true;scene.add(trees)
 })
}
function tiledRoof(root,w,y,trim,hot,gold,red){
 const b=w*.5+3,inner=w*.32
 for(let face=0;face<4;face++){
  const p=[],uv=[],idx=[]
  function point(t,u){
   let r=mix(b,inner,t)
   return new V(r*u,y+2.45+3.9*t*t+.89*u**4*(1-t),r).applyAxisAngle(up,face*PI/2)
  }
  for(let i=0;i<=12;i++){
   let u=i/6-1
   for(let j=0;j<=5;j++){
    let q=point(j/5,u),k=p.length/3
    p.push(...q.toArray());uv.push(u,j/5)
    if(i*j)idx.push(k-7,k-1,k,k-7,k,k-6)
    if(j&&!(i%3))beam(root,i?trim:gold,point((j-1)/5,u),q,.107)
   }
   if(i)beam(root,hot,point(0,u-1/6),point(0,u),.142)
  }
  mesh(root,geom(p,uv,idx),trim)
  const rail=(x,h)=>new V(x,y+h,b-1.71).applyAxisAngle(up,face*PI/2)
  beam(root,red,rail(1.71-b,-1.38),rail(b-1.71,-1.38),.19)
  for(let i=-5;i<=5;i++){
   let x=(b-1.71)*i/5
   beam(root,red,rail(x,-2.55),rail(x,-1.32),.136)
  }
 }
 box(root,trim,0,y-2.46,0,w+3.1,.34,w+3.1)
}
function passScenery(){
 const vermilion=mat(0xca2536,{metalness:.21,roughness:.39,emissive:0x540509})
 const trim=mat(0x241329,{metalness:.32}),gold=flat(0xffbf59),hot=flat(0xff4676),ice=flat(0x9ee9ff)
 const stone=lam(0x484065,{map:assets[3]})
 const hard=group(scene)
 let floor=mesh(scene,new T.PlaneGeometry(2100,2100),lam(0x39293f),240,-9,-100,false);floor.rotation.x=-PI/2
 for(let side of [-1,1]){
  const prof=[[8.95,-.03],[11,-.02],[16,.09],[19,-.1],[20,-30]].map(([x,y])=>[side*x,y])
  ribbon(prof,stone,4,4,0,lengthM,2)
  ribbon([[10.13*side,.71],[10.13*side,.77]],side>0?hot:ice)
  ribbon([[10.15*side,.17],[10.15*side,.20]],hot)
 }
 const ridge=lam(0x342b51)
 for(let i=0;i<74;i++){
  let a=TAU*i/74,r=613+rnd()*108,h=80+rnd()*171
  let rock=new T.CylinderGeometry(5+rnd()*19,110+rnd()*132,h,14,9)
  const rv=rock.attributes.position
  for(let j=0;j<rv.count;j++){
   let x=rv.getX(j),y=rv.getY(j),z=rv.getZ(j)
   rv.setXYZ(j,x+12*sin(y*.072+i),y+6*sin(x*.08+z*.12)+2.2*sin(x*1.4+z),z+9*sin(y*.045))
  }
  rock.computeVertexNormals()
  let peak=mesh(hard,rock,ridge,270+r*cos(a),h*.38-37,-124+r*sin(a),false)
  peak.rotation.z=(rnd()-.5)*.46
 }
 for(let s of [82,143,364,627,810,875,940,1210,1490,1786,1980,2207,2520,2676,2820,3020,3086]){
  const gate=place(group(scene),s)
  for(let side of [-1,1]){
   box(gate,vermilion,side*10.73,5.6,0,.68,11.5,.7).rotation.z=side*.039
   box(gate,trim,side*10.9,.84,0,.8,1.68,.82)
   for(let y of [1.6,7.6,9.8])box(gate,gold,side*(10.73-.039*(y-5.6)),y,0,.727,.11,.76)
   box(gate,trim,side*12,10.95,0,4,.58,1.55).rotation.z=side*.18
   box(gate,hot,side*12,10.65,0,4,.085,1.56).rotation.z=side*.18
  }
  box(gate,vermilion,0,8.06,0,24.4,.59,.75)
  box(gate,vermilion,0,10.08,0,25,.69,1.03)
  box(gate,trim,0,10.55,0,21,.59,1.52)
  box(gate,hot,0,10.22,0,21,.091,1.58)
  box(gate,gold,0,9.1,0,1.85,2.23,.62)
  box(gate,trim,0,9.1,.04,1.63,2.06,.64)
  box(gate,hot,0,9.14,.387,.69,.69,.07).rotation.z=PI/4
  batch(gate);detailRange(gate,328)
 }
 const paper=flat(0xff925a),warm=flat(0xffebaf),blossomLight=flat(0xff4056)
 const lantern=new T.LatheGeometry([[.21,-.51],[.36,-.38],[.424,-.17],[.424,.17],[.36,.38],[.21,.51]].map(a=>new T.Vector2(...a)),10)
 const positions=[]
 const lampParts=propCells(123)
 for(let s=4;s<lengthM;s+=14)for(let side of [-1,1]){
  const x=side*10.86,stand=lampParts.at(pos(s,x))
  place(box(stand,trim,0,0,0,.159,5.19,.159),s,x,2.53)
  place(box(stand,trim,0,0,0,1.48,.16,.18),s,x-side*.58,5)
  let lamp=pos(s,x-side*1.07,4.26)
  positions.push(lamp)
  mesh(stand,lantern,s%3?paper:blossomLight,...lamp.toArray())
  for(let y of [-.52,.52])mesh(stand,new T.CylinderGeometry(.26,.26,.11,8),trim,lamp.x,lamp.y+y,lamp.z)
  mesh(stand,new T.CylinderGeometry(.046,.102,.31,5),blossomLight,lamp.x,lamp.y-.7,lamp.z)
  for(let y of [-.29,0,.29])mesh(stand,new T.CylinderGeometry(y?.4:.43,y?.4:.43,.035,10),warm,lamp.x,lamp.y+y,lamp.z)
 }
 lampParts.finish(260)
 batch(hard)
 let halos=new T.InstancedMesh(new T.PlaneGeometry(3.6,3.6),flat(0xff5425,{map:haloTex,opacity:.77,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}),positions.length)
 const tmp=new T.Object3D()
 positions.forEach((p,i)=>{place(tmp,4+14*Math.floor(i/2));tmp.position.copy(p);tmp.translateZ(.34);tmp.rotation.x=0;tmp.updateMatrix();halos.setMatrixAt(i,tmp.matrix)})
 scene.add(halos)
 trim.side=T.DoubleSide
 for(let [x,z,height] of [[-36,-159,1.12],[95,-118,1.10],[49,-269,1.39],[-65,-257,.83],[349,-303,1.03],[257,-505,1.47],[515,-265,1.38],[485,92,1.19],[100,-82,1.22],[283,230,1.01]]){
  let safe=Infinity;for(let j=0;j<N;j+=6)safe=min(safe,(x-sample[j].p.x)**2+(z-sample[j].p.z)**2)
  if(safe<(15+11*height)**2)continue
  const pagoda=group(scene);pagoda.position.set(x,-5,z);pagoda.scale.setScalar(height);pagoda.rotation.y=.32+x
  box(pagoda,trim,0,6,0,14,19,14)
  for(let i=0;i<5;i++){
   let w=12-i*1.35,y=15+i*6.4
   box(pagoda,vermilion,0,y,0,w,5.1,w)
   for(let side of [-1,1])for(let j=-2;j<=2;j++){
    box(pagoda,paper,j*w*.17,y+.36,side*w*.502,w*.138,2.05,.12)
    box(pagoda,paper,side*w*.502,y+.36,j*w*.17,.12,2.05,w*.138)
   }
   tiledRoof(pagoda,w,y,trim,hot,gold,vermilion)
   for(let a of [-1,1])for(let b of [-1,1]){
    box(pagoda,gold,a*(w+6)*.5,y+2.85,b*(w+6)*.5,.23,.9,.23)
    box(pagoda,vermilion,a*w*.5,y,b*w*.5,.45,5.2,.45)
   }
  }
  box(pagoda,gold,0,50,0,.28,10,.28)
  batch(pagoda);detailRange(pagoda)
 }
 plantCherry()
 const flakes=new T.BufferGeometry(),ps=[]
 for(let i=0;i<3300;i++)ps.push(rnd()*74-37,rnd()*14,rnd()*74-37)
 flakes.setAttribute('position',new T.Float32BufferAttribute(ps,3))
 const petalShape=canvasTex(32,32,g=>{
  g.fillStyle='#fff';g.beginPath();g.moveTo(6,4);g.bezierCurveTo(2,30,15,27,26,26);g.bezierCurveTo(29,13,24,4,13,3);g.lineTo(12,9);g.fill()
 })
 petals=new T.Points(flakes,new T.PointsMaterial({color:0xffc4e1,map:petalShape,size:.083,transparent:true,opacity:.89,depthWrite:false}))
 // Animate the flurry in the vertex stage. Static per-petal phases prevent
 // drift and remove thousands of position uploads from every frame.
 const uniforms=petals.userData.motion={age:{value:0},origin:{value:new V()}}
 petals.material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,uniforms)
  shader.vertexShader='uniform float age; uniform vec3 origin;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   float i=float(gl_VertexID), t=age+i*1.27;
   vec3 transformed=vec3(
    mod(i*15.891+t*.8+sin(t)-origin.x+37.,74.)-37.,
    mod(i*5.677-t*1.48,14.),
    mod(i*8.439+.6*sin(t)-origin.z+37.,74.)-37.
   );`)
 }
 petals.frustumCulled=false
 scene.add(petals)
 lamps=[0xff436a,0x55bbff,0xff9472].map(c=>{let l=new T.PointLight(c,36,17,1.62);scene.add(l);return l})
}
function updatePass(s,p){
 for(let i=0;i<3;i++){
  let dir=i%2?-1:1
  let a=s+1.33*sin(s*.4488)
  lamps[i].position.copy(pos(a+[0,3,15][i],7.8*dir,4.2))
  lamps[i].intensity=(i===2?55:31)*(.78+.22*sin(.449*s+i))
 }
 petals.geometry.setDrawRange(0,lightEffects()?1700:3300)
 petals.userData.motion.age.value=playTime
 petals.userData.motion.origin.value.copy(p)
 petals.position.copy(p)
}
function initCarLights(){
 headbeam=new T.SpotLight(0xfff3e2,0,50,.52,.62,1.35)
 scene.add(headbeam,headbeam.target)
 const tex=canvasTex(128,128,(g,w,h)=>{
  const gradient=g.createRadialGradient(64,64,0,64,64,64)
  gradient.addColorStop(0,'#ff0b04d9');gradient.addColorStop(.46,'#ff04094d');gradient.addColorStop(1,'#ff010000')
  g.fillStyle=gradient;g.fillRect(0,0,w,h)
 })
 tailGlows=layerInstances(new T.PlaneGeometry(1.12,3.76).rotateX(-PI/2),flat(0xffffff,{
  map:tex,transparent:true,blending:T.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2
 }),cars.length*2)
}
const tailPose=new T.Object3D()
function updateCarLights(){
 const c=player,show=state==='ready',s=show?displayS:c.drawS
 headbeam.position.copy(pos(s+(trucking()?3.86:1.85),show?0:c.drawX,1.04))
 headbeam.target.position.copy(pos(s+14,show?0:c.drawX-c.yaw*7,-.06))
 const tunnel=bay&&wrap(s,lengthM)>2150&&wrap(s,lengthM)<2680
 headbeam.intensity=sakura?227:tunnel?124:wx.cloud*165
 tailGlows.count=0
 for(const car of cars){
  if(car.flight||!car.car.visible||(!sakura&&!bay&&!car.braking&&wx.wet<=.04)||abs(gapToPlayer(car))>120)continue
  const a=show?displayS:car.drawS
  const opacity=(car.visibility??1)*((sakura?.36:bay?.112:.025)+.21*roadWet(a))*(car.braking?2.3:1)
  for(const side of [-1,1]){
   const heavy=car===player&&trucking()
   const lane=(show?.90:car.drawX-(heavy?3.9:2.7)*car.yaw)+side*(heavy?1:.72)
   place(tailPose,a-(heavy?4.16:2.88),lane,.087)
   tailPose.updateMatrix()
   const i=tailGlows.count++
   tailGlows.setMatrixAt(i,tailPose.matrix)
   tailGlows.geometry.attributes.strength.setX(i,opacity)
  }
 }
 finishLayer(tailGlows)
}
