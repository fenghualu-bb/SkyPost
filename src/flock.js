import * as T from 'three';
import {V,buffer,tau,damper,mix,random,smooth,sat,clamp} from './common.js';
import {pathFor} from './flight.js';

const {cos,sin,abs,atan2,PI}=Math;
const wrap=(x,width)=>x-width*Math.round(x/width);

// Indexed, hand-painted little figures. Local nose direction is -Z.
// A single instance stream drives both the school and its spilled light.
function painter(){
  const pos=[],rgb=[],indices=[],bend=[];
  function vertex(x,y,z,tint,weight=0){
    pos.push(x,y,z);
    const c=tint.isColor?tint:new T.Color(tint);
    rgb.push(c.r,c.g,c.b);bend.push(weight);
    return bend.length-1;
  }
  function facet(c,pts,weight=0){
    const ids=pts.map(p=>vertex(...p,c,weight));
    for(let i=2;i<pts.length;i++)indices.push(ids[0],ids[i-1],ids[i]);
  }
  function skin(rows,cols,fn){
    const start=bend.length;
    for(let i=0;i<rows;i++)for(let j=0;j<=cols;j++){
      const k=vertex(...fn(i,j/cols,j));
      if(k>start&&i&&j)indices.push(k-cols-2,k-1,k,k-cols-2,k,k-cols-1);
    }
  }
  function finish(){
    const g=buffer(pos,rgb,indices);
    g.setAttribute('bend',new T.Float32BufferAttribute(bend,1));
    g.computeVertexNormals();return g;
  }
  return {facet,skin,finish};
}

function gullShape(){
  const {skin,facet,finish}=painter();
  // Narrow torso, rounded head, slender yellow bill, white wedge of tail.
  const rows=[[-.58,.05,.004,.006,0xe97429],[-.466,.072,.043,.041,0xffb540],
    [-.454,.073,.061,.056,0xfffef4],[-.392,.075,.099,.1,0xfffef9],
    [-.297,.059,.105,.107,0xf9feff],[-.152,.01,.139,.13,0xffffff],
    [.024,-.009,.139,.139,0xffffff],[.251,.001,.089,.09,0xfafaff],[.461,.035,.042,.032,0xbacbd9]];
  skin(rows.length,8,(i,u)=>{
    const [z,y,w,h,c]=rows[i];
    return [w*sin(u*tau),y+h*cos(u*tau),z,c];
  });
  for(const s of [-1,1]){
    facet(0x252437,[[s*.09,.112,-.428],[s*.108,.121,-.387],[s*.103,.082,-.391]]);
    facet(0xeaf2f7,[[0,.037,.221],[s*.085,.04,.237],[s*.166,.079,.589],[0,.061,.611]]);
    facet(0xa7b5c7,[[0,.061,.611],[s*.166,.079,.589],[s*.164,.079,.564],[0,.058,.581]]);
    // A shallow, curved wing section. The wrist and shoulder have different phases.
    const wing=[
      [.058,.033,-.181,.21,0xf4f7fe],[.342,.087,-.197,.218,0xe8f0ff],
      [.618,.12,-.229,.152,0xeaf5ff],[.825,.108,-.152,.172,0xe8eff5],
      [1.018,.061,-.03,.195,0xdbe9f5],[1.026,.059,-.022,.197,0x38485e],
      [1.208,.012,.116,.237,0x333c55],[1.387,-.066,.295,.299,0x222a39]];
    skin(wing.length,3,(i,f,j)=>{
      const [x,y,z1,z2,c]=wing[i];
      const rear=j===3&&i<5?0xfdfcef:c;
      return [s*x,y+sin(f*PI)*.044*(z2-z1)*2,mix(z1,z2,f),rear,s];
    });
    for(let i=0;i<4;i++){
      const x=1.013+i*.065,y=.059-i*.023,z=.174+i*.014;
      facet(0x414d65,[[x*s,y,z],[(x+.069)*s,y-.024,z],[(x+.097)*s,y-.022,z+.051]],s);
    }
  }
  return finish();
}

