import * as T from 'three';
import {V,tau,random,buffer,shader,smooth} from './common.js';
const {sin,cos}=Math;
function torus(rad,w,material,res=72){
 return new T.Mesh(new T.TorusGeometry(rad,w,7,res),material)
}
function seal(){
 let g=new T.Group(),gold=new T.MeshBasicMaterial({color:0xffec98,fog:false}),amber=new T.MeshBasicMaterial({color:0xffa729,fog:false}),ivory=new T.MeshBasicMaterial({color:0xfffeec,fog:false});
 let rim=torus(8.3,.343,amber);g.add(rim,torus(8.3,.164,ivory),torus(8.96,.058,gold));
 g.children[1].position.z=.30;
 let plate=new T.Mesh(new T.PlaneGeometry(26,26),shader(`varying vec2 c;void main(){c=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,`
 varying vec2 c;uniform float clock;
 void main(){
 float r=length(c)*26.;float a=atan(c.y,c.x);
 float p=abs(r-8.3);
 float h=pow(.5+.5*sin(28.*a+clock*1.74),7.)*smoothstep(8.4,8.8,r)*(1.-smoothstep(9.12,9.9,r));
 float v=(.065+.045*cos(clock*3.))*smoothstep(3.,8.,r)*(1.-smoothstep(8.6,10.8,r));
 float f=.59*exp(-1.43*p)+h*.98+v;
 gl_FragColor=vec4(1.,.68,.19,f);
 }`,{clock:{value:0}},{transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}));
 g.add(plate);
 const a=[],colors=[];
 function quad(v,c){
  const col=new T.Color(c);
  for(let k of [0,1,2,0,2,3]){a.push(...v[k]);colors.push(col.r,col.g,col.b)}
 }
 for(let s of [-1,1]){
  for(let j=0;j<3;j++){
   let u=1.28-j*.87;
   let x=13.6-j*1.27;
   quad([[8.9*s,u,.1],[x*s,u+.86-j*.26,.1],[(x-.67)*s,u+.05-j*.26,.1],[9*s,u-.62,.1]],j===0?0xffd54a:0xfffbce)
  }
 }
 let c=0xffa528;
 quad([[0,11,.1],[1.86,8.52,.1],[0,6.08,.1],[-1.86,8.52,.1]],c);
 quad([[0,10.3,.2],[.92,8.52,.2],[0,6.75,.2],[-.92,8.52,.2]],0xfffce1);
 g.add(new T.Mesh(buffer(a,colors),new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,fog:false})));
 return g
}
function makeTrail(scene){
 const N=75,pt=[],col=[],idx=[];
 for(let i=0;i<N;i++){
  pt.push(0,0,0,0,0,0);col.push(1,1,1,1,1,1);
  if(i>0){let j=2*i;idx.push(j-2,j-1,j,j,j-1,j+1)}
 }
 const m=new T.Mesh(buffer(pt,col,idx),new T.MeshBasicMaterial({transparent:true,color:0xfffbea,opacity:.51,depthWrite:false,side:T.DoubleSide}));m.frustumCulled=false;scene.add(m);
 let path=[],at=0;
 return {reset(){path=[];m.visible=false},tick(t,p,dt,boost,up){
  if(t-at>1/67||t<at||path.length===0){path.unshift({p,t});if(path.length>N)path.pop();at=t}
  else path[0].p=p;
  m.visible=path.length>2;
  const pos=m.geometry.attributes.position;
  for(let i=0;i<N;i++){
   let v=path[Math.min(i,path.length-1)].p;
   const w=(.047+boost*.12)*(1-i/N)*Math.min(1,i*.3);
   pos.setXYZ(2*i,v.x-up.x*w,v.y-up.y*w,v.z-up.z*w);
   pos.setXYZ(2*i+1,v.x+up.x*w,v.y+up.y*w,v.z+up.z*w);
  }
  pos.needsUpdate=true;m.material.opacity=.33+boost*.42
 }}
}
export function makeEffects(scene,plane){
 const trails=[makeTrail(scene),makeTrail(scene)],r=random(4432);
 const base=seal(),gates=Array.from({length:10},()=>{let g=base.clone();scene.add(g);g.visible=false;return g});
 const trail=Array.from({length:6},(_,i)=>{
  const g=new T.Mesh(new T.OctahedronGeometry(.34),new T.MeshBasicMaterial({color:0xffea8c,transparent:true,depthWrite:false}));scene.add(g);g.visible=false;return g
 });
 const N=118,d=new T.Object3D(),burst=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({side:T.DoubleSide}),N);
 burst.frustumCulled=false;burst.visible=false;scene.add(burst);
 let particles=Array.from({length:N},(_,i)=>{
  const a=tau*i/N;burst.setColorAt(i,new T.Color([0xffffff,0xffc135,0xe14723,0xfff2b2,0xffdf6a][i%5]));
  return {a,rad:4+r()*4.6,speed:r()*6,r:r(),z:r()*.96}
 });
 let hitTime=-10,center=V(),hit=-1;
 const lines=buffer(new Array(6*70).fill(0));
 const wind=new T.LineSegments(lines,new T.LineBasicMaterial({transparent:true,color:0xfffceb,depthWrite:false,opacity:0}));
 let sp=Array.from({length:70},()=>{let a=r()*tau,d=6+r()*16;return [d*cos(a),d*sin(a),r(),.5+r()*1.48]});
 wind.frustumCulled=false;scene.add(wind);
 function reset(f){
  hitTime=-10;hit=-1;burst.visible=wind.visible=false;for(let m of trail)m.visible=false;
  for(let x of trails)x.reset();
  gates.forEach((g,i)=>{
   g.visible=!!f&&!f.free;g.scale.setScalar(1);
   if(g.visible){let o=f.gates[i];g.position.copy(o.p);g.quaternion.setFromUnitVectors(V(0,0,1),o.direction)}
  })
 }
 function pop(t,f,i){hitTime=t;center.copy(f.gates[i].p);hit=i}
 function tick(t,dt,f,camera){
  if(!f)return;
  const b=f.boost;
  plane.updateMatrixWorld(true);const up=V(0,1,0).applyQuaternion(plane.quaternion).addScaledVector(V(1,0,0).applyQuaternion(plane.quaternion),.5);
  for(let i=0;i<2;i++)trails[i].tick(t,plane.localToWorld(plane.userData.tips[i].clone()),dt,b,up);
  if(!f.free){
   for(let i=0;i<10;i++){
    const g=gates[i],o=f.gates[i];
    g.visible=(i>=f.next&&o.z-f.z<380)||(i===hit&&t-hitTime<.38);
    if(!g.visible)continue;
    g.children[3].material.uniforms.clock.value=t;
    g.scale.setScalar(i===hit?1+(t-hitTime)*3.21:i===f.next?1+.015*sin(t*3):.84);
   }
   const o=f.gates[f.next];
   trail.forEach((m,i)=>{
    let dist=(i+1)*9.2;
    m.visible=!!o&&o.z>f.z+dist+5;
    if(m.visible){
     let q=(o.z-f.z-dist)/(o.z-f.z);
     m.position.lerpVectors(f.p,o.p,q);m.rotation.set(t+i,t*.78+i,0);
     m.scale.set(.88,1.2,.88);m.material.opacity=.48+.38*sin(t*3+i);
    }
   });
   let age=t-hitTime;
   burst.visible=age>=0&&age<1.49;
   if(burst.visible){
    particles.forEach(({a,rad,speed,r,z},i)=>{
     const rr=rad+age*(speed+1);
     const s=(1-smooth(age/1.49))*(.33+r*.33);
     d.scale.set(s,s*.49,s);d.rotation.set(r*3+age*5,a+age*14,age*6);
     d.position.copy(center).add(V(rr*cos(a),rr*sin(a)-age*age*3,2-age*(30+z*34)));
     d.updateMatrix();burst.setMatrixAt(i,d.matrix)
    });burst.instanceMatrix.needsUpdate=true;
   }
  }
  wind.visible=b>.04;
  if(wind.visible){
   wind.position.copy(camera.position);wind.quaternion.copy(camera.quaternion);wind.material.opacity=b*.46;
   let p=lines.attributes.position;
   for(let i=0;i<sp.length;i++){
    let [x,y,a,s]=sp[i];let z=-48+((a+t*s*.91)%1)*49;
    p.setXYZ(2*i,x,y,z);p.setXYZ(2*i+1,x,y,z+1.5+3*b)
   }p.needsUpdate=true;
  }
 }
 return {reset,pop,tick}
}
