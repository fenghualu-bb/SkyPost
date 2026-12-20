// The keeper of the night route. All surfaces and markings are drawn at startup.
import * as THREE from 'three';

const PI = Math.PI, TAU = PI*2, {sin, cos, pow, abs} = Math;
const sat = x=>Math.min(1,Math.max(0,x));
function smooth(a,b,x) {
  const v=sat((x-a)/(b-a));
  return v*v*(3-2*v);
}
function randomSource(seed) {
  return ()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
}
// Cubic Hermite interpolation of loft stations.
function loft(rows,u) {
  let i=1;
  while (i<rows.length-1 && u>rows[i][0]) i++;
  const a=rows[Math.max(0,i-2)],b=rows[i-1],c=rows[i],d=rows[Math.min(rows.length-1,i+1)];
  const f=c[0]-b[0],v=sat((u-b[0])/f),p=v*v*(3-2*v),r=v*(v-1)*(v-1),s=v*v*(v-1);
  return b.slice(1).map((x,k)=>{
    const j=k+1;
    return x+(c[j]-x)*p+(c[j]-a[j])*r*f/(c[0]-a[0])+(d[j]-b[j])*s*f/(d[0]-b[0]);
  });
}

const stations = [
 // z, beam radius, upper edge, keel, jaw
 [-50, .02, 2.7, 2.66, 2.67],
 [-49.72,1.55,3.27,1.23,2.45],
 [-48.8,3.35,3.83,-.72,2.21],
 [-46,5.24,4.5,-3.25,1.6],
 [-42,7.22,5.6,-5.78,.89],
 [-37,9.36,7.1,-8.25,.15],
 [-32,10.74,8.87,-9.95,-.38],
 [-26,11.84,10.53,-11.06,-.57],
 [-19,12.2,11.46,-11.55,-.77],
 [-11,11.65,11.75,-11.15,-.75],
 [-3,10.25,11.17,-9.96,-.38],
 [6,8.24,9.93,-8.09,.24],
 [14,6.09,8.5,-5.68,.85],
 [22,4.31,7.04,-3.67,1.41],
 [30,2.81,5.92,-1.95,1.82],
 [36,2.22,5.29,-.76,2.12],
 [41,2.37,4.39,.57,2.46],
 [44,2.68,3.3,1.57,2.44],
 [45.1,1.8,2.98,2.05,2.52],
 [45.7,.04,2.52,2.47,2.49]
];
const jaw=t=>.483+.029*smooth(0,.11,t)+.082*smooth(.209,.31,t)+.05*smooth(.28,.61,t)+.024*sin(t*9.2);
const pleatStart=t=>jaw(t)+.027+.032*smooth(.18,.425,t);
const grooveCount=10;
function bodyPoint(t,v,profile=loft(stations,t*100-50)) {
  const [beam,top,keel,m]=profile,q=cos(PI*v),a=sin(PI*v),j=jaw(t);
  let d=0;
  if (v>pleatStart(t)) {
    const g=(1-v)/(1-pleatStart(t));
    d-=.155*pow(.5+.5*cos((grooveCount*g+.5)*TAU),2)*smooth(.005,.09,t)*smooth(.68,.38,t);
  }
  d+=.14*Math.exp(-pow((v-j-.026)/.017,2))*smooth(.237,.17,t);
  d-=.24*Math.exp(-pow((v-j)/.007,2))*smooth(.236,.175,t);
  // Brow and rostrum ridges.
  d+=.21*(.5+.5*cos(v*PI*17))*smooth(.215,.02,t)*smooth(.34,.05,v)*smooth(.002,.045,t);
  const bump=.82*smooth(.60,.688,t)*smooth(.782,.695,t)*Math.exp(-v*v*100);
  return [a*(beam+d),m+q*((q>0?top-m:m-keel)+d)+bump,t*100-50];
}

