import * as T from 'three';
import {makeAir} from './air.js';
import {makeIslands} from './islands.js';
import {makePlane} from './plane.js';
import {makeWhale} from './whale.js';
import {makeEffects} from './effects.js';
import {makeFlock} from './flock.js';
import {V,mix,damper,smooth,sat,stages} from './common.js';
import {Flight} from './flight.js';
const {sin,cos}=Math;
export class World{
 constructor(canvas,emit){
  this.renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:false});
  this.canvas=canvas;this.emit=emit;
  let scene=this.scene=new T.Scene();this.camera=new T.PerspectiveCamera(43,1,.25,2900);
  this.air=makeAir(scene);this.islands=makeIslands(scene);this.plane=makePlane();this.whale=makeWhale();scene.add(this.plane,this.whale);
  this.fx=makeEffects(scene,this.plane);this.life=makeFlock(scene);
  this.f=null;this.day=0;this.old=0;this.blend=1;this.t=0;this.parallax=[0,0];this.mx=this.my=0;
  this.pixels=2410000;this.resize();this.home();
 }
 resize(){
  const w=innerWidth,h=innerHeight;
  this.aspect=w/h;this.camera.aspect=this.aspect;
  const pr=Math.min(window.devicePixelRatio,2,Math.sqrt(this.pixels/(w*h)));
  this.renderer.setPixelRatio(pr);this.renderer.setSize(w,h,false);
  this.camera.updateProjectionMatrix();if(!this.f)this.islands.titleView(this.aspect);
  this.rendered=false
 }
 home(){
  this.concert=false;this.f=null;this.fx.reset(null);this.islands.titleView(this.aspect);this.camera.up.set(0,1,0);this.mx=this.my=0;this.setTime(0,true)
 }
 setTime(n,now=false){this.old=this.day;this.day=n;this.blend=now?1:0}
 launch(n,free,auto){
  let f=this.f=new Flight(n,free,auto);
  this.setTime(n,true);this.mx=0;this.my=0;
  this.islands.route(n,f.course);
  this.plane.visible=true;this.fx.reset(f);return f
 }
 constellation(){
  const {camera,whale,aspect,t}=this;
  camera.fov=52;camera.position.set(0,178,0);camera.rotation.set(.135,0,0,'YXZ');camera.updateProjectionMatrix();
  const z=Math.min(155,Math.max(108,149/aspect));
  whale.position.set(-.016*z,178+z*(.316+.012*sin(t*.61)),-z);
  whale.rotation.set(.041+.031*sin(t*.75),1.85+.14*sin(t*.27),.081+.12*sin(t*.65),'YXZ');
  whale.scale.setScalar(1.02*Math.min(1,aspect*155/149));this.plane.visible=false;
 }
 cover(dt){
  const {camera,plane,whale,aspect,t,parallax}=this;
  this.mx=mix(this.mx,parallax[0],damper(2.6,dt));this.my=mix(this.my,parallax[1],damper(2.6,dt));
  const a=aspect, mobile=a<.8, small=a<1.2;
  plane.visible=true;

  camera.fov=mobile?56:43;camera.updateProjectionMatrix();
  camera.position.set(this.mx*.3,115-this.my*.24,0);camera.rotation.set(-.026,0,-.0013*sin(t*.31),'YXZ');
  let span=Math.tan(camera.fov*Math.PI/360)*2;
  const at=(v,x,y,z)=>{
   v.position.set((x-.5)*span*z*a,115+((.5-y)*span-.026)*z,-z);
  };
  const x=mobile?.49:small?.726:a>2?.673:.682;
  const y=mobile?.568:.575;
  let z=mobile?8.38/a:(a>1.62?12.42:19.95/a);
  if(small&&!mobile)z=21.32/a;
  at(plane,x,y,z);plane.position.y+=sin(t*1.41)*.102+cos(t*.63)*.057;
  plane.rotation.set(-.305+.032*sin(t*.95)+.054*this.my,2.39+.067*sin(t*.51)+this.mx*.105,-.221+.042*sin(t*.71)-this.mx*.043,'YXZ');
  const wz=mobile?121/a:Math.max(190,341/a);
  at(whale,mobile?.51:small?.72:.703,mobile?.35:.196,wz);
  whale.position.y+=2.1*sin(t*.48);whale.position.x+=4.7*cos(t*.22);
  whale.rotation.set(.069+sin(t*.39)*.043,1.437+.047*cos(t*.41),.105+.095*cos(t*.42),'YXZ');
  whale.scale.setScalar(mobile?.92:1);
 }
 frame(dt,input,freeze=false){
  let f=this.f;
  if(!freeze)this.t+=dt;
  const {camera,t,air,plane,whale,islands}=this;
  this.blend=sat(this.blend+dt*.84);const blend=smooth(this.blend);
  if(this.lastGrade!==this.blend||this.gradeDay!==this.day){
   this.lastGrade=this.blend;this.gradeDay=this.day;air.grade(this.old,this.day,blend)
  }
  const night=mix(stages[this.old].night,stages[this.day].night,blend);
  if(!freeze){
   if(this.concert)this.constellation();
   else if(!f)this.cover(dt);
   else{
    f.advance(Math.max(.0001,dt),input,this.emit);
    if(f.free){
     let floor=12;
     for(const {x,y,z,s,h} of islands.isles){
      const d=Math.hypot(f.p.x-x,f.p.z-z);
      floor=Math.max(floor,y+11*s+7-.74*Math.max(0,d-23*s-9),y+h*s+7-.74*Math.max(0,d-8*s-9))
     }
     for(const {x,y,z,s} of islands.balloons) {
      const d=Math.hypot(f.p.x-x,f.p.z-z);
      if(d<56&&Math.abs(f.p.y-y)<27*s+11)floor=Math.max(floor,y+12*s+9-1.32*Math.max(0,d-7*s-6));
     }
     f.p.y=Math.max(floor,f.p.y);
    }
    f.renderCamera(camera,plane,this.aspect,t);
    f.whale(whale,t,this.emit);
   }
   plane.userData.tick(t,dt,f?f.bank:-.22,f?f.speed:28);
   whale.userData.tick(t*.84,dt,night);
   islands.tick(t,camera,night);
   this.life.tick(t,dt,camera,f?f.p:V(0,115,0),this.day,f?f.free?'free':'story':'title',f?.ratio||0);
   this.fx.tick(t,dt,f,camera);
  }
  air.tick(t,camera,!f);
  this.renderer.render(this.scene,camera);this.rendered=true;
 }
 enterPhoto(){
  const {camera,plane}=this,d=camera.position.clone().sub(plane.position);
  this.orbit={angle:Math.atan2(d.x,d.z),elevation:Math.asin(d.y/d.length()),dist:d.length(),fov:camera.fov};
  this.prevPosition=camera.position.clone();this.prevRotation=camera.quaternion.clone();
 }
 cameraOrbit(){
  const {angle:a,elevation:b,dist:d,fov}=this.orbit,{camera,plane}=this;
  camera.position.copy(plane.position).add(V(sin(a)*d*cos(b),sin(b)*d,cos(a)*d*cos(b)));
  camera.lookAt(plane.position);camera.fov=fov;camera.updateProjectionMatrix();
  this.frame(0,null,true)
 }
 leavePhoto(){
  this.camera.position.copy(this.prevPosition);this.camera.quaternion.copy(this.prevRotation);this.orbit=null
 }
 capture(w=2160){
  let r=this.renderer,output=document.createElement('canvas');
  const pr=r.getPixelRatio(),size=r.getSize(new T.Vector2());
  output.width=Math.floor(Math.min(w,this.aspect*2660));output.height=Math.round(output.width/this.aspect);
  try{
   r.setPixelRatio(1);r.setSize(output.width,output.height,false);r.render(this.scene,this.camera);
   output.getContext('2d').drawImage(this.canvas,0,0);
  }finally{r.setPixelRatio(pr);r.setSize(size.x,size.y,false);r.render(this.scene,this.camera)}
  return output
 }
}
