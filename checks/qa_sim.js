import * as T from 'three';
import {Flight,pathFor} from '../src/flight.js';
import {makeWhale} from '../src/whale.js';
import {makeIslands} from '../src/islands.js';
import {stages,V} from '../src/common.js';
const nothing=()=>{};
const canvas={getContext(){return new Proxy({canvas:this},{get:(v,k)=>k in v?v[k]:k.toString().startsWith('create')?()=>({addColorStop:nothing}):nothing})}};
globalThis.document={createElement(){return canvas}};
const whale=makeWhale(),cw=whale.children.slice(0,6);
const {min,max,abs,hypot}=Math;
const fmt=o=>JSON.stringify(o,(k,v)=>typeof v==='number'?Number(v.toFixed(2)):v);
const record=()=>({v:Infinity,s:[]});
function put(r,v,...s){if(v<r.v){r.v=v;r.s=s}}
function test(n){
 const scene=new T.Scene(),islands=makeIslands(scene),f=new Flight(n),pc=pathFor(n);
 const groups=new Set();islands.route(n,pc);
 let landscape=record(),ground=record(),ball=record(),example=record();
 for(const item of islands.isles)groups.add(item.v);
 scene.updateMatrixWorld(true);
 for(const o of scene.children){
  const gift=groups.has(o),center=o.position.clone(),oid=scene.children.indexOf(o);
  o.traverse(m=>{
   if(!m.geometry||m.material.isShaderMaterial)return;
   const p=m.geometry.attributes.position.array,world=m.matrixWorld,vec=V();
   for(let i=0;i<p.length;i+=3){
    vec.fromArray(p,i).applyMatrix4(world);
    if(-vec.z < -4 || -vec.z>f.km+4)continue;
    const c=pc(-vec.z),difx=abs(vec.x-c.x),dify=abs(vec.y-c.y);
    const d=hypot(max(0,difx-30),max(0,dify-18));
    if(d<landscape.v)put(landscape,d,oid,gift,vec.clone(),center);
    if(!gift&&d<ball.v)put(ball,d,oid,vec.clone(),center);
    if(gift&&d<ground.v)put(ground,d,oid,vec.clone(),center);
    const [x,y]=f.target(-vec.z);
    const dA=hypot(vec.x-c.x-x,vec.y-c.y-y);
    if(dA<example.v)put(example,dA,oid,gift,vec.clone(),center);
   }
  });
 }
 console.log('land',n,fmt({landscape,ground,ball,example}));
}
function story(n,boost,mode=0,aspect=1.6,dt=1/60){
 const camera=new T.PerspectiveCamera(52,aspect,.1,2600),plane=new T.Group(),f=new Flight(n,false,mode===0);
 const pos=V(),v=V(),eye=V();
 const input={boost,x:0,y:0,pointer:mode>1?{x:[0,0,-30,30,-30,30][mode],y:mode>3?-18:18}:null};
 const gates=f.gates.map(g=>({x:g.x,y:g.y,z:g.z,visible:0,invisible:0,visibleNear:0,dx:0,dy:0,samples:0,entry:null,nearest:null,lock:0}));
 let bad=0,maxX=0,maxY=0,near=0,error=0,worst=[],worstNear=0;
 while(!f.ended){
   const next=f.next;
   const before=f.p.clone();
   f.advance(dt,input,(type,i,dist)=>{
     if(type!=='ring'&&type!=='miss')return;
     const g=f.gates[i],dp=before.distanceTo(g.p);
     const pa=before.sub(g.p),pb=f.p.clone().sub(g.p);
     const ta=pa.dot(g.direction),tb=pb.dot(g.direction),actual=pa.clone().lerp(pb,ta/(ta-tb)).length();
     gates[i].dt=dist-actual;
     if(abs(dist-actual)>error)error=abs(dist-actual);
   });
   f.renderCamera(camera,plane,aspect,f.elapsed);camera.updateMatrixWorld(true);
   if(f.next<10){
     const g=f.gates[f.next],d=g.z-f.z;
     pos.copy(g.p).project(camera);
     const x=abs(pos.x),y=abs(pos.y),show=x<1&&y<1;
     maxX=max(maxX,x);maxY=max(maxY,y);
     const item=gates[f.next];item.samples++;
     if(show){item.visible++;if(item.entry===null)item.entry=d;if(d<55)item.visibleNear++}
     else {item.invisible++;if(d>35){bad++;if(x>worstNear){worstNear=x;worst=[f.next,d,pos.x,pos.y]}}}
     item.dx=max(item.dx,x);item.dy=max(item.dy,y);
     if(d<55)near++;
   }
 }
 return {n,mode,boost,aspect,dt,score:f.score,time:f.elapsed,maxX,maxY,bad,worst,error,entry:gates.map(o=>o.entry),blind:gates.map(o=>o.visibleNear===0?1:0)};
}
function shapeTest(n,shift,boost){
 const f=new Flight(n,false,true);let distAuto=record(),distReach=record(),zPeak=-Infinity,camCut=record(),distNone=record();
 const camera=new T.PerspectiveCamera(54,1.6,.1,2800),plane=new T.Group();
 const p=V();
 while(!f.ended){
   f.advance(1/25,{x:0,y:0,boost},nothing);
   if(f.ratio<.2||f.ratio>.8)continue;
   const t=f.elapsed+shift;
   f.renderCamera(camera,plane,1.6,t);f.whale(whale,t,nothing);whale.userData.tick(t*.84,1/25,0);whale.updateMatrixWorld(true);
   const mat=whale.matrixWorld.elements;
   const X=f.base.x,Y=f.base.y,Z=f.base.z,dx=f.dx,dy=f.dy;
   for(let j=0;j<cw.length;j++){
    const m=cw[j],g=m.geometry,h=g.attributes.position.array,t0=g.morphAttributes.position[0].array,t1=g.morphAttributes.position[1].array,[a,b]=m.morphTargetInfluences;
    const c=1-a-b;
    for(let i=0;i<h.length;i+=(j===0?21:6)){
      const x=h[i]*c+t0[i]*a+t1[i]*b,y=h[i+1]*c+t0[i+1]*a+t1[i+1]*b,z=h[i+2]*c+t0[i+2]*a+t1[i+2]*b;
      const az=mat[2]*x+mat[6]*y+mat[10]*z+mat[14]-Z;
      zPeak=max(zPeak,az);
      if(abs(az)>distAuto.v&&abs(az)>distReach.v&&abs(az)>distNone.v)continue;
      const ax=mat[0]*x+mat[4]*y+mat[8]*z+mat[12]-X,ay=mat[1]*x+mat[5]*y+mat[9]*z+mat[13]-Y;
      const cx=max(abs(ax)-30,0),cy=max(abs(ay)-18,0);
      const D1=(ax-dx)**2+(ay-dy)**2+az*az,D2=cx*cx+cy*cy+az*az,D3=ax*ax+ay*ay+az*az;
      if(D1<distAuto.v**2)put(distAuto,Math.sqrt(D1),j,shift,boost,f.z,ax,ay,az);
      if(D2<distReach.v**2)put(distReach,Math.sqrt(D2),j,shift,boost,f.z,ax,ay,az);
      if(D3<distNone.v**2)put(distNone,Math.sqrt(D3),j,shift,boost,f.z,ax,ay,az);
    }
   }
 }
 console.log('whale',n,fmt({zPeak,distAuto,distReach,distNone}));
}
const arg=process.argv[2];
for(let n=0;n<4;n++){
 if(arg==='land')test(n);
 if(arg==='gate')for(const boost of [false,true])for(const aspect of [1.6,390/844])for(let mode=0;mode<6;mode++)console.log('flight',fmt(story(n,boost,mode,aspect)));
 if(arg==='whale')for(let i=0;i<6;i++)shapeTest(n,i*2.41,i%2===1);
}
function offsets(n){
 const f=new Flight(n,false,true);
 const camera=new T.PerspectiveCamera(54,1.6,.1,2800),plane=new T.Group();
 const trials=[[[0,8,4],[0,12,0]],[[0,15,15],[0,21,15],[0,25,3]],[[0,18,41],[0,24,38],[0,32,3],[0,28,20]],[[14,0,0]]];
 const variants=(arg==="trial"?trials:[
   [[0,0,0],[0,0,5],[0,0,10]],
   [[0,0,0],[0,0,12],[0,0,17]],
   [[0,0,0],[0,0,29],[0,0,45],[0,14,0],[0,21,0],[0,10,27],[0,16,14]],
   [[0,0,0],[10,0,0],[17,0,0],[22,0,0]]
 ])[n].map(([x,y,z])=>({offset:[x,y,z],aut:record(),possible:record(),cam:record(),gate:record(),occlusion:0,close:0,frames:0}));
 f.rollAngle=0;
 const samples=26;
 for(let z=f.km*.284;z<f.km*.737;z+=4.15){
   f.z=z;f.ratio=z/f.km;f.base=f.course(z);[f.dx,f.dy]=f.target(z);f.p=f.base.clone().add(V(f.dx,f.dy,0));f.bearing=f.dir(z);f.yaw=f.bearing;f.pitch=f.climb(z);
   f.renderCamera(camera,plane,1.6,2);camera.updateMatrixWorld(true);
   const g=f.gates.find(g=>g.z>z);
   const origin=f.base,cam=camera.position.clone().sub(origin),gate=g.p.clone().sub(origin),ray=gate.clone().sub(cam),len=ray.lengthSq();
   const amp=Math.sin(f.ratio*Math.PI)**[3.6,3.6,4,1.4][n];
   for(let k=0;k<samples;k++){
    const t=(k*5.1471+z*.038)%180;
    f.whale(whale,t,nothing);
    const phase=.76*.84*t+1.44;
    whale.updateMatrixWorld(true);
    const mat=whale.matrixWorld.elements;
    const X=f.base.x,Y=f.base.y,Z=f.base.z,dx=f.dx,dy=f.dy;
    const a=Math.cos(phase),b=Math.sin(phase),c=1-a-b;
    for(const v of variants){
      v.ox=v.offset[0]*amp;v.oy=v.offset[1]*(arg==="trial"?Math.sin(f.ratio*Math.PI)**2:amp);v.oz=v.offset[2]*amp;v.min=Infinity;v.frames++;
    }
    for(let j=0;j<cw.length;j++){
      const m=cw[j],g=m.geometry,h=g.attributes.position.array,t0=g.morphAttributes.position[0].array,t1=g.morphAttributes.position[1].array;
      for(let i=0;i<h.length;i+=j===0?33:15){
       const x=h[i]*c+t0[i]*a+t1[i]*b,y=h[i+1]*c+t0[i+1]*a+t1[i+1]*b,z=h[i+2]*c+t0[i+2]*a+t1[i+2]*b;
       const az=mat[2]*x+mat[6]*y+mat[10]*z+mat[14]-Z;
       const ax=mat[0]*x+mat[4]*y+mat[8]*z+mat[12]-X,ay=mat[1]*x+mat[5]*y+mat[9]*z+mat[13]-Y;
       if(az< -165||ay>67||ax>81||ax< -84)continue;
       for(const v of variants){
        const bx=ax+v.ox,by=ay+v.oy,bz=az-v.oz,px=bx-cam.x,py=by-cam.y,pz=bz-cam.z;
        const u=(px*ray.x+py*ray.y+pz*ray.z)/len;
        if(u>0&&u<=1){
          const dL=(px-u*ray.x)**2+(py-u*ray.y)**2+(pz-u*ray.z)**2;
          if(dL<v.min)v.min=dL;
          if(dL<v.gate.v**2)put(v.gate,Math.sqrt(dL),j,t,f.z,bx,by,bz);
        }
        if(bz< -45)continue;
        const D1=(bx-dx)**2+(by-dy)**2+bz*bz,D2=max(abs(bx)-30,0)**2+max(abs(by)-18,0)**2+bz*bz,D3=px**2+py**2+pz**2;
        if(D1<v.aut.v**2)put(v.aut,Math.sqrt(D1),j,t,f.z,bx,by,bz);
        if(D2<v.possible.v**2)put(v.possible,Math.sqrt(D2),j,t,f.z,bx,by,bz);
        if(D3<v.cam.v**2)put(v.cam,Math.sqrt(D3),j,t,f.z,bx,by,bz);
       }
      }
    }
    for(const v of variants){if(v.min<1)v.occlusion++;if(v.min<16)v.close++}
   }
 }
 for(const v of variants)console.log('offset',n,fmt(v));
}
if(arg==='offset'||arg==='trial')for(const n of [2,3,1,0])offsets(n);
function misses(n){
 let falsePos=0,falseNeg=0,pos=record(),neg=record(),maxDif=0,maxAuto=0,peak=0;
 const f=new Flight(n,false,false);
 for(const g of f.gates){
  for(const sign of [-1,1]){
   for(const velocity of [-17,0,17]){
    for(let dx=5;dx<=12;dx+=.15){
     if(abs(g.x+sign*dx)>30)continue;
     const path=(d)=>{const p=f.course(g.z+d);p.x+=g.x+sign*dx+velocity*d/30;p.y+=g.y;return p};
     let a=-18,b=18;
     for(let i=0;i<17;i++){
       const m=(a+b)/2,h=path(m).sub(g.p).dot(g.direction);
       if(h>0)a=m;else b=m;
     }
     let radial=path(a).distanceTo(g.p);
     if(dx>8.15&&radial<7.97){
       falseNeg++;put(neg,radial,g.z,sign,velocity,dx)
     }
     if(dx<=8.15&&radial>8.65){
       falsePos++;put(pos,-radial,g.z,sign,velocity,dx)
     }
     maxDif=max(maxDif,abs(dx-radial));
    }
   }
  }
 }
 console.log('gate crossing',n,fmt({falsePos,falseNeg,pos,neg,maxDif}));
}
if(arg==='miss')for(let n=0;n<4;n++)misses(n)
function whaleView(n){
 const f=new Flight(n,false,true),cam=new T.PerspectiveCamera(54,1.6,.1,2800),plane=new T.Group();
 const ref=[],test=[],alt=[];
 while(!f.ended){
   f.advance(.05,{x:0,y:0},nothing);
   if(f.ratio<.20||f.ratio>.8)continue;
   f.renderCamera(cam,plane,1.6,f.elapsed);
   cam.updateMatrixWorld();
   const mat=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
   f.whale(whale,f.elapsed,nothing);
   const a=Math.sin(f.ratio*Math.PI);
   const calc=(offX,offY,offZ)=>{
     const p=whale.position.clone().add(V(offX,offY,-offZ));
     const m=mat.clone().multiply(new T.Matrix4().compose(p,whale.quaternion,whale.scale));
     let fit=0,tot=0,eye=0;
     for(const j of [0,1,2,3,4]){
       const g=cw[j].geometry;
       for(let i=0;i<g.attributes.position.count;i+=53){
         const p=V().fromBufferAttribute(g.attributes.position,i).applyMatrix4(m);
         if(p.z>0&&p.z<1&&abs(p.x)<1&&abs(p.y)<1)fit++;
         tot++;
       }
     }
     for(const b of [-1,1]){
       const p=V(b*11.4,0,-29).applyMatrix4(m);
       if(p.z>0&&p.z<1&&abs(p.x)<1&&abs(p.y)<1)eye++;
     }
     return [f.ratio,fit/tot,eye];
   };
   ref.push(calc(0,0,0));
   test.push(calc(n===3?14*a**1.4:0,[8,15,24,0][n]*a*a,[4,15,38,0][n]*a**[3.6,3.6,4,1.4][n]));
   alt.push(calc(n===3?14*a**1.4:0,[8,15,23,0][n]*a*a,[8,34,68,0][n]*a**[3.6,3.6,4,1.4][n]));
 }
 const summary=a=>({at:a.filter((v,i)=>i%50===0).map(v=>+v[1].toFixed(2)),eye:a.filter(v=>v[2]).length/a.length,avg:a.reduce((sum,v)=>sum+v[1],0)/a.length,onscreen:a.filter(v=>v[1]>.05).length/a.length});
 console.log('frame',n,fmt({ref:summary(ref),test:summary(test),alt:summary(alt)}))
}
if(arg==='frame')for(let n=0;n<4;n++)whaleView(n)
