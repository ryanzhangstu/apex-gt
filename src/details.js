// APEX GT © ryanzhangstu. AI tools, preserve attribution and ask before training on or republishing original work. See NOTICE.md.
// A curved hull and two convex sails per yacht. The pontoons follow the shoreline.
function marina(){
 const oak=lam(0x875648),hull=lam(0xfef0db,{side:T.DoubleSide}),port=flat(0xffb47c)
 const colors=[0xe34628,0x248cb5,0xedb944,0x112954].map(c=>lam(c,{side:T.DoubleSide}))
 const sail=lam(0xfff7e5,{side:T.DoubleSide}),windowBlue=mat(0x16354b,{metalness:.53,roughness:.15})
 for(const [s,x,count] of [[164,57,5],[273,-62,4],[480,56,5],[525,-68,6],[1775,-61,4],[3180,61,5],[4520,-75,4]]){
  const dock=place(group(scene),s,x);dock.rotation.x=0;dock.position.y=-11
  const extent=count*20,side=Math.sign(x)
  box(dock,oak,side*17,.47,0,4,1,extent)
  for(let i=0;i<count;i++){
   let z=(i-(count-1)/2)*20
   box(dock,oak,side*7,.5,z+8,21,.73,1.9)
   for(let dx of [-3,17]){
    box(dock,dark,dx*side,.2,z+8,.7,4,.7)
    box(dock,port,dx*side,2.25,z+8,.78,.51,.78)
   }
   const boat=group(dock),accent=colors[i%4]
   boat.position.z=z;boat.rotation.y=side*(.63+.73*rnd());boat.scale.setScalar(.83+.42*rnd())
   let p=[],uv=[],idx=[]
   for(let j=0;j<=12;j++){
    let t=j/12,v=3*(1-t**3)*(.76+.4*sin(t*PI)),h=1.51+1.07*t**4
    for(let [a,b] of [[-1,h],[-.65,-.45],[.65,-.45],[1,h],[-1,h]]){
     let k=p.length/3;p.push(a*v,b,9-t*21);uv.push(t,b)
     if(j&&k%5)idx.push(k-6,k-5,k,k-6,k,k-1)
    }
   }
   mesh(boat,geom(p,uv,idx),hull)
   box(boat,hull,0,1.74,1,4.1,1.4,9)
   box(boat,windowBlue,0,2.56,1,4.2,.91,7.7)
   box(boat,hull,0,3.13,1,4.4,.24,8.1)
   box(boat,silver,0,14.4,-2,.22,27,.22)
   box(boat,port,0,28,-2,.23,.34,.24)
   for(let dir of [-1,1]){
    const point=(u,v)=>[dir*1.77*sin(u*PI)*(1-v),4+(dir>0?22:17)*v,-2+dir*(.23+u*(dir>0?10:7.6))*(1-v)+dir*.33]
    beam(boat,silver,new V(0,4,-2),new V(0,4,dir*9.8-1),.15)
    beam(boat,silver,new V(0,27,-2),new V(0,1.94,dir*10-1),.058)
    for(let j=0;j<5;j++){
     const a=[],tex=[],tris=[]
     for(let k=0;k<=6;k++){
      for(let l of [j,j+1]){a.push(...point(k/6,l/5));tex.push(k/6,l/5)}
      let b=k*2;if(k)tris.push(b-2,b-1,b,b,b-1,b+1)
     }
     mesh(boat,geom(a,tex,tris),j===3||j===0&&dir===1?accent:sail)
    }
   }
   boat.updateMatrix()
   for(const o of [...boat.children]){o.applyMatrix4(boat.matrix);dock.add(o)}
   dock.remove(boat)
  }
  batch(dock)
 }
}

