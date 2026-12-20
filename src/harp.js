// Constellation harp. The live strings and the keepsake share the same
// acoustic model. The latter has its own mixer and needs no recording API.
const RATE=44100, TAU=Math.PI*2;
const pitches=[62,64,66,69,71,74,76,78];
const hz=n=>440*2**((n-69)/12);
const limit=(v,low,high)=>Math.min(high,Math.max(low,v));
const stereo=n=>[new Float32Array(n),new Float32Array(n)];
const wait=()=>new Promise(resolve=>setTimeout(resolve,0));
function random(s) {
  return ()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296);
}

// A plucked wire has two slightly detuned principal modes. Higher
// partials decay faster. A few delayed, inharmonic metal tones ring on.
function wire(a,f,amp,life,attack,phase,delay=0) {
  if(f>15000) return;
  const start=Math.floor(delay*RATE), end=Math.min(a.length,start+Math.ceil(RATE*life*7.8));
  const loss=Math.exp(-1/(RATE*life)), c=Math.cos(TAU*f/RATE)*loss, s=Math.sin(TAU*f/RATE)*loss;
  let x=amp*Math.cos(phase), y=amp*Math.sin(phase), z=1;
  const rise=Math.exp(-1/(RATE*attack));
  for(let i=start;i<end;i++) {
    a[i]+=y*(1-z);
    const re=c*x-s*y;
    y=s*x+c*y; x=re; z*=rise;
  }
}

// Four dispersive delay lines feed back through a lossless Hadamard
// mixing matrix. A low pass in each leg darkens the room as it recedes.
function space(dry,pan) {
  const [l,r]=stereo(dry.length);
  const a=new Float32Array(1867), b=new Float32Array(2357), c=new Float32Array(3023), d=new Float32Array(3631);
  let x=0,y=0,z=0,w=0, ia=0,ib=0,ic=0,id=0;
  const left=Math.cos((pan+1)*Math.PI/4),right=Math.sin((pan+1)*Math.PI/4);
  for(let i=0;i<dry.length;i++) {
    const v=dry[i];
    x+=.49*(a[ia]-x); y+=.52*(b[ib]-y); z+=.45*(c[ic]-z); w+=.61*(d[id]-w);
    a[ia]=.54*v+.457*(x+y+z+w);
    b[ib]=-.58*v+.447*(x-y+z-w);
    c[ic]=.49*v+.432*(x+y-z-w);
    d[id]=.46*v+.419*(x-y-z+w);
    if(++ia===a.length) ia=0;
    if(++ib===b.length) ib=0;
    if(++ic===c.length) ic=0;
    if(++id===d.length) id=0;
    const fade=Math.min(1,(dry.length-i)/8000);
    l[i]=(v*left+.127*(x-z+w))*fade;
    r[i]=(v*right+.127*(y-w+x))*fade;
  }
  return [l,r];
}
function stringSample(i) {
  const dry=new Float32Array(RATE*5.2), root=hz(pitches[i]), rand=random(2306+i);
  const harmonic=[1,.54,.285,.203,.143,.089,.029,.054,.022,.036,.011,.021];
  for(let j=0;j<harmonic.length;j++) {
    const h=j+1, freq=root*h*(1+.000048*(h*h-1));
    const duration=(1.04-.048*i)/(1+.29*j+.035*j*j), phase=rand()*TAU;
    wire(dry,freq,harmonic[j],duration,.0016,phase);
    if(j<6) wire(dry,freq*1.0018,harmonic[j]*.46,duration*1.18,.0031,phase+.36);
  }
  wire(dry,root*1.999,.243,.99,.009,.68,.017);
  wire(dry,root*2.007,.153,.67,.004,.78,.022);
  wire(dry,root*4.064,.096,.46,.005,1.37,.008);
  wire(dry,root*5.327,.038,.29,.004,.87,.025);
  wire(dry,root*1.0002,.228,1.68,.16,.39,.035);
  let v=0,energy=0;
  for(let j=0;j<1600;j++) {
    v+=.42*(rand()-.5-v);
    dry[j]+=v*.46*Math.min(1,j/25)*Math.exp(-j/300);
  }
  for(let j=0;j<11025;j++) energy+=dry[j]*dry[j];
  const amp=.176/Math.sqrt(energy/11025);
  for(let j=0;j<dry.length;j++) dry[j]*=amp;
  return space(dry,.09*(i-3.5));
}

