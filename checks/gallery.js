import * as T from 'three';
import {makeAir} from '../src/air.js';
import {makeIslands} from '../src/islands.js';
import {makePlane} from '../src/plane.js';
import {makeWhale} from '../src/whale.js';
import {makeFlock} from '../src/flock.js';
import {V,random,stages} from '../src/common.js';
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,alpha:false});
const camera=new T.PerspectiveCamera(40,1.6,.12,2700),scene=new T.Scene();
const air=makeAir(scene),clouds=scene.children.filter(o=>o.material?.uniforms?.map);
const oldscene=new T.Scene(),library=makeIslands(oldscene);
const sun=scene.children.find(o=>o.isDirectionalLight);
const amber=new T.PointLight(0xffceb3,0,60,2);scene.add(amber);
const sky=scene.children.find(o=>o.material?.uniforms?.sund);
const layer=new T.Group();scene.add(layer);
const plane=makePlane(),whale=makeWhale();
const life=new T.Group(),fauna=makeFlock(life);
const [animals,lights,aura]=life.children;
const [flock,fish,fishGlow,wakes]=animals.children;
const pi=Math.PI;
const [aspect,cx]=[1.6,.5];
const H=d=>2*d*Math.tan(camera.fov*pi/360),W=d=>aspect*H(d);
const at=(x,y,d)=>new T.Vector3((x-.5)*W(d),(.5-y)*H(d),-d).applyMatrix4(camera.matrixWorld);
const tx=new T.Object3D();
const model=(g,x,y,d,s,ry=0,rx=0,rz=0)=>{
 g.position.copy(at(x,y,d));g.scale.setScalar(s);
 g.rotation.set(rx,ry,rz,'YXZ');layer.add(g);g.updateMatrixWorld();return g;
};
function isle(id,x,y,w,d,ry,angle=.32) {
 const item=library.isles[id];
 const g=model(item.v.clone(),x,y,d,w*W(d)/(item.h===11?28:46),ry);
 if(item.m)g.children[2].rotation.z=angle;
 return g;
}
const balloon=(i,x,y,h,d)=>model(library.balloons[i].v.clone(),x,y,d,h*H(d)/24,1.02,0,Math.sin(d)*.05);
function cloud(type,x,y,w,d,height=.59) {
 const mesh=clouds[type%4].clone();mesh.visible=true;
 model(mesh,x,y,d,1);
 mesh.scale.set(W(d)*w,W(d)*w*height,1);
}
function biplane(x,y,w,d,yaw,pitch,roll,t){
 model(plane,x,y,d,w*W(d)/8,yaw,pitch,roll);plane.userData.tick(t,.016,roll,38);
}
function leviathan(x,y,w,d,yaw,pitch,roll,t,night) {
 model(whale,x,y,d,w*W(d)/100,yaw,pitch,roll);whale.userData.tick(t,.016,night);
}
function lanterns(marks,n=20) {
 const rand=random(1834);
 for(let j=0;j<n;j++){
  const x=.03+rand()*.94,y=.14+rand()*.68;
  if((x>.465&&x<.82&&y>.184&&y<.665)||(x>.12&&x<.34&&y>.216&&y<.514)) continue;
  marks.push([x,y,.008+rand()*.016,145+rand()*110]);
 }
 marks.forEach(([x,y,h,d],i)=>{
  const s=h*H(d)/2.52;
  tx.position.copy(at(x,y,d));tx.scale.setScalar(s);
  tx.rotation.set(.094*Math.sin(i),i*.613,.145*Math.cos(i+.72));tx.updateMatrix();
  lights.setMatrixAt(i,tx.matrix);
  lights.setColorAt(i,new T.Color([0xff7528,0xffac4a,0xe25520][i%3]));
 });
 lights.count=aura.count=marks.length;lights.visible=aura.visible=true;
 lights.instanceMatrix.needsUpdate=lights.instanceColor.needsUpdate=true;
 layer.add(lights,aura);
}
function gulls(x,y,d,k,t) {
 const g=animals;
 fauna.tick(t,.02,camera,V(0,115,0),0,'title',.25);
 g.visible=flock.visible=true;fish.visible=fishGlow.visible=wakes.visible=false;
 const base=at(x,y,d);
 model(g,x,y,d,k);
 g.position.add(V(-7*k,-8*k,94*k));
}
function school(curve,phase,n=42) {
 const rand=random(8384),g=animals;
 layer.add(g);g.position.set(0,0,0);g.rotation.set(0,0,0);g.scale.setScalar(1);
 g.visible=true;flock.visible=false;
 for(const o of [fish,fishGlow,wakes]){o.visible=true;o.count=n}
 const path=new T.CatmullRomCurve3(curve.map(([x,y,d])=>at(x,y,d)));
 for(let j=0;j<n;j++){
  const u=(j+rand()*.79)/n,base=path.getPoint(u),v=path.getTangent(u);
  const factor=rand()*.7+.42;
  tx.position.copy(base.add(V((rand()-.5)*4,(rand()-.5)*4,(rand()-.5)*4)));
  tx.scale.setScalar(factor*.64);
  tx.rotation.set(Math.atan2(v.y,Math.hypot(v.x,v.z)),Math.atan2(-v.x,-v.z),rand()-.5,'YXZ');
  tx.updateMatrix();fish.setMatrixAt(j,tx.matrix);
  fish.geometry.attributes.beat.setX(j,j*.51+phase);
 }
 fish.geometry.attributes.beat.needsUpdate=fish.instanceMatrix.needsUpdate=true;
}
function setup(i,pitch,fov,t,sx,sy,h=132) {
 layer.clear();camera.position.set(0,h,0);camera.rotation.set(pitch,0,0);
 camera.fov=fov;camera.updateMatrixWorld();camera.updateProjectionMatrix();
 library.route(i,()=>V(0,115,0));library.tick(t,camera,stages[i].night);
 air.grade(i,i,0);air.tick(t,camera,false);
 for(const c of clouds)c.visible=false;
 const sunDir=at(sx,sy,150).sub(camera.position).normalize();
 sky.material.uniforms.sund.value.copy(sunDir);
 sun.position.set(sx<.5?-.68:.68,.69,.44);
 scene.fog.density=[.0025,.0031,.0026,.0027][i];
 scene.children.find(o=>o.isPoints).material.opacity=[.28,.32,.92,.25][i];
}
function morning() {
 setup(0,.031,41,5.2,.153,.145);
 cloud(2,.025,.52,.55,360);
 cloud(3,.69,.47,.71,714);
 cloud(0,1.04,.38,.49,318);
 cloud(0,.45,.61,.49,510);
 cloud(1,.24,.74,.62,390);
 cloud(3,.9,.83,.59,265);
 cloud(2,.45,.88,.37,184);
 cloud(0,.11,1.05,.76,144);
 cloud(1,.71,.99,.53,112);
 cloud(3,1,.93,.45,82);
 isle(0,.797,.632,.284,124,-.29,.61);
 isle(6,.154,.755,.102,312,.59);
 isle(1,.566,.721,.062,237,0);


 balloon(0,.64,.24,.161,177);
 balloon(1,.694,.279,.081,223);
 balloon(2,.91,.347,.094,236);
 gulls(.395,.179,75,.92,4.2);
 biplane(.344,.51,.503,15.1,-2.426,-.47,.137,4.88);
}
function dusk() {
 setup(1,.061,43,8.22,.703,.294,143);
 cloud(3,.92,.516,.53,550);cloud(1,.208,.519,.57,517);cloud(2,.484,.552,.37,769);
 cloud(0,.78,.57,.55,708);cloud(0,.148,.852,.68,206);cloud(3,.835,.957,.76,209);
 cloud(1,.485,.872,.42,336);cloud(2,.058,.849,.62,86);cloud(3,.94,.98,.43,111);
 isle(0,.218,.608,.298,116,.48);
 isle(15,.427,.64,.094,269,-.17);
 isle(6,.851,.625,.128,219,-.5);
 isle(1,.575,.69,.043,291,0);
 isle(1,.936,.492,.05,339,-.21);


 balloon(0,.502,.283,.089,253);
 balloon(2,.532,.33,.046,295);
 lanterns([[.1,.3,.081,42],[.063,.392,.043,72],[.146,.677,.034,61],[.128,.71,.021,89],[.427,.356,.042,74],[.617,.19,.025,107],[.831,.142,.052,55],[.908,.243,.083,48],[.866,.277,.022,102],[.952,.717,.061,76],[.904,.794,.039,97],[.352,.749,.038,76],[.382,.794,.026,103],[.506,.861,.071,61],[.053,.788,.117,35],[.374,.212,.031,92],[.679,.759,.074,37],[.364,.347,.015,107],[.645,.396,.019,120],[.56,.218,.021,120],[.574,.269,.015,146]],22);
 biplane(.609,.528,.271,24.4,-.595,.158,.227,1.34);
}
function night() {
 setup(2,.208,47,10.74,.156,.326);
 cloud(0,.047,.732,.6,492);cloud(3,.311,.871,.371,530);cloud(2,.946,.755,.63,538);
 cloud(1,.362,.974,.435,249);cloud(3,.811,1.068,.53,271);
 cloud(2,.01,.959,.43,152);cloud(0,.95,.992,.5,190);
 isle(0,.125,.784,.155,192,.87);
 isle(6,.894,.774,.113,304,-.21);
 isle(1,.786,.816,.068,288,0);
 isle(1,.26,.758,.053,355,0);
 leviathan(.581,.388,.611,98,1.87,.133,.072,.31,1);
 biplane(.328,.615,.162,32,-.751,.057,.132,4.63);
 school([[1.075,.464,52],[.86,.647,66],[.719,.685,83],[.578,.742,54],[.413,.828,44],[.18,.982,32]],.9,62);
}
function dawn() {
 setup(3,.032,39,12.1,.437,.248);
 cloud(1,.108,.565,.64,490);cloud(0,.38,.609,.49,502);cloud(3,.901,.536,.66,460);
 cloud(1,.607,.64,.45,359);cloud(2,.315,.789,.63,274);cloud(0,.815,.886,.77,279);
 cloud(3,.03,.949,.58,114);cloud(0,.415,1,.63,155);cloud(3,1.082,.883,.68,128);
 isle(6,.193,.654,.213,103,.16);
 isle(0,.389,.651,.092,242,.14);


 isle(1,.057,.513,.036,327,0);
 leviathan(.706,.233,.335,219,1.44,.051,.15,1.02,.24);
 gulls(.389,.434,137,1.09,1.2);
 biplane(.678,.625,.562,14.4,1.897,-.429,.04,3.98);
}
window.render=(index,width)=>{
 renderer.setSize(width,Math.round(width/1.6));
 [morning,dusk,night,dawn][index]();
 if(index===2){
   amber.intensity=123;amber.position.copy(plane.position).add(V(2.1,4.7,5.2));
 }else{amber.intensity=0}
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 sun.castShadow=true;
 const target=layer.children.find(o=>o.isGroup&&o!==plane&&o!==whale&&o!==animals);
 sun.target.position.copy(target.position);sun.target.updateMatrixWorld();
 sun.position.multiplyScalar(142).add(sun.target.position);
 const sc=sun.shadow.camera,sz=[34,31,29,24][index];
 sc.left=sc.bottom=-sz;sc.right=sc.top=sz;sc.far=230;sc.near=38;
 sc.updateProjectionMatrix();sun.shadow.bias=-.00020;sun.shadow.normalBias=.108;
 sun.shadow.mapSize.set(2048,2048);
 target.traverse(o=>{if(o.isMesh&&o.material.isMeshStandardMaterial)o.castShadow=o.receiveShadow=true});
 renderer.render(scene,camera);
 const c=document.createElement('canvas');c.width=width;c.height=width/1.6;
 const ctx=c.getContext('2d');
 ctx.filter='saturate(107%) contrast(106%)';ctx.drawImage(renderer.domElement,0,0);
 ctx.filter='brightness(110%) blur('+Math.round(width*.009)+'px)';ctx.globalCompositeOperation='screen';ctx.globalAlpha=index===2?.064:.08;
 ctx.drawImage(renderer.domElement,0,0);
 ctx.resetTransform();ctx.filter='none';ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
 const vignette=ctx.createRadialGradient(width*.5,c.height*.44,width*.174,width*.5,c.height*.44,width*.667);
 vignette.addColorStop(0,'rgba(14,5,37,0)');vignette.addColorStop(1,'rgba(21,7,47,.215)');
 ctx.fillStyle=vignette;ctx.fillRect(0,0,width,c.height);
 return c.toDataURL('image/jpeg',.979);
};
window.cloudsReady=()=>clouds.every(c=>c.material.uniforms.map.value.image?.complete);
