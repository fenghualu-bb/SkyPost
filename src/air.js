import * as T from 'three';
import c0 from '../assets/c0.png';import c1 from '../assets/c1.png';import c2 from '../assets/c2.png';import c3 from '../assets/c3.png';
import {V,tau,mix,random,stages,codeColor,shader,buffer} from './common.js';
const noise=`
float hash(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
 p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float noise2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){return noise2(p)*.55+noise2(p*2.1)*.27+noise2(p*4.3)*.12+noise2(p*9.5)*.06;}
`;
export function makeAir(scene){
 const sun=new T.DirectionalLight(0xffffff,2),hemi=new T.HemisphereLight();scene.add(hemi,sun);
 scene.fog=new T.FogExp2(0xb3e1ee,.0024);
 const u={};for(const k of ['hi','mid','lo','horizon','low','light','lit','deep','sea','haze'])u[k]={value:new T.Color()};
 u.tim={value:0};u.sund={value:V()};u.nite={value:0};u.sunset={value:0};
 function grade(a,b,f){
  let A=stages[a],B=stages[b];
  for(let [k,list] of [['sky',['hi','mid','lo','horizon']],['cloud',['low','light','lit']],['water',['deep','sea']]]){
   list.forEach((key,i)=>u[key].value.copy(codeColor(A[k][i])).lerp(codeColor(B[k][i]),f));
  }
  u.nite.value=mix(A.night,B.night,f);
  u.sunset.value=mix([0,1,0,1][a],[0,1,0,1][b],f);
  u.sund.value.fromArray(A.sun).lerp(V(...B.sun),f).normalize();
  u.haze.value.copy(codeColor(A.fog)).lerp(codeColor(B.fog),f);
  scene.fog.color.copy(u.haze.value).convertSRGBToLinear();
  sun.color.set(A.sunlight).lerp(new T.Color(B.sunlight),f);sun.intensity=mix(A.sunpow,B.sunpow,f);
  sun.position.copy(u.sund.value);sun.position.y=Math.max(.47,sun.position.y);sun.position.z+=.77;sun.position.x-=.37;
  hemi.color.set(A.hemi[0]).lerp(new T.Color(B.hemi[0]),f);hemi.groundColor.set(A.hemi[1]).lerp(new T.Color(B.hemi[1]),f);hemi.intensity=mix(A.hemi[2],B.hemi[2],f);
 }
 grade(0,0,0);
 const sphere=new T.Mesh(new T.SphereGeometry(2300,32,20),shader(`
 varying vec3 dir;
 void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,`
 varying vec3 dir;
 uniform vec3 hi,mid,lo,horizon,deep,sea,sund,light,lit;
 uniform float tim,nite,sunset;
 ${noise}
 void main(){
  vec3 d=normalize(dir);
  float h=max(.0,d.y);
  vec3 col=mix(horizon,mid,smoothstep(-.06,.20,h));
  col=mix(col,hi,1.-exp(-h*2.42));
  float s=max(dot(d,sund),.0),r=distance(sund,d);
  float night=smoothstep(.35,.91,nite);
  vec2 coord=d.xz/(h+.045);
  if(h>.01){
   float highCloud=smoothstep(.5,.8,fbm(coord*vec2(2.1,5.)+vec2(tim*.015,.0)));
   col=mix(col,light,highCloud*.157*(1.-night)*smoothstep(.015,.16,h));
   if(night>.0){
    vec2 q=coord*.25;
    float a=atan(d.x,-d.z);
    float auroraH=.365+.09*sin(4.*a+tim*.11)+.057*sin(7.*a+tim*.14)+.023*sin(16.*a+tim*.13);
    float v=(d.y-auroraH)*6.;
    float sheet=exp(-max(.0,v)*1.5)*smoothstep(-.46,.04,v)*(.48+.52*noise2(vec2(96.*a+tim*.63,v*.24)));
    col+=mix(vec3(.03,.86,.63),vec3(.42,.17,.91),smoothstep(.0,.87,v+.22*sin(13.*a)))*sheet*.61*night;
    col+=vec3(.06,.33,.51)*exp(-abs(v+1.0)*3.)*night*(.2+.7*noise2(vec2(a*67.+tim,.2)));
    col+=vec3(.125,.106,.194)*smoothstep(.31,.86,fbm(q*9.))*night*smoothstep(.08,.57,h);
    vec2 st=vec2(a,asin(d.y))*222.;
    vec2 id=floor(st);float star=hash(id);
    float rad=length(fract(st)-.5);
    float tw=.75+.25*sin(star*1000.+tim*3.);
    col+=night*tw*smoothstep(.944,1.,star)*(1.-smoothstep(.02,.34,rad))*.97;
   }
  }
  vec3 sunColor=mix(vec3(1.,.7,.32),vec3(.45,.79,1.),night);
  col=mix(col,lo,pow(s,9.)*.62);
  col+=sunColor*(pow(s,36.)*.18+pow(s,380.)*.5+pow(s,1600.)*.56);
  col=mix(col,vec3(1.,1.,.92),1.-smoothstep(.032+sunset*.018,.033+sunset*.018,r));
  if(d.y<-.015){
   float dep=max(1.,cameraPosition.y+83.)/-d.y;
   vec2 w=cameraPosition.xz+d.xz*dep;
   vec2 w1=w*vec2(.15,.62);
   float wave=noise2(w1+vec2(tim*.58,tim*.6));
   float wav2=noise2(vec2(.07,.28)*w-vec2(.4,tim*.43));
   float surf=wave*.28+wav2*.72;
   vec3 water=mix(deep,sea,clamp(.36+surf*.6+d.y*.45,.0,1.));
   float ref=pow(max(0.,dot(normalize(sund.xz),normalize(d.xz))),62.);
   water=mix(water,lo,(ref*.34+.22)*(.45+sunset*.55));
   water+=lit*smoothstep(.81-.26*ref,.96-.20*ref,surf)*(.42+ref*.56);
   water=mix(water,horizon,smoothstep(850.,3200.,dep));
   col=mix(col,water,smoothstep(.017,.125,-d.y));
  }
  gl_FragColor=vec4(col+(hash(gl_FragCoord.xy)-.5)*.005,1.);
 }`,u,{side:T.BackSide,depthWrite:false}));
 sphere.renderOrder=-1000;sphere.frustumCulled=false;scene.add(sphere);
 const loader=new T.TextureLoader(),textures=[c0,c1,c2,c3].map(a=>loader.load(a));
 const billboards=textures.map(map=>shader(`
 varying vec2 uvw;varying float dist;
 void main(){
  vec3 center=(modelViewMatrix*vec4(0.,0.,0.,1.)).xyz;
  dist=length(center);uvw=uv;
  vec3 p=center+vec3(position.x*length(modelMatrix[0].xyz),position.y*length(modelMatrix[1].xyz),0.);
  gl_Position=projectionMatrix*vec4(p,1.);
 }`,`
 varying vec2 uvw;varying float dist;
 uniform sampler2D map;
 uniform vec3 low,light,lit,haze;
 void main(){
  vec4 t=texture2D(map,uvw);
  vec2 edge=min(uvw,1.-uvw);
  t.a*=smoothstep(.049,.237,uvw.y)*smoothstep(0.,.084,1.-uvw.y)*smoothstep(.005,.107,edge.x);
  if(t.a<.008)discard;
  vec3 c=mix(low,light,smoothstep(.065,.85,t.r));
  c=mix(c,lit,smoothstep(.69,.995,t.r));
  c=mix(c,haze,.72*smoothstep(205.,1250.,dist));
  gl_FragColor=vec4(c,t.a*smoothstep(12.,56.,dist)*(1.-smoothstep(1150.,1650.,dist)));
 }`,{...u,map:{value:map}},{transparent:true,depthWrite:false}));
 let sheets=[],cloudGeo=new T.PlaneGeometry();
 const cloud=(x,y,z,w,i=0,scroll=false)=>{
   const mesh=new T.Mesh(cloudGeo,billboards[i%4]);mesh.scale.set(w,w*388/648,1);mesh.position.set(x,y,z);
   mesh.userData={scroll,x,z};sheets.push(mesh);scene.add(mesh);
 };
 let rand=random(87);
 for(let j=0;j<54;j++){
  const theta=tau*j/54, r=775+rand()*430;
  cloud(r*Math.cos(theta),-69+rand()*101,r*Math.sin(theta),248+rand()*414,j,1)
 }
 for(let i=0;i<95;i++){
  const x=(rand()>.5?-1:1)*(215+rand()*720);
  cloud(x,-52+rand()*139,rand()*1780-890,147+rand()*282,i,2);
 }
 for(let i=0;i<54;i++)cloud((rand()-.5)*950,-84+rand()*46,rand()*1650-825,198+rand()*253,i,2);
 const special=[];
 function hero(x,y,z,w,i){cloud(x,y,z,w,i);special.push(sheets.at(-1))}
 hero(-249,56,-337,213,1);hero(-116,22,-160,134,2);hero(232,110,-338,245,3);hero(101,15,-220,147,0);hero(-29,18,-244,139,1);
 const contrails=[];
 for(let i=0;i<2;i++){
  const p=[];
  for(let j=0;j<=80;j++){
   let f=j/80;p.push(V(-576+f*1100,240+i*4+f*143+66*Math.sin(f*3.9),-830));
  }
  let mesh=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p),80,.72,4,false),new T.MeshBasicMaterial({color:0xfffbde,transparent:true,opacity:.24,fog:false,depthWrite:false}));
  mesh.renderOrder=-50;scene.add(mesh);contrails.push(mesh);
 }
 const starTex=(()=>{let c=document.createElement('canvas');c.width=c.height=64;let g=c.getContext('2d'),rad=g.createRadialGradient(32,32,0,32,32,31);rad.addColorStop(0,'#fff');rad.addColorStop(.16,'#fff9');rad.addColorStop(.43,'#ffd99f33');rad.addColorStop(1,'#ffd99f00');g.fillStyle=rad;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
 let pts=[];for(let i=0;i<850;i++){let a=rand()*tau,r=3+rand()*136;pts.push(r*Math.cos(a),rand()*135-61,r*Math.sin(a))}
 const motes=new T.Points(buffer(pts),new T.PointsMaterial({size:.68,map:starTex,color:0xfff4cc,opacity:.66,depthWrite:false,transparent:true,blending:T.AdditiveBlending}));scene.add(motes);
 const wrap=(x,r)=>x-Math.round(x/r)*r;
 function tick(t,camera,title){
  u.tim.value=t;
  sphere.position.copy(camera.position);
  for(const c of sheets){
   const {scroll,x,z}=c.userData;
   if(scroll===1){c.position.x=camera.position.x+x;c.position.z=camera.position.z+z}
   else if(scroll===2){c.position.x=camera.position.x+wrap(x+t*.56-camera.position.x,1850);c.position.z=camera.position.z+wrap(z-camera.position.z,1800)}
   else {c.visible=title;c.position.x=x+Math.sin(t*.1)*5}
  }
  for(let c of contrails){c.position.copy(camera.position);c.visible=title;}
  motes.position.copy(camera.position);motes.rotation.y=t*.011;motes.material.opacity=title?.37:.57+u.nite.value*.4;
 }
 return {tick,grade,starTex}
}