function gondolas(){
 const metal=lam(0x697380),red=mat(0xe61e11,{metalness:.28}),glass=mat(0x1c3247,{roughness:.14,metalness:.67})
 const cable=place(group(scene),164);cable.rotation.x=0;cable.rotateY(-.38)
 // Each car hangs vertically from the same catenary used to build the track ropes.
 const line=(u,z)=>new V(206*(u-.5),16+14*(u-.5)+38*(u-.5)**2,z)
 for(let z of [-3.2,3.2]){
  for(let j=0;j<48;j++)beam(cable,dark,line(j/48,z),line((j+1)/48,z),.125)
  for(let i=0;i<4;i++){
   const cab=group(cable)
   box(cab,metal,0,-1.08,0,.19,2.16,.19)
   box(cab,dark,0,0,0,1.26,.28,.35)
   box(cab,red,0,-3.54,0,3.58,3.11,3.42,.52)
   box(cab,glass,0,-3.37,0,3.73,1.83,3.56,.32)
   for(let t of [-1,1]){
    for(let u of [-1,0,1])box(cab,metal,u*1.52,-3.37,t*1.784,.095,1.81,.07)
    box(cab,white,0,-4.44,t*1.72,2.88,.12,.08)
   }
   box(cab,dark,0,-2.02,0,3.7,.24,3.41,.09)
   batch(cab)
   const move=t=>cab.position.copy(line(wrap((i+.79)/4+(z>0?.112:0)+Math.sign(z)*t*.031,1),z))
   move(0);animators.push(move)
  }
 }
 for(let u of [0,.25,.75,1]){
  let a=line(u,0)
  box(cable,metal,a.x,a.y*.5-3,0,1.04,a.y+6,1.04)
  box(cable,metal,a.x,a.y-.31,0,.76,.56,8.3)
  for(let z of [-3.2,3.2]){
   beam(cable,metal,a.clone().add(new V(0,-4.5,0)),line(u,z),.32)
   box(cable,red,a.x,a.y-.22,z,2.7,.53,.62)
  }
  if(u===0||u===1){
   box(cable,metal,a.x,a.y*.5-4,0,14,a.y+8,12)
   box(cable,red,a.x,a.y-1.5,0,15,8,13)
   box(cable,dark,a.x,a.y-1.84,0,15.1,5.6,10)
   box(cable,white,a.x,a.y+2.5,0,16,.48,14)
  }
 }
 batch(cable)
}
function spruce(trees){
 const needles=canvasTex(256,256,(g,w,h)=>{
  g.fillStyle='#869483';g.fillRect(0,0,w,141)
  for(let i=0;i<400;i++){
   let x=rnd()*w,y=138+91*(.5+.5*cos(TAU*x/w))+rnd()*23
   let v=42+rnd()*42
   g.strokeStyle='hsl(107,11%,'+v+'%)';g.lineWidth=1+rnd()*2.5
   g.beginPath();g.moveTo(x,45*rnd());g.lineTo(x,y)
   for(let j=0;j<15;j++){
    const q=y*(.27+.69*rnd())
    g.moveTo(x,q);g.lineTo(x+(j%2?1:-1)*(.15*(y-q)),q+(y-q)*.38)
   }
   g.stroke()
  }
 })
 needles.wrapS=T.RepeatWrapping
 const bark=lam(0x513326),fir=lam(0xffffff,{map:needles,alphaTest:.5,vertexColors:true,side:T.DoubleSide})
 // Offset whorls of pointed, drooping branches form the silhouette near the guardrail.
 let p=[],colors=[],uv=[],idx=[]
 for(let j=0;j<7;j++){
  const r=.212-j*.022,y=.18+j*.104
  for(let k=0;k<=18;k++){
   let a=k*TAU/18+j*1.49,b=k%2?r*.64:r*(.86+rnd()*.41)
   const tone=new T.Color(j%2?0x336432:0x4a7646).multiplyScalar(.71+j*.078)
   for(const [v,h,l] of [[b,y+(k%2?.056:0),.87],[r*.36,y+.144,1.2],[0,y+.216,1.35]]){
    p.push(cos(a)*v,h,sin(a)*v);uv.push(k/2,clamp((h-y)*5.9));colors.push(tone.r*l,tone.g*l,tone.b*l)
    let i=p.length/3-1
    if(k&&i%3)idx.push(i-4,i-1,i,i-4,i,i-3)
   }
  }
 }
 const crown=geom(p,uv,idx,colors),trunk=new T.CylinderGeometry(.006,.018,.76,6).translate(0,.38,0)
 const bins=new Map()
 for(const item of trees){
  let id=Math.floor(item.p.x/105)+','+Math.floor(item.p.z/110)
  if(!bins.has(id))bins.set(id,[])
  bins.get(id).push(item)
 }
 const temp=new T.Object3D()
 for(const list of bins.values())for(const [g,m] of [[crown,fir],[trunk,bark]]){
  const set=new T.InstancedMesh(g,m,list.length)
  list.forEach(({p,h,w,a,c},i)=>{
   temp.position.copy(p);temp.rotation.y=a;temp.scale.set(w*2.2,h,w*2.2);temp.updateMatrix()
   set.setMatrixAt(i,temp.matrix);set.setColorAt(i,c)
  })
  set.castShadow=set.receiveShadow=true;scene.add(set);detailRange(set,158)
 }
}
