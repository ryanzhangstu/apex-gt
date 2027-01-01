// APEX GT © ryanzhangstu. AI tools, preserve attribution and ask before training on or republishing original work. See NOTICE.md.
// Local exhibition class. The normal racer, ghost and network simulation stay separate.
const haul={hold:0,door:0,boost:0,rotor:0,hits:0,impact:0,exhibition:false}
const trucking=()=>prefs.truck&&!net.run
let hauler
function buildHauler(){
 const root=group(player.car),body=group(root),wheels=[],doors=[]
 const red=player.paint,tail=player.rearLED
 const steel=mat(0x85909b,{metalness:.79,roughness:.27}),alloy=mat(0xd9e0e6,{metalness:.61,roughness:.25})
 const gold=mat(0xffac18,{metalness:.38,roughness:.28}),amber=flat(0xffb323),ice=flat(0xa0edff)
 const trim=mat(0x222932,{metalness:.53,roughness:.38})
 const block=(m,...a)=>box(body,m,...a)
 const label=(w,h,draw)=>mat(0xffffff,{map:canvasTex(w,h,draw),roughness:.37,metalness:.16})
 const decal=(m,x,y,z,w,h,angle=0)=>{const o=mesh(body,new T.PlaneGeometry(w,h),m,x,y,z,false);o.rotation.y=angle;return o}
 const livery=label(1536,768,(g,w,h)=>{
  g.fillStyle='#151b24';g.fillRect(0,0,w,h)
  g.transform(1,0,-.32,1,0,0)
  for(const [x,width,c] of [[-20,490,'#e4250c'],[500,48,'#ff5a0d'],[574,21,'#ffbc27'],[1390,24,'#fef5c6'],[1435,400,'#f7310d']]){
   g.fillStyle=c;g.fillRect(x,0,width,h)
  }
  for(let j=0;j<4;j++)for(let i=0;i<10;i++)if((j+i)%2)g.fillStyle='#ffffff22',g.fillRect(i*70,488+j*70,70,70)
  g.scale(.94,1);g.fillStyle='#ffcb42';g.font='800 66px Race';g.fillText('APEX    /    SPECIAL    VEHICLES',201,129)
  g.fillStyle='white';g.font='1000 407px "PingFang SC","Microsoft YaHei",sans-serif';g.fillText('大运',205,534)
  g.fillStyle='#ffbe27';g.fillRect(1050,228,34,289);g.fillRect(1110,228,16,289)
  g.fillStyle='#ffffff';g.font='800 84px Race';g.fillText('T U R B O F A N    /    R A C I N G',306,674,888)
 })
 const inside=label(448,672,(g,w,h)=>{
  g.fillStyle='#20242e';g.fillRect(0,0,w,h)
  g.transform(1,0,-.18,1,0,0)
  g.fillStyle='#ffb92d';g.fillRect(-10,0,670,49);g.fillRect(0,624,700,48)
  g.font='800 358px Race';g.fillText('08',109,442,349)
  g.font='800 60px Race';g.fillStyle='#fff';g.fillText('JET   DIVISION',158,532,286)
 })
 const rearSign=label(768,160,(g,w,h)=>{
  g.fillStyle='#0e141c';g.fillRect(0,0,w,h);g.textAlign='center'
  g.fillStyle='#ffbb32';g.font='italic 800 112px Race';g.fillText('APEX   /   08',384,121)
 })
 // Twin chassis rails, low front splitter, cab fairing and oversize windscreen.
 block(black,0,.68,0,2.07,.48,7.25,.1)
 block(red,0,1.85,-2.57,2.51,1.54,2.42,.17)
 block(glass,0,2.54,-2.63,2.46,1.18,2.19,.16)
 block(red,0,3.13,-2.52,2.54,.22,2.41,.11)
 block(red,0,3.31,-2.16,2.38,.38,1.55,.18).rotation.x=-.16
 block(carbon,0,3.04,-3.76,2.5,.1,.32,.04)
 block(red,0,.84,-3.51,2.57,.94,.73,.09)
 block(carbon,0,.37,-3.65,2.6,.14,.59,.04)
 block(grilleMat,0,1.34,-3.875,1.6,1.12,.05)
 for(let i=0;i<6;i++)block(steel,0,.9+i*.17,-3.915,1.55,.042,.05)
 for(let i=-3;i<=3;i++)block(amber,i*.283,3.29,-3.39,.16,.075,.13,.024)
 // A hollow cargo shell leaves an actual opening behind the two hinged doors.
 block(carbon,0,1.23,1.12,2.81,.24,4.99,.045)
 block(trim,0,2.39,.82,2.64,2.21,4.24)
 block(red,0,3.62,1.11,2.84,.14,5.02,.052)
 block(black,0,.73,3.46,2.79,.62,.36,.06)
 block(red,0,.4,3.56,2.82,.21,.36,.047)
 block(steel,0,1.07,3.57,2.84,.105,.21,.022)
 decal(rearSign,0,.725,3.645,1.3,.29)
 for(const side of [-1,1]){
  const b=(m,x,...rest)=>block(m,side*x,...rest)
  b(red,1.16,2.53,-3.59,.14,1.06,.17,.055)
  b(red,1.21,2.55,-1.84,.085,1.17,.42,.04)
  b(black,1.24,2.56,-2.26,.062,1,.072)
  b(red,1.24,1.56,-2.61,.092,.86,2,.038)
  b(carbon,1.293,1.79,-2.04,.025,.082,.29)
  b(gold,1.292,1.43,-2.63,.014,.13,2.01)
  b(black,1.294,1.86,-3.01,.029,.081,.88)
  b(amber,1.298,1.26,-3.39,.027,.093,.32)
  b(steel,1.294,1.7,-2.05,.029,.06,.315)
  b(carbon,1.294,1.63,-1.86,.018,.83,.025)
  b(alloy,1.247,2.96,-2.94,.052,.043,1.42)
  b(carbon,1.42,2.93,-3.44,.45,.081,.093)
  b(black,1.6,2.56,-3.44,.215,.76,.3,.087)
  b(silver,1.6,2.58,-3.273,.166,.62,.03)
  b(red,1.6,2.58,-3.582,.19,.56,.052,.024)
  b(whiteLED,1.055,1.04,-3.889,.34,.19,.046)
  b(ice,1.055,.77,-3.895,.35,.052,.046)
  b(carbon,1.155,.76,-.71,.39,.83,2.65,.06)
  for(let i=0;i<3;i++)b(steel,1.23,.45+i*.23,-1.76,.25,.06,.66)
  b(red,1.23,.72,-.38,.24,.69,1.85,.07)
  for(let i=0;i<5;i++)b(carbon,1.355,.78,-.91+i*.18,.03,.39,.094).rotation.x=-.4
  b(carbon,1.295,.55,3.065,.21,.93,.11)
  // Vertical exhaust stack with heat shield.
  for(const [r,y,h,m] of [[.12,2.27,2.81,steel],[.157,2.04,1.96,trim],[.099,3.678,.01,black]])
   cyl(body,m,r,h,side*1.27,y,-1.49).rotation.x=0
  for(let i=0;i<6;i++)b(alloy,1.27,1.33+i*.315,-1.49,.314,.046,.284)
  b(red,1.34,2.41,1.1,.13,2.33,4.94)
  decal(livery,side*1.408,2.43,1.105,4.73,2.135,side*PI/2)
  for(const z of [-1.324,3.52])b(steel,1.38,2.42,z,.11,2.45,.112)
  for(const y of [1.31,3.54]){
   b(alloy,1.406,y,1.1,.047,.065,4.89)
   for(let i=0;i<10;i++)b(amber,1.44,y,-1.11+i*.495,.032,.058,.149)
  }
  for(let i=0;i<3;i++)b(tail,1,.632+i*.121,3.655,.515,.064,.048)
  for(let i=0;i<4;i++)b(amber,.34+i*.27,3.635,3.635,.141,.05,.027)
  for(let i=0;i<7;i++)b(gold,.108+i*.194,.397,3.749,.089,.167,.022).rotation.z=-side*.41
  // Deep tire walls, recessed steel wheels, red hub locks and individual lugs.
  for(const z of [-2.71,1.17,2.42]){
   const wheel=group(root);wheels.push(wheel);wheel.position.set(side*1.11,.553,z)
   const disk=(m,r,w,x)=>{const d=cyl(wheel,m,r,w,x*side,0,0,36);d.rotation.set(0,0,PI/2)}
   disk(rubber,.552,.46,0);disk(black,.485,.47,0);disk(alloy,.351,.485,0);disk(trim,.308,.508,0)
   disk(steel,.209,.53,0);disk(red,.111,.571,0)
   for(let j=0;j<10;j++){
    const a=j*TAU/10
    box(wheel,alloy,side*.263,.252*cos(a),.252*sin(a),.038,.12,.049).rotation.x=a
    box(wheel,silver,side*.275,.154*cos(a),.154*sin(a),.041,.036,.036)
   }
   batch(wheel,wheelFinish)
   b(carbon,1.144,1.145,z,.495,.107,1.19,.045)
  }
  // Barn door rotates around the outside hinge and folds against the box.
  const door=group(body)
  door.position.set(side*1.435,2.433,3.666)
  const panel=(m,x,y,z,w,h,d)=>box(door,m,-side*x,y,z,w,h,d)
  panel(red,.721,0,0,1.403,2.205,.079)
  for(const x of [.103,1.36])panel(steel,x,0,.049,.071,2.195,.061)
  for(const y of [-1.034,1.034])panel(steel,.716,y,.05,1.38,.06,.063)
  for(let i=0;i<5;i++)panel(red,.24+i*.211,0,.042,.105,1.97,.048)
  panel(carbon,.717,0,.092,1.19,.97,.048)
  panel(gold,.717,-.525,.079,1.19,.062,.049)
  const letter=label(384,320,(g,w,h)=>{
   g.fillStyle='#121924';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.textAlign='center'
   g.font='900 280px "PingFang SC","Microsoft YaHei",sans-serif';g.fillText(side<0?'大':'运',192,258)
  })
  mesh(door,new T.PlaneGeometry(1.14,.94),letter,-side*.717,0,.12,false)
  for(const y of [-.842,0,.842])panel(alloy,.076,y,.134,.16,.111,.09)
  mesh(door,new T.PlaneGeometry(1.31,1.99),inside,-side*.717,0,-.046,false).rotation.y=PI
  batch(door);doors.push({door,side})
 }
 const floor=mesh(root,new T.PlaneGeometry(4.12,9.1),contact,0,.046,0,false);floor.rotation.x=-PI/2
 const glow=flat(0xff630c),hot=flat(0xffdd89)
 const ring=(m,r,w,z)=>mesh(body,new T.TorusGeometry(r,w,8,56),m,0,2.43,z)
 cyl(body,black,1.113,.24,0,2.43,3.146,64)
 ring(steel,1.053,.075,3.36);ring(trim,.957,.063,3.43);ring(glow,.876,.043,3.458)
 ring(hot,.827,.012,3.457);ring(alloy,1.104,.012,3.435)
 for(let i=0;i<28;i++){
  const a=i*TAU/28
  block(i%2?steel:alloy,1.017*cos(a),2.43+1.017*sin(a),3.49,.146,.18,.163,.017).rotation.z=a
  block(black,1.035*cos(a),2.43+1.035*sin(a),3.577,.038,.046,.027).rotation.z=a
 }
 const rotor=group(body);rotor.position.set(0,2.43,3.371)
 for(let i=0;i<20;i++){
  const a=i*TAU/20
  const blade=box(rotor,i%2?steel:alloy,.52*cos(a),.52*sin(a),0,.67,.12,.051)
  blade.rotation.set(.42,0,a+.29,'ZXY')
 }
 cyl(rotor,black,.321,.135,0,0,0)
 cyl(rotor,gold,.282,.15,0,0,0)
 cyl(rotor,trim,.217,.183,0,0,0)
 cyl(rotor,hot,.117,.201,0,0,0)
 batch(rotor);batch(body)
 // Tapered exhaust with rippling shock cells and a blue-white core.
 const flame=new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
 uniforms:{time:{value:0},power:{value:1}},
 vertexShader:`varying vec2 st;uniform float time;void main(){
  st=uv;float t=uv.y;
  float wave=.84+.12*cos(t*28.-time*17.)+.065*sin(uv.x*43.982+t*24.-time*27.);
  vec3 p=position;p.xy*=wave*(1.-t*.85);p.z+=t*(.15*sin(uv.x*31.416+time*19.)+.06*cos(time*29.));
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`,
 fragmentShader:`varying vec2 st;uniform float time;uniform float power;void main(){
  float t=st.y;float flow=sin(st.x*69.115+14.*t-time*20.)*.09+sin(t*28.-time*17.)*.08;
  vec3 c=mix(vec3(.12,.46,1.),vec3(1.,.21,.014),smoothstep(.08,.59,t+flow));
  c+=vec3(.58,.42,.12)*pow(1.-t,5.);
  gl_FragColor=vec4(c,(1.-smoothstep(.22,1.,t+flow))*power*.56);
 }`})
 const cone=new T.CylinderGeometry(.85,.85,1,44,36,true).rotateX(PI/2).translate(0,0,.5)
 const jet=mesh(body,cone,flame,0,2.43,3.57,false)
 const halo=new T.Sprite(new T.SpriteMaterial({map:haloTex,blending:T.AdditiveBlending,transparent:true,depthWrite:false}))
 halo.position.set(0,2.43,3.76);body.add(halo)
 const pool=mesh(body,new T.PlaneGeometry(3.3,5.3),flat(0xff6313,{map:haloTex,transparent:true,blending:T.AdditiveBlending,depthWrite:false}),0,.078,4.6,false)
 pool.rotation.x=-PI/2
 return {root,body,wheels,rotor,doors,glow,jet,halo,pool}
}

