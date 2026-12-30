// APEX GT © ryanzhangstu. AI tools, preserve attribution and ask before training on or republishing original work. See NOTICE.md.
function geom(p,uv,idx,col){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 if(col)g.setAttribute('color',new T.Float32BufferAttribute(col,3))
 if(idx)g.setIndex(idx);g.computeVertexNormals();return g
}
function ribbon(profile,m,repeat=1,dx=1,start=0,end=lengthM,interval=2,colors=null,cast=false){
 let p=[],uv=[],idx=[],c=[],k=profile.length,n=Math.ceil((end-start)/interval)
 for(let j=0;j<=n;j++){
  let s=mix(start,end,j/n),a=frame(s)
  profile.forEach(([x,y],i)=>{
   if(typeof y==='function')y=y(s,x)
   let b=a.p.clone().addScaledVector(a.r,x)
   p.push(b.x,b.y+y,b.z);uv.push((x-profile[0][0])/dx,s/repeat)
   if(colors)c.push(...colors(s,x,i))
   if(i*j){let q=j*k+i;idx.push(q-k-1,q-k,q-1,q-k,q,q-1)}
  })
 }
 m.side=T.DoubleSide
 // Keep long road and barrier meshes in sections so invisible bends cost no draw work.
 if(n>420&&k>=5){
  for(let j=0;j<n;j+=106){
   const a=j*k,b=(min(n,j+106)+1)*k
   const tris=idx.slice(j*(k-1)*6,min(n,j+106)*(k-1)*6).map(t=>t-a)
   const g=geom(p.slice(3*a,3*b),uv.slice(2*a,2*b),tris,colors?c.slice(3*a,3*b):null)
   const road=mesh(scene,g,m,0,0,0,cast)
   if(k!==31&&k!==11){detailRange(road);continue}
   // Distant pavement and guardrails share the near mesh's edges at every
   // longitudinal sample, so curbs and adjacent sections stay watertight.
   const columns=k===31?[0,3,6,9,12,15,18,21,24,27,30]:[0,1,6,9,10]
   const start=tris.length
   for(let q=0;q<b-a-k;q+=k)for(let col=1;col<columns.length;col++){
    const l=q+columns[col-1],r=q+columns[col]
    tris.push(l,r,l+k,r,r+k,l+k)
   }
   g.setIndex(tris);g.setDrawRange(0,start)
   detailRange(road,Infinity,{start,count:tris.length-start,switchAt:k===31?115:88})
  }
  return
 }
 const g=geom(p,uv,idx,colors?c:null)
 if(n>420&&k<5&&start===0&&end===lengthM){
  g.setIndex(idx.concat(idx));g.setDrawRange(0,idx.length)
  stripes.push({g,n,width:6*(k-1)})
 }
 return mesh(scene,g,m,0,0,0,cast)
}
function track(road,grass,rock){
 const tar=mat(canyon?0x90909b:sakura?0x6a6785:bay?0x808a99:0x98a5b5,{map:road,vertexColors:true,roughness:bay?.65:.82,bumpMap:road,bumpScale:bay?.055:.033,envMapIntensity:bay?.54:.36})
 if(sakura)nightAsphalt(tar)
 else if(bay){
  tar.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    vec2 uvR=vMapUv;
    float patchy=(texture2D(map,uvR*.385).r-.1)*1.35+sin(uvR.x*8.+sin(uvR.y*1.8))*.05;
    roughnessFactor=clamp(.52+patchy,.38,.84);`)
  }
 }
 weatherRoad(tar)
 ribbon(Array.from({length:31},(_,i)=>[i*.6-9,0]),tar,7,7,0,lengthM,2,(s,x)=>{
  let d=abs(x-2*sin(s*.017)),v=.98-.22*Math.exp(-((d-.93)**2)*6)-.17*Math.exp(-((d-3.9)**2)*3)-.12*pow(abs(x)/9,4)+.037*rnd()
  return [v,v,v]
 })
 const curb=canvasTex(32,128,(g,w,h)=>{g.fillStyle='#efeee6';g.fillRect(0,0,w,h);g.fillStyle=canyon?'#eb591c':sakura?'#d32467':bay?'#146b92':'#e01e23';g.fillRect(0,0,w,h/2)})
 curb.wrapT=T.RepeatWrapping
 const paint=lam(0xf7f5e5),kerb=lam(0xffffff,{map:curb}),metal=mat(0x99a3af,{metalness:.47,roughness:.48}),ground=lam(0x87c65c,{map:grass,vertexColors:true})
 const walls=propCells(198)
 const wire=canvasTex(128,128,(g,w,h)=>{
  g.strokeStyle='#39414a';g.lineWidth=3.5
  for(let i=-8;i<=8;i++){g.beginPath();g.moveTo(i*32,0);g.lineTo(i*32+128,128);g.moveTo(i*32,0);g.lineTo(i*32-128,128);g.stroke()}
 })
 wire.wrapT=wire.wrapS=T.RepeatWrapping
 const chain=flat(0xffffff,{map:wire,transparent:true,opacity:.72,depthWrite:false,side:T.DoubleSide})
 for(let side of [-1,1]){
  const edge=(a,b,h,m)=>ribbon([[side*a,h],[side*b,h]].sort((a,b)=>a[0]-b[0]),m)
  edge(6.92,7.09,.014,paint)
  edge(7.95,8.95,.008,lam(canyon?0xa7441c:sakura?0x812e66:bay?0x254356:0x207966))
  ribbon([[7.12*side,.014],[7.8*side,.082],[7.97*side,.01]].sort((a,b)=>a[0]-b[0]),kerb,4,.85)
  if(!bay&&!sakura&&!canyon)ribbon([9,10,12,15,19,26,34,42].map((x,i)=>[x*side,(s,x)=>i?hill(s,x):-.016]).sort((a,b)=>a[0]-b[0]),ground,9,9,0,lengthM,2,(s,x)=>{let f=.74+rnd()*.35;return [f,f,f]})
  if(bay){
   ribbon([[side*8.9,-.01],[side*11.4,-.01],[side*11.4,-1.4],[side*8,-2.4],[0,-2.4]],lam(0x717d8d),1,1,0,lengthM,3)
   ribbon([[side*10.17,.89],[side*10.34,.89]],flat(0xffc27c),1)
  }
  let rail=[[10.32,0],[10.32,.22],[10.22,.31],[10.22,.39],[10.32,.46],[10.22,.53],[10.22,.61],[10.32,.68],[10.22,.77],[10.22,.84],[10.4,.89]].map(([x,y])=>[x*side,y])
  ribbon(rail,metal,2,1,0,lengthM,2,null,true)
  for(let s=0;s<lengthM;s+=4){
   place(box(walls.at(pos(s)),dark,0,0,0,.13,1,.14),s,side*10.43,.5)
   if(!bay&&!sakura&&!canyon&&(s<170||s>lengthM-78||s>800&&s<1010)){
    place(box(walls.at(pos(s)),dark,0,0,0,.085,3.2,.085),s,side*10.58,1.62)
   }
  }
  if(!bay&&!sakura&&!canyon)for(let [a,b] of [[-78,170],[800,1010]]){
   const fence=ribbon([[10.58*side,.85],[10.59*side,3.22]],chain,1,1,a,b)
   let u=fence.geometry.attributes.uv
   for(let i=0;i<u.count;i++)u.setX(i,(i%2)*2.4)
   for(let h of [1.01,3.2])ribbon([[10.58*side,h],[10.59*side,h+.045]],dark,1,1,a,b)
  }
 }
 walls.finish(270)
 if(!bay&&!sakura&&!canyon){
 let floor=mesh(scene,new T.PlaneGeometry(1600,1600),lam(0x638143),200,-5,0,false);floor.rotation.x=-PI/2
 let stone=lam(0xcccbd2,{map:rock,vertexColors:true})
 for(let [side,a,b] of [[-1,201,445],[-1,565,776],[1,914,1100],[-1,1280,1470],[1,1630,1800]]){
  let edge=[12,14,17,21,28,35].map((x,i)=>[x*side,(s)=>-1+[0,3,8,13,16,13][i]*pow(max(0,sin((s-a)/(b-a)*PI)),.65)*(.62+rnd()*.31+.17*sin(s*.14))])
  ribbon(edge.sort((a,b)=>a[0]-b[0]),stone,12,10,a,b,2.4,()=>{let v=.52+.51*rnd();return [v,v*1.18,v*1.48]},true)
 }
 }
 const check=canvasTex(256,256,g=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.fillStyle=(i+j)%2?'#131620':'#eeeeeb';g.fillRect(64*i,64*j,64,64)}})
 check.wrapS=check.wrapT=T.RepeatWrapping
 ribbon([[-6.9,.026],[6.9,.026]],lam(0xffffff,{map:check}),1.6,1.6,40,41.6,1.6)
 const markings=group(scene)
 for(let i=-6;i<8;i++){
  let x=i%2?3.25:-3.25,s=i*5.15
  place(box(markings,paint,0,0,0,3.02,.009,.125),s+2.5,x,.014)
  for(let sign of [-1,1])place(box(markings,paint,0,0,0,.12,.009,1.95),s+1.57,x+sign*1.45,.014)
 }
 batch(markings)
}
function hill(s,x){return .015+max(0,abs(x)-11)*(.13+.115*sin(.032*s+x*.04)+.075*sin(.083*s)+.09*cos(.14*s))*(s<161||s>lengthM-68?.13:1)}
function pineTexture(){
 return canvasTex(512,1024,(g,w,h)=>{
  g.fillStyle='#3b3024';g.beginPath();g.moveTo(249,1024);g.lineTo(256,0);g.lineTo(264,1024);g.fill()
  function twig(x,y,l,a,n){
   let ex=x+l*cos(a),ey=y+l*sin(a)
   g.lineWidth=n===3?4:n===2?2:1.5;g.beginPath();g.moveTo(x,y);g.lineTo(ex,ey);g.stroke()
   if(!n)return
   for(let j=0;j<7;j++){
    let t=(j+rnd())/7
    twig(mix(x,ex,t),mix(y,ey,t),l*(1-t*.72)*(.25+.16*rnd()),a+(j%2?-1:1)*(.28+rnd()*.76),n-1)
   }
  }
  for(let i=0;i<320;i++){
   let y=900-i*2.76,v=.19+rnd()*.43
   g.strokeStyle='rgb('+[106*v,146*v,103*v].join(',')+')'
   let a=.07+rnd()*.55-.35*(1-y/900)
   twig(256,y,12+(y/900)**.8*(64+rnd()*120),i%2?a:PI-a,3)
  }
 })
}
function forest(){
 let t=pineTexture(),trees=[],close=[]
 for(let i=0;i<2900;i++){
  let s=rnd()*lengthM,x=(rnd()<.5?-1:1)*(12.3+27*rnd())
  if(x<0&&(s<140||s>lengthM-70))continue
  if(x>0&&s<115&&rnd()<.81)continue
  let h=5+rnd()*12
  let p=pos(s,x,hill(s,x)-.65)
  ;(abs(x)<17.6?close:trees).push({p,h,w:h*(.38+.25*rnd()),a:rnd()*PI,c:new T.Color().setScalar(.64+rnd()*.93)})
 }
 // Fine needle sprays overlap the modeled branches without replacing the 3D crown.
 for(let item of close)trees.push({...item,w:item.w*1.14,h:item.h*.98})
 spruce(close)
 let geo=new T.PlaneGeometry(1,1).translate(0,.5,0)
 const leaves=lam(0xdbe8ca,{map:t,alphaTest:.4,side:T.DoubleSide})
 let tmp=new T.Object3D()
 for(let k=0;k<16;k++){
  let items=trees.filter(({p})=>clamp(Math.floor((p.x+50)/150),0,3)+4*clamp(Math.floor((p.z+400)/160),0,3)===k)
  if(!items.length)continue
  let pines=new T.InstancedMesh(geo,leaves,items.length*2)
  items.forEach(({p,w,h,a,c},i)=>{
   tmp.position.copy(p);tmp.scale.set(w,h,1)
   for(let j=0;j<2;j++){tmp.rotation.y=a+PI/2*j;tmp.updateMatrix();pines.setMatrixAt(i*2+j,tmp.matrix);pines.setColorAt(i*2+j,c)}
  })
  pines.castShadow=pines.receiveShadow=true;scene.add(pines)
 }
}
function signTex(label,bg,fg,small='',aspect=4){
 return canvasTex(256*aspect,256,(g,w,h)=>{
  g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=fg;g.textAlign='center'
  g.font='italic 800 '+(small?153:176)+'px Race'
  g.fillText(label,w/2,small?157:190,w*.86)
  if(small){g.font='600 49px Text';g.fillText(small,w/2,221,w*.88)}
 })
}
function signage(){
 const navy='#10171e',lime=canyon?'#ffae19':sakura?'#ff619d':'#d1ff3a',chalk='#fcfcf9'
 const signs=[['APEX   GT',navy,chalk],['VELOCITY',lime,navy],['//  APEX',navy,lime],[canyon?'REDROCK':sakura?'SAKURA':bay?'SUNSET BAY':'FALKENRIDGE',chalk,navy],['CORSA', '#db3026',chalk]].map(row=>(sakura?flat:lam)(0xffffff,{map:signTex(...row)}))
 const signGroup=group(scene),boards=[150,100,50].map(t=>flat(0xffffff,{map:signTex(String(t),chalk,navy,'',2)}))
 function panel(parent,m,w,h,x,y,z,angle=0){
  const o=mesh(parent,new T.PlaneGeometry(w,h),m,x,y,z,false);o.rotation.y=angle;return o
 }
 for(let side of [-1,1]){
  for(let s=-56;s<lengthM-60;s+=4){
   if(s>130&&s%316>64)continue
   let id=wrap(Math.floor((s+12)/20),5)
   let b=panel(signGroup,signs[id],3.98,.94,0,0,0)
   place(b,s,side*10.01,.51);b.rotateY(-side*PI/2)
  }
  for(let s of (sakura?[]:bay||canyon?cornerBoards():[78,333,614,868,1180,1470,1790])){
   for(let i=0;i<3;i++){
    let m=boards[i]
    place(panel(signGroup,m,1.65,.85,0,0,0),s+50*i,side*10.85,1.51)
    place(box(signGroup,black,0,0,0,.09,1.05,.09),s+50*i,side*10.85,.57)
   }
  }
 }
 const directionBoards=group(scene),arrow=sakura?flat(0xffca79):lam(0xeeff39)
 for(let s=10;s<lengthM;s+=bay?10:6){
  let k=bend(s)
  if(abs(k)<(bay||canyon?.0087:.014))continue
  const dir=-Math.sign(k)
  const o=place(group(scene),s,dir*10.42,1.56)
  o.rotateY(-dir*.45)
  box(o,black,0,0,0,1.28,1.04,.085)
  for(let j of [-1,1])box(o,arrow,0,j*.2,.05,.65,.23,.02).rotation.z=j*dir*.72
  box(o,dark,0,-.85,0,.08,1.1,.08)
  for(const part of [...o.children])directionBoards.attach(part)
  scene.remove(o)
 }
 batch(directionBoards)
 const gantry=place(group(scene),40.5)
 const banner=canvasTex(2048,256,(g,w,h)=>{
  g.fillStyle=navy;g.fillRect(0,0,w,h)
  for(let dir of [-1,1]){
   g.save();g.translate(dir<0?0:w,0);g.scale(dir<0?1:-1,1)
   g.transform(1,0,-.46,1,105,0)
   for(let i=0;i<6;i++){g.fillStyle=i<3?lime:'#344049';g.fillRect(i*77-100,0,53,256)}
   g.restore()
  }
  g.font='italic 800 211px Race';g.fillStyle=chalk;g.textAlign='center';g.fillText('APEX',868,200)
  g.fillStyle=lime;g.fillText('GT',1204,200)
 })
 box(gantry,dark,0,7.08,0,21.8,2.72,.98)
 panel(gantry,flat(0xffffff,{map:banner}),21.82,2.72,0,7.08,.504)
 box(gantry,black,0,5.32,0,4.12,.94,.34)
 for(let j=-2;j<=2;j++){
  let lamp=mesh(gantry,new T.CylinderGeometry(.3,.3,.13,24),flat(0x4c1210),j*.8,5.32,.23)
  lamp.rotation.x=PI/2;lights.push(lamp)
 }
 for(let side of [-1,1]){
  box(gantry,dark,side*10,3,0,.74,6,1.01)
  box(gantry,sakura?flat(0xff4e7e):lam(0xc5fc18),side*10,2,0,.77,3,1.05)
 }
 batch(gantry)
 for(let s of (sakura?[]:canyon?[710,1740,2770,3910]:bay?[760,1560,2580,3490,4550]:[520,1210,1740])){
  let a=place(group(scene),s)
  box(a,black,0,6.5,0,21,1.88,.69)
  for(let j of [-1,0,1]){
   panel(a,signs[(s/10)%5],6.96,1.85,j*6.96,6.5,.35)
   if(j)box(a,dark,j*10,3,0,.46,6,.68)
  }
 }
 if(bay||sakura||canyon){batch(signGroup);return}
 const flags=[signs[0],signs[1]]
 for(let side of [-1,1])for(let i=0;i<9;i++){
  let o=place(group(scene),i*14+5,side*11.14)
  box(o,silver,0,3.65,0,.056,7.3,.056)
  let flag=panel(o,flags[i%2],4.3,1.13,-side*.66,5.05,0)
  flag.rotation.set(0,-side*.42,PI/2,'YXZ')
 }
 batch(signGroup)
 const stand=place(group(scene),30,-18.9);stand.rotation.set(0,0,0)
 const roof=lam(0xe0e2df),window=mat(0x25506a,{metalness:.7,roughness:.19})
 box(stand,white,0,2,0,11,4,146)
 box(stand,window,0,5.71,0,11.5,3.42,146)
 box(stand,dark,0,4,0,12,.52,146)
 box(stand,roof,0,7.56,0,14,.38,148)
 box(stand,dark,0,7.81,0,14.2,.26,148)
 for(let i=-12;i<=12;i++){
  box(stand,silver,5.8,5.65,i*6,.24,3.42,.18)
  box(stand,black,5.58,1.8,i*6,.24,3.2,5.12)
  panel(stand,signs[wrap(i,5)],5.96,1.21,5.97,3.6,i*6,PI/2)
  box(stand,white,5.84,7.23,i*6,.62,.26,.42)
 }
 for(let i=-6;i<=6;i++){
  box(stand,dark,-2,10,i*11,.34,4.44,.34)
  box(stand,roof,.18,12.04,i*11,13,.19,10.87).rotation.z=.139
  box(stand,dark,0,11.8,i*11,13,.35,.27).rotation.z=.139
 }
 box(stand,black,5.7,8.5,0,.18,1.28,146)
 batch(stand)
 let people=new T.InstancedMesh(new T.CapsuleGeometry(.23,.71,2,5),lam(0xffffff),650)
 let temp=new T.Object3D()
 for(let i=0;i<650;i++){
  temp.position.set(1+rnd()*4.4,8.53+rnd()*.69,rnd()*144-72);temp.updateMatrix()
  people.setMatrixAt(i,temp.matrix);people.setColorAt(i,new T.Color([0xc5c5c5,0x173b65,0xea3822,0xffb817,0x222832][Math.floor(rnd()*5)]))
 }
 stand.add(people)
}
const lights=[]