function gullBatch(){
  const geo=gullShape();
  const mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
  // Rotate both mesh positions and normals about two independent bones.
  mat.onBeforeCompile=s=>{
    s.vertexShader=`
    attribute float bend;
    attribute vec4 wing;
    vec2 flex(vec2 p,vec2 bone){
      return vec2(p.x*bone.x-p.y*bone.y,p.x*bone.y+p.y*bone.x);
    }
    vec3 pose(vec3 p,float isPoint){
      if(bend==0.)return p;
      p.x*=bend;
      if(abs(position.x)>.619){
        vec2 joint=vec2(.618,.12)*isPoint;
        p.xy=joint+flex(p.xy-joint,wing.zw);
      }
      vec2 shoulder=vec2(.058,.033)*isPoint;
      p.xy=shoulder+flex(p.xy-shoulder,wing.xy);
      p.x*=bend;
      return p;
    }
    `+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=pose(normal,0.);')
                    .replace('#include <begin_vertex>','vec3 transformed=pose(position,1.);');
  };
  const flock=new T.InstancedMesh(geo,mat,22);
  const joints=new T.InstancedBufferAttribute(new Float32Array(4*22),4);
  geo.setAttribute('wing',joints.setUsage(T.DynamicDrawUsage));
  return {flock,joints};
}

function lanternShape(){
  const {skin,facet,finish}=painter();
  // Hot lower body, terracotta cap and rims. Alternate panels get a cooler wash.
  const rows=[[-.784,.286,0x783428],[-.71,.302,0xc63d13],[-.497,.414,0xff9628],
    [-.267,.498,0xfffd9d],[.172,.545,0xffb02d],[.712,.553,0xee441b],
    [.764,.518,0xb01f12],[.787,.015,0xdd4221]];
  skin(rows.length,8,(i,f,j)=>{
    const [y,r,c]=rows[i];
    return [r*sin(f*tau),y,r*cos(f*tau),new T.Color(c).multiplyScalar(j%2===0 ? .78 : 1.08)];
  });
  for(let k=0;k<4;k++){
    const a=k*PI*.5,x=sin(a)*.296,z=cos(a)*.296;
    facet(0xffac41,[[x,-.739,z],[x+.033,-.739,z+.033],[0,-.812,0]]);
  }
  facet(0xfffebe,[[-.105,-.789,0],[.105,-.789,0],[0,-.464,0]]);
  facet(0xfffebe,[[0,-.789,-.105],[0,-.789,.105],[0,-.464,0]]);
  // A little wish slip floats from one edge.
  facet(0xf96929,[[.168,-.77,.134],[.289,-.77,.134],[.214,-1.068,.273],[.119,-1.08,.255]]);
  facet(0xfec268,[[.119,-1.08,.255],[.214,-1.068,.273],[.279,-1.24,.41],[.166,-1.265,.395]]);
  return finish();
}
function fishShape(){
  const {skin,facet,finish}=painter();
  const rows=[[-.919,.018,.008],[-.782,.154,.108],[-.499,.236,.192],
    [-.191,.245,.177],[.095,.197,.136],[.469,.078,.061],[.678,.042,.039]];
  skin(rows.length,8,(i,u,j)=>{
    const [z,h,w]=rows[i],a=u*tau;
    const c=i<2?0xe6ffff:(j===0||j===8)?0x479dff:j===4?0xcaedff:i===5?0x64f4ff:0x3bf1ff;
    const tint=(j===2||j===6)&&i>1?0xe8ffff:c;
    return [sin(a)*w,cos(a)*h,z,tint];
  });
  for(const s of [-1,1]){
    facet(0xc5ffff,[[0,0,.6],[0,.071*s,.537],[0,s*.336,1.09],[0,s*.104,.912]]);
    facet(0x38c5ff,[[0,s*.336,1.09],[0,s*.104,.912],[0,0,.729]]);
    facet(0x3fb4ff,[[s*.139,.032,-.376],[s*.446,-.059,.186],[s*.161,-.064,.015]]);
    facet(0xffffff,[[s*.162,.008,-.381],[s*.46,-.05,.196],[s*.368,-.061,.118]]);
    facet(0x0e598e,[[s*.187,.1,-.595],[s*.19,.071,-.536],[s*.183,.048,-.613]]);
  }
  facet(0x7bddff,[[0,.21,-.227],[0,.342,.039],[0,.158,.24]]);
  return finish();
}