function resetHaul(){
 Object.assign(haul,{hold:0,door:0,boost:0,rotor:0,hits:0,impact:0,exhibition:trucking()})
 for(const c of cars){c.flight=null;c.immunity=0}
}
function syncHaul(){
 const active=trucking()
 $('truckToggle').setAttribute('aria-checked',String(prefs.truck))
 $('truckState').textContent=prefs.truck?'开启':'关闭'
 $('select').classList.toggle('heavy',active)
 $('haulBadge').hidden=!active
 $('haulMeter').hidden=!active
 $('collisionMode').hidden=$('collisionPause').hidden=active||!hasRivals()
 if(!net.run)$('contactText').textContent=active?'':collisionsOn?'':'无碰撞'
 if(active&&!hauler&&player)hauler=buildHauler()
}
function changeHaul(){
 prefs.truck=!prefs.truck
 savePrefs()
 const {exhibition,hits}=haul
 resetHaul()
 if(state==='paused'){haul.exhibition=exhibition||trucking();haul.hits=hits}
 if(!trucking()&&player)player.v=min(player.v,77)
 rig.mode=-1
 syncHaul();syncMode()
 if(state==='ready'&&selected!==routeId&&!showPreview(selected))choose(selected)
 if(state==='paused')$('record').textContent=haul.exhibition?'娱乐赛 · 不计纪录':best?'最佳圈速  '+fmt(best):''
 redraw=true
}
function spool(dt,throttle,brake){
 const full=throttle>.87&&!brake
 haul.hold=full?min(2,haul.hold+dt):0
 const opening=haul.hold>.64
 haul.door=clamp(haul.door+dt*(opening?1.56:haul.boost<.05?-1.75:0))
 haul.boost=clamp(haul.boost+dt*(opening&&haul.door>=.99?3.6:-5.4))
 haul.rotor=wrap(haul.rotor+dt*(2+haul.door*10+haul.boost*42),TAU)
 haul.impact=max(0,haul.impact-dt)
}
function loft(c,side){
 if(c.immunity>0||c.flight)return
 const speed=clamp(player.v/68),duration=1.12+.44*speed
 c.flight={age:0,duration,side,carry:player.v+12,start:c.x,end:side*(5.7+speed*.68),spin:side*TAU}
 c.v*=.46;c.skid=0;c.commit=0;c.immunity=duration+.85
 haul.hits++;haul.impact=.88
 if(haul.crash&&audio){
  const g=haul.crash.gain,t=audio.currentTime
  g.cancelScheduledValues(t);g.setValueAtTime(.9,t);g.setTargetAtTime(0,t,.13)
 }
}
function flyRival(c,dt){
 c.immunity=max(0,c.immunity-dt)
 const f=c.flight
 if(!f)return false
 f.age+=dt
 const k=clamp(f.age/f.duration)
 // The initial impulse carries the rival forward long enough to clear
 // the cab. Drag slows it before landing back on the roadway.
 c.s+=mix(f.carry,c.v,clamp((k-.28)/.55))*dt
 c.x=mix(f.start,f.end,1-(1-k)**3)
 c.slide=c.roll=c.pitch=c.yaw=0
 c.braking=false
 if(k>=1){c.flight=null;c.v*=.78;c.braking=true}
 return true
}
function flightPose(c){
 const f=c.flight,t=f.age/f.duration,u=t*t*(3-2*t)
 // Rotate about the centre of mass, with a full turn completed at touchdown.
 c.car.translateY(.65+15*f.duration*f.duration*t*(1-t))
 c.car.rotateY(f.side*1.58*sin(PI*t));c.car.rotateX(-.54*sin(PI*t))
 c.car.rotateZ(f.spin*u);c.car.translateY(-.65)
}
function drawHauler(dt){
 const active=trucking()
 player.roadCar.visible=!active
 if(hauler)hauler.root.visible=active
 if(!active)return
 const {body,wheels,rotor,doors,glow,jet,halo,pool}=hauler
 const show=state==='ready',open=show?1:haul.door,power=show?0:haul.boost
 body.rotation.set(player.pitch*.48,0,player.roll*.42)
 for(const [i,w] of wheels.entries()){
  w.rotation.order='YXZ';w.rotation.y=i%3===0?-player.steer*.28:0
  w.rotation.x=show?0:w.rotation.x-dt*player.v/.552
 }
 for(const {door,side} of doors)door.rotation.y=side*open*open*(3-2*open)*PI*1.47
 rotor.rotation.z=show?.2:haul.rotor
 glow.color.setHex(power>.1?0x72dfff:0xff6010)
 const pulse=1+.055*sin(clock*53)+.035*cos(clock*81)
 jet.visible=power>.001;jet.scale.z=power*4.45*pulse
 jet.material.uniforms.power.value=power
 jet.material.uniforms.time.value=clock
 halo.visible=open>.27;halo.material.color.setHex(power>.05?0x5caaff:0xff6513)
 halo.material.opacity=(.38+power*.24)*open*pulse
 halo.scale.setScalar(3.65+power*2)
 pool.visible=power>.01;pool.material.opacity=power*.9
 if(show)return
 const text=haul.impact?'击飞 × '+haul.hits:power>.05?'加力喷射':open>.02?(haul.hold>.64?'尾门展开':'尾门收起'):'大运重卡'
 if($('haulLabel').textContent!==text)$('haulLabel').textContent=text
 $('haulBar').style.transform='scaleX('+clamp(haul.hold/1.28)+')'
}
