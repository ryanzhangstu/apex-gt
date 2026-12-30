// APEX GT © ryanzhangstu. AI tools, preserve attribution and ask before training on or republishing original work. See NOTICE.md.
function canyonScenery(rock){
 const sandstone=lam(0xffffff,{map:rock,side:T.DoubleSide})
 sandstone.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 rockXYZ;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n rockXYZ=(modelMatrix*vec4(position,1.)).xyz;')
  shader.fragmentShader='varying vec3 rockXYZ;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   float grit=texture2D(map,vMapUv).r;
   vec3 q=rockXYZ;
   float y=q.y+.56*sin(.082*q.x+.046*q.z)+.11*sin(.37*q.z+.13*q.x)+grit*.56;
   float beds=fract(y*.105);
   float cap=smoothstep(.71,.78,beds)*(1.-smoothstep(.91,.94,beds));
   float vein=smoothstep(.72,.96,sin(y*5.2+.4*sin(y*9.)));
   vec3 color=mix(vec3(.39,.083,.036),vec3(.72,.269,.094),.5+.5*sin(y*.39));
   color=mix(color,vec3(.9,.414,.193),cap*.63);
   color*=.88+.12*sin(y*1.86)+vein*.15+.06*sin(y*27.);
   diffuseColor.rgb=color*(.47+grit*4.6);
  `)
 }
 const soil=lam(0xffd3a9,{map:rock,vertexColors:true})
 const ground=mesh(scene,new T.PlaneGeometry(4000,4000),lam(0xb56842),400,-22,-200,false)
 ground.rotation.x=-PI/2
 for(let sign of [-1,1]){
  const levels=[8.91,10.8,13,17,22,32,44,50]
  ribbon(levels.map((d,i)=>[d*sign,(s,x)=>i===7?-77:i<2?-.018:(.26*sin(s*.41+x)+.37*cos(s*.18)+.58)*min(3,(d-10)*.115)-(d-11)*.085-max(d-20,0)*.5]),soil,7,8,0,lengthM,3,
   (s,x)=>{let k=(.82+rnd()*.44)*(abs(x)<11?.83:1);return [5*k,5*k,3.6*k]})
 }
 const outcrops=propCells(205)
 // Non-circular contours are shared between strata to give vertical erosion channels.
 function mesa(x,z,rx,rz,base,h,detail=17){
  const p=[],uv=[],idx=[],a0=rnd()*TAU,skew=rnd()*.16-.08
  const form=detail===21?0:Math.floor(a0*4/TAU)
  const rings=form===1?
   [[-80,1.13],[0,1.12],[h*.17,.82],[h*.19,.76],[h*.22,.82],[h*.25,.53],[h*.7,.36],[h*.93,.35],[h*.94,.4],[h,.34],[h*1.01,.01]]:
   form===2?[[-80,1.13],[0,1.12],[h*.11,1.06],[h*.37,.95],[h*.4,.8],[h*.82,.78],[h*.85,.86],[h*.98,.82],[h,.68],[h,.01]]:
   form===3?[[-80,1.1],[0,1.1],[h*.32,.9],[h*.38,.59],[h*.47,.56],[h*.59,.38],[h*.88,.22],[h*.96,.25],[h,.01]]:
   [[-80,1.14],[-3,1.13],[.15*h,1.03],[.29*h,.86],[.34*h,.77],[.38*h,.79],[.45*h,.75],[.79*h,.69],[.84*h,.61],[.87*h,.65],[.965*h,.64],[h,.55],[h*1.01,.01]]
  const edge=Array.from({length:detail},(_,i)=>.91+.158*rnd()+.107*sin(i*TAU/detail*4+a0))
  for(let j=0;j<rings.length;j++){
   const [y,r]=rings[j]
   for(let i=0;i<=detail;i++){
    let a=i*TAU/detail,rr=r*edge[i%detail]*(1+.035*cos(a*5+j)),u=Math.sign(cos(a))*pow(abs(cos(a)),.72),v=Math.sign(sin(a))*pow(abs(sin(a)),.72)
    let yy=base+y+min(2.3,h*.067)*(.6*sin(a*3+a0)+.25*sin(7*a+j*.53))+max(0,y)*(.08*skew*sin(a)+.04*cos(5*a+a0))
    p.push(x+rx*(rr*u+skew*j/12),yy,z+rz*rr*v)
    uv.push((rx+rz)*a*.056,yy*.14)
    let k=j*(detail+1)+i
    if(i*j)idx.push(k-detail-2,k-1,k,k-detail-2,k,k-detail-1)
   }
  }
  mesh(outcrops.at({x,z}),geom(p,uv,idx),sandstone)
 }
 const gap=(x,z)=>{
  let d=Infinity
  for(let i=0;i<N;i+=6){const v=sample[i].p;d=min(d,(x-v.x)**2+(z-v.z)**2)}
  return sqrt(d)
 }
 for(let i=0;i<310;i++){
  let x=rnd()*1710-350,z=rnd()*1630-1020,d=gap(x,z),r=min(104,(d-15)*.54)
  if(r<14||x>513&&x<1090&&z>-193&&z<350||abs(z+224)<47&&abs(x)<140)continue
  mesa(x,z,r,r*(.53+.47*rnd()),-6,28+r*(.18+rnd()*1.19),11)
 }
 for(let sign of [-1,1]){
  for(let s=10;s<lengthM;s+=12+23*rnd()){
   if(s<295||s>3170&&s<3960&&sign>0||s>lengthM-80||sin(s*.009+sign*2)<-.32)continue
   let p=pos(s,(26+rnd()*36)*sign),r=min(35,(gap(p.x,p.z)-12)*.58)
   if(r<6)continue
   mesa(p.x,p.z,r,r*(.5+.5*rnd()),p.y,7+r*(.6+rnd()*2))
  }
  for(let [s,r,h,x] of [[72,12,15,40],[124,14,31,37],[161,18,27,49],[222,27,48,97],[280,17,33,48],[332,31,66,78]]){
   let p=pos(s,sign*x)
   mesa(p.x,p.z,r,r,p.y,h*(sign<0?1.14:.78))
  }
 }
 // The span follows a sculpted, uneven intrados, with a separate mass on either side.
 for(let s of [143,1110,2980]){
  let root=place(group(scene),s);root.rotation.x=0
  let p=[],uv=[],idx=[]
  for(let i=0;i<=40;i++){
   let x=i-20,t=abs(x/20),bottom=14.8-5*t**2-13*t**6+sin(x*.67)*.46+.24*sin(x*1.98)
   let top=20+6*t**2+.92*sin(.46*x)+.28*sin(x*1.35)
   for(const [j,[z,u]] of [[-3,0],[2,0],[4,.11],[4.5,.44],[4,.62],[4.7,.72],[4.25,.89],[3,1],[-3,1],[-4.5,.81],[-4,.23],[-3,0]].entries()){
    let y=mix(bottom,top,u),k=p.length/3
    p.push(x,y+.23*sin(z+i*.68),z+.49*cos(.7*x+j*.38)+.21*sin(2.7*x+j))
    uv.push(x*.135,(y-z*.29)*.14)
    if(i*j)idx.push(k-13,k-12,k-1,k-1,k-12,k)
   }
  }
  mesh(root,geom(p,uv,idx),sandstone)
  for(let side of [-1,1]){
   let q=pos(s,23*side)
   mesa(q.x,q.z,9.25,10.5,q.y,side<0?33:27,21)
  }
 }
 outcrops.finish()
 desertFlora()
 railway()
 windFarm()
}
function desertFlora(){
 const props=propCells(),sage=lam(0x517143),shade=lam(0x275039),stone=[lam(0xac512d),lam(0xe28c54),lam(0x793620)]
 const pebble=new T.DodecahedronGeometry(1),leaf=lam(0xae933d,{side:T.DoubleSide})
 const p=[],uv=[]
 for(let i=0;i<18;i++){
  let a=i*2.4,r=.35+rnd()*.56,h=1.09-r*.84
  p.push(-.1*sin(a),0,.1*cos(a),.1*sin(a),0,-.1*cos(a),r*cos(a),h,r*sin(a));uv.push(0,0,1,0,.5,1)
 }
 const agave=geom(p,uv)
 for(let side of [-1,1])for(let s=0;s<lengthM;s+=2+rnd()*4){
  let q=pos(s,side*(11.7+rnd()*7),-.21),root=props.at(q),k=.38+rnd()**3*1.34
  if(rnd()<.44){
   mesh(root,agave,leaf,...q.toArray()).scale.setScalar(k*1.7)
  }else{
   let o=mesh(root,pebble,stone[Math.floor(3*rnd())],...q.toArray());o.scale.set(k,k*.67,k*.81);o.rotation.set(rnd(),rnd(),rnd())
  }
  if(rnd()>.113)continue
  let h=2.7+4.7*rnd(),r=h*.052
  mesh(root,new T.CylinderGeometry(r*.75,r,h,9),sage,q.x,q.y+h/2,q.z)
  mesh(root,pebble,sage,q.x,q.y+h,q.z).scale.setScalar(r*.8)
  for(let a of [-1,1]){
   let dx=cos(s)*a,dz=sin(s)*a,y=h*(.28+rnd()*.28),b=r*3.1
   let path=new T.CatmullRomCurve3([[0,0],[.76,.18],[1,.65],[1,1.18+rnd()*1.21]].map(([t,v])=>new V(dx*t*b,y+v*b,dz*t*b)))
   mesh(root,new T.TubeGeometry(path,6,r*.65,6),a<0?shade:sage,...q.toArray())
   mesh(root,pebble,sage,...q.clone().add(path.getPoint(1)).toArray()).scale.setScalar(r*.67)
  }
 }
 props.finish(350,lam(0xffffff,{vertexColors:true,side:T.DoubleSide}))
}
function railway(){
 const root=place(group(scene),224),iron=lam(0x502b25),rail=lam(0x853924),sand=lam(0xdca477)
 root.rotation.x=0
 for(let z of [-2.55,2.55]){
  for(let y of [9,13])box(root,iron,0,y,z,190,.58,.49)
  for(let i=-15;i<15;i++){
   const x=i*6
   beam(root,rail,new V(x,9,z),new V(x+6,13,z),.36)
   beam(root,rail,new V(x+6,9,z),new V(x,13,z),.36)
   box(root,iron,x,11,z,.4,4,.41)
   if(i%6===3||i%6===-3){
    box(root,sand,x,1,z,3,16,2)
    box(root,rail,x,7.9,z,4,1.5,3)
   }
  }
 }
 for(const side of [-1,1]){
  const x=side*76
  box(root,iron,x,17.1,0,.62,7.9,7.8)
  for(const sign of [-1,1])box(root,sand,x,17.1,4*sign,2,8.5,1.28)
  box(root,sand,x,21.46,0,2.6,1.62,10.6)
 }
 box(root,iron,0,13.3,0,195,.42,6.2)
 for(let z of [-1,1])box(root,silver,0,13.61,z,195,.24,.23)
 batch(root)
 const wagons=[],yellow=lam(0xffaa0b),light=flat(0xffffde),glass=mat(0x1d3640)
 const crates=[0xa13016,0x187b89,0xe6dab4,0x33506f,0xe27219].map(c=>lam(c))
 for(let i=0;i<12;i++){
  const train=group(root),x=0;wagons.push(train)
  box(train,dark,x,1,0,15,.7,3.6)
  for(let a of [-5.8,-4.3,4.3,5.8])mesh(train,new T.CylinderGeometry(.61,.61,3.3,10),rubber,x+a,.59,0).rotation.x=PI/2
  if(!i){
   box(train,yellow,0,2.56,0,14.4,2.61,3.43)
   box(train,yellow,3.8,4.4,0,4.2,1.8,3.41)
   box(train,glass,3.9,4.59,0,4.24,1.15,3.5)
   box(train,iron,3.8,5.29,0,4.86,.33,4)
   box(train,iron,-2,4,0,7.5,.55,2.7)
   box(train,iron,0,1.89,0,14.56,.61,3.55)
   for(let j=-5;j<0;j++)box(train,dark,j,3.17,0,.51,.86,3.5)
   box(train,light,7.25,3.25,0,.3,.47,2.38)
  }else{
   const steel=crates[i%crates.length]
   box(train,steel,x,3.14,0,14.48,3.62,3.31)
   for(let j=-11;j<=11;j++)box(train,steel,x+j*.59,3.13,0,.2,3.42,3.54)
   box(train,sand,x,4.95,0,14.5,.16,3.44)
  }
  batch(train)
 }
 const move=t=>{
  let head=wrap(t*14+109,376)-103
  wagons.forEach((o,i)=>{
   o.position.set(head-i*15,13.72,0)
   o.visible=abs(o.position.x)<94
  })
 }
 move(0);animators.push(move)
}

// The exposed return straight looks over a wind farm on the valley floor.
function windFarm(){
 const enamel=lam(0xfff8db),mark=lam(0xe84f24)
 const towers=group(scene),rotors=[]
 for(const [x,z] of [[521,52],[603,15],[670,-34],[738,-21],[800,31],[742,103],[665,142],[576,112]]){
  const h=52+12*rnd()
  mesh(towers,new T.CylinderGeometry(1.07,2.45,h+22,12),enamel,x,h*.5-11,z)
  for(let y of [6,10])mesh(towers,new T.CylinderGeometry(1.96,2,1.6,12),mark,x,y,z)
  const head=group(scene);head.position.set(x,h,z);head.rotation.y=-2.03
  box(head,enamel,0,0,-1.9,3.84,3.7,6.3,.66)
  const rotor=group(head);rotor.position.z=2.5
  mesh(rotor,new T.SphereGeometry(2.15,10,6),enamel)
  for(let j=0;j<3;j++){
   const v=new V(sin(j*TAU/3),cos(j*TAU/3),0)
   for(const [a,b,r,t,m] of [[1,6,1.39,.48,enamel],[6,22,.63,1.39,enamel],[22,24,.54,.63,mark],[24,26,.29,.54,enamel]]){
    const blade=mesh(rotor,new T.CylinderGeometry(r,t,b-a,6),m,...v.clone().multiplyScalar((a+b)/2).toArray())
    blade.rotation.z=-j*TAU/3;blade.scale.z=.36
   }
  }
  batch(rotor)
  rotors.push([rotor,rnd()*TAU,.6+.28*rnd()])
 }
 batch(towers)
 const spin=time=>{for(const [o,phase,speed] of rotors)o.rotation.z=phase+time*speed}
 spin(0);animators.push(spin)
}