// Seamless, quiet open fifths. Whole cycles across the loop prevent a seam.
// The distant calls and the low, filtered noise are synthesized in place.
let table;
function wavetable() {
  if(!table) {
    table=new Float32Array(65536);
    for(let j=0;j<table.length;j++) table[j]=Math.sin(j*TAU/table.length);
  }
  return table;
}
function ocean() {
  const sine=wavetable();
  const duration=24,rate=RATE/2, [left,right]=stereo(duration*rate), rand=random(4323);
  const waves=[[38,.017,1],[45,.011,2],[50,.018,3],[57,.011,2],[64,.006,3],[66,.008,1],[71,.004,4]];
  for(let k=0;k<waves.length;k++) {
    const [n,amp,speed]=waves[k];
    const cycles=Math.round(hz(n)*duration), theta=65536/left.length, p=rand()*65536;
    const w1=theta*(cycles-2-k),w2=theta*(cycles+3+k), slow=theta*speed;
    for(let i=0;i<left.length;i++) {
      const gain=amp*(.74+.26*sine[(i*slow+p)&65535]);
      const a=gain*sine[(i*w1+p)&65535], b=gain*sine[(i*w2+p+7406)&65535];
      left[i]+=a+.38*b; right[i]+=b+.42*a;
    }
  }
  for(const [start,span,base,pan] of [[1.7,6.1,220,-.42],[13.6,7.15,146.83,.53]]) {
    let phase=0,slow=0,fast=0;
    for(let j=0;j<span*rate;j++) {
      const i=Math.round(start*rate)+j, t=j/(span*rate);
      const rise=Math.sin(Math.PI*t);
      const n=rand()*2-1;
      fast+=.21*(n-fast); slow+=.065*(n-slow);
      const f=base*(.681+.319*rise+.009*Math.sin(t*TAU*3)+.002*Math.sin(t*TAU*24));
      phase+=f*65536/rate;
      const call=rise*rise*(.019*sine[phase&65535]+.0046*sine[(2*phase)&65535]+.0019*sine[(3*phase)&65535]);
      const wind=.031*rise*(fast-slow);
      left[i]+=(call+wind)*(.78-pan*(.72-t));
      right[i]+=(call+wind)*(.78+pan*(.72-t));
    }
  }
  return [left,right];
}

function bank() {
  const strings=[];
  let bed;
  return {pluck:i=>strings[i]||(strings[i]=stringSample(i)),ocean:()=>bed||(bed=ocean())};
}

// An independently playable RIFF file. Apply a small amount of triangular
// dither and gentle peak control after mixing, before interleaving.
function wave([l,r]) {
  const count=l.length, body=count*4;
  const a=new ArrayBuffer(44+body), v=new DataView(a);
  const tag=(offset,s)=>{for(let j=0;j<s.length;j++) v.setUint8(offset+j,s.charCodeAt(j));};
  const u16=(p,n)=>v.setUint16(p,n,true), u32=(p,n)=>v.setUint32(p,n,true);
  tag(0,'RIFF'); u32(4,body+36); tag(8,'WAVE'); tag(12,'fmt '); u32(16,16);
  u16(20,1); u16(22,2); u32(24,RATE); u32(28,RATE*4); u16(32,4); u16(34,16);
  tag(36,'data'); u32(40,body);
  let energy=0;
  for(let j=0;j<count;j++) energy+=l[j]*l[j]+r[j]*r[j];
  const level=limit(.121/Math.sqrt(energy/(2*count)||1),.24,2.44);
  const rand=random(4771);
  const encode=x=>Math.round(30100*x/Math.sqrt(1+x*x)+rand()-rand());
  for(let j=0;j<count;j++) {
    const g=level*Math.min(1,j/900,(count-j)/(RATE*1.72));
    v.setInt16(44+j*4,encode(l[j]*g),true);
    v.setInt16(46+j*4,encode(r[j]*g),true);
  }
  return new Blob([a],{type:'audio/wav'});
}

function clean(events,duration) {
  const raw=(Array.isArray(events)?events:[]).slice(0,4096)
    .filter(e=>e&&Number.isFinite(e.time)&&e.time>=0&&e.time<duration&&Number.isInteger(e.i)&&e.i>=0&&e.i<8)
    .sort((a,b)=>a.time-b.time);
  const used=new Array(8).fill(-1);
  return raw.filter(e=>{
    if(e.time-used[e.i]<.034) return false;
    used[e.i]=e.time;
    return true;
  }).slice(0,240);
}

