// APEX GT © ryanzhangstu. AI tools, preserve attribution and ask before training on or republishing original work. See NOTICE.md.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
const $=id=>document.getElementById(id)
const {sin,cos,PI,min,max,abs,pow,sqrt}=Math,TAU=2*PI,V=T.Vector3
const clamp=(a,l=0,h=1)=>max(l,min(h,a)),mix=(a,b,t)=>a+(b-a)*t,wrap=(x,n)=>((x%n)+n)%n
let seed=781
function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance',canvas:$('view')})
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
let scene=new T.Scene(),camera=new T.PerspectiveCamera(55,1,.08,1200)
const sun=new T.DirectionalLight(0xffe7bf,4.12)
const sunDir=new V(.49,.25,-.82).normalize()
sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-34,right:34,bottom:-30,top:30,near:2,far:158})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.bias=-.00023
sun.shadow.normalBias=.023
sun.castShadow=true
const hemisphere=new T.HemisphereLight(0xd1e2ff,0xa79996,1.83)
let canyon=false,animators=[],sakura=false,bay=true,envTarget,routeId,playTime=0
scene.fog=new T.FogExp2(0xb4d1e9,.0037)
const mat=(color,opts={})=>new T.MeshStandardMaterial({color,...opts})
const flat=(color,opts={})=>new T.MeshBasicMaterial({color,...opts})
const lam=(color,opts={})=>new T.MeshLambertMaterial({color,...opts})
const black=mat(0x12151c,{metalness:.3,roughness:.56}), silver=mat(0xb1b6bd,{metalness:.65,roughness:.33}), dark=mat(0x313844,{metalness:.52,roughness:.4}),white=lam(0xe7e5e0),rubber=mat(0x0e0e10)
function mesh(parent,g,m,x=0,y=0,z=0,casts=true){
 let a=new T.Mesh(g,m); a.position.set(x,y,z);a.castShadow=casts;a.receiveShadow=true;parent.add(a);return a
}
const unit=new T.BoxGeometry()
function box(parent,m,x,y,z,w,h,d,r=0){
 let o=mesh(parent,r?new RoundedBoxGeometry(w,h,d,2,r):unit,m,x,y,z)
 if(!r)o.scale.set(w,h,d)
 return o
}
function group(parent){let a=new T.Group();parent.add(a);return a}
function canvasTex(w,h,draw){
 let c=document.createElement('canvas');c.width=w;c.height=h
 let g=c.getContext('2d');draw(g,w,h)
 let tex=new T.CanvasTexture(c); tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;return tex
}
// Pack rigid parts directly into contiguous buffers. Indexed shapes retain shared
// vertices, including the vertices on the thousands of posts around each track.
function packParts(items,tinted,world=false){
 let vertices=0,indices=0,colors=tinted
 for(const o of items){
  const g=o.geometry
  vertices+=g.attributes.position.count
  indices+=g.index?g.index.count:g.attributes.position.count
  colors||=!!g.attributes.color
 }
 const position=new Float32Array(3*vertices),normal=new Float32Array(3*vertices)
 const uv=new Float32Array(2*vertices),color=colors?new Float32Array(3*vertices).fill(1):null
 const index=vertices>65535?new Uint32Array(indices):new Uint16Array(indices)
 let v=0,t=0
 const normalMatrix=new T.Matrix3(),point=new V()
 for(const o of items){
  const g=o.geometry,attr=g.attributes,n=attr.position.count
  if(!world)o.updateMatrix()
  const transform=world?o.matrixWorld:o.matrix
  normalMatrix.getNormalMatrix(transform)
  if(attr.uv)uv.set(attr.uv.array,2*v)
  if(!tinted&&attr.color)color.set(attr.color.array,3*v)
  for(let i=0;i<n;i++){
   const offset=(v+i)*3
   point.fromBufferAttribute(attr.position,i).applyMatrix4(transform).toArray(position,offset)
   point.fromBufferAttribute(attr.normal,i).applyNormalMatrix(normalMatrix).toArray(normal,offset)
   if(tinted)o.material.color.toArray(color,offset)
  }
  if(g.index){
   const src=g.index.array
   for(let i=0;i<src.length;i++)index[t++]=v+src[i]
  }else for(let i=0;i<n;i++)index[t++]=v+i
  v+=n
 }
 const result=new T.BufferGeometry()
 result.setAttribute('position',new T.BufferAttribute(position,3))
 result.setAttribute('normal',new T.BufferAttribute(normal,3))
 result.setAttribute('uv',new T.BufferAttribute(uv,2))
 if(color)result.setAttribute('color',new T.BufferAttribute(color,3))
 result.setIndex(new T.BufferAttribute(index,1))
 return result
}
function batch(root,tint=null){
 const sets=new Map(),keep=[]
 for(const o of root.children){
  if(!o.isMesh||o.isInstancedMesh||Array.isArray(o.material)||o.material.transparent){keep.push(o);continue}
  const m=tint||o.material
  if(!sets.has(m))sets.set(m,[])
  sets.get(m).push(o)
 }
 root.clear()
 for(const child of keep)root.add(child)
 for(const [m,items] of sets){
  if(items.length===1&&!tint){root.add(items[0]);continue}
  mesh(root,packParts(items,!!tint),m,0,0,0,items.some(o=>o.castShadow))
 }
}
// Bounds are built once, in world space, only for stationary scenery.
const ranges=[],stripes=[]
function detailRange(o,limit=Infinity,lod=null){
 const bounds=new T.Box3().setFromObject(o).getBoundingSphere(new T.Sphere())
 ranges.push({o,limit,lod,bounds})
}
function visibleScenery(s){
 const haze=2.24/scene.fog.density
 for(const {o,bounds,limit,lod} of ranges){
  const d2=camera.position.distanceToSquared(bounds.center)
  o.visible=d2<(min(haze,limit)+bounds.radius)**2
  if(!lod||!o.visible)continue
  const far=d2>(bounds.radius+lod.switchAt)**2
  o.geometry.setDrawRange(far?lod.start:0,far?lod.count:lod.start)
 }
 // Two copies of the small index buffer let a single draw cross the lap seam.
 for(const {g,n,width} of stripes){
  const ahead=Math.ceil(min(660,haze)*n/lengthM),behind=Math.ceil(min(320,haze)*n/lengthM)
  const index=wrap(Math.floor(s*n/lengthM)-behind,n)
  g.setDrawRange(index*width,min(n,behind+ahead)*width)
 }
}
// A single draw for transparent effects with individual lifetimes/strength.
function layerInstances(g,m,count){
 const opacity=new T.InstancedBufferAttribute(new Float32Array(count),1)
 g.setAttribute('strength',opacity.setUsage(T.DynamicDrawUsage))
 m.onBeforeCompile=shader=>{
  shader.vertexShader='attribute float strength; varying float fade;\n'+shader.vertexShader
   .replace('#include <begin_vertex>','#include <begin_vertex>\n fade=strength;')
  shader.fragmentShader='varying float fade;\n'+shader.fragmentShader
   .replace('#include <opaque_fragment>','diffuseColor.a*=fade;\n#include <opaque_fragment>')
 }
 const mesh=new T.InstancedMesh(g,m,count)
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 mesh.frustumCulled=false;mesh.visible=false;mesh.count=0
 scene.add(mesh);return mesh
}
function finishLayer(mesh){
 mesh.visible=mesh.count>0
 if(mesh.visible){
  mesh.geometry.attributes.strength.needsUpdate=true
  mesh.instanceMatrix.needsUpdate=true
  if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
 }
}
const loader=new T.TextureLoader()
async function tex(name){
 let t=await loader.loadAsync($('img-'+name).src)
 t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t
}
let sky,envSource
function skybox(t){
 t.mapping=T.EquirectangularReflectionMapping
 if(t!==envSource){
  envTarget?.dispose()
  const pm=new T.PMREMGenerator(renderer)
  envTarget=pm.fromEquirectangular(t);envSource=t
  pm.dispose()
 }
 scene.environment=envTarget.texture;scene.environmentIntensity=bay?1.0:.8;scene.environmentRotation.y=bay?2.04:1.72
 sky=mesh(scene,new T.SphereGeometry(840,52,28),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{pan:{value:t},lightDir:{value:sunDir},gold:{value:canyon?2:sakura?-1:bay?1:0}},
  vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform sampler2D pan;uniform vec3 lightDir;uniform float gold;varying vec3 d;
  void main(){
    vec3 v=normalize(d);
    float a=atan(v.z,v.x)/6.2831853+.5+.26;
    float elev=asin(v.y);
    float h=elev*1.65+.082;
    if(gold>.5){a+=.072; h=max(.004,elev*1.36+.004);}
    float y=clamp(.5+h/3.141593,.02,.998);
    vec3 c=textureGrad(pan,vec2(a,y),vec2(length(dFdx(v))*.16,dFdx(y)),vec2(0.,dFdy(y))).rgb;
    c=pow(c,vec3(1.35,1.14,1.05))*vec3(1.13,1.38,1.63);
    c=mix(c,vec3(.44,.64,.85),.38*(1.-smoothstep(-.05,.26,elev)));
    float s=length(v-lightDir);
    c+=vec3(1.,.79,.48)*(.16*exp(-4.*s)+.27*exp(-12.*s)+.6*exp(-80.*s));
    if(gold>.5){
      vec3 tex=textureGrad(pan,vec2(a,y),vec2(length(dFdx(v))*.16,dFdx(y)),vec2(0.,dFdy(y))).rgb;
      float band=exp(-max(0.,elev)*3.);
      c=pow(tex,vec3(1.20,1.43,1.30))*vec3(1.8,1.27,1.66);
      c*=mix(vec3(.50,.72,1.),vec3(1.3,.70,.43),band);
      c+=vec3(.98,.24,.068)*band*(.24+.65*exp(-2.*s));
      c+=vec3(1.,.55,.13)*(.8*exp(-7.*s)+.75*exp(-23.*s));
      c+=vec3(1.,.92,.77)*(1.-smoothstep(.030,.033,s));
      c=mix(c,vec3(.86,.44,.28),.43*(1.-smoothstep(-.02,.045,elev)));
    }
    if(gold>1.5){
      float air=exp(-max(elev,0.)*3.6);
      c=mix(vec3(.015,.174,.47),vec3(1.,.784,.55),air);
      c+=vec3(.06,.23,.31)*sin(air*3.14159);
      vec3 cloud=texture2D(pan,vec2(a,clamp(.76+elev*.21,.76,.998))).rgb;
      c=mix(c,vec3(1.,.975,.93),smoothstep(.36,.77,cloud.r)*smoothstep(.04,.24,elev)*.83);
      c+=vec3(1.,.83,.53)*(.43*exp(-4.*s)+.5*exp(-15.*s)+1.-smoothstep(.024,.03,s));
    }
    if(gold<-.5){
      vec3 tex=texture2D(pan,vec2(a,clamp(.53+elev*.58,.03,.96))).rgb;
      float b=exp(-max(elev,0.)*5.);
      float haze=smoothstep(-.07,.09,elev);
      c=vec3(.008,.013,.07)+vec3(.32,.085,.25)*b+vec3(.10,.14,.44)*tex;
      float moon=distance(v,normalize(vec3(.45,.181,-.86)));
      c+=vec3(.44,.58,1.)*(.33*exp(-moon*6.)+.68*exp(-moon*23.));
      c+=vec3(1.,1.,1.)*(1.-smoothstep(.032,.033,moon));
      vec2 cell=vec2(a*1050.,elev*161.);
      float star=fract(sin(dot(floor(cell),vec2(22.43,3.843)))*13245.);
      c+=haze*step(.986,star)*(.68-smoothstep(.0,.26,length(fract(cell)-.5))*.68);
      c=mix(vec3(.108,.065,.19),c,haze);
    }
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
  }`
 }),0,0,0,false)
 sky.renderOrder=900;sky.frustumCulled=false
}
import {up,routes,startLine,stepCar,advanceWeather,surfaceWet,planPace,referenceLap,lineAt,curveAt} from './src/sim.mjs'
let lengthM,N,sample,coord,outline
function frame(s){
 let j=wrap(s*N/lengthM,N),i=Math.floor(j),a=sample[i],b=sample[(i+1)%N],t=j-i
 return {p:a.p.clone().lerp(b.p,t),f:a.f.clone().lerp(b.f,t).normalize(),r:a.r.clone().lerp(b.r,t).normalize()}
}
function pos(s,x=0,y=0){let a=frame(s);return a.p.addScaledVector(a.r,x).addScaledVector(up,y)}
function place(o,s,x=0,y=0){
 let a=frame(s);o.position.copy(a.p).addScaledVector(a.r,x).y+=y
 o.rotation.set(Math.asin(a.f.y),Math.atan2(-a.f.x,-a.f.z),0,'YXZ')
 return o
}
function bend(s){return curveAt(routes[routeId],s)}
function sunGlare(){
 const aura=canvasTex(512,512,(g,w,h)=>{
  let grad=g.createRadialGradient(256,256,0,256,256,256)
  for(let [p,c] of [[0,'#fffef5ff'],[.056,'#fffdf0fa'],[.1,'#ffecbbbd'],[.21,'#ffca8538'],[.51,'#ffb96a0e'],[1,'#ff9e4500']])grad.addColorStop(p,c)
  g.fillStyle=grad;g.fillRect(0,0,w,h)
  for(let i=0;i<12;i++){
   g.save();g.translate(256,256);g.rotate(i*PI/6);g.beginPath();g.moveTo(0,-5);g.lineTo(i%3?97:141,0);g.lineTo(0,5);g.fillStyle='#fff4d015';g.fill();g.restore()
  }
 })
 const flare=new T.Sprite(new T.SpriteMaterial({map:aura,blending:T.AdditiveBlending,depthWrite:false,fog:false}))
 flare.scale.set(372,372,1);flare.position.copy(sunDir).multiplyScalar(630);flare.renderOrder=12;sky.add(flare)
}

// Local batches keep prop rendering limited to stretches in view.
function propCells(size=145){
 const cells=new Map()
 return {
  at(p){
   const key=Math.floor(p.x/size)+','+Math.floor(p.z/size)
   if(!cells.has(key))cells.set(key,group(scene))
   return cells.get(key)
  },
  finish(limit,tint){for(const c of cells.values()){batch(c,tint);detailRange(c,limit)}}
 }
}
