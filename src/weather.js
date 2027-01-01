// APEX GT © ryanzhangstu. AI tools, preserve attribution and ask before training on or republishing original work. See NOTICE.md.
// Weather and collision preferences apply to every circuit. Lap data stays keyed by circuit.
const forecast=['动态天气','原景','小雨','雷雨','薄雾']
let weatherMode=0,collisionsOn=true,weatherFX,rainGain,thunderGain
const passing=new Set()
try{
 const value=Number(localStorage.getItem('apexgt-weather'))
 if(Number.isInteger(value)&&forecast[value])weatherMode=value
 collisionsOn=localStorage.getItem('apexgt-contact')!=='off'
}catch{}
const wx={cloud:0,rain:0,wet:0,fog:0,light:0,localRain:0,grip:1}
const wetRoad={value:0}
const icons={
 fair:'<circle cx="12" cy="12" r="4.5"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5M20 4l-1.5 1.5M4 20l1.5-1.5M20 20l-1.5-1.5"/>',
 moon:'<path d="M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z"/><path d="M17 3v6m-3-3h6"/>',
 cloud:'<path d="M6 17a4.4 4.4 0 0 1-.2-8.8 6.5 6.5 0 0 1 12.43 1.1A3.9 3.9 0 0 1 18 17Z"/>',
 rain:'<path d="M6 14a4 4 0 0 1-.3-8 6.4 6.4 0 0 1 12.2 1A3.5 3.5 0 0 1 18 14ZM7 17l-1 3m6-3-1.5 5m6.5-5-1 3"/>',
 storm:'<path d="M7 14H6a4 4 0 0 1-.3-8 6.4 6.4 0 0 1 12.2 1A3.5 3.5 0 0 1 18 14h-1M13 10l-4 6h5l-4 6"/>',
 mist:'<path d="M4 6h13M1 10h21M5 14h15M2 18h12"/>',
 auto:'<path d="M2 10a5 5 0 1 1 9-4m-6-4V1M2 4 1 3m8 16a4 4 0 0 1 0-8 5 5 0 0 1 9.6 1.3A3.4 3.4 0 1 1 19 19Z"/>'
}
function selectWeather(index){
 weatherMode=index
 $('timeIcon').innerHTML=icons[['auto',selected===2?'moon':'fair','rain','storm','mist'][index]]
 $('weather').textContent=forecast[index]+'  ·  '+['日落','午后','月夜','正午'][selected]
 $('weatherMode').setAttribute('aria-label','天气模式，当前'+forecast[index]+'，点击切换')
 if(selected===routeId){updateWeather(0);redraw=true}
}
function cycleWeather(){
 selectWeather((weatherMode+1)%forecast.length)
 if(selected!==routeId)queueWorld()
 try{localStorage.setItem('apexgt-weather',String(weatherMode))}catch{}
}
function syncContact(){
 const label=collisionsOn?'开启':'关闭'
 $('collisionState').textContent=label
 $('collisionPause').textContent='对手碰撞　'+label
 for(const id of ['collisionMode','collisionPause'])$(id).setAttribute('aria-pressed',String(collisionsOn))
 $('contactText').textContent=collisionsOn?'':'无碰撞'
}
function gapToPlayer(c){return wrap(c.s-player.s+lengthM/2,lengthM)-lengthM/2}
function interacting(c){return trucking()||(!net.run&&collisionsOn&&!passing.has(c))}
function toggleContact(){
 if(trucking())return
 collisionsOn=!collisionsOn
 passing.clear()
 // On resume, wait for overlapping cars to separate before rearming their collisions.
 if(collisionsOn&&state==='paused')for(const c of cars.slice(1)){
  if(abs(gapToPlayer(c))<4.8&&abs(c.x-player.x)<2.32)passing.add(c)
 }
 syncContact();redraw=true
 try{localStorage.setItem('apexgt-contact',collisionsOn?'on':'off')}catch{}
}
function covered(s){
 const at=wrap(s,lengthM)
 if(bay)return clamp(min(at-2170,2670-at)/8)
 if(canyon){
  for(const [d,w] of [[143,4],[224,3],[1110,4],[2980,4]]){
   const a=abs(at-d)
   if(a<w+2)return clamp((w+2-a)/3)
  }
 }
 return 0
}
function updateWeather(dt){advanceWeather(wx,dt,clock,weatherMode,routeId,player.s)}
function roadWet(s){return surfaceWet(wx,routeId,s)}
function roadGrip(s){return 1-.18*roadWet(s)}
function conditionsHUD(){
 const type=wx.rain>.77?'storm':wx.rain>.06?'rain':wx.fog>.53?'mist':wx.cloud>.47?'cloud':sakura?'moon':'fair'
 const phase={storm:'雷雨',rain:'小雨',mist:'薄雾',cloud:'多云',moon:'月夜',fair:bay?'落日':'晴朗'}[type]
 const w=roadWet(player.s)
 const label=(bay&&covered(player.s)>.9?'隧道':phase)+' · '+(w>.76?'积水':w>.14?'湿滑':'干燥')
 if($('conditionText').textContent!==label){
  $('conditionIcon').innerHTML=icons[type]
  $('conditionText').textContent=label
 }
}
function weatherRoad(tar){
 const base=tar.onBeforeCompile
 const cache=tar.customProgramCacheKey()
 tar.customProgramCacheKey=()=>cache+'-puddles'
 tar.onBeforeCompile=(shader,renderer)=>{
  base.call(tar,shader,renderer)
  shader.uniforms.wet=wetRoad
  shader.fragmentShader='uniform float wet;\n'+shader.fragmentShader.replace('#include <metalnessmap_fragment>',`
   vec2 path=vMapUv*vec2(1.8,.64);
   float ripple=texture2D(map,path*.64).r;
   float pool=smoothstep(.075,.235,ripple+.026*sin(19.*path.x+sin(4.*path.y)));
   float sheen=wet*(.44+.56*pool);
   roughnessFactor=mix(roughnessFactor,.105,sheen);
   diffuseColor.rgb*=1.-wet*.32;
   #include <metalnessmap_fragment>`).replace('#include <opaque_fragment>',`
   float grazing=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
   outgoingLight+=vec3(.115,.166,.23)*sheen*(.18+.82*grazing);
   #include <opaque_fragment>`)
 }
}
function weatherSky(){
 const m=sky.material
 Object.assign(m.uniforms,{overcast:{value:0},timeCloud:{value:0},hazeColor:{value:scene.fog.color},flare:{value:0}})
 m.fragmentShader=m.fragmentShader.replace('void main(){',`
  uniform float overcast,timeCloud,flare;
  uniform vec3 hazeColor;
  float hashSky(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  float noiseSky(vec2 p){
   vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   return mix(mix(hashSky(i),hashSky(i+vec2(1,0)),f.x),mix(hashSky(i+vec2(0,1)),hashSky(i+vec2(1,1)),f.x),f.y);
  }
  void main(){`).replace('gl_FragColor=vec4(c,1.);',`
  if(overcast>.001){
   vec2 q=v.xz*2.55/max(.08,v.y+.13)+vec2(timeCloud*.058,timeCloud*.022);
   float cloud=noiseSky(q)*.52+noiseSky(q*2.21)*.27+noiseSky(q*4.76)*.141+noiseSky(q*10.1)*.069;
   float edge=smoothstep(.045,.49,v.y);
   vec3 base=mix(hazeColor,hazeColor*(.15+cloud*cloud*1.38),edge);
   base+=vec3(.71,.83,1.)*flare*(.28+.57*cloud);
   float alpha=smoothstep(.08,.89,overcast+.78*(cloud-.5)*edge);
   c=mix(c,base,alpha*.985);
  }
  gl_FragColor=vec4(c,1.);`)
}
function buildWeather(){
 weatherSky()
 const drops=6500,coords=new Float32Array(drops*6),ends=new Float32Array(drops*2)
 for(let i=0;i<drops;i++){
  for(let k=0;k<3;k++)coords[6*i+k+3]=coords[6*i+k]=rnd()
  ends[i*2+1]=1
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.BufferAttribute(coords,3))
 geometry.setAttribute('tip',new T.BufferAttribute(ends,1))
 // Wrap rain about the moving eye in world space, preserving the direction of travel.
 const material=new T.ShaderMaterial({
  uniforms:{time:{value:0},amount:{value:0},velocity:{value:new V()}},
  vertexShader:`
   uniform float time,amount;uniform vec3 velocity;
   attribute float tip;varying float alpha;
   void main(){
    vec3 size=vec3(46.,18.,46.);
    vec3 speed=vec3(3.,-18.-position.x*6.,-2.);
    vec3 p=mod(position*size+speed*time+vec3(2.3*sin(time*.64),0.,0.)-cameraPosition+size*.5,size)-size*.5;
    float d=length(p);
    alpha=(.095+.25*position.y)*smoothstep(1.1,4.,d)*(1.-smoothstep(11.,24.,d))*(.48+amount*.52);
    vec3 tail=p+tip*(velocity-speed)*(.011+.014*position.z);
    gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*tail,1.);
   }`,
  fragmentShader:`varying float alpha;void main(){gl_FragColor=vec4(.76,.88,1.,alpha);}`,
  transparent:true,depthWrite:false
 })
 const rain=new T.LineSegments(geometry,material)
 rain.frustumCulled=false;rain.renderOrder=11;scene.add(rain)
 const mistTex=canvasTex(128,128,(g,w,h)=>{
  for(let i=0;i<115;i++){
   const a=rnd()*TAU,r=rnd()*46,x=64+cos(a)*r,y=64+sin(a)*r
   const grad=g.createRadialGradient(x,y,0,x,y,8+11*rnd())
   grad.addColorStop(0,'#ffffff52');grad.addColorStop(1,'#ffffff00')
   g.fillStyle=grad;g.fillRect(0,0,w,h)
  }
 })
 const foam=flat(0xc3e0fa,{map:mistTex,transparent:true,depthWrite:false})
 const spray=new T.InstancedMesh(new T.PlaneGeometry(1,1),foam,8*2*12)
 spray.frustumCulled=false;spray.renderOrder=5;scene.add(spray)
 weatherFX={rain,spray,drops,particle:new T.Object3D(),baseSun:sun.intensity,baseHemi:hemisphere.intensity,
  baseFog:scene.fog.color.clone(),density:scene.fog.density,env:scene.environmentIntensity,
  stormColor:new T.Color(sakura?0x524e79:bay?0x9a98aa:0x99afc1),
  wetColor:new T.Color(sakura?0x86a6fb:0xc4defa),sunColor:sun.color.clone(),
  tint:hemisphere.color.clone(),ground:hemisphere.groundColor.clone(),gray:new T.Color(0x8196ab)}
}
function wheelSpray(){
 const {spray,particle}=weatherFX
 spray.count=0
 if(wx.wet>.1&&state!=='ready'){
  camera.updateMatrixWorld()
  for(const c of cars){
   const wet=roadWet(c.s),scale=clamp((c.v-8)/44)*wet
   if(!c.car.visible||scale<.08||abs(gapToPlayer(c))>92)continue
   const a=frame(c.s)
   for(let side of [-1,1])for(let i=0;i<12;i++){
    const id=i*7.3+side*1.61+c.x
    const t=wrap(clock*(1.23+c.v*.012)+i/12,1)
    particle.position.copy(c.car.position)
     .addScaledVector(a.r,side*(.82+t*(.37+.22*sin(id)))+c.yaw*1.5)
     .addScaledVector(a.f,-1.85-t*(1+c.v*.079))
    particle.position.y+=.11+t*scale*(.62+.42*cos(id))
    particle.quaternion.copy(camera.quaternion);particle.rotateZ(id+t)
    particle.scale.setScalar((.46+1.98*t)*scale*(1-t**3))
    particle.updateMatrix();spray.setMatrixAt(spray.count++,particle.matrix)
   }
  }
 }
 spray.visible=spray.count>0;spray.instanceMatrix.needsUpdate=spray.visible
 spray.material.opacity=.21*wx.wet
}
function renderWeather(s){
 const w=weatherFX,{rain}=w
 const cloud=wx.cloud,r=wx.rain,wet=roadWet(s),light=wx.light*(prefs.camera==='steady'?.16:1)
 const tunnel=bay?clamp(min(wrap(s,lengthM)-2140,2700-wrap(s,lengthM))/43):0
 const cover=covered(s)
 wx.localRain=r*(1-cover)
 wetRoad.value=wet
 sun.intensity=w.baseSun*(1-.91*cloud)*(1-.98*tunnel)
 sun.color.copy(w.sunColor).lerp(w.wetColor,cloud)
 hemisphere.color.copy(w.tint).lerp(w.wetColor,cloud*.83)
 hemisphere.groundColor.copy(w.ground).lerp(w.gray,cloud*.77)
 hemisphere.intensity=(w.baseHemi-.74*tunnel)*(1+cloud*.28+light*.42)
 scene.environmentIntensity=(w.env-.68*tunnel)*(1-.19*cloud)
 scene.fog.density=w.density+(wx.fog*.008+r*.0028)*(1-.9*tunnel)
 scene.fog.color.copy(w.baseFog).lerp(w.stormColor,cloud).multiplyScalar(1+light*.39)
 const skyParams=sky.material.uniforms
 skyParams.overcast.value=cloud;skyParams.timeCloud.value=clock;skyParams.flare.value=light
 if(bay){
  water.material.uniforms.storm.value=cloud
  water.material.uniforms.horizon.value.copy(scene.fog.color)
 }
 for(const o of sky.children)o.material.opacity=1-clamp(cloud*1.3)
 const amount=wx.localRain
 rain.visible=amount>.008
 if(rain.visible){
  const u=rain.material.uniforms
  u.time.value=clock;u.amount.value=amount
  u.velocity.value.copy(frame(s).f).multiplyScalar(state==='ready'?0:player.v)
  rain.geometry.setDrawRange(0,2*Math.ceil(amount*w.drops*(lightEffects()?.62:1)))
 }
 wheelSpray()
}