// Quiet bowed harmonics for the second and third circuits.
function bow([l,r],time,n,amp,length,side) {
  const start=Math.floor(time*RATE), end=Math.min(l.length,start+Math.round((length+.87)*RATE));
  const sine=wavetable(), base=65536*hz(n)/RATE, freq=base*.9986, freq2=base*1.0018;
  for(let i=start;i<end;i++) {
    const j=i-start, t=j/RATE;
    const attack=Math.min(1,t/.52), release=Math.min(1,Math.max(0,(length+.87-t)/1.03));
    const gain=amp*attack*release*(.91+.09*Math.sin(t*5));
    const a=sine[(freq*j)&65535], b=sine[(freq2*j+7510)&65535], c=.29*sine[(2*base*j+6884)&65535]+.11*sine[(3*base*j)&65535];
    l[i]+=gain*(1-side)*(a+b*.24+c);
    r[i]+=gain*(1+side)*(b+a*.32+c);
  }
}

async function arrange(samples,events,duration) {
  duration=limit(Number.isFinite(duration)?duration:12,2,24);
  const keys=clean(events,duration), phrases=3, intro=.49;
  const end=intro+phrases*duration, out=stereo(Math.ceil(RATE*(end+8.51)));
  const [left,right]=out;
  await wait();
  const [swellL,swellR]=samples.ocean();
  for(let j=0;j<left.length;j++) {
    const p=(j>>1)%swellL.length, q=(p+1)%swellL.length;
    const amp=Math.min(1,j/(RATE*1.4),(left.length-j)/(RATE*6));
    left[j]=amp*(j&1?(swellL[p]+swellL[q])*.5:swellL[p]);
    right[j]=amp*(j&1?(swellR[p]+swellR[q])*.5:swellR[p]);
  }
  function pluck(at,n,volume,len=4.7,flip=false) {
    let index=0;
    for(let k=1;k<pitches.length;k++) if(Math.abs(pitches[k]-n)<Math.abs(pitches[index]-n)) index=k;
    let [l,r]=samples.pluck(index);
    if(flip) [l,r]=[r,l];
    const rate=2**((n-pitches[index])/12), start=Math.round(at*RATE);
    const frames=Math.min(Math.floor((l.length-1)/rate),left.length-start,Math.floor(len*RATE));
    const fade=Math.min(.58*RATE,frames*.4);
    for(let j=0;j<frames;j++) {
      const x=j*rate, i=Math.floor(x), f=x-i;
      const g=volume*Math.min(1,(frames-j)/fade);
      left[start+j]+=g*(l[i]+f*(l[i+1]-l[i]));
      right[start+j]+=g*(r[i]+f*(r[i+1]-r[i]));
    }
  }
  const harmony=[
    [[38,54,57,64],[35,50,54,57],[31,47,54,62],[33,52,57,62]],
    [[35,50,54,61],[31,50,57,59],[38,54,57,64],[33,50,57,64]],
    [[31,47,54,62],[38,45,54,64],[35,50,54,57],[33,52,57,62]]
  ];
  const beat=duration/4;
  // Keep all onsets of the player's melody. A low echo answers on the
  // second pass, then high harmonics light up selected notes on the third.
  for(let s=0;s<phrases;s++) {
    const t0=intro+s*duration;
    const density=limit(Math.sqrt(3.6*duration/Math.max(1,keys.length)),.4,1);
    let echo=-1;
    for(let j=0;j<keys.length;j++) {
      const e=keys[j], t=t0+e.time, p=pitches[e.i];
      const near=(keys[j-1]&&keys[j-1].time>e.time-.067)||(keys[j+1]&&keys[j+1].time<e.time+.067);
      const volume=density*[.79,.696,.83][s]*(near?.75:1);
      pluck(t,p,volume,4.7,s===1);
      if(t-echo>.47) {
        if(s===1) pluck(t+.035,p-12,.405,1.85,true);
        if(s===2) pluck(t+.061,p+12,.24,1.83,true);
        if((keys[j+1]?.time??duration)-e.time>.86&&s!==1)
          pluck(t+.44,p,.107,1.98,true);
        echo=t;
      }
      if(j%15===0) await wait();
    }
    for(let b=0;b<4;b++) {
      const t=t0+b*beat, ch=harmony[s][b];
      pluck(t,ch[0],s===0?.19:.35,beat+.45);
      if(s>0) {
        bow(out,t,ch[1],s===1?.025:.032,beat,-.22);
        bow(out,t+.11,ch[2],s===1?.019:.025,beat,.23);
        pluck(t+beat*.34,ch[1],.198,beat);
        pluck(t+beat*.68,ch[2],.198,beat);
        if(s===1&&b%2===0) pluck(t+beat*.85,ch[3],.147,beat*.81,true);
      }
      if(s===2) {
        bow(out,t+.2,ch[3],.019,beat,.08);
        pluck(t+beat*.17,ch[0]+12,.182,beat);
        pluck(t+beat*.82,ch[3],.132,beat*.82,true);
        if(b===0) [45,50,54,57,62,64,69].forEach((p,i)=>pluck(t-beat*(.34-i*.045),p,.105+i*.013,1.43,true));
      }
      await wait();
    }
  }
  // Recall the final three distinct stars, gently slowing down into D.
  const ending=[];
  for(let j=keys.length-1;j>=0&&ending.length<3;j--)
    if(!ending.includes(keys[j].i)) ending.unshift(keys[j].i);
  ending.forEach((i,j)=>pluck(end+[.22,.78,1.52][j],pitches[i],.44-j*.052,2.95));
  bow(out,end,50,.025,4.8,-.16);
  bow(out,end+.22,57,.017,4.8,.11);
  bow(out,end+1,66,.014,3.55,.19);
  [38,45,54,57,62,66,69,74].forEach((n,i)=>pluck(end+2.43+i*.081,n,.352-i*.021,4.1));
  pluck(end+3.32,86,.124,2.89);
  await wait();
  return wave(out);
}