const wingStations = [
 // chord center, y, half chord, depth, incidence
 [7,-19,-2.65,3.8,1.5,.19],
 [10,-18.6,-3.9,5.17,1.92,.2],
 [12,-18.35,-4.67,5.22,1.85,.21],
 [15,-16.7,-6.35,4.94,1.42,.235],
 [18,-14.4,-8.2,4.55,1.19,.246],
 [22,-10.95,-10.58,4.1,.93,.219],
 [25,-8.15,-12.26,3.64,.79,.16],
 [28,-4.94,-13.57,3.12,.64,.12],
 [31,-1.36,-14.2,2.45,.49,-.01],
 [34,2.91,-13.75,1.57,.34,-.1],
 [35.8,5.92,-12.8,.82,.24,-.2],
 [36.5,7.14,-12.25,.03,.025,0]
];
const tailStations = [
 [0,41.5,2.47,4.44,1.41,-.040],
 [2,41.86,2.54,4.87,1.47,-.088],
 [4,42.41,2.63,5.13,1.37,-.148],
 [7,43.17,2.8,4.81,1.15,-.19],
 [10,44.48,3.05,4.22,.87,-.212],
 [13,46.33,3.51,3.35,.64,-.17],
 [15,47.67,4.1,2.42,.48,-.086],
 [17,49.18,4.99,1.1,.28,.06],
 [18.08,49.76,5.72,.022,.02,.19]
];
function finPoint(isTail,x,v,p) {
  const [z,y,r,h,slope]=p,q=cos(PI*v),a=sin(PI*v);
  let edge=-q*r;
  if(isTail) edge-=.205*pow(Math.max(0,-q),5)*pow(.5+.5*cos(x*4.08+.031*x*x),2);
  else edge-=.49*pow(Math.max(0,q),4)*pow(.5+.5*cos(x*1.33+.023*x*x),2)*smooth(10,13,x)*smooth(36,29,x);
  return [x,y+a*h*(1+.26*q)-slope*edge,z+edge];
}
const dorsalStations=[
 [0,16.2,7.36,5.9,1.69],
 [.28,17.1,9.33,4.32,1.09],
 [.51,18.1,10.4,2.66,.73],
 [.84,20,11.63,1.14,.368],
 [1,21.05,11.89,.038,.02]
];

// Draw in longitudinal coordinates. A second ink layer becomes self-illuminated at dusk.
function paper(width,height) {
  const make=()=>{const c=document.createElement('canvas');c.width=width;c.height=height;return c.getContext('2d')};
  const base=make(),gold=make();
  const finish=(bounce=true)=>{
    const texture=ctx=>{
      const map=new THREE.CanvasTexture(ctx.canvas);
      map.colorSpace=THREE.SRGBColorSpace;
      map.flipY=false;
      map.anisotropy=4;
      return map;
    };
    base.drawImage(gold.canvas,0,0);
    gold.globalCompositeOperation='destination-over';
    gold.fillStyle='black';gold.fillRect(0,0,width,height);
    if(bounce) {
      gold.globalCompositeOperation='lighter';
      gold.globalAlpha=.164;
      gold.drawImage(base.canvas,0,0);gold.globalAlpha=1;
    }
    return {map:texture(base),emissiveMap:texture(gold),emissive:0xffe1a4,emissiveIntensity:.45};
  };
  return {base,gold,finish};
}
function wash(ctx,h,colors) {
  let g=ctx.createLinearGradient(0,0,0,h);
  for(const [v,c] of colors)g.addColorStop(v,c);
  ctx.fillStyle=g;ctx.fillRect(0,0,ctx.canvas.width,h);
}
function line(ctx,func,from,to,col,width,count=180) {
  ctx.beginPath();
  for(let i=0;i<=count;i++)ctx.lineTo(...func(from+(to-from)*i/count));
  ctx.strokeStyle=col;ctx.lineWidth=width;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke();
}
function dot(c,x,y,r,color,h=r) {
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,r,h,0,0,TAU);c.fill();
}
function star(c,x,y,r,ink='#ffedac',rotate=0) {
  c.beginPath();
  for(let i=0;i<16;i++) {
    const a=PI*i/8+rotate,f=i%4===0?1:i%2?.18:.4;
    c.lineTo(x+r*f*sin(a),y+r*f*cos(a));
  }
  c.fillStyle=ink;c.fill();
}
function aura(ctx,x,y,rx,ry,color) {
  ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
  const light=ctx.createRadialGradient(0,0,0,0,0,1);
  light.addColorStop(0,color);light.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=light;ctx.fillRect(-1,-1,2,2);ctx.restore();
}
function astrolabe(c,x,y,r,tilt=0) {
  aura(c,x,y,r*1.4,r*1.4,'rgba(249,179,71,.42)');

  c.save();c.translate(x,y);c.rotate(tilt);c.scale(r,r);
  const arc=(radius,w,a,b)=>{
    c.beginPath();c.arc(0,0,radius,a,b);c.lineWidth=w;c.strokeStyle='#fbd27c';c.stroke();
  };
  arc(.70,.019,0,TAU);arc(.59,.04,-.32*PI,.35*PI);arc(.59,.04,.67*PI,1.32*PI);
  for(let i=0;i<32;i++){
    c.rotate(PI/16);
    if(i%8!==7)dot(c,0,.79,i%4===3?.031:.013,'#ffd485',i%4===3?.095:.033);
  }
  for(let k=0;k<8;k++){
    c.rotate(PI/4);
    line(c,t=>[t*.175,.98-t*.542],0,.77,'#ffc578',.012,2);
    line(c,t=>[-t*.175,.98-t*.542],0,.77,'#ffc578',.012,2);
  }
  star(c,0,0,1.06,'#ffe8ac');star(c,0,0,.52,'#d9944b',PI/4);dot(c,0,0,.155,'#fff9ee');
  c.restore();
}
function dapple(c,rand,n=2800) {
  const w=c.canvas.width,h=c.canvas.height;
  for(let i=0;i<n;i++) {
    const x=rand()*w,y=rand()*h,r=pow(rand(),3)*w*.046+1;
    c.fillStyle=i%2?'rgba(149,232,250,.036)':'rgba(0,24,52,.034)';
    c.beginPath();c.ellipse(x,y,r,r*(.2+.42*rand()),-.31+rand()*.5,0,TAU);c.fill();
  }
}

