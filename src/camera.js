// APEX GT © ryanzhangstu. AI tools, preserve attribution and ask before training on or republishing original work. See NOTICE.md.
// Smooth offsets in the local track frame. Following the car's translation
// without lag keeps it in view even through a switchback or a change of slope.
const rig={mode:-1,motion:null,along:new V(),later:new V(),look:new V()}
function tangentAt(s,out){
 const j=wrap(s*N/lengthM,N),i=Math.floor(j)
 return out.lerpVectors(sample[i].f,sample[(i+1)%N].f,j-i).normalize()
}
function followCar(p,dt){
 const a=frame(p.drawS),speed=clamp(p.v/72),steady=prefs.camera==='steady',hood=mode===2
 const snap=rig.mode!==mode||rig.motion!==prefs.camera
 const smooth=(old,value,k)=>snap?value:ease(old,value,k,dt)
 const lead=clamp(7+p.v*.18,7,20)
 // Use two samples to anticipate the corner without snapping at the apex.
 const ahead=tangentAt(p.drawS+lead*.52,rig.along)
 const forward=ahead.lerp(tangentAt(p.drawS+lead*1.14,rig.later),.42)
 rig.turn=smooth(rig.turn,clamp(forward.dot(a.r)*.59,-.34,.34),12)
 rig.slope=smooth(rig.slope,(forward.y-a.f.y)*.47,10)
 rig.side=smooth(rig.side,steady||hood?0:clamp(p.yaw*.9-p.slide*.016,-.54,.54),9)
 rig.roll=smooth(rig.roll,steady?0:-p.roll*.3,7)
 rig.pitch=smooth(rig.pitch,steady?0:p.pitch,10)
 rig.speed=smooth(rig.speed,steady?.48:speed,5)
 rig.mode=mode;rig.motion=prefs.camera
 const heavy=trucking()
 const dist=heavy?(hood?-3.87:(mode===0?11.7:14.1)+rig.speed*.45):hood?-.34:(mode===0?6.92:8.65)+rig.speed*.22+rig.pitch*3.2
 const height=heavy?(hood?3.18:mode===0?5.65:8.6):hood?1.4:(mode===0?2.28:4.3)-rig.speed*.13
 const shake=steady?0:effect*sin(clock*78)*.098
 camera.position.copy(p.car.position).addScaledVector(a.f,-dist).addScaledVector(up,height).addScaledVector(a.r,rig.side+shake)
 // Keep the chase camera inside the barriers when riding the outside curb.
 if(!hood&&abs(p.drawX)>5.8){
  const rear=frame(p.drawS-dist)
  const offset=rig.look.subVectors(camera.position,rear.p).dot(rear.r)
  camera.position.addScaledVector(rear.r,clamp(offset,-7.35,7.35)-offset)
 }
 const look=rig.look.copy(a.f).addScaledVector(a.r,rig.turn).addScaledVector(up,rig.slope)
 look.multiplyScalar(hood?22:10).add(p.car.position).addScaledVector(up,heavy?(hood?-.87:mode===1?.52:.98):hood?.35:mode===1?.1:.19)
 const fov=(hood?68:54)+rig.speed*10.44+max(0,1.47-camera.aspect)*36
 if(abs(camera.fov-fov)>.002){camera.fov=fov;camera.updateProjectionMatrix()}
 camera.lookAt(look);camera.rotateZ(rig.roll)
}
