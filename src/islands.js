import * as T from 'three';
import {V,tau,random,buffer,stages} from './common.js';
const {sin,cos,PI}=Math, raw=new Map();
function shape(key,make){if(!raw.has(key))raw.set(key,make());return raw.get(key)}
const paint=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.9,side:T.DoubleSide});
const light=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
class Batch{
 p=[]; rgb=[]; i=[];
 add(g,c,x,y,z,sx,sy,sz,rz=0,ry=0,rx=0){
  const col=c.isColor?c:new T.Color(c),m=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ'));
  const a=g.attributes.position,idx=g.index,w=V(),o=this.p.length/3;
  for(let i=0;i<a.count;i++){
   w.fromBufferAttribute(a,i);w.set(w.x*sx,w.y*sy,w.z*sz).applyMatrix4(m);
   this.p.push(x+w.x,y+w.y,z+w.z);this.rgb.push(col.r,col.g,col.b);
  }
  if(idx)for(let i=0;i<idx.count;i++)this.i.push(idx.getX(i)+o);
  else for(let i=0;i<a.count;i++)this.i.push(i+o);
 }
 face(a,b,c,color){
  let col=color.isColor?color:new T.Color(color),k=this.p.length/3;
  for(let p of [a,b,c]){this.p.push(...p);this.rgb.push(col.r,col.g,col.b)}
  this.i.push(k,k+1,k+2);
 }
 box(...args){this.add(shape('box',()=>new T.BoxGeometry()),...args)}
 tube(c,x,y,z,r1,r2,h,n=10,rz=0,rx=0,ry=0){this.add(shape([r1,r2,n].join(),()=>new T.CylinderGeometry(r1,r2,1,n)),c,x,y,z,1,h,1,rz,ry,rx)}
 stone(c,x,y,z,w,h,d,n=0,rz=0,ry=0){this.add(shape('rock'+n,()=>new T.DodecahedronGeometry(1,n)),c,x,y,z,w,h,d,rz,ry)}
 ellipse(c,x,y,z,w,h,d){this.add(shape('disk',()=>new T.CylinderGeometry(1,1,1,12)),c,x,y,z,w,h,d)}
 build(mat=paint){
  let g=buffer(this.p,this.rgb,this.i);g.computeVertexNormals();g.computeBoundingSphere();let m=new T.Mesh(g,mat);
  return m
 }
}
const cream=0xffecc7,red=0xe34d30,dark=0x3a3643,navy=0x234660,ochre=0xef9c29,teal=0x247c80;
const metal=0x645055,stone=0xd5bb93;
function lighthouse(b,l,x,z){
 b.tube(stone,x,.48,z,5.1,5.5,1,16);b.tube(navy,x,1.22,z,4,4.3,.63,16);
 for(let j=0;j<5;j++)b.tube(j%2?red:cream,x,3.5+j*4,z,3.95-.33*(j+1),3.95-.33*j,4.01,16);
 b.box(navy,x,2.95,z+3.79,1.7,3.2,.24);
 for(let j=0;j<4;j++){
  b.box(navy,x,6.8+j*3.7,z+3.57-j*.31,1.02,1.76,.17);
  l.box(0xffcd65,x,7+j*3.7,z+3.69-j*.31,.61,1,.1);
 }
 b.tube(navy,x,21.9,z,3.66,2.42,1.1,20);b.tube(red,x,22.53,z,3.72,3.72,.39,20);
 b.tube(navy,x,23.71,z,3.67,3.67,.13,20);
 b.tube(cream,x,24.1,z,2.05,2.05,2.8,16);
 l.tube(0xffdc82,x,24.87,z,2.05,2.05,2.33,16);
 for(let i=0;i<12;i++){
  let a=i*tau/12;b.box(navy,x+3.56*cos(a),23.14,z+3.56*sin(a),.12,1.18,.12);
  b.box(navy,x+2.05*cos(a),24.86,z+2.05*sin(a),.16,2.63,.16);
 }
 b.tube(navy,x,26.15,z,2.68,2.68,.35,20);
 b.tube(red,x,27.55,z,.22,2.7,2.6,16);
 b.tube(dark,x,30.3,z,.067,.11,3.9,6);
 b.stone(ochre,x,29.1,z,.43,.43,.43);
 b.face([x,32,z],[x+5.6,31.8,z-.4],[x,30.5,z],red);
}
function mill(b,l,x,z){
 b.tube(stone,x,.35,z,4.1,4.5,.7,12);
 b.tube(cream,x,6.4,z,2.5,4.1,12.1,12);
 b.tube(teal,x,12.36,z,3.3,3.33,.54,12);
 b.tube(red,x,14.58,z,.18,3.4,4.12,12);
 b.tube(metal,x,6.76,z,3.57,3.57,.37,12);b.box(dark,x,1.9,z+3.85,1.65,3.3,.26);
 for(let i=-1;i<=1;i+=2)l.box(0xffdb77,x+1.4*i,5.1,z+3.1,.78,1.45,.18);
 let blade=new Batch();
 for(let j=0;j<4;j++){
  let a=j*tau/4;
  function part(c,u,v,xs,ys,zs,w=0){blade.box(c,u*cos(a)-v*sin(a),v*cos(a)+u*sin(a),w,xs,ys,zs,a)}
  part(metal,0,4.8,.26,9.6,.27,.13);
  part(cream,.89,6.25,1.64,6.23,.19);
  part(red,.89,8.72,1.67,.64,.25);
  for(let j=0;j<4;j++)part(stone,.89,3.35+j*1.28,1.78,.089,.25);
 }
 blade.tube(red,0,0,.41,.62,.79,.87,10,0,PI/2);
 let m=blade.build();m.position.set(x,11.7,z+3.55);return m
}
function home(b,l,x,z,w,h,d,c,trim,ang=0){
 const part=(col,xx,yy,zz,sx,sy,sz,rz=0,batch=b)=>batch.box(col,x+xx*cos(ang)+zz*sin(ang),yy,z+zz*cos(ang)-xx*sin(ang),sx,sy,sz,rz,ang);
 part(c,0,h*.5,0,w,h,d);part(stone,0,.33,0,w+.15,.69,d+.15);
 const roof=h+w*.18;
 for(let s of [-1,1]){
  part(trim,w*.27*s,roof,0,w*.7,.42,d+.84,-s*.62);
  part(navy,s*w*.316,h*.51,d*.5,.89,1.58,.18);
  part(0xffda7a,s*w*.316,h*.53,d*.5+.1,.68,1.14,.11,0,l);
  part(navy,w*.5*s,h*.56,0,.18,1.6,1.06);
  part(0xffe38e,(w*.5+.11)*s,h*.56,0,.11,1.22,.73,0,l);
 }
 part(c,0,h-.06,0,w*.56,w*.56,d*.996,PI/4);
 part(dark,0,1.33,d*.5,1.3,2.75,.24);
 part(cream,w*.3,h+w*.33,-d*.25,.89,2,.96);
 part(metal,w*.3,h+w*.33+1,-d*.25,1.14,.36,1.12);
}
function clock(b,l){
 b.box(cream,0,12,0,7,24,7);b.box(navy,0,17,0,7.9,.8,7.9);b.box(navy,0,24,0,8.1,.65,8.1);
 b.tube(teal,0,29,0,1.1,5.5,9.9,4,0,0,PI/4);
 b.stone(ochre,0,34,0,1,1,1);b.tube(dark,0,36,0,0,.25,4,6);
 for(let i=0;i<4;i++){
  let a=i*PI/2;
  for(let j=0;j<3;j++){
   let w=3.57+j*.16;(j===2?l:b).add(shape('circle',()=>new T.CircleGeometry(1,24)),[dark,ochre,0xffecc3][j],sin(a)*w,20.63,cos(a)*w,2.7-j*.27,2.7-j*.27,1,0,a);
  }
  b.box(dark,sin(a)*4,21.53,cos(a)*4,.26,1.94,.24,0,a);
  b.box(dark,sin(a)*4+cos(a)*.59,20.34,cos(a)*4-sin(a)*.59,1.5,.29,.24,-.45,a);
  for(let k=0;k<3;k++)b.box(teal,sin(a)*3.5,4+4*k,cos(a)*3.5,1.87,2.6,.29,0,a);
 }
}
function observatory(b,l){
 b.tube(cream,0,4,0,9,10,8,20);b.tube(navy,0,8,0,10.2,10.2,.79,24);
 b.add(shape('dome',()=>new T.SphereGeometry(9,20,10,0,tau,0,PI/2)),teal,0,8.25,0,1,1,1);
 for(let i=0;i<16;i++){
  let a=i/16*tau;l.box(0xffc06b,9.39*sin(a),5.9,9.39*cos(a),1.57,3.3,.49,0,a);
 }
 b.tube(ochre,0,16,7,1.88,1.52,12,16,0,1.04);b.tube(dark,0,19,12,2.06,2.06,2,16,0,1.04);
 l.tube(0x75e7fb,0,19.53,12.99,1.68,1.68,.27,16,0,1.04);
}
const grasses=[[0x9cc758,0x6cad4b,0x3c9956,0xe7ce66],[0xe9aa51,0xd98a33,0xb86640,0xffdc85],[0x369895,0x244e76,0x326d7c,0x93ddd6],[0xb2c263,0x83a652,0x3c8254,0xf4d06c]];
const leaf=[[0x538d38,0x74ae39,0x2c7353,0x94bf35],[0xbc3923,0xd26d22,0xf8a426,0xb44226],[0x31719c,0x287684,0x31446e,0x54aaa3],[0xe9909d,0xfcafb1,0xec808b,0xf9bcbc]];
function isle(type,season,seed){
 let r=random(seed*924+2),g=new T.Group(),b=new Batch(),l=new Batch(),rotor=[];
 let grass=grasses[season],leafs=leaf[season],rock=[0x755e54,0x877166,0xafa293,0x4c5061,0xa07857];
 const size=type===0?14:23,n=type===0?13:23;
 let prev;
 for(let j=0;j<8;j++){
   const cur=[];for(let i=0;i<n;i++){
    const a=i*tau/n,rad=size*[.001,.69,.98,1,.94,.81,.53,.08][j]*(.91+.16*r()),h=[0,.02,-.65,-2.54,-5,-13,-21,-30][j]*size/23;
    cur.push([sin(a)*rad,h*(.75+r()*.48),cos(a)*rad*.9])
   }
   if(prev)for(let i=0;i<n;i++){
    let k=(i+1)%n;
    let color=j<4?grass[Math.min(2,Math.floor(r()*2)+Math.max(0,j-2))]:rock[Math.floor(r()*5)];
    b.face(prev[i],cur[i],cur[k],color);b.face(prev[i],cur[k],prev[k],j<3?grass[0]:color);
   }prev=cur;
 }
 for(let j=0;j<n;j++){
  let a=j*tau/n,rad=size*(r()*.13+.79),x=sin(a)*rad,z=cos(a)*rad*.89;
  let d=(.067+r()*.145)*size,h=size*(.1+r()*.34);
  b.stone(rock[j%5],x,-h-1.72,z,d,h,d,.0,0,a);
  b.stone(grass[1+j%2],x,-1.84,z,d*1.1,1.4+r()*1.87,d*1.25,0,0,a);
  if(j%4===1&&type){b.stone(rock[j%5],x*.96,-h*2.41,z,1.4,1.87,1.3)}
 }
 if(type){
  // Village lanes, hand laid foundations and planted borders.
  b.ellipse(0xd3b475,0,.154,.38,7,.23,7);
  b.box(0xdabf81,0,.14,9.55,2.64,.12,18);
  if(type===1)lighthouse(b,l,-1,0);
  if(type===2)rotor.push(mill(b,l,0,0));
  if(type===3)clock(b,l);
  if(type===4)observatory(b,l);
  if(type===5){
   home(b,l,0,0,11,9.8,10,cream,red);
   b.tube(cream,-4,10,.7,2.25,2.25,11,10);b.tube(teal,-4,18.5,.7,0,3.61,6,10);
   b.box(red,0,6.35,5.2,5.4,3.28,.4);b.box(cream,0,6.35,5.55,3.77,2,.31);
   for(let s of [-1,1])b.box(red,s*.88,6.64,5.78,2,.19,.17,s*.43);
  }
  let a0=r()*.36;
  for(let j=0;j<6;j++){
   let a=a0+(j+.58)*tau/6,rad=10+r()*4.2;
   let x=sin(a)*rad,z=cos(a)*rad;
   b.ellipse(grass[2],x+1,.12,z,4,.16,4);
   home(b,l,x,z,3.9+r()*2.5,3.56+r()*3.3,4.1+r()*2.1,[cream,0xe2ba82,0xfff1cb][j%3],[red,teal,red,ochre][j%4],r()-.5);
  }
 }
 for(let j=0;j<(type?38:18);j++){
  const a=(j+r())*2.4,rad=type?15+r()*5.22:r()*12.65;
  const x=sin(a)*rad,z=cos(a)*rad*.9;
  if(z>0&&Math.abs(x)<2.6)continue;
  let h=(1.64+r()*5.7)*(z>9?.63:1);
  b.ellipse(grass[2],x+.56,-.03,z,h*.45,.28,h*.31);
  b.tube(metal,x,h*.23,z,.17,.28,h*.63,5);
  const c=leafs[j%4];
  if(j%3===0||season===2){
   b.tube(c,x,h*.78,z,.0,h*.27,h*1.21,7);
   if(j%6===0)b.tube(c,x,h*1.08,z,0,h*.213,h*.95,7);
  }else{
   b.stone(c,x,h*.74,z,h*.4,h*(j%3===1?.45:.84),h*.4,0,.029,a);
   if(j%4===2)b.stone(leafs[(j+1)%4],x+.8,h*.61,z+.31,h*.37,h*.39,h*.4);
  }
 }
 if(type!==0)for(let i=0;i<61;i++){
  let a=r()*tau,rad=13+r()*7,x=sin(a)*rad,z=cos(a)*rad*.9;
  (i%5===0?l:b).stone([cream,red,0xffbd2a,grass[3]][i%4],x,.26,z,.23,.39,.23);
 }
 g.add(b.build(),l.build(light),...rotor);g.userData.mill=rotor.length>0;return g;
}
function balloon(color,other){
 let b=new Batch(),l=new Batch(),g=new T.Group();
 let h=[-7,-4.3,-1,2,5.5,8.3,10.4,11.2],rs=[1.6,3.5,5.63,6.31,6.22,5,2.72,.0];
 for(let j=0;j<24;j++){
  let a=tau*j/24,a1=tau*(j+1)/24;const p=(i,a)=>[cos(a)*rs[i],h[i],sin(a)*rs[i]];
  const col=Math.floor(j/2)%2?other:color;
  for(let i=0;i<h.length-1;i++){
   let m=(i===0||i===6)?ochre:col;
   b.face(p(i,a),p(i+1,a),p(i+1,a1),m);b.face(p(i,a),p(i+1,a1),p(i,a1),m)
  }
 }
 b.tube(navy,0,-7,0,1.85,1.81,.5,16);
 for(let i of [-1,1])for(let j of [-1,1])b.box(metal,i,-9,j,.075,4,.075);
 b.box(0x9c5932,0,-11.9,0,2.34,2.34,2.34);b.box(ochre,0,-10.95,0,2.55,.44,2.55);
 l.stone(0xffcf61,0,-8.4,0,.52,1,.52);
 g.add(b.build(),l.build(light));return g
}
function makeWater(){
 const geo=new T.PlaneGeometry(1,1,12,15);
 const material=new T.ShaderMaterial({
  transparent:true,side:T.DoubleSide,depthWrite:false,
  uniforms:{clock:{value:0},tint:{value:new T.Color()}},
  vertexShader:`varying vec2 v;uniform float clock;
  void main(){v=uv;vec3 p=position;p.x+=(sin(uv.y*9.+clock)+sin(uv.y*6.-clock))*.072*(1.-uv.y);
   p.z+=.22*sin(uv.x*8.+clock)+.07*sin(uv.y*22.-clock*3.);
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  fragmentShader:`varying vec2 v;uniform float clock;uniform vec3 tint;
  void main(){float m=v.x*7.+sin(v.y*8.-clock)*.19;
   float a=fract(sin(floor(m)*274.78)*8492.542);
   float f=smoothstep(.11,.55,v.y+a*.13)*smoothstep(.0,.12,v.x)*smoothstep(.0,.12,1.-v.x);
   float w=sin(v.y*16.+clock*4.+a*23.);
   gl_FragColor=vec4(mix(tint,vec3(1.),.1+w*.16+a*.27),f*(.73+w*.13));}`
 });return new T.Mesh(geo,material)
}
export function makeIslands(scene){
 const stock=new Map(),isles=[],balloons=[],water=makeWater();
 const bl=[balloon(red,cream),balloon(teal,cream),balloon(ochre,red)];
 function base(type,season){
  const key=type+'x'+season;
  if(!stock.has(key))stock.set(key,isle(type,season,type+season*17));return stock.get(key)
 }
 function put(type,season,x,y,z,s=1,rot=0,fall=false){
  let v=base(type,season).clone();
  let it={v,x,y,z,s,rot,h:[11,32.3,22,38,21,22][type],m:v.userData.mill?v.children[2]:null};
  v.position.set(x,y,z);v.rotation.y=rot;v.scale.setScalar(s);scene.add(v);isles.push(it);
  if(fall){
   let w=water.clone();w.scale.set(4.66,78,1);w.position.set(0,-39,18.6);v.add(w);
   let d=w.clone();d.scale.x=1.36;d.scale.y=47;d.position.set(3.37,-23.7,18.8);v.add(d);
  }
 }
 function float(n,x,y,z,s=1){
  let v=bl[n%3].clone();v.scale.setScalar(s);v.position.set(x,y,z);scene.add(v);balloons.push({v,x,y,z,s})
 }
 function clear(){for(let a of [...isles,...balloons])a.v.removeFromParent();isles.length=balloons.length=0}
 function titleView(aspect){
  clear();
  const wd=Math.min(1.35,aspect/1.64),r=random(355);
  put(1,0,62.7*wd,72,-112,.92,-.34,true);put(2,0,-107*wd,61,-182,1.17,.18,true);
  put(0,0,111*wd,59,-227,.59);put(2,0,183*wd,76,-377,1.36,.6);
  put(0,0,-32*wd,41,-111,.48);put(0,0,17*wd,17,-232,1.13);
  put(5,0,-136*wd,25,-344,1.29,.51);put(1,0,-61*wd,29,-264,1.2);
  for(let i=0;i<11;i++)put(i%4===1?2:0,0,(r()-.5)*600*wd,r()*60-26,-190-r()*432,r()*1.6+.4,r()*.9-.45);
  float(0,-25*wd,104,-149,.48);float(1,-25*wd,96,-190,.34);
  float(2,105*wd,120,-180,.46);float(0,98*wd,115,-179,.3);
 }
 function route(idx,path){
  clear();let r=random(377+idx*52),end=stages[idx].km,theme=[2,3,4,5][idx];
  for(let j=0;j<14;j++){
   let z=(j+.5)*end/14,side=j%2?-1:1,p=path(z),s=.8+r()*.99;
   put([theme,0,1,theme,0,5,theme][j%7],idx,p.x+side*(47+27*s+r()*41),p.y-24+r()*47,-z,s,-side*.57,j%3===0);
   const q=r()*2;
   put(0,idx,path(z-53).x-side*(83+r()*95),p.y-69+77*r(),-z+53,.61+q,.0);
   put(j%3===0?theme:0,idx,p.x+side*(170+r()*125),p.y-50+66*r(),-z-70,1.4+r()*1.9,-side*.61);
   if(j%3===0||idx===1)float(j+idx,p.x-side*(46+r()*28),p.y+23+r()*44,-z,.47+r()*.75);
  }
  for(let i=0;i<19;i++){
   let z=r()*end,p=path(z);
   put(i%3?0:theme,idx,p.x+(r()-.5)*208,p.y-r()*22-78,-z,.8+r()*.7,.28,i%2===0)
  }
  let p=path(end);put(theme,idx,p.x-21,p.y-60,-end-98,2.14,.12,true);
  put(1,idx,p.x+83,p.y-15,-end-125,1.71,-.39,true);
  for(let j=0;j<12;j++)put(j%2?0:theme,idx,p.x+(r()-.5)*740,p.y-85+r()*100,-end-162-r()*401,1+r()*1.65,r()-.5);
 }
 function tick(t,camera,night){
  water.material.uniforms.clock.value=t;water.material.uniforms.tint.value.setRGB(.34,.85,.99).multiplyScalar(1-night*.65);
  for(const o of isles){
   o.v.visible=camera.position.distanceToSquared(o.v.position)<970*970;
   if(!o.v.visible)continue;
   o.v.position.y=o.y+Math.sin(t*.37+o.x+o.z)*1.23;
   if(o.m)o.m.rotation.z=t*(.49+.13*sin(o.z))+o.z;
  }
  for(const {v,y,x} of balloons){v.position.y=y+2.7*sin(t*.51+x);v.rotation.z=sin(.44*t+x)*.078;v.rotation.y=t*.086+x}
 }
 return {titleView,route,tick,isles,balloons}
}
