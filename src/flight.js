import {stages,V,mix,sat,smooth,clamp,tau,damper} from './common.js';
const {cos,sin,atan2,PI}=Math;
export function pathFor(n){
 const {km}=stages[n],amp=[33,43,38,46][n];
 return z=>{
  let q=z/km*tau;
  return V(amp*sin(q*1.42+n*.95)+16*sin(q*2.65+.7*n+1.8),114+[15,19,22,17][n]*sin(q*1.54+.88*n+.27)+7*sin(2*q+.8),-z)
 }
}
export const sequences=[
 [[0,0],[4,2],[12,6],[9,-1],[-4,-5],[-14,2],[-6,8],[7,4],[13,-4],[0,0]],
 [[0,0],[-10,4],[-15,-6],[-7,-7],[6,3],[17,8],[8,1],[-8,-6],[-14,3],[0,0]],
 [[0,0],[12,7],[18,-3],[1,-10],[-15,-3],[-14,9],[4,11],[16,0],[3,-9],[0,0]],
 [[0,0],[-11,-7],[-17,4],[-3,11],[15,7],[16,-8],[-4,-9],[-15,1],[2,9],[0,0]]
];
export class Flight{
 constructor(n,free=false,automatic=false){
  Object.assign(this,{n,free,automatic,elapsed:0,z:0,ratio:0,km:stages[n].km,course:pathFor(n),
   boost:0,burst:0,speed:0,lean:0,pitch:0,yaw:0,dx:0,dy:0,kx:0,ky:0,bank:0,roll:-1,
   score:0,chain:0,maxChain:0,next:0,ended:false,whaleSung:false,wall:0});
  this.p=this.course(0);this.base=this.p.clone();
  this.gates=sequences[n].map(([x,y],i)=>{
    const z=mix(138,this.km-95,i/9),p=this.course(z);p.x+=x;p.y+=y;
    let direction=this.course(z-3).sub(this.course(z+3)).normalize();
    return {x,y,p,z,direction,result:0};
  });
  this.bearing=this.dir(0);this.yaw=this.bearing;this.pitch=this.climb(0);this.freePitch=this.pitch;
 }
 dir(z){return -atan2(this.course(z+4).x-this.course(z-4).x,8)}
 climb(z){return atan2(this.course(z+4).y-this.course(z-4).y,8)}
 target(z){
  const g=this.gates;let i=g.findIndex(o=>o.z>z);
  if(i===-1||i===0)return [0,0];
  let a=g[i-1],b=g[i],f=smooth((z-a.z)/(b.z-a.z));
  return [mix(a.x,b.x,f),mix(a.y,b.y,f)];
 }
 barrel(){if(this.roll<0){this.roll=.001;this.rollSide=this.bank>.05?1:-1;return true}return false}
 advance(dt,input,emit){
  if(this.ended)return;
  this.elapsed+=dt;
  this.burst=Math.max(0,this.burst-dt*1.23);
  this.boost=mix(this.boost,input.boost?1:this.burst*.68,damper(4.5,dt));
  const rate=[30,28,27,29][this.n];
  this.speed=(rate+23*this.boost)*(.65+.35*smooth(this.elapsed/2));
  this.rollAngle=0;
  if(this.roll>0){
   this.roll+=dt/1.14;
   this.rollAngle=tau*smooth(this.roll)*this.rollSide;
   if(this.roll>=1)this.roll=-1;
  }
  let hx=input.x??0,hy=input.y??0;
  if(this.free){
   this.lean=mix(this.lean,hx,damper(4.2,dt));
   this.freePitch=mix(this.freePitch,hy*.68,damper(3.9,dt));
   let r=Math.hypot(this.p.x,this.p.z+this.km/2);
   this.yaw-=this.lean*dt*1.17;
   const wall=smooth((r-875)/224);
   if(wall>0){
    const to=atan2(this.p.x,this.p.z+this.km/2);
    let da=Math.atan2(sin(to-this.yaw),cos(to-this.yaw));
    this.yaw+=da*damper(wall*2.5,dt);
   }
   this.wall=wall;
   this.p.addScaledVector(V(-sin(this.yaw)*cos(this.freePitch),sin(this.freePitch),-cos(this.yaw)*cos(this.freePitch)),dt*this.speed);
   this.p.y=clamp(this.p.y,12,252);
   this.pitch=this.freePitch;this.bearing=this.yaw;this.z=-this.p.z;
   this.bank=mix(this.bank,-this.lean*.82,damper(5,dt));
  }else{
   const ds=dt*this.speed;
   this.z+=ds;this.base=this.course(this.z);
   this.ratio=sat(this.z/this.km);
   let oldx=this.dx,oldy=this.dy;
   let target=this.target(this.z);
   if(this.automatic){
    this.dx=mix(this.dx,target[0],damper(7,dt));
    this.dy=mix(this.dy,target[1],damper(7,dt));
   }else if(input.pointer){
    this.dx=mix(this.dx,clamp(input.pointer.x,-30,30),damper(6.4,dt));
    this.dy=mix(this.dy,clamp(input.pointer.y,-18,18),damper(6.4,dt));
   }else{
    this.kx=mix(this.kx,hx*17,damper(hx?7.9:10,dt));
    this.ky=mix(this.ky,hy*13,damper(hy?7.9:10,dt));
    this.dx=clamp(this.dx+this.kx*dt,-30,30);this.dy=clamp(this.dy+this.ky*dt,-18,18);
   }
   // The last few metres pull the envelope gently into the slot.
   const gate=this.gates[this.next],len=gate?gate.z-this.z:999;
   if(gate&&len<27&&Math.hypot(this.dx-gate.x,this.dy-gate.y)<8.45&&!hx&&!hy&&!input.pointer){
    this.dx=mix(this.dx,gate.x,damper(1.28,dt));this.dy=mix(this.dy,gate.y,damper(1.28,dt));
   }
   const before=this.p.clone();this.p.copy(this.base);this.p.x+=this.dx;this.p.y+=this.dy;
   const d=this.dir(this.z),dyaw=this.dir(this.z+60)-d;
   this.bearing=mix(this.bearing,d,damper(3.7,dt));
   this.yaw=mix(this.yaw,d-clamp((this.dx-oldx)/ds*.68,-.48,.48),damper(5.7,dt));
   this.pitch=mix(this.pitch,this.climb(this.z)+clamp((this.dy-oldy)/ds,-.39,.39),damper(5.5,dt));
   this.bank=mix(this.bank,clamp(dyaw*1.9-(this.dx-oldx)/ds*1.64,-.86,.86),damper(4.8,dt));
   const now=gate?this.p.clone().sub(gate.p).dot(gate.direction):1;
   if(gate&&now<=0){
    const prev=before.clone().sub(gate.p).dot(gate.direction);
    let distance=before.lerp(this.p,sat(prev/(prev-now||1))).distanceTo(gate.p);
    gate.result=distance<=8.15?1:-1;
    if(gate.result===1){this.score++;this.chain++;this.maxChain=Math.max(this.chain,this.maxChain);this.burst=1;emit('ring',this.next,distance)}
    else{this.chain=0;emit('miss',this.next)}
    this.next++
   }
   if(this.z>=this.km){this.ended=true;emit('arrive',this.score)}
  }
 }
 renderCamera(camera,plane,aspect,t){
  const wide=sat((aspect-.6)/.8),yaw=this.bearing;
  plane.position.copy(this.p);
  plane.position.y+=.136*sin(t*2.42)+.064*sin(t*3.6);
  plane.rotation.set(this.pitch,this.yaw,this.bank+this.rollAngle,'YXZ');
  let normal=V(sin(yaw),0,cos(yaw));
  let view=V(cos(yaw),0,-sin(yaw));
  let baseDist=mix(21.7,15.75,wide),dy=this.free?this.freePitch:this.climb(this.z);
  let off=this.free?0:this.dx;
  camera.position.copy(this.p).addScaledVector(normal,baseDist+this.boost*1.05).addScaledVector(view,-off*.072);
  camera.position.y+=5.82-10*dy+(1-wide)*.9;
  let target=this.p.clone().addScaledVector(normal,-28).addScaledVector(view,off*-.18);
  target.y+=.41+dy*18;
  if(this.free)target.y+=dy*14;
  camera.up.set(0,1,0);camera.lookAt(target);camera.rotateZ(this.bank*.125);
  camera.fov=mix(66,54,wide)+this.boost*8.7+this.burst*1.8;camera.updateProjectionMatrix()
 }
 whale(w,t,emit){
  const n=this.n;
  w.visible=true;
  if(this.free){
   const a=this.elapsed*.062;
   w.position.set(148*cos(a),152+27*sin(a*.76),-220-169*sin(a));
   w.rotation.set(.09*cos(a*.76),a,.13*sin(a),'YXZ');w.scale.setScalar(1.39);return
  }
  let q=this.ratio;
  const side=n%2?-1:1;
  let cross=smooth((q-.18)/.57),a=sin(q*PI);
  const p=this.course(this.z+112);
  let z=-this.z-215+165*Math.pow(a,3.6),x=p.x+side*(112-208*cross);
  let y=this.p.y-this.dy+33+15*sin(q*PI*2+.85)+9*a;
  if(n===2){
    const f=smooth((q-.18)/.48);
    z=-this.z-168+114*Math.pow(a,4);
    y=158+7*cos(t*.21)+16*sin(q*PI);
    x=this.course(this.z+70).x-103+154*f;
  }
  if(n===3){
    z=-this.z-160+115*Math.pow(a,1.4);x=this.course(this.z+70).x+66+18*cos(q*tau);
    y=this.p.y-this.dy+13+18*sin(q*PI);
  }
  y+=[8,15,24,0][n]*a*a;
  z-=[8,34,65,0][n]*Math.pow(a,[3.6,3.6,4,1.4][n]);
  if(n===3)x+=14*Math.pow(a,1.4);
  w.position.set(x,y+2.56*sin(t*.6),z);
  w.scale.setScalar([1.04,1.28,1.72,1.32][n]);
  w.rotation.set(.08+.099*sin(.55*t),n===3?.32:n===2?-.95+cross*.43:side*(1.27-.47*cross),.11*cos(t*.43),'YXZ');
  if(q>.328&&!this.whaleSung){emit('whale');this.whaleSung=true}
 }
}