function fishBatch(){
  const geo=fishShape(),count=112;
  const mat=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});
  const beat=new T.InstancedBufferAttribute(new Float32Array(count),1);
  geo.setAttribute('beat',beat.setUsage(T.DynamicDrawUsage));
  mat.onBeforeCompile=s=>{
    s.vertexShader='attribute float beat;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      vec3 transformed=position;
      float tail=smoothstep(-.6,1.1,position.z);
      transformed.x+=sin(beat-3.4*position.z)*tail*.263;
      transformed.z-=tail*.09*pow(cos(beat-3.4*position.z),2.);
    `);
  };
  return {fish:new T.InstancedMesh(geo,mat,count),beat};
}

// A billboard shares the exact instance transforms of its parent figure.
function halo(batch,color,size,power,yOffset){
  const mat=new T.ShaderMaterial({
    uniforms:{tint:{value:new T.Color(color).convertLinearToSRGB()},size:{value:size},gain:{value:power},lift:{value:yOffset}},
    vertexShader:`
      varying vec2 xy;
      varying float fade;
      uniform float lift,size;
      void main(){
        vec4 p=modelViewMatrix*instanceMatrix*vec4(0.,lift,0.,1.);
        float r=length(instanceMatrix[0].xyz)*size;
        p.xy+=position.xy*r;
        xy=uv*2.-1.;
        fade=1.-smoothstep(104.,405.,-p.z);
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec2 xy;
      varying float fade;
      uniform vec3 tint;
      uniform float gain;
      void main(){
        float rr=dot(xy,xy);
        float strength=exp(-rr*5.4)*.45+exp(-rr*27.)*.75;
        gl_FragColor=vec4(tint,gain*strength*fade);
      }`,
    transparent:true,depthWrite:false,blending:T.AdditiveBlending
  });
  const glow=new T.InstancedMesh(new T.PlaneGeometry(),mat,batch.instanceMatrix.count);
  glow.instanceMatrix=batch.instanceMatrix;
  glow.frustumCulled=false;
  glow.renderOrder=1;
  return glow;
}

// Phosphorescence is strongest where the tail just swept past.
// Draw the fading wake as a single instanced strip, in the same local frame.
function trailingLight(fish,beat){
  const g=new T.PlaneGeometry(1,1,1,13);
  g.setAttribute('beat',beat);
  const m=new T.ShaderMaterial({
    vertexShader:`
      attribute float beat;
      varying float alpha;
      void main(){
        float u=uv.y;
        float strength=.18+.82*step(.67,fract(float(gl_InstanceID)*.3183));
        float z=.84+u*(1.16+strength*2.04);
        float x=sin(beat-2.94*z)*.208;
        float y=position.x*(.148-u*.08)+.154*sin(beat*.25+z)*u;
        vec4 center=modelViewMatrix*instanceMatrix*vec4(x,y,z,1.);
        alpha=pow(1.-u,1.8)*strength;
        gl_Position=projectionMatrix*center;
      }`,
    fragmentShader:`
      varying float alpha;
      void main(){gl_FragColor=vec4(.27,.91,1.,alpha*.75);}`,
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide
  });
  m.forceSinglePass=true;
  const w=new T.InstancedMesh(g,m,fish.count);
  w.instanceMatrix=fish.instanceMatrix;
  w.frustumCulled=false;
  return w;
}
export function makeFlock(scene){
  const {flock,joints}=gullBatch(),{fish,beat}=fishBatch();
  const lights=new T.InstancedMesh(lanternShape(),new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),83);
  const lanternGlow=halo(lights,0xff912f,5.67,.64,-.27);
  const fishGlow=halo(fish,0x53eaff,4.36,.376,0);
  const wakes=trailingLight(fish,beat);
  const frame=new T.Group();
  frame.name='Wingbeats and tides';
  frame.add(flock,fish,fishGlow,wakes);scene.add(frame,lights,lanternGlow);
  for(const batch of [flock,fish,lights]){
    batch.frustumCulled=false;batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
  }
  const temp=new T.Object3D(),seeds=random(1043);
  const swarm=Array.from({length:fish.instanceMatrix.count},(_,i)=>({
    radius:Math.sqrt(seeds()),phase:seeds()*tau,amp:seeds()*.64+.59,delay:seeds()*.47+i%56*.061,
    hue:seeds()
  }));
  for(let i=0;i<swarm.length;i++){
    const {hue}=swarm[i];
    fish.setColorAt(i,new T.Color(hue>.91?0xffc4df:hue>.64?0x92bcff:0xffffff));
  }
  // Keep the lanterns anchored to the world as the aircraft banks past.
  const paths=[,pathFor(1),,pathFor(3)];
  const fields=paths.map(fn=>Array.from({length:372},(_,i)=>{
    const z=i*6.08+seeds()*4-90,p=fn(z),side=seeds()>.5?1:-1;
    return {
      x:p.x+side*(15+seeds()**1.62*137),y:p.y-58+seeds()*118,z:-z,
      phase:seeds()*tau,size:.99+seeds()**2*2.82,dye:seeds()
    };
  }));
  const loose=Array.from({length:532},()=>({
    x:seeds()*670,y:seeds()*172,z:seeds()*670,
    phase:seeds()*tau,size:1.1+seeds()**2*2.46,dye:seeds()
  }));
  const warm=[0xffede7,0xffbd83,0xfff8d2].map(c=>new T.Color(c));
  const local=V(),inv=new T.Quaternion();
  const petrelV=V(),lead=V(),lag=V();
  let epoch=0,lastMode='',lastIndex=-1,bearing=0,steep=0;

  function place(batch,id,x,y,z,scale,yaw,pitch,roll){
    temp.position.set(x,y,z);temp.scale.setScalar(scale);
    temp.rotation.set(pitch,yaw,roll,'YXZ');temp.updateMatrix();
    batch.setMatrixAt(id,temp.matrix);
  }
  function tick(t,dt,camera,player,index,mode,progress=0){
    const title=mode==='title',free=mode==='free',hasGulls=title||index===0||index===3;
    const paper=!title&&(index===1||index===3),sea=!title&&index===2;
    flock.visible=hasGulls;
    fish.visible=fishGlow.visible=wakes.visible=sea;lights.visible=lanternGlow.visible=paper;
    const reset=lastMode!==mode||lastIndex!==index;
    if(reset){epoch=t;lastMode=mode;lastIndex=index}
    const clock=t-epoch;
    if(title){
      frame.position.set(0,115,0);frame.rotation.set(0,0,0);
    }else{
      const angle=atan2(camera.position.x-player.x,camera.position.z-player.z);
      const pitch=clamp(camera.getWorldDirection(local).y+.119,-.62,.62);
      bearing=reset?angle:bearing+wrap(angle-bearing,tau)*damper(6,dt);
      steep=reset?pitch:mix(steep,pitch,damper(3.7,dt));
      frame.position.copy(player);
      frame.rotation.set(steep,bearing,0,'YXZ');
    }

    if(hasGulls){
      let count=0;
      function bird(x,y,z,s,yaw,pitch,bank,seed){
        const swing=t*(4.41+.39*cos(seed*17))+seed*4.281;
        const amount=.11+.89*smooth(1.18*sin(.99*t+seed*.72)+.46);
        const shoulder=.139+sin(swing)*amount*.556+.059*sin(t*.9+seed);
        const elbow=-.151+sin(swing-1.25)*amount*.377;
        joints.setXYZW(count,cos(shoulder),sin(shoulder),cos(elbow),sin(elbow));
        place(flock,count++,x,y-.059*amount*sin(swing),z,s,yaw,pitch,bank);
      }
      if(title){
        for(let i=0;i<4;i++){
          const p=.176*t-i*.169;
          bird(8.5*sin(p)+i*5.47-3,7.16+i*.91+1.49*cos(p*2+i*.49)-.62*(i%2),-95+6*sin(i*7.1+p),
            1.16+.21*cos(i*2),-.78*cos(p),.148*sin(p*2),.216*sin(p*3+i*.6),i);
        }
      }else{
        // The nearest formation falls back, keeps pace, then catches a thermal.
        const cycle=23,trip=Math.floor((clock+2.9)/cycle);
        const side=(trip+index)%2===0?-1:1;
        for(let i=0;i<6;i++){
          const phase=(clock+2.9)%cycle-i*.373;
          const join=smooth(phase/7.6),peel=smooth((phase-11.7)/9.1),wing=i%2;
          const dx=9+wing*4.8+i*.534+1.37*sin(.89*phase+i*.61)+89*(1-join)+144*peel;
          const z=-2.65-i*3.44-126*(1-join)-146*peel+1.66*cos(phase*.8+i);
          const y=1.83+wing*2.39+sin(phase*.93+i)*1.19+24*(1-join)+52*peel+sin(i*4);
          const vx=-18*sin(PI*sat(phase/7.6))+24*sin(PI*sat((phase-11.7)/9.1));
          const floatIn=smooth(phase/2.4)*(1-smooth((phase-18.4)/2.56));
          if(floatIn<.025)continue;
          bird(side*dx,y,z,(1.14+.19*cos(i*5))*floatIn,-side*atan2(vx,24),
            .094*sin(phase*.93+i)+.379*sin(PI*peel),-.134*side*sin(phase+i*.51)-.44*side*sin(PI*peel),i*.71);
        }
        // Distant crossing V, silhouetted against the horizon.
        for(let i=0;i<11;i++){
          const wave=(clock+10.8-i*.317)%26;
          const sign=(i%2?1:-1),d=Math.ceil(i/2);
          bird(171-wave*13.1+sign*d*5.29,9+sin(t*.29)*6+sign*d*1.7+1.42*cos(i+t*.87),
            -145-d*3.92+37*sin(wave*.197),1.38,.814+.16*sin(wave*.538),.031*cos(t*.58),.134*cos(t*.368+i),i*2.7);
        }
      }
      joints.needsUpdate=true;flock.count=count;flock.instanceMatrix.needsUpdate=true;
    }
    if(paper){
      inv.copy(camera.quaternion).invert();
      let count=0;
      for(const item of (free?loose:fields[index])){
        const {phase,size,dye}=item,u=t*.73+phase;
        let x=item.x+2.69*sin(u*.45),y=item.y+1.28*sin(u*.63)+t*.34,z=item.z+1.83*cos(u*.44);
        if(free){
          x=player.x+wrap(x-player.x,670);y=player.y+wrap(y-player.y,172);z=player.z+wrap(z-player.z,670);
        }else{
          y-=epoch*.34;
        }
        local.set(x-camera.position.x,y-camera.position.y,z-camera.position.z).applyQuaternion(inv);
        if(local.z>-5||local.z< -395||abs(local.x)>-1.34*local.z+9||abs(local.y)>-.87*local.z+9)continue;
        const r=local.length();
        const zone=free?1-smooth((abs(y-player.y)-68)/18):1;
        const fade=zone*smooth((r-16)/14)*(1-smooth((r-258)/(free?73:139)));
        if(fade<.02)continue;
        place(lights,count,x,y,z,size*fade*(1+.038*sin(t*3+phase)),phase+t*.148,.16*sin(u),.137*cos(u+.65));
        lights.setColorAt(count,warm[Math.floor(dye*3)]);
        if(++count===lights.instanceMatrix.count)break;
      }
      lights.count=lanternGlow.count=count;
      lights.instanceMatrix.needsUpdate=true;
      if(lights.instanceColor)lights.instanceColor.needsUpdate=true;
    }
    if(sea){
      // Two braids trade places. Every swimmer follows the same current at
      // a different delay, rolling the school into a hollow three-dimensional curl.
      function flow(q,sign,radius,theta,out){
        const a=q*.372,co=cos(a),si=sin(a);
        const r=3.63+7.1*(1+si)*.5,spin=theta+.61*q;
        const x=sign*(56*co+radius*r*cos(spin));
        const y=3+14*si-10*sin(2*a)+r*.71*radius*sin(spin);
        const z=-56+32*cos(a-.54)-20*si+radius*r*.66*cos(spin*.79);
        return out.set(x,y,z);
      }
      for(let i=0;i<swarm.length;i++){
        const {radius,amp,delay,phase}=swarm[i];
        const side=i<56?1:-1;
        const q=clock+2.8-delay+(side<0?9.06:0);
        flow(q,side,radius,phase,lead);
        flow(q+.021,side,radius,phase,lag);
        petrelV.subVectors(lag,lead).multiplyScalar(1/.021);petrelV.z-=24;
        const yaw=atan2(-petrelV.x,-petrelV.z);
        const pitch=atan2(petrelV.y,Math.hypot(petrelV.x,petrelV.z));
        place(fish,i,lead.x,lead.y,lead.z,amp,yaw,pitch,.67*sin(q*.55+phase));
        beat.setX(i,t*8.8+phase*3.2);
      }
      fish.instanceMatrix.needsUpdate=true;
      beat.needsUpdate=true;
    }
  }
  return {tick};
}