function bodyPaint() {
  const w=2048,h=872,{base:c,gold:g,finish}=paper(w,h),rand=randomSource(54947);
  wash(c,h,[[0,'#368e9c'],[.154,'#206980'],[.36,'#11436a'],[.52,'#113556'],[.58,'#1d5e78'],[.7,'#6ba7b0'],[1,'#7dcabd']]);
  dapple(c,rand);
  // A stream of migrating stars from the shoulder to the tail stock.
  const path=t=>.353+.09*sin(11*t+.7)+.069*sin(17*t-2.5);
  for(let i=0;i<2400;i++) {
    const t=rand()*.968,f=rand(),r=.48+f*f*f*3.6;
    const v=i%3?path(t)+(rand()+rand()+rand()-1.5)*.157:rand()*.6;
    if(v<0||v>jaw(t)-.028)continue;
    c.globalAlpha=.24+rand()*.59;
    dot(c,w*t,h*v,r*(.83+t*.54),i%3===0?'#b7f3ea':i%3===1?'#63bebf':'#3997b6',r);
  }
  c.globalAlpha=1;
  const scaled=fn=>t=>[w*t,h*fn(t)];
  for(let i=0;i<6;i++){
    const f=t=>jaw(t)-.033-.013*i-.066*sin(t*11+i*.32+.8)-.129;
    line(c,scaled(f),.31+.031*i,.97,'rgba(71,160,184,.48)',i===1?4:1.42);
  }
  for(let i=0;i<490;i++) {
    const t=.008+.948*rand(),v=i%4?path(t)+(rand()+rand()-1)*.17:rand()*.6;
    if(v<0||v>jaw(t)-.038) continue;
    if(i%19===0)star(g,t*w,v*h,6+rand()*8);
    else dot(g,t*w,v*h,.6+pow(rand(),3)*3.28,i%3?'#ffc673':'#fefbd3');
  }
  const constellation=(pts)=>{
    g.beginPath();for(const [t,v] of pts)g.lineTo(t*w,v*h);
    g.strokeStyle='#edbe74';g.lineWidth=1.98;g.stroke();
    for(const [t,v,r] of pts){
      dot(g,t*w,v*h,r*.43,'#ffdda2');
      if(r>=12)star(g,t*w,v*h,r);
    }
  };
  constellation([[.034,.30,10],[.082,.365,15],[.113,.299,9],[.168,.364,16],[.202,.304,7],[.236,.33,13],[.298,.295,6],[.335,.321,13]]);
  constellation([[.446,.322,10],[.466,.386,13],[.53,.365,18],[.591,.478,11],[.642,.431,16],[.69,.469,8],[.748,.348,14],[.778,.374,9],[.841,.288,16],[.88,.322,7],[.91,.262,12]]);
  constellation([[.53,.365,18],[.557,.24,8],[.531,.211,9],[.551,.119,16]]);
  constellation([[.466,.386,13],[.453,.488,11],[.515,.529,9],[.53,.365,18]]);
  // A pearl at the brow and paired filigree tracing the dorsal ridge.
  astrolabe(g,.148*w,0,66);
  for(let i=0;i<2;i++){
    line(g,scaled(t=>(.087-.018*i)*sin(PI*smooth(.046,.245,t))),.046,.246,'#ffd87b',2.2+i);
    for(let j=0;j<6;j++) {
      const t=.187+j*.027;
      star(g,w*t,h*(.038+.007*i),6.5-j*.58);
    }
  }
  for(let i=0;i<3;i++) {
    const f=t=>.16+.044*sin(14*t+.14*i)+.012*i-.17*smooth(.37,.69,t);
    line(g,scaled(f),.096+i*.034,.69,i===2?'#fabd6b':'#ffc97d',i===0?4:1.8);
  }
  astrolabe(g,.388*w,.315*h,102,-.14);
  astrolabe(g,.73*w,.193*h,36,.1);
  // Chalk white chin and the accordion of throat pleats.
  c.beginPath();c.moveTo(0,h);
  for(let i=0;i<=500;i++){
    const t=i/500;
    c.lineTo(w*t,h*(jaw(t)+.009+.0028*sin(t*217)+.002*sin(t*159)));
  }
  c.lineTo(w,h);c.closePath();c.save();c.clip();
  wash(c,h,[[0,'#c7b699'],[.51,'#fff5d7'],[.64,'#f9e5c0'],[.76,'#f1dab9'],[1,'#fff2d5']]);
  dapple(c,rand,1200);
  for(let i=0;i<grooveCount;i++){
    const f=t=>1-(1-pleatStart(t))*((i+.5)/grooveCount);
    const end=.612+.039*cos(i*.6)-.008*i;
    function fade(color) {
      const grad=c.createLinearGradient(0,0,w*end,0);
      grad.addColorStop(0,'rgba(170,163,135,.45)');
      grad.addColorStop(.18,color);grad.addColorStop(.65,color);
      grad.addColorStop(1,'rgba(218,201,175,0)');return grad;
    }
    line(c,scaled(f),0,end,fade('rgba(140,114,100,.32)'),8.72);
    line(c,scaled(f),0,end,fade('#967f72'),2.62);
    line(c,scaled(t=>f(t)+.006),.012,end-.01,fade('#fffae1'),4.14);
  }
  c.restore();
  // Gilded fringe along the pale flank, with little scallops in blue.
  for(let i=0;i<440;i++) {
    const t=rand()*.742+.186,v=jaw(t)+.012+(rand()*rand()-.27)*.088,r=.86+rand()*4.9;
    c.globalAlpha=.32+rand()*.52;
    dot(c,t*w,v*h,r*1.34,i%5===0?'#bb8f65':'#3e8289',r*.79);
  }
  c.globalAlpha=1;
  line(g,scaled(t=>jaw(t)-.014),.214,.954,'#f4bc6a',4.6);
  line(g,scaled(t=>jaw(t)-.026),.233,.94,'#fbe29e',1.82);
  aura(c,w*.305,h*.64,142,92,'rgba(1,31,48,.68)');
  aura(c,w*.206,h*.489,57,47,'rgba(1,18,26,.89)');
  line(c,scaled(t=>.455-.014*sin((t-.18)*PI/.066)),.18,.246,'#285975',3.96);
  // Lip.
  line(c,scaled(jaw),0,.214,'#092236',14.0);
  line(c,scaled(t=>jaw(t)+.012),0,.196,'#ae8061',4.2);
  line(c,scaled(t=>jaw(t)+.021),0,.192,'#ffefc0',4.63);
  line(g,scaled(t=>jaw(t)-.012),0,.171,'#ffcf7e',3);
  line(g,scaled(t=>jaw(t)-.026),0,.144,'#ddae5b',1.34);
  return finish();
}
function wingPaint(isTail) {
  const w=isTail?576:856,h=576,{base:c,gold:g,finish}=paper(w,h),rand=randomSource(isTail?39:124);
  wash(c,h,[[0,'#e5d6bf'],[.065,'#7cbeb9'],[.15,'#266275'],[.32,'#174367'],[.46,'#27657c'],[.5,'#6ea099'],[.64,'#fff0cf'],[.83,'#f9e1ba'],[.97,'#efe6cf'],[1,'#e5d6bf']]);
  dapple(c,rand,650);
  const path=(f,a,b,col,width,ctx=g)=>line(ctx,t=>[w*t,h*f(t)],a,b,col,width,88);
  for(let j=0;j<6;j++){
    path(t=>.516+j*.021+.121*sin(t*PI)+.141*t*t,.04+.055*j,.886+.013*j,'#488995',2+3*(j%2),c);
    path(t=>.511+j*.021+.121*sin(t*PI)+.14*t*t,.04+.055*j,.884+.013*j,'#fff9db',1.7,c);
  }
  for(let i=0;i<550;i++){
    const t=rand(),v=rand(),r=.69+rand()*3.5;
    c.globalAlpha=.4+.35*rand();
    dot(c,w*t,h*v,r*1.48,v>.45?'#539aa7':'#7cc1c4',r*.69);
  }
  c.globalAlpha=1;
  path(t=>.083+.063*t*t,.05,1,'#ffd483',4);path(t=>.401-.096*t*t,.037,.94,'#f4b962',5);
  path(t=>.381-.091*t*t,.069,.96,'#ffdda5',1.54);
  path(t=>.932-.064*t,.048,1,'#edb570',4.1,c);path(t=>.898-.064*t,.086,1,'#be9453',1.64,c);
  for(let i=0;i<148;i++) {
    const t=rand(),v=.096+rand()*.269;
    dot(g,w*t,h*v,.75+rand()*2.5,'#ffe1a7');
  }
  for(let i=0;i<6;i++){
    const u=.24+i*.108,v=.24+.043*cos(i*PI);
    star(g,w*u,h*v,10+5*(i%2),'#ffeac1',.09*i);
    if(i>0)line(g,t=>[w*(u-.108+.108*t),h*(.48-v+t*(2*v-.48))],0,1,'#ffc169',1.6,1);
  }
  astrolabe(g,w*.45,h*.785,isTail?32:44,.13);
  return finish();
}

