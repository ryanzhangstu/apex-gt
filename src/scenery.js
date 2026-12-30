// APEX GT © ryanzhangstu. AI tools, preserve attribution and ask before training on or republishing original work. See NOTICE.md.
let water,skylineWheel,reflector,streakLight
function cornerBoards(){
 const boards=[]
 for(let s=400;s<lengthM-40;s+=10){
  if(abs(bend(s))>.0087){boards.push(s-143);s+=262}
 }
 return boards
}
function beam(root,finish,a,b,width,depth=width){
 const axis=b.clone().sub(a),mid=a.clone().lerp(b,.5)
 let o=box(root,finish,...mid.toArray(),width,axis.length(),depth)
 o.quaternion.setFromUnitVectors(up,axis.normalize())
 return o
}
function coast(){
 const stone=lam(0x8894a3),line=flat(0xffce88),teal=flat(0x5bfaee),pearl=mat(0xb0b4c3,{metalness:.23,roughness:.48})
 const seaShader=new T.ShaderMaterial({
  uniforms:{time:{value:0},light:{value:sunDir},storm:{value:0},horizon:{value:scene.fog.color.clone()}},
  vertexShader:`varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`varying vec3 p;uniform float time,storm;uniform vec3 light,horizon;
  float hash(vec2 x){return fract(sin(dot(x,vec2(11.33,37.72)))*2386.87);}
  float noise(vec2 x){vec2 i=floor(x),u=fract(x);u=u*u*(3.-2.*u);
    return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.)),u.x),u.y);}
  void main(){
    vec3 v=normalize(cameraPosition-p);
    vec2 wh=p.xz*vec2(.24,1.32);
    float waves=noise(wh+vec2(time*.25,time*.6))*.6+noise(wh*1.8-vec2(time*.6,time*.29))*.4;
    vec3 n=normalize(vec3((noise(wh.yx*.76)-.5)*.13,1.,(waves-.5)*.33));
    vec3 r=reflect(-v,n);float h=clamp(dot(r,light),0.,1.);
    vec3 c=mix(vec3(.018,.071,.119),vec3(.53,.285,.28),pow(1.-v.y,5.));
    c=mix(c,vec3(.07,.113,.168),.81*storm);
    c+=(1.-storm)*vec3(1.,.48,.13)*(.65*pow(h,18.)+1.3*pow(h,320.)+3.*pow(h,1700.));
    c*=.63+waves*.75;
    gl_FragColor=vec4(mix(c,mix(vec3(.8,.48,.35),horizon,storm),smoothstep(240.-storm*180.,760.-storm*493.,length(p-cameraPosition))),1.);
    #include <colorspace_fragment>
  }`
 })
 water=mesh(scene,new T.PlaneGeometry(3350,3350),seaShader,590,-11,-240,false);water.rotation.x=-PI/2
 const bridge=group(scene),cord=mat(0x626a82,{metalness:.62}),amber=flat(0xff994c)
 for(let s of [147,342,537]){
  for(let side of [-1,1]){
   const a=pos(s,side*12,-14),b=pos(s,side*5.7,49)
   beam(bridge,pearl,a,b,2.25,3.32)
   beam(bridge,amber,a.clone().add(new V(.76*side,0,1.68)),b.clone().add(new V(.76*side,0,1.68)),.12,.15)
   for(let k=0;k<2;k++)box(bridge,dark,b.x,b.y-1.4*k,b.z,2.6,.57,3.59)
   box(bridge,amber,b.x,b.y+.37,b.z,.48,.72,.5)
   for(let dir of [-1,1])for(let i=1;i<=11;i++){
    const p=a.clone().lerp(b,.49+.041*i)
    const q=pos(s+dir*(9+7.88*i),side*10.99,.28)
    beam(bridge,cord,p,q,.114)
    beam(bridge,line,p,q,.032,.13)
   }
  }
  for(let y of [26,45])beam(bridge,pearl,pos(s,-(11-y*.106),y),pos(s,11-y*.106,y),1.8,2.55)
  for(let side of [-1,1])beam(bridge,pearl,pos(s,side*9.5,16),pos(s,side*3.3,26),1.12,2.1)
  box(bridge,stone,...pos(s,0,-2.2).toArray(),28,2.3,7.3)
 }
 for(let s=0;s<lengthM;s+=44){
  place(box(bridge,stone,0,0,0,5.1,32,3.3),s,0,-17)
  place(box(bridge,stone,0,0,0,16,1.8,4),s,0,-2.4)
 }
 batch(bridge)
 for(const [a,b] of [[642,1620],[2030,2930],[3510,4220],[4780,5580],[5810,5990]]){
  for(let sign of [-1,1]){
   ribbon([[10.9*sign,-.09],[36*sign,-.21],[36*sign,-14]],stone,1,1,a,b,4)
  }
 }
 for(let k=0;k<7;k++){
  const lamp=group(scene)
  for(let s=k*900;s<min((k+1)*900,lengthM);s+=31){
   if(s>=2170&&s<2670)continue
   for(let side of [-1,1]){
    const base=pos(s,side*10.86,0),tip=pos(s,side*10.86,7.25),arm=pos(s,side*8.86,8.09)
    beam(lamp,dark,base,tip,.13);beam(lamp,dark,tip,arm,.12)
    place(box(lamp,dark,0,0,0,1.82,.19,.52),s,side*8.1,8.09)
    place(box(lamp,line,0,0,0,1.69,.091,.49),s,side*8.1,7.97)
    if(s<642||s>5800)beam(lamp,line,pos(s,side*10.78,1.4),pos(s,side*10.78,3.9),.043)
   }
  }
  batch(lamp)
 }
 // Submerged expressway with luminous ceiling ribs.
 const tunnel=group(scene),tunnelWall=lam(0x42475b)
 ribbon([[-10.9,0],[-10.9,4.6],[-7.5,7.6],[7.5,7.6],[10.9,4.6],[10.9,0]],tunnelWall,1,1,2170,2670,2,null,true)
 for(let side of [-1,1]){
  for(let y of [1.12,4.17])ribbon([[10.73*side,y],[10.73*side,y+.14]],teal,1,1,2170,2670,2)
  for(let y of [1.6,2.7,3.8])ribbon([[10.78*side,y],[10.78*side,y+.038]],black,1,1,2170,2670,2)
  for(let s=2170;s<=2670;s+=10){
   beam(tunnel,dark,pos(s,10.67*side,0),pos(s,10.67*side,4.61),.17)
   beam(tunnel,teal,pos(s,10.67*side,4.61),pos(s,7.4*side,7.4),.18)
   place(box(tunnel,line,0,0,0,.42,.14,7),s,side*5.23,7.36)
   place(box(tunnel,stone,0,0,0,1.5,5,2.1),s,side*11.51,2.52)
  }
 }
 for(let s of [2170,2670]){
  place(box(tunnel,dark,0,0,0,26,2.26,4.4),s,0,8.8)
  place(box(tunnel,teal,0,0,0,24,.23,4.6),s,0,7.76)
 }
 batch(tunnel)
 const tubeLamp=new T.PointLight(0x75eaff,0,24,1.5);streakLight=tubeLamp;scene.add(tubeLamp)
 metropolis();palms();wheelAt(5030,-81)
}
function metropolis(){
 const finish=[],trim=[0x62758c,0x383348,0x63596b,0x4c4c66].map(c=>lam(c))
 for(let style=0;style<5;style++){
  let atlas=canvasTex(512,1024,(g,w,h)=>{
   g.fillStyle=['#293243','#313e56','#343e53','#303247','#2c2636'][style];g.fillRect(0,0,w,h)
   for(let y=0;y<h;y+=16){
    const lit=rnd()>.67
    for(let x=0;x<w;x+=16){
     const a=rnd()
     g.fillStyle= a>(lit?.57:.946)?['#ffb36b','#ffcd86','#ffebbe','#95d5ea'][Math.floor(4*rnd())]:['#46536a','#61637a','#444762','#717683'][Math.floor(rnd()*4)]
     g.fillRect(x+2,y+1,style%2?13:15,style===1?13:10)
    }
    if(style===2&&y%96===0){g.fillStyle='#989099';g.fillRect(0,y,512,6)}
    if(style===4&&y%304===0){g.fillStyle='#ffe498';g.fillRect(0,y,512,3)}
   }
   if(style%2)for(let x=0;x<512;x+=64){g.fillStyle='#24293b';g.fillRect(x,0,5,1024)}
  })
  finish.push(mat(0xb9b4b6,{map:atlas,metalness:.39,roughness:.25,emissiveMap:atlas,emissive:0xf4ac88,emissiveIntensity:.61}))
 }
 const buttress=lam(0x605866),lights=[0xff9052,0x95e8fa,0xffdbba].map(c=>flat(c))
 for(const [cx,cz,extent,n] of [[345,-368,191,53],[-223,-690,182,55],[409,-1124,230,66],[1250,-750,203,55],[1051,-248,123,23],[745,332,108,24],[330,595,243,48],[154,88,104,23],[1510,60,229,71]]){
  let block=group(scene),plotted=[]
  for(let j=0;j<n*6&&plotted.length<n;j++){
   let x=cx+(rnd()*2-1)*extent,z=cz+(rnd()*2-1)*extent,w=16+rnd()*25,d=18+rnd()*18
   if(plotted.some(o=>abs(x-o.x)<(w+o.w)*.52&&abs(z-o.z)<(d+o.d)*.52))continue
   let dis=Infinity
   for(let i=0;i<sample.length;i+=10)dis=min(dis,(x-sample[i].p.x)**2+(z-sample[i].p.z)**2)
   if(dis<(23+.64*max(w,d))**2)continue
   plotted.push({x,z,w,d})
   const h=(23+152*pow(rnd(),2.24))*clamp(sqrt(dis)*.006,.32,1.05)
   let brick=trim[Math.floor(rnd()*4)],neon=lights[Math.floor(rnd()*3)]
   const cladding=finish[Math.floor(rnd()*5)]
   const kind=plotted.length%5
   if(kind===0){
    for(let j=0;j<3;j++){
     let b=j?j*h/3:-14,t=(j+1)*h/3,r=1-j*.138
     box(block,cladding,x,(b+t)/2,z,w*r,t-b,d*r)
     box(block,neon,x,t-.21,z,w*r+.23,.38,d*r+.23)
    }
    w*=.73;d*=.73
   }else if(kind===1){
    let round=mesh(block,new T.CylinderGeometry(.5,.5,h+14,16),cladding,x,h/2-7,z)
    round.scale.set(w,1,d)
    for(let l=0;l<4;l++){
     let ring=mesh(block,new T.CylinderGeometry(.508,.508,.57,16),l===3?neon:brick,x,h*(.37+.21*l)-.42,z)
     ring.scale.set(w,1,d)
    }
    w*=.73;d*=.73
   }else{
    box(block,cladding,x,h/2-7,z,w,h+14,d)
    if(kind===3)for(let a of [-1,1])box(block,brick,x+a*w*.39,h*.5,z,1.24,h+6,d+1.3)
   }
   box(block,buttress,x,-8.7,z,w+12,7.8,d+12)
   box(block,brick,x,-4.5,z,w+14,.75,d+14)
   box(block,neon,x,-4.1,z,w+12,.15,d+12)
   box(block,brick,x,h+1,z,w+.5,2,d+.5)
   box(block,brick,x,h+3.2,z,w*.62,4.4,d*.57)
   if(rnd()>.55)box(block,neon,x,h-.5,z,w+.4,.46,d+.4)
   if(h>88){
    box(block,dark,x,h+9,z,.71,16,.71)
    box(block,lights[0],x,h+17,z,1.28,1.13,1.17)
    for(let side of [-1,1])box(block,neon,x+side*w/2,h/2+2,z+d/2,.32,h-3,.32)
   }
  }
  batch(block)
 }
}
function palms(){
 let frond=canvasTex(128,512,(g,w,h)=>{
  g.fillStyle='#284339';g.fillRect(63,0,3,h)
  for(let y=0;y<490;y+=3){
   const width=(.44+rnd()*.54)*sin(PI*pow(y/510,.77))*64
   for(let sign of [-1,1]){
    g.fillStyle=['#325d43','#446741','#1d3e31','#596935'][Math.floor(rnd()*4)]
    g.beginPath();g.moveTo(64,y);g.lineTo(64+width*sign,y+width*.85);g.lineTo(64,y+7);g.fill()
   }
  }
 })
 const fan=lam(0xe2cfaa,{map:frond,alphaTest:.4,side:T.DoubleSide}),trunk=lam(0x604034)
 const palmsByArea=propCells(220)
 for(let [a,b] of [[666,1590],[2045,2150],[2690,2910],[3560,4180],[4810,5560],[5840,5960]])for(let s=a;s<b;s+=16+rnd()*10){
  for(let sign of [-1,1]){
   const x=sign*(13.8+6*rnd()),h=6.6+8*rnd(),root=pos(s,x,-.47),p=pos(s,x+sign*(rnd()-.56)*3,h)
   const palm=palmsByArea.at(p)
   let log=mesh(palm,new T.CylinderGeometry(.19,.39,h+.75,7),trunk)
   log.position.copy(root).lerp(p,.5);log.quaternion.setFromUnitVectors(up,p.clone().sub(root).normalize())
   for(let i=0;i<13;i++){
    let angle=i*2.4+s,dx=cos(angle),dz=sin(angle),l=3.28+2.37*rnd(),sl=.78-i*.077
    let plane=new T.PlaneGeometry(1,1,1,5),arr=plane.attributes.position
    for(let k=0;k<arr.count;k++){
     let t=Math.floor(k/2)/5,v=k%2?-.86:.86
     arr.setXYZ(k,dx*l*t+dz*v,l*(sl*t*1.6-.86*t*t),dz*l*t-dx*v)
    }
    plane.computeVertexNormals();mesh(palm,plane,fan,...p.toArray())
   }
  }
 }
 palmsByArea.finish(485)
}
function wheelAt(s,x){
 const structure=place(group(scene),s,x),hub=group(structure)
 structure.rotation.x=0;structure.rotateY(.47)
 const pearl=flat(0xffe0a5),neon=flat(0xff706f)
 hub.position.y=40
 for(let z of [-2,2]){
  for(let r of [31,35])mesh(hub,new T.TorusGeometry(r,.24,6,96),pearl,0,0,z)
  for(let i=0;i<36;i++){
   let a=i*TAU/36,v=new V(35*cos(a),35*sin(a),z)
   beam(hub,silver,new V(0,0,z),v,.154)
   if(z>0){box(hub,neon,v.x,v.y,0,2.1,1.8,5);box(hub,dark,v.x,v.y,0,2.39,1.2,5.21)}
  }
  for(let j of [-1,1])beam(structure,white,new V(19*j,-17,z*3),new V(0,40,z),1.67)
 }
 batch(hub);skylineWheel=hub
}
function mountains(){
 // Alpine stations, snow fences, meadows and hot-air balloons.
 let stucco=lam(0xf2dfc5),timber=lam(0x5e3931),tile=lam(0x472b29),pane=mat(0x365470,{metalness:.4,roughness:.23})
 for(let s of [164,464,810,1081,1234,1556,1838,1904]){
  const village=group(scene)
  let side=s%2?-1:1
  for(let i=0;i<4;i++){
   let a=s+i*18,x=side*(21+rnd()*11),p=pos(a,x,hill(a,x)),h=5+rnd()*4
   box(village,timber,p.x+3.6,p.y+h+1.08,p.z-2.1,1.22,4.1,1.23)
   box(village,tile,p.x+3.6,p.y+h+3.18,p.z-2.1,1.59,.26,1.56)
   box(village,stucco,p.x,p.y-1,p.z,12,2*h-2,9)
   box(village,timber,p.x,p.y+h-.99,p.z,12.1,2,9.1)
   for(let sign of [-1,1]){
    box(village,tile,p.x+3.28*sign,p.y+h+.8,p.z,7.33,.41,11).rotation.z=-sign*.43
    for(let y of [h-2.02,h-1.11])box(village,timber,p.x,p.y+y,p.z+5.53*sign,11,.16,y===h-2.02?2.21:.19)
    for(let j=-6;j<=6;j++)box(village,timber,p.x+j*.9,p.y+h-1.59,p.z+6.37*sign,.12,1.09,.12)
    box(village,timber,p.x,p.y+h-1.05,p.z+6.37*sign,11.1,.14,.17)
    for(let j=-1;j<=1;j++)for(let y of [h-1.14,h-3.59])box(village,pane,p.x+sign*6.04,p.y+y,p.z+j*2.47,.13,1.4,1.23)
    for(let j=-2;j<3;j++)for(let y of [h-1.14,h-3.59])box(village,pane,p.x+j*2.4,p.y+y,p.z+4.56*sign,1.1,1.41,.21)
   }
  }
  batch(village);detailRange(village,375)
 }
 for(let [x,y,z,r,c] of [[64,42,-311,14,0xef3615],[119,55,-394,9,0xf0b124],[464,43,-142,11,0x345bc7],[216,37,218,10,0xff6b22]]){
  const bulb=group(scene);bulb.position.set(x,y,z)
  const bright=lam(c)
  for(let j=0;j<16;j++){
   let g=new T.SphereGeometry(r,3,20,j*PI/8,PI/8),v=g.attributes.position
   for(let k=0;k<v.count;k++){let u=v.getY(k)/r;v.setY(k,r*(u<0?u*1.54:u*1.05))}
   g.computeVertexNormals();mesh(bulb,g,j%2?bright:white)
  }
  for(let a of [-1,1])for(let b of [-1,1])beam(bulb,timber,new V(a,-r*1.73,b),new V(a*r*.31,-r*1.37,b*r*.31),.085)
  box(bulb,timber,0,-r*1.77,0,2.32,2.1,2.32)
  batch(bulb)
 }
}
function routeLighting(){
 if(canyon){
  sunDir.set(.74,.65,-.43).normalize()
  sun.color.set(0xffe6c4);sun.intensity=4.35
  hemisphere.color.set(0xc1d9ff);hemisphere.groundColor.set(0xffb18d);hemisphere.intensity=1.8
  scene.add(sun,sun.target,hemisphere)
  scene.fog=new T.FogExp2(0xf5c8a2,.00229)
  return
 }
 if(sakura){nightLighting();return}
 sunDir.set(...(bay?[.45,.172,-.88]:[.51,.39,-.86])).normalize()
 sun.color.set(bay?0xffb564:0xffe5bc);sun.intensity=bay?4.35:4.12
 hemisphere.color.set(bay?0xb3c4ff:0xc6dcff)
 hemisphere.groundColor.set(bay?0xb6715c:0xae9985)
 hemisphere.intensity=bay?1.34:1.8
 scene.add(sun,sun.target,hemisphere)
 scene.fog=new T.FogExp2(bay?0xfab08b:0xc0dafa,bay?.00252:.0034)
 const bounce=new T.DirectionalLight(bay?0xffae83:0xd3eeff,bay?.81:.61)
 bounce.position.set(-5,3,1);scene.add(bounce)
}
function updateLighting(s,p){
 sky.position.copy(camera.position)
 const axis=frame(s).f
 sun.target.position.copy(p).addScaledVector(axis,15)
 sun.position.copy(sun.target.position).addScaledVector(sunDir,78)
 for(const animate of animators)animate(playTime)
 if(sakura){updatePass(s,p);return}
 if(!bay)return
 water.material.uniforms.time.value=playTime
 skylineWheel.rotation.z=playTime*.048
 const at=wrap(s,lengthM)
 const fade=clamp(min((at-2140)/43,(2700-at)/43))
 streakLight.position.copy(p).addScaledVector(axis,3).addScaledVector(up,4.7)
 streakLight.intensity=fade*39

}
function captureFinish(){
 // Capture nearby geometry once, then reuse its filtered reflections for the paint and glass.
 const probe=new T.WebGLCubeRenderTarget(256,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 const cube=new T.CubeCamera(.28,1060,probe)
 cube.position.copy(pos(canyon?106:sakura?33:bay?100:0,0,1.6));sky.position.copy(cube.position)
 const shadows=renderer.shadowMap.enabled
 renderer.shadowMap.enabled=false
 cube.update(renderer,scene)
 renderer.shadowMap.enabled=shadows
 const pm=new T.PMREMGenerator(renderer)
 reflector=pm.fromCubemap(probe.texture);probe.dispose();pm.dispose()
 for(const c of cars){
  c.paint.envMap=reflector.texture;c.paint.envMapIntensity=sakura?1.84:bay?1.53:1.2
  c.paint.needsUpdate=true
 }
 glass.envMap=reflector.texture;glass.needsUpdate=true
}