export function makeHarp() {
  const samples=bank();
  let ctx, master, input, swell, active=false, muted=false, timer, pending=null;
  const live=new Map(), voices=new Map(), last=new Array(8).fill(-1);
  function buffer(id) {
    if(live.has(id)) return live.get(id);
    const pair=id==='bed'?samples.ocean():samples.pluck(id);
    const b=ctx.createBuffer(2,pair[0].length,id==='bed'?RATE/2:RATE);
    b.getChannelData(0).set(pair[0]); b.getChannelData(1).set(pair[1]);
    live.set(id,b);
    return b;
  }
  function gain() {
    if(!ctx) return;
    master.gain.setTargetAtTime(active&&!muted?.78:0,ctx.currentTime,active?.034:.081);
  }
  function wake() {
    if(!ctx) return;
    if(document.hidden||!active) ctx.suspend().catch(()=>{});
    else if(ctx.state!=='running') ctx.resume().catch(()=>{});
  }
  function start() {
    try {
      if(!ctx) {
        const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;
        if(!Audio||typeof document==='undefined') return;
        ctx=new Audio();
        master=ctx.createGain(); master.gain.value=0; master.connect(ctx.destination);
        const limiter=ctx.createDynamicsCompressor();
        limiter.threshold.value=-11; limiter.ratio.value=9; limiter.knee.value=11;
        limiter.attack.value=.003; limiter.release.value=.25;
        const soft=ctx.createWaveShaper(), curve=new Float32Array(2049);
        for(let j=0;j<curve.length;j++) {
          const v=j/1024-1; curve[j]=v/Math.sqrt(1+v*v);
        }
        soft.curve=curve; limiter.connect(soft); soft.connect(master);
        input=ctx.createGain(); input.connect(limiter);
        document.addEventListener('visibilitychange',wake);
      }
      clearTimeout(timer);
      active=true; wake();
      if(!swell) {
        swell=ctx.createBufferSource(); swell.buffer=buffer('bed'); swell.loop=true;
        swell.connect(input); swell.start();
      }
      gain();
    } catch {
      active=false;
      document.removeEventListener('visibilitychange',wake);
      if(ctx) ctx.close().catch(()=>{});
      ctx=null; swell=null; live.clear(); voices.clear();
    }
  }
  function stop() {
    if(!ctx||!active) return;
    active=false; gain();
    timer=setTimeout(()=>{
      if(active) return;
      if(swell) {swell.stop(); swell.disconnect(); swell=null;}
      for(const v of voices.keys()) {v.stop();v.disconnect();}
      voices.clear(); last.fill(-1); wake();
    },620);
  }
  function play(i) {
    if(!ctx||!active||muted||document.hidden||!Number.isInteger(i)||i<0||i>7) return;
    const t=ctx.currentTime;
    if(t-last[i]<.034) return;
    // Let the oldest tail fade gracefully so a fast glissando always
    // gets its own attack, even on a sustained multi-touch chord.
    if(voices.size>=40) {
      const [v,level]=voices.entries().next().value;
      level.gain.setTargetAtTime(0,t,.019); v.stop(t+.123);
      voices.delete(v);
    }
    last[i]=t;
    const source=ctx.createBufferSource();
    source.buffer=buffer(i);
    const amp=ctx.createGain();
    amp.gain.value=.93*Math.min(1,Math.sqrt(14/(voices.size+1)));
    source.connect(amp);amp.connect(input);
    source.onended=()=>{voices.delete(source);source.disconnect();amp.disconnect();};
    voices.set(source,amp); source.start();
  }
  function setMuted(v) { muted=!!v; gain(); if(active&&!muted) wake(); }
  function exportWave(events,duration=12) {
    if(!pending) pending=arrange(samples,events,duration).finally(()=>{pending=null;});
    return pending;
  }
  return {start,stop,setMuted,play,exportWave};
}