// The two quadrature poses are evaluated only once. Blending them produces
// a travelling wave with no per-frame CPU skinning or shader modifications.
function pose(x,y,z,phase,kind) {
  const a=(z+50)/100,tail=smooth(.37,1.05,a);
  const bend=phase-6.1*a;
  let Y=.8*sin(phase-1.4*a+1.85)+tail*(9.75*sin(bend)+.78*sin(phase-.2)),
      X=(1.73*tail+.32)*sin(bend+1.45),
      Z=-tail*(y-2)*.49*cos(bend);
  if(kind==='wing') {
    const t=sat((abs(x)-11)/25);
    Y+=t*(7.35*sin(phase-1.36*t-1.37)+1.1*sin(phase-3.5*t));
    X+=Math.sign(x)*t*(2.11*sin(phase-1.77)-.72*cos(phase-1.6));
    Z-=t*t*3.26*cos(phase-1.91);
  }
  if (kind==='tail') {
    const t=pow(abs(x)/18,1.47);
    Y-=t*(2.65*cos(phase-5.94)+.79*sin(phase));
    Y+=1.74*(x/18)*sin(phase-2.92);
    Y+=(z-44.2)*.14*t*cos(phase-2.11);
  }
  return [x+X,y+Y,z+Z];
}

function surface(cols,n,ring,kind,mat,reverse=false) {
  const pts=[],uv=[],idx=[];
  for(let i=0;i<=cols;i++) {
    const point=ring(i/cols);
    for(let j=0;j<=n;j++) {
      const [x,y,z,u,v]=point(j/n);
      pts.push(x,y,z);uv.push(u,v);
      if(i<cols&&j<n){
        const a=i*(n+1)+j,b=a+1;
        if(!reverse)idx.push(a,a+n+1,b,b,a+n+1,b+n+1);
        else idx.push(a,b,a+n+1,b,b+n+1,a+n+1);
      }
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setIndex(idx);geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  const pos=[],normal=[];
  for(const phase of [0,PI*.5,null]) {
    const p=[];
    if(phase!==null)for(let i=0;i<pts.length;i+=3)p.push(...pose(pts[i],pts[i+1],pts[i+2],phase,kind));
    geo.setAttribute('position',new THREE.Float32BufferAttribute(phase===null?pts:p,3));
    geo.deleteAttribute('normal');geo.computeVertexNormals();
    const normals=geo.attributes.normal.array;
    for(let i=0;i<=cols;i++)for(let j=0;j<3;j++){
      const a=3*i*(n+1)+j,b=a+3*n;
      normals[a]=normals[b]=.5*(normals[a]+normals[b]);
    }
    if(phase!==null){pos.push(geo.attributes.position);normal.push(geo.attributes.normal)}
  }
  geo.morphAttributes.position=pos;geo.morphAttributes.normal=normal;
  geo.computeBoundingSphere();
  geo.boundingSphere.radius+=14; // The wave also uses negative morph weights.
  return new THREE.Mesh(geo,mat);
}

function eyes() {
  const group=new THREE.Group();
  const ball=new THREE.SphereGeometry(1,16,12);
  const layers=[0,1].map(()=>({position:[],normal:[],color:[],idx:[]}));
  function lens(x,y,z,rx,ry,rz,hex,lit=false) {
    const part=ball.clone().scale(rx,ry,rz).translate(x,y,z);
    const layer=layers[+lit],offset=layer.position.length/3;
    for(const i of part.index.array)layer.idx.push(offset+i);
    for(const key of ['position','normal'])layer[key].push(...part.attributes[key].array);
    const {r,g,b}=new THREE.Color(hex);
    for(let i=0;i<part.attributes.position.count;i++)layer.color.push(r,g,b);
  }
  lens(-.18,0,.12,.43,1.21,1.77,0x102d46);
  lens(.01,.04,.1,.42,.95,1.32,0xba8248);
  lens(.14,.045,.07,.43,.858,1.22,0x091625);
  lens(.37,.016,-.115,.25,.73,.8,0xffb641,true);
  lens(.45,.052,-.164,.23,.581,.632,0x081525);
  lens(.669,.23,-.32,.062,.165,.174,0xfffcf1,true);
  lens(.65,-.194,-.011,.054,.078,.081,0xb0dfed,true);
  layers.forEach((layer,lit)=>{
    const g=new THREE.BufferGeometry();
    g.setIndex(layer.idx);
    for(const key of ['position','normal','color'])g.setAttribute(key,new THREE.Float32BufferAttribute(layer[key],3));
    const mat=lit?new THREE.MeshBasicMaterial({vertexColors:true}):new THREE.MeshPhongMaterial({vertexColors:true,specular:0x181a23,shininess:42});
    group.add(new THREE.Mesh(g,mat));
  });
  group.rotation.y=.224;
  return group;
}

function glints() {
  const rand=randomSource(190),n=112;
  const geo=new THREE.BufferGeometry();
  const coords=new Float32Array(n*3);
  const attr=new THREE.BufferAttribute(coords,3).setUsage(THREE.DynamicDrawUsage);
  const colors=new THREE.BufferAttribute(new Float32Array(3*n),3).setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('color',colors);
  geo.setAttribute('position',attr);
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=64;
  const c=canvas.getContext('2d'),glow=c.createRadialGradient(32,32,0,32,32,32);
  glow.addColorStop(0,'#fff6ca');glow.addColorStop(.19,'#ffc668af');glow.addColorStop(1,'#ffb95100');
  c.fillStyle=glow;c.fillRect(0,0,64,64);star(c,32,32,29,'#fffae5');
  const sprite=new THREE.CanvasTexture(canvas);
  const mat=new THREE.PointsMaterial({color:0xffca65,vertexColors:true,map:sprite,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,size:1.09});
  const stars=new THREE.Points(geo,mat);
  geo.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,0,33),64);
  const dust=Array.from({length:n},(_,i)=>[rand(),(rand()-.5)*7,(rand()-.5)*6,i%2?1:-1,i%7<4,rand()*.17+.145]);
  const move=(t,phase,night,scale)=>{
    mat.size=(1.12+night*.65)*scale;
    for(let i=0;i<n;i++){
      const [a,u,v,s,wing,rate]=dust[i],life=THREE.MathUtils.euclideanModulo(a+t*rate,1);
      const [x,y,z]=pose((wing?36:17.4)*s,wing?-12.7:5.4,wing?6.5:49.4,phase-life*.76/rate,wing?'wing':'tail');
      const fade=smooth(0,.06,life)*smooth(1,.49,life)*(.76+.24*sin(t*3.55+i));
      colors.setXYZ(i,fade,fade,fade);
      attr.setXYZ(i,x+u*life,y+(v+1.1)*life,z+life*(wing?40:26));
    }
    colors.needsUpdate=attr.needsUpdate=true;
  };
  return {stars,move};
}

