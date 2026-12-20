import * as THREE from 'three';

// The 07 Kestrel. All dimensions in metres, local flight axis -Z.
// Static pieces are baked into indexed, vertex-painted parts. Only the prop,
// pilot, ailerons, navigation lights and two scarf tails move in flight.
export function makePlane() {
  const PI=Math.PI, tau=PI*2, {sin,cos,sqrt,abs,max,min}=Math;
  const V=(x,y,z)=>new THREE.Vector3(x,y,z), col=c=>new THREE.Color(c);
  const origin=V(0,0,0), up=V(0,1,0), sides=[-1,1], mix=(a,b,t)=>a+(b-a)*t;
  const red=0xec3020, dark=0x8e1920, cherry=0xbe2218, ivory=0xfff1c8, gold=0xf6b138,
        brass=0xcc802e, tyre=0x262332, steel=0x394055, black=0x201c27, hide=0x623426;
  const paint=new THREE.MeshPhongMaterial({vertexColors:true,shininess:38,specular:0x262428,side:THREE.DoubleSide});
  const metal=new THREE.MeshPhongMaterial({vertexColors:true,shininess:55,specular:0x797677,side:THREE.DoubleSide});
  const soft=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  const lensMat=new THREE.MeshBasicMaterial({vertexColors:true});
  const glass=new THREE.MeshPhongMaterial({vertexColors:true,color:0xaddfff,specular:0xf5feff,
    shininess:100,transparent:true,opacity:.32,depthWrite:false,side:THREE.DoubleSide});
  const plane=new THREE.Group();
  plane.name='SKY POST · 07';

  // One indexed mesh per material per independent part.
  const parts=new Map();
  let active;
  function part(name,center=origin,parent=plane) {
    const group=new THREE.Group();
    group.name=name;group.position.copy(center);parent.add(group);
    parts.set(group,new Map());active=group;
    return group;
  }
  const airframe=part('Airframe');
  function bake(geo,tint,mat=paint,position=origin,rotation=null,scale=null) {
    const buckets=parts.get(active);
    if(!buckets.has(mat)) buckets.set(mat,{p:[],n:[],c:[],idx:[]});
    const {p,n,c,idx}=buckets.get(mat),base=p.length/3;
    if(scale)geo.scale(...scale);
    if(rotation)geo.applyQuaternion(rotation);
    geo.translate(position.x,position.y,position.z);
    if(!geo.attributes.normal)geo.computeVertexNormals();
    const attr=geo.attributes, ps=attr.position.array, ns=attr.normal.array;
    const clr=col(tint),cs=attr.color?.array;
    for(let i=0;i<ps.length;i+=3){
      p.push(ps[i],ps[i+1],ps[i+2]);n.push(ns[i],ns[i+1],ns[i+2]);
      if(cs) c.push(cs[i]*clr.r,cs[i+1]*clr.g,cs[i+2]*clr.b);
      else c.push(clr.r,clr.g,clr.b);
    }
    if(geo.index)for(const i of geo.index.array)idx.push(i+base);
    else for(let i=0;i<ps.length/3;i++)idx.push(i+base);
    geo.dispose();
  }
  function geom(points,index,colors,normals) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    if(colors)g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    if(normals)g.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
    g.setIndex(index);return g;
  }
  function surface(a,b,fn,tint,mat=paint,reverse=false) {
    const p=[],c=[],idx=[],normal=[];
    for(let i=0;i<=a;i++)for(let j=0;j<=b;j++){
      const [pt,color=0xffffff,norm]=fn(i/a,j/b,i,j);
      p.push(...pt);c.push(...col(color).toArray());if(norm)normal.push(...norm);
      const k=i*(b+1)+j;
      if(i&&j)idx.push(k-b-2,k-1,k,k-b-2,k,k-b-1);
    }
    if(reverse)idx.reverse();
    bake(geom(p,idx,c,normal.length?normal:null),tint,mat);
  }
  const rot=(x,y,z)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z));
  const ball=(p,scale,color,mat=paint,n=14,m=9,q=null)=>
    bake(new THREE.SphereGeometry(1,n,m),color,mat,p,q,scale);
  function rod(a,b,r,color,mat=paint,sides=8,r2=r,open=false) {
    const axis=b.clone().sub(a), len=axis.length();
    bake(new THREE.CylinderGeometry(r2,r,len,sides,1,open),color,mat,
      a.clone().lerp(b,.5),new THREE.Quaternion().setFromUnitVectors(up,axis.normalize()));
  }
  function ring(p,R,r,color,mat=paint,n=28,m=7,q=null) {
    bake(new THREE.TorusGeometry(R,r,m,n),color,mat,p,q);
  }
  function tube(pts,r,color,mat=paint,n=16,m=6,closed=false){
    bake(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,closed),n,r,m,closed),color,mat);
  }
  function panel(points,color,mat=paint) {
    const idx=[];
    for(let i=1;i<points.length-1;i++)idx.push(0,i,i+1);
    bake(geom(points.flatMap(p=>p.toArray()),idx),color,mat);
  }
  const axis=(z,y=0)=>V(0,y,z);
  // Turned sections. Rows are [z, horizontal radius, vertical radius, y, tint].
  function lathe(rows,mat=paint,n=32) {
    surface(n,rows.length-1,(u,v,i,j)=>{
      const [z,r,h=r,y=0,shade=0xffffff]=rows[j],a=u*tau;
      return [V(r*cos(a),y+h*sin(a),z),shade];
    },0xffffff,mat);
  }
  const band=(za,zb,r,c,r2=r,mat=paint,n=32)=>rod(axis(za),axis(zb),r,c,mat,n,r2,true);

  // Linen wings with slight undercamber, a rounded leading edge and painted tips.
  const mains={span:4,root:.985,lift:.151,cz:-1.09,ch:.80,sweep:.135,t:.106,cut:.298};
  const lowers={span:3.75,root:-.366,lift:.173,cz:-.574,ch:.702,sweep:.155,t:.09,cut:0};
  const tail={span:1.49,root:.114,lift:.023,cz:2.481,ch:.535,sweep:.185,t:.06,cut:0};
  function section(w,x){
    const a=abs(x)/w.span,round=max(0,(a-.848)/.152);
    const c=w.ch*(1-.11*a-.60*(1-sqrt(max(0,1-round*round))));
    const gap=w.cut*(max(0,1-(x/.59)**2))**2;
    return [w.root+w.lift*a**1.4,w.cz+w.sweep*a*a-gap*.5,c-gap*.5,w.t*(1-.28*a*a-.53*round**3)];
  }
  function wingPoint(w,x,q,top=true,dy=0){
    const [y,z,chord,t]=section(w,x);
    const shape=sqrt(q)*(1-q)*2.61,camber=q*(1-q)*.71;
    return V(x,y+t*(camber+(top?shape:-shape))+dy,z+chord*(2*q-1));
  }
  const ailerons=[];
  function wing(w){
    const small=w===tail,step=small ? .24 : .332;
    const paintBreaks=small?[.665,.706,.744,.854]:[.770,.799,.83,.911];
    const marks=paintBreaks.map(x=>w.span*x);
    const bound=[0,w.span*.43,...marks,w.span*.982,w.span];
    const q=[0,.004,.021,.065,.17,.33,.53,.752,.862,1];
    for(const side of sides){
      const hinge=wingPoint(w,side*w.span*.65,.752,true,-w.t*.55);
      const control=small?airframe:part('Aileron',hinge);
      if(!small)ailerons.push({control,side});
      active=airframe;
      for(let strip=0;strip<bound.length-1;strip++){
        const l=bound[strip],r=bound[strip+1],xs=[l,r];
        for(let x=step*.54;x<r;x+=step)for(const d of [-.04,0,.04]){
          if(l+.013<x+d&&x+d<r-.013)xs.push(x+d);
        }
        for(const a of [.09,.849,.93,.969,.993])if(a*w.span>l&&a*w.span<r)xs.push(a*w.span);
        xs.sort((a,b)=>a-b);
        for(const top of [true,false]){
          const base=col([red,red,gold,red,ivory,red,cherry][strip]);
          for(const moving of (small||!strip)?[false]:[false,true]){
            active=moving?control:airframe;
            const offset=moving?7:0,columns=small||!strip?q.length-1:moving?2:7;
            surface(xs.length-1,columns,(_u,_v,i,j)=>{
              const x=xs[i]*side,f=q[j+offset],a=abs(x)/w.span;
              const seam=abs(abs(x)/step-.54-Math.round(abs(x)/step-.54))<.015;
              const ao=w===lowers?min(1,.42+.63*a+.114*sin(a*4)):1;
              const shade=(top?1:.78)*ao*(.99+.065*sin(sqrt(f)*PI)-.135*f**3)*(seam ? .91 : 1);
              const p=wingPoint(w,x,f,top,seam&&top?.003*sin(f*PI):0);
              return [moving?p.sub(hinge):p,base.clone().multiplyScalar(shade)];
            },0xffffff,paint,top?side>0:side<0);
            if(strip===bound.length-2||(moving&&strip===1)){
              const x=(strip===1?l:r)*side;
              surface(1,columns,(u,v,i,j)=>{
                const p=wingPoint(w,x,q[j+offset],u===1);
                return [moving?p.sub(hinge):p];
              },dark);
            }
          }
        }
        active=airframe;
      }
      const x=w.span*side;
      const pts=[.43,.55,.64,.75,.84,.9,.94,.975,.992,1].map(a=>wingPoint(w,x*a,.752,true,.001));
      tube(pts,.009,dark,paint,15,4);
      const start=pts[0],end=wingPoint(w,x*.43,1);
      rod(start,end,.007,dark,paint,4);
      for(const a of [.51,.82])rod(wingPoint(w,x*a,.739,true,.003),wingPoint(w,x*a,.766,true,.003),.014,brass,metal,5);
    }
  }
  [mains,lowers,tail].forEach(wing);
  // Layered enamel lettering on the upper airfoil. Coordinates read from aft.
  function sticker(ox,oz,scale,shape,color=ivory) {
    const pts=shape.map(([u,v])=>{
      const x=ox+scale*u,z=oz+scale*v,[,zc,ch]=section(mains,x);
      return wingPoint(mains,x,.5+(z-zc)/(2*ch),true,.022);
    });
    panel(pts,color,soft);
  }
  function stamp(x,z,k){
    const s=shape=>sticker(x,z,k,shape);
    s([[-.44,-.28],[.44,-.28],[0,.033]]);
    for(const a of sides){
      s([[.45*a,-.213],[.45*a,.243],[.12*a,.016]]);
      for(let j=0;j<3;j++){
        const t=-.26+j*.162,w=1.135-j*.157;
        s([[a*.513,t],[a*w,t],[a*(w-.115),t+.113],[a*.513,t+.113]]);
      }
    }
    s([[-.434,.292],[0,.292],[0,.113],[-.068,.063]]);
    s([[.434,.292],[0,.292],[0,.113],[.068,.063]]);
  }
  stamp(1.667,-1.075,1.02);
  const digit=s=>sticker(-1.694,-1.117,.91,s);
  digit([[-.685,-.33],[-.579,-.436],[-.16,-.436],[-.046,-.33],[-.237,-.232],[-.49,-.232]]);
  digit([[-.685,.33],[-.579,.436],[-.16,.436],[-.046,.33],[-.237,.232],[-.49,.232]]);
  digit([[-.685,-.33],[-.49,-.232],[-.49,.232],[-.685,.33]]);
  digit([[-.046,-.33],[-.237,-.232],[-.237,.232],[-.046,.33]]);
  digit([[.091,-.436],[.702,-.436],[.702,-.231],[.091,-.231]]);
  digit([[.482,-.232],[.702,-.232],[.367,.436],[.116,.436]]);
  for(const a of sides){
    // Port red and starboard turquoise position lamps.
    const p=wingPoint(mains,3.975*a,.38,true,-.012);
    ball(p,[.075,.062,.115],steel,metal,9,5);
    ball(p.add(V(.047*a,.029,-.018)),[.061,.055,.08],a>0?0x30ffcf:0xff684d,lensMat,12,6);
    ball(p.add(V(.026*a,.019,.008)),[.033,.035,.039],ivory,lensMat,9,5);
  }

  // Tapered fuselage with a genuine opening cut through the cockpit.
  const rows=[
    [-1.84,.646,.64,.002],[-1.38,.623,.644,.005],[-.60,.572,.603,.002],
    [-.05,.512,.548,-.002],[.66,.427,.45,-.01],[1.54,.293,.315,.013],
    [2.59,.154,.184,.062],[2.94,.078,.105,.069],[3.036,.015,.026,.055]
  ];
  function body(z,theta,offset=0) {
    let k=1;while(k<rows.length-1&&rows[k][0]<z)k++;
    const r=rows[k-1],b=rows[k],a=(z-r[0])/(b[0]-r[0]);
    const interp=i=>mix(r[i],b[i],a);
    return V((interp(1)+offset)*sin(theta),interp(3)+(interp(2)+offset)*cos(theta),z);
  }
  const seat=.314, seatLength=.521, opening=.812;
  const stations=[-1.84,-1.47,-1.22,-.89,-.60,-.346];
  for(let i=0;i<=20;i++) stations.push(seat-seatLength*cos(i*PI/20));
  stations.push(.95,1.28,1.54,2,2.59,2.94,3.036);
  surface(stations.length-1,32,(u,v,i)=>{
    const z=stations[i],cut=opening*sqrt(max(0,1-((z-seat)/seatLength)**2)),a=cut+v*(tau-2*cut);
    const ao=min(1,.85+.19*cos(a)-.11*Math.exp(-((z+1.69)**2)*17));
    return [body(z,a),col(red).multiplyScalar(ao)];
  },0xffffff);
  const edge=a=>body(seat-seatLength*cos(a),opening*sin(a),.008);
  const rim=Array.from({length:40},(_,i)=>edge(i*tau/40));
  surface(40,1,(u,v)=>{const p=edge(u*tau);if(v)p.y=.035;return [p];},black,soft);
  ball(V(0,.093,.31),[.338,.133,.53],hide,soft,16,8);
  tube(rim,.049,hide,soft,44,7,true);
  tube(rim.map(p=>p.clone().add(V(0,.039,0))),.015,brass,paint,42,5,true);
  for(const a of sides){
    // Hand-painted lightning flashes / gold piping on either flank.
    for(const [offset,h,c] of [[0,.325,ivory],[.41,.065,gold]]){
      surface(18,2,(u,v)=>{
        const z=mix(-1.879,2.87,u),angle=1.335+.08*u+.115*sin(u*tau)+(offset+v*h)*(1-.71*u*u);
        return [body(z,a*angle,.009)];
      },c);
    }
    for(const z of [-1.413,-1.245,-1.077,-.909]){
      const top=body(z,a*.963,.021),bottom=body(z-.048,a*1.245,.023);
      rod(top,bottom,.037,dark,soft,6);
      rod(top.clone().add(V(a*.018,0,.019)),bottom.clone().add(V(a*.018,0,.019)),.022,black,soft,6);
    }
    // Small brass boarding tread and rear fuselage inspection rim.
    const post=body(.76,a*1.952);
    rod(post,post.clone().add(V(a*.14,0,0)),.018,steel,metal);
    rod(post.clone().add(V(a*.14,0,-.09)),post.clone().add(V(a*.14,0,.09)),.026,brass,metal);
  }
  for(const z of [-.715,1.587,2.23]){
    const pts=Array.from({length:22},(_,i)=>body(z,i*tau/22,.003));
    tube(pts,.006,cherry,paint,26,4,true);
  }

  // Leather courier pouch beneath the trailing scarf, with two sealed letters.
  const bag=V(0,.484,1.018);
  const purse=(x,y,z,sx,sy,sz,c,m=soft,q=null)=>bake(new THREE.BoxGeometry(sx,sy,sz),c,m,bag.clone().add(V(x,y,z)),q);
  purse(0,-.041,0,.544,.227,.24,0x783c26);
  purse(0,.071,.012,.528,.026,.224,0x422232);
  for(const a of sides){
    const x=a*.173;
    purse(x,0,.13,.052,.19,.021,0x512b23);
    purse(x,.02,.145,.07,.056,.018,gold,metal);
    purse(x,.018,.156,.041,.033,.018,hide);
    ball(V(a*.26,.443,1.018),[.057,.124,.126],0x793f29,soft,10,7);
    const p=bag.clone().add(V(a*.045,.107,.061*a));
    const q=rot(-.12,.085*a,.097*a);
    const local=(x,y,z)=>V(x,y,z).applyQuaternion(q).add(p);
    bake(new THREE.BoxGeometry(.381,.204,.023),a>0?ivory:0xffce7a,soft,p,q);
    for(const dir of sides)rod(local(.182*dir,.097,.014),local(0,-.012,.014),.005,brass,soft,5);
    ball(local(0,.009,.016),[.035,.034,.013],cherry,paint,10,6);
  }
  purse(0,.046,.131,.559,.043,.034,0xac5a31);
  // Rounded vertical stabilizer, cream and gold rudder bands.
  const finRows=[
    [1.556,.145,.147,.008],[1.92,.133,.333,.049],[2.19,.12,.691,.068],
    [2.385,.106,.93,.074],[2.556,.09,1.014,.076],[2.73,.067,1.026,.075],
    [2.908,.039,.964,.071],[3.018,.019,.866,.062],[3.092,.004,.73,.047],[3.124,-.008,.52,.027],[3.135,.047,.106,.004]
  ];
  for(const a of sides){
    for(const [y0,y1,c] of [[0,.416,red],[.416,.469,gold],[.469,.555,red],[.555,.746,ivory],[.746,1.06,red]]){
      surface(finRows.length-1,3,(u,v,i)=>{
        const [z,b,t,w]=finRows[i],y=max(b,min(t,mix(y0,y1,v)));
        return [V(a*w*sqrt(max(0,1-(2*(y-b)/(t-b)-1)**2)),y,z)];
      },c);
    }
    rod(V(a*.016,.804,2.707),V(a*1.09,.132,2.601),.009,steel,metal,5);
  }
  // Steel tail skid and caster wheel.
  rod(axis(2.55,-.071),axis(2.832,-.323),.038,black,metal);
  ring(axis(2.844,-.323),.078,.038,tyre,soft,15,6,rot(0,PI/2,0));
  rod(V(-.052,-.323,2.844),V(.052,-.323,2.844),.057,brass,metal);

  // Bay bracing. Squared-off tubular ferrules at each loaded connection.
  function strut(a,b,r=.036,c=steel){
    rod(a,b,r,c,metal,8,r*.87,true);
    for(const u of [0,1]){
      const p=a.clone().lerp(b,u),q=a.clone().lerp(b,u ? .922 : .078);
      rod(p,q,r*1.36,brass,metal,8);
      ball(p,[r*1.71,r*1.55,r*1.71],black,soft,8,4);
    }
  }
  for(const a of sides){
    const elbow1=wingPoint(mains,2.767*a,.212,false);
    const elbow2=wingPoint(mains,2.767*a,.702,false);
    const foot1=wingPoint(lowers,2.61*a,.175);
    const foot2=wingPoint(lowers,2.61*a,.67);
    strut(foot1,elbow1,.043);strut(foot2,elbow2,.042);
    strut(foot2,elbow1,.029,hide);
    const cabane1=wingPoint(mains,.841*a,.19,false),cabane2=wingPoint(mains,.841*a,.673,false);
    strut(body(-1.307,a*.91),cabane1,.035);
    strut(body(-.356,a*.916),cabane2,.036);
    strut(body(-.93,a*1.033),cabane2,.027);
    for(const [lo,hi] of [[foot1,cabane1],[foot2,cabane2],[wingPoint(lowers,.54*a,.157),elbow1],[wingPoint(lowers,.54*a,.678),elbow2]]){
      rod(lo,hi,.0085,0x494049,metal,5);
    }
    // Sprung landing gear with coloured fairings and plated disk hubs.
    const hub=V(.893*a,-1.214,-1.247),ankle=V(.781*a,-1.215,-1.247);
    strut(body(-1.662,2.598*a),ankle,.063);
    strut(body(-.329,2.504*a),ankle,.052);
    rod(ankle,V(.214*a,-.63,-1.524),.025,black,metal);
    const sideRot=rot(0,PI/2,0);
    ring(hub,.241,.112,tyre,soft,23,10,sideRot);
    for(const d of [-1,1]){
      const disc=hub.clone().add(V(d*.061,0,0));
      ball(disc,[.056,.202,.202],red,paint,13,9,null);
      ring(disc.clone().add(V(.034*d,0,0)),.17,.014,ivory,paint,18,5,sideRot);
    }
    rod(V(.739*a,hub.y,hub.z),V(1.034*a,hub.y,hub.z),.085,brass,metal,12,.078);
    ball(hub.clone().add(V(.137*a,0,0)),[.037,.058,.058],gold,metal,9,6);
    // Bent exhaust with a dark hollow end.
    const cheek=body(-1.784,2.18*a);
    const exhaust=cheek.clone().add(V(.09*a,-.15,.326));
    rod(cheek,exhaust,.092,0x805035,metal,10,.076);
    rod(exhaust,exhaust.clone().add(V(.003*a,-.004,.009)),.063,black,soft,10);
  }
  rod(V(-.795,-1.215,-1.247),V(.795,-1.215,-1.247),.055,black,metal,10);
  // Nine-cylinder radial behind rolled brass cowl.
  lathe([[-1.703,.642,.642,0,dark],[-1.745,.725,.725,0,cherry],[-1.809,.754,.754,0,red],
    [-2.29,.741,.741,0,red],[-2.386,.721,.721,0,0xff4930],[-2.445,.66,.66,0,cherry],[-2.43,.565,.565,0,dark]]);
  band(-1.847,-2.022,.759,ivory,.757);
  band(-2.064,-2.10,.755,gold,.754,metal);
  ring(axis(-1.78),.742,.016,brass,metal,34,6);
  ring(axis(-2.433),.59,.068,gold,metal,38,9);
  rod(axis(-2.303),axis(-2.322),.603,0x231f2c,soft,34,.583);
  const polar=(a,r,z)=>V(r*cos(a),r*sin(a),z);
  for(let i=0;i<9;i++){
    const a=tau*i/9;
    rod(polar(a,.171,-2.37),polar(a,.525,-2.37),.078,steel,metal,8,.108);
    for(let j=0;j<3;j++){
      const r=.337+.068*j;
      rod(polar(a,r,-2.37),polar(a,r+.022,-2.37),.114,0x818393,metal,8,.116,true);
    }
    rod(polar(a-.16,.224,-2.47),polar(a-.126,.49,-2.466),.015,brass,metal,5);
    for(let j=0;j<2;j++)ball(polar(a+j*PI/9,.748,-2.254),[.021,.021,.021],brass,metal,6,4);
  }
  rod(axis(-2.345),axis(-2.522),.263,steel,metal,24,.228);
  band(-2.475,-2.529,.241,ivory,.242);

  // Unobtrusive curved windscreen with leather dash and brass rim.
  const screen=(u,v)=>{
    const a=PI*(u-.5);
    return V(.351*sin(a)*(1-.108*v),.354+.44*v+.122*cos(a),.103-.378*cos(a)+.08*v);
  };
  surface(16,3,(u,v)=>[screen(u,v)],0xffffff,glass);
  for(const f of [0,1]){
    tube(Array.from({length:13},(_,i)=>screen(i/12,f)),.018,brass,metal,16,6);
    rod(screen(f,0),screen(f,1),.021,hide,soft);
  }

  // Copper nose cone and propeller with varnished amber tips.
  const spinner=part('Propeller',axis(-2.592));
  lathe([[.061,.2,.2,0,hide],[.033,.252,.252,0,brass],[-.115,.25,.25,0,gold],
    [-.256,.214,.214,0,gold],[-.35,.131,.131,0,0xffda6f],[-.391,.013,.013,0,gold]],metal,24);
  ring(axis(-.055),.254,.016,ivory,paint,22,6);
  const bladeMat=new THREE.MeshPhongMaterial({vertexColors:true,side:THREE.DoubleSide,transparent:true,opacity:.34,depthWrite:false});
  for(const a of sides){
    const profile=[[.136,.045,0,hide],[.268,.079,0,hide],[.455,.119,.008,0x834028],
      [.806,.126,.04,0xc6702e],[1.104,.091,.056,hide],[1.109,.09,.056,ivory],[1.224,.079,.059,ivory],
      [1.23,.078,.059,cherry],[1.321,.054,.066,red],[1.36,.007,.068,red]];
    surface(profile.length-1,8,(u,v,i)=>{
      const [r,width,offset,color]=profile[i],d=width*cos(v*tau);
      return [V(a*(offset+d),a*r,d*(1-u)*.68+width*.24*sin(v*tau)),color];
    },0xffffff,bladeMat);
  }
  const blurMat=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.75,depthWrite:false,side:THREE.DoubleSide});
  const bp=[],rgba=[],bi=[];
  const blurProfile=[[.24,0],[.47,.06],[.99,.077],[1.098,.11],[1.111,.21],[1.214,.16],[1.236,.045],[1.349,.073],[1.36,0]];
  for(let j=0;j<blurProfile.length;j++){
    const [r,alpha]=blurProfile[j];
    for(let i=0;i<=80;i++){
      const angle=tau*i/80;
      bp.push(r*cos(angle),r*sin(angle),-.007);
      rgba.push(1,.823,.632,alpha*(.66+.69*sin(angle*2)**4+2.03*sin(angle+.297)**28));
      if(j&&i){const k=j*81+i;bi.push(k-82,k-1,k,k-82,k,k-81)}
    }
  }
  const bg=geom(bp,bi);bg.setAttribute('color',new THREE.Float32BufferAttribute(rgba,4));
  blurMat.forceSinglePass=true;
  const blur=new THREE.Mesh(bg,blurMat);blur.renderOrder=2;spinner.add(blur);

  // Airmail cat. Helmet, scarf and goggles remain distinct from above.
  active=airframe;
  ball(V(0,.558,.456),[.31,.383,.257],0x413747,soft,19,11);
  ball(V(0,.641,.451),[.319,.244,.264],0x81412a,soft,18,11);
  ball(V(0,.423,.69),[.24,.257,.073],hide,soft,12,8);
  for(const a of sides) {
    const sh=V(.236*a,.718,.451),arm=V(.244*a,.565,.049);
    rod(sh,arm,.109,0x7f4029,soft,10,.08);
    ball(sh,[.09,.108,.11],0x7f4029,soft,10,7);
    rod(arm,arm.clone().lerp(sh,.128),.089,0xce8547,soft,10);
    const strap=[V(.218*a,.79,.45),V(.198*a,.732,.637),V(.089*a,.545,.707),V(.039*a,.447,.713)];
    tube(strap,.035,0x3d2529,soft,10,6);
    bake(new THREE.BoxGeometry(.086,.077,.029),brass,metal,V(.134*a,.653,.682),rot(0,0,-a*.51));
    ball(V(.243*a,.552,.022),[.087,.077,.098],ivory,soft,9,6);
  }
  const amber=0xffb71b;
  ball(V(0,.85,.436),[.335,.147,.334],amber,soft,16,9);
  ring(V(0,.822,.421),.286,.054,0xe87b0b,soft,18,7,rot(PI/2,0,.23));
  ball(V(.151,.852,.705),[.131,.113,.082],amber,soft,12,8);
  const cat=part('Mailcat',V(0,1.164,.446));
  cat.scale.setScalar(1.065);
  const leather=0x713c2c,fleece=0xffdfaf;
  ball(V(0,.011,.031),[.348,.346,.34],leather,soft,24,16);
  ball(V(0,-.048,-.12),[.318,.271,.278],fleece,soft,20,14);
  // Bisque seam, chestnut band and spur buckle.
  for(const a of sides){
    tube(Array.from({length:18},(_,i)=>{
      const th=-.848+i*3.026/17;
      return V(.077*a,.013+.338*sin(th),.031+.336*cos(th));
    }),.011,brass,soft,18,5);
    const stitch=t=>V(.106*a,.011+.331*sin(t),.031+.324*cos(t));
    for(let u=.163;u<2.39;u+=.178)rod(stitch(u),stitch(u+.083),.0047,0xf6b04b,soft,4);

  }
  ring(V(0,.018,.033),.334,.038,0x352534,soft,28,7,rot(PI/2,0,0));
  bake(new THREE.BoxGeometry(.128,.093,.027),brass,metal,V(0,.021,.394));
  bake(new THREE.BoxGeometry(.091,.061,.028),hide,soft,V(0,.021,.399));
  for(const a of sides){
    // Tipped triangular ears contain a smaller pink recessed silhouette.
    const cartilage=[[.139,.192,.147,.121,.045],[.223,.231,.144,.11,.038],[.265,.248,.132,.105,.037],
      [.317,.273,.112,.091,.04],[.397,.309,.072,.061,.042],[.43,.327,.057,.046,.044],[.465,.339,.032,.026,.046],[.48,.348,.001,.001,.047]];
    function earPoint(i,r,offset=0){
      const [h,x,w,d,z]=cartilage[i];
      return V(a*x+w*sin(r),h+.18*w*a*sin(r),z-(d+offset)*cos(r));
    }
    surface(cartilage.length-1,14,(_u,v,i)=>[earPoint(i,v*tau),i<2?0xcf733a:fleece],0xffffff,soft);
    surface(4,8,(_u,v,i)=>{
      const r=(v*2-1)*[.5,.882,.845,.565,.028][i];
      return [earPoint(i+1,r,.003),i<1?0xe57c5b:0xff9993];
    },0xffffff,soft);
    const q=rot(0,PI/2,0);
    ball(V(.318*a,-.046,.007),[.081,.152,.135],0x492934,soft,13,9);
    ring(V(.375*a,-.044,.008),.092,.019,brass,metal,15,6,q);
    ball(V(.388*a,-.044,.008),[.025,.072,.072],gold,metal,9,7);
    // Rimmed, blue-tinted pilot lenses with catchlights.
    const lens=V(.148*a,.039,-.348);
    ball(lens,[.161,.146,.069],0x392837,soft,14,9);
    ring(lens.clone().add(V(0,0,-.045)),.121,.025,gold,metal,18,7);
    ball(lens.clone().add(V(0,0,-.046)),[.124,.118,.057],0x154058,metal,15,10);
    ball(lens.clone().add(V(-.027,.053,-.093)),[.052,.024,.009],0xabf4ff,metal,8,5,rot(.25,0,.48));
    ball(lens.clone().add(V(.037,.004,-.1)),[.012,.013,.01],ivory,soft,7,4);
    ball(V(.074*a,-.125,-.357),[.103,.084,.065],ivory,soft,11,7);
    ball(V(.209*a,-.112,-.311),[.044,.029,.026],0xff9874,soft,8,5);
    for(const b of sides)rod(V(a*.16,-.136,-.351),V(a*.355,-.147+b*.038,-.314),.006,0x643632,soft,4);
    tube([V(0,-.135,-.415),V(.032*a,-.17,-.416),V(.084*a,-.156,-.412)],.008,0x682e27,soft,6,4);
  }
  ball(V(0,-.099,-.418),[.043,.028,.024],0x563139,soft,9,6);
  rod(V(-.04,.057,-.397),V(.04,.057,-.397),.014,brass,metal);
  for(const [group,materials] of parts)for(const [mat,{p,n,c,idx}] of materials){
    const piece=new THREE.Mesh(geom(p,idx,c,n),mat);
    piece.castShadow=!mat.transparent;
    group.add(piece);
  }
  parts.clear();

  // Two moving ribbons. The bank deflects the trailing cloth away from the rudder.
  const tails=[0,1].map(short=>{
    const rows=30,points=new THREE.BufferAttribute(new Float32Array(3*(rows+1)*3),3);
    const clrs=[],ix=[];
    for(let i=0;i<=rows;i++)for(let j=0;j<3;j++){
      const c=col(i===26||i===27?ivory:i>27?0xef6112:short?0xfb8409:0xffc62f);
      clrs.push(...c.multiplyScalar(j===1?1.185:.844).toArray());
      if(i&&j){let k=i*3+j;ix.push(k-4,k-1,k,k-4,k,k-3)}
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',points.setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('color',new THREE.Float32BufferAttribute(clrs,3));g.setIndex(ix);
    const mesh=new THREE.Mesh(g,soft);
    mesh.name='Flying silk';mesh.frustumCulled=false;plane.add(mesh);
    return (t,bank,speed)=>{
      const strength=min(1,.28+speed*.026);
      for(let i=0;i<=rows;i++){
        const f=i/rows,phase=8*t-11*f+.7*short,wave=sin(phase),curl=cos(phase*.73);
        const x=.147+(.594-short*.245)*f+(.119*curl+.186*bank)*f;
        const y=.863+(.204-short*.199)*f+.147*f*wave*strength-.117*f*(1-strength);
        const z=.696+f*(1.87-short*.39)-.026*f*wave;
        const twist=.59+.82*wave+.13*short;
        for(let j=0;j<=2;j++){
          const d=(j-1)*(.121-.027*short)*(.74+.35*sqrt(f));
          points.setXYZ(i*3+j,x+d*cos(twist),y+d*sin(twist)+(j===1?.027:0),z);
        }
      }
      points.needsUpdate=true;g.computeVertexNormals();
    };
  });
  const glints=sides.map(a=>{
    // Vertex-painted radial falloff avoids textures in the offline build.
    const pos=[0,0,0],rgba=[1,1,.92,.9],idx=[];
    for(let i=0;i<3;i++)for(let j=0;j<16;j++){
      const r=[.078,.177,.37][i],theta=j*PI/8,k=i*16+j+1,b=i*16+(j+1)%16+1;
      pos.push(r*cos(theta),r*sin(theta),0);
      rgba.push(...(a>0?[.18,1,.84]:[1,.16,.05]),[.47,.147,0][i]);
      if(!i)idx.push(0,k,b);
      else idx.push(k-16,k,b,b,b-16,k-16);
    }
    const g=geom(pos,idx);
    g.setAttribute('color',new THREE.Float32BufferAttribute(rgba,4));
    const m=new THREE.MeshBasicMaterial({blending:THREE.AdditiveBlending,vertexColors:true,transparent:true,depthWrite:false});
    const flare=new THREE.Mesh(g,m),q=new THREE.Quaternion();
    flare.position.copy(wingPoint(mains,3.975*a,.38)).add(V(.086*a,.028,-.02));
    flare.onBeforeRender=(_r,_s,cam)=>{
      plane.getWorldQuaternion(q).invert();
      cam.getWorldQuaternion(flare.quaternion);
      flare.quaternion.premultiply(q);
      flare.updateMatrixWorld();
    };
    plane.add(flare);
    return flare;
  });
  plane.userData.tips=sides.map(a=>wingPoint(mains,a*3.968,.895));
  plane.userData.tick=(t,dt=0,bank=0,speed=30)=>{
    spinner.rotation.z=(t*39) % tau;
    const turn=max(-1,min(1,bank));
    for(const {control,side} of ailerons)control.rotation.x=turn*side*.213;
    const flash=.324+.418*Math.max(0,sin(t*3.84))**22;
    for(const light of glints)light.material.opacity=flash;
    cat.rotation.set(.044*sin(t*2.37),.206*sin(t*.795)+.081*cos(t*1.89)+.41*turn,-turn*.19+.047*sin(t*1.63));
    for(const update of tails)update(t,turn,speed);
  };
  plane.userData.tick(0);
  return plane;
}