export function makeWhale() {
  const group=new THREE.Group();
  group.name='Keeper of the night route';
  const material=paint=>new THREE.MeshPhongMaterial({...paint,specular:0x101b21,shininess:18});
  const hide=material(bodyPaint()),wing=material(wingPaint(false)),fluke=material(wingPaint(true));
  const morph=[];
  function add(mesh) {
    group.add(mesh);morph.push(mesh);
  }
  add(surface(123,128,u=>{
    const t=.957*pow(u,1.41),p=loft(stations,t*100-50);
    return q=>{
      const v=1-abs(1-2*q),[x,y,z]=bodyPoint(t,v,p);
      return [q<.5?x:-x,y,z,t,v];
    };
  },'body',hide));
  for(const tail of [false,true]) {
    const data=tail?tailStations:wingStations;
    for(const side of [-1,1])add(surface(tail?39:56,32,u=>{
      const x=data[0][0]+(data[data.length-1][0]-data[0][0])*u,p=loft(data,x);
      return q=>{
        const [a,y,z]=finPoint(tail,x,q*2,p);
        return [side*a,y,z,u,q];
      };
    },tail?'tail':'wing',tail?fluke:wing,side===1));
  }
  add(surface(24,24,u=>{
    const [z,y,h,r]=loft(dorsalStations,u);
    return q=>[r*sin(TAU*q),y,z-h*cos(TAU*q),.358+.07*u,.186-.058*cos(TAU*q)];
  },'dorsal',hide));
  const left=eyes(),right=left.clone();right.scale.x=-1;right.rotation.y*=-1;
  group.add(left,right);
  const [ex,ey,ez]=bodyPoint(.211,.484);
  const {stars,move}=glints();group.add(stars);
  group.userData.tick=(t,dt,night=0)=>{
    const phase=.76*t+1.44,s=sin(phase),c=cos(phase);
    for(const m of morph){m.morphTargetInfluences[0]=c;m.morphTargetInfluences[1]=s}
    for(const mat of [hide,wing,fluke])mat.emissiveIntensity=.55+night*1.27+.075*s;
    left.position.set(...pose(ex,ey,ez,phase));
    right.position.set(...pose(-ex,ey,ez,phase));
    const wink=abs((t+.25)%10.73-5.38);
    left.scale.y=right.scale.y=.09+.91*smooth(0,.21,wink);
    move(t,phase,night,abs(group.scale.x));
  };
  group.userData.tick(0,0,0);
  return group;
}
