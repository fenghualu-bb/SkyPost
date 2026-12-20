// The postman's air in 6/8. Each cell is one eighth note, a dash sustains it.
// Lowercase starts on D4, uppercase on D5. F and C are sharp. The four
// movements share a rising A-D-E signature, handed from piano to cello,
// then bells, and finally tutti. There are no recorded or remote samples.
const scale = {d:62,e:64,f:66,g:67,a:69,b:71,c:73,D:74,E:76,F:78,G:79,A:81,B:83,C:85};
const chords = {
  D:[38,45,54,57,62,64],  // D add 9
  c:[37,45,52,57,61,64],  // A/C#
  B:[35,42,50,54,57,62],  // Bm7
  b:[35,42,50,54,61,66],
  f:[42,45,50,57,62,64],  // D/F#
  G:[31,38,47,54,57,62],  // Gmaj9
  g:[35,43,50,55,59,64],
  E:[40,47,55,59,62,66],
  A:[33,40,49,52,59,64],
  s:[33,40,50,52,57,62],
  F:[42,49,52,57,61,66],
  C:[36,43,52,55,59,62],
  L:[31,38,47,50,57,61],  // G lydian
  M:[34,41,50,55,58,62]   // Gm/Bb
};
// Chord, sung line, optional answering line (the latter one octave lower).
const verses = {
  field: [
    'D a--DE- f-----','c F--E-a e-----','B b-Da-- d----e','f f---.a d--e--',
    'G g-bD-- b--a--','D a-fd-- f-----','E e-gb-a g--f--','A e---.. e--a-c'
  ],
  breeze: [
    'G g--fga b--D--','f f--d-a a---..','E b--a-g g--e--','A a-EF-E e--c--',
    'B D--b-f f--a--','F a--.f- e--f--','G b-ag-b g--D--','s a---.a d--e--'
  ],
  wing: [
    'D D--EF- f--a--','c A--F-E e--a-c','B F-ED-a d-----','f b--a-. a--f--',
    'G g-bD-F g--b--','D E-Da-f f-----','E g--e-g b--D--','s a--.DE d--e--'
  ],
  home: [
    'B F---ED d--f--','F E--a-- c--e--','G b-cD-- b--a--','f a---.f a--f--',
    'E g-be-- g-----','s f--e-a a--e--','D d----- f--a-D','D ...f-e E--D--'
  ],
  amber: [
    'B f--ba- D--F--','F e--f-- E---.a','G d--.ef D--b--','D a----- a--DE-',
    'E g--a-b E--D--','f a--f-d a--f--','G e--f-g b--a--','A e---.. e--acE'
  ],
  farewell: [
    'G b--D-- D--b--','A c--a-. E--c--','B f-ab-- F--D--','f a---.a D--a--',
    'E D--b-a G---.E','F c--a-f E--F--','G b--a-g D--b--','M d----- D---..'
  ],
  glass: [
    'G D--.a- b--g--','L c--E-- a--e--','b F---.. f--b--','A ...Ea- e--c--',
    'G b--D-F g--b--','f E---D- a--f--','E b----- g--e--','s .a-e-f d-----'
  ],
  tide: [
    'C G---DE e--g--','G D--.b- b--D--','D a--DE- f--a--','A E----- c---..',
    'C ...GED g--e--','g b--a-- d--g--','E G--F-E e--b--','s D---.a a--e--'
  ],
  rise: [
    'G b--D-- g--b--','A E--a-c e--a--','B F--E-D b--D--','f a---.f a--f--',
    'G g-bD-E g--b--','f F-aD-- a--d--','E G--E-D b--g--','s E---.a a--e--'
  ],
  sun: [
    'G G--A-F D--b--','A E--a-E a--c--','D F--D-- f--a--','B A---F- b--D--',
    'E G--F-E b--g--','s D--E-a a--e--','D D----- f--a-D','D ...... E--D--'
  ]
};
const movements = [
  {bpm:71, key:0, verses:['field','breeze','wing','home']},
  {bpm:61, key:0, verses:['amber','farewell','breeze','home']},
  {bpm:54, key:0, verses:['glass','tide','glass','farewell']},
  {bpm:76, key:2, verses:['rise','wing','sun','field','sun']}
];
const parts = [
  ['0.13.5','0.2.31','013.2.','0..31.','01.254','0.13..','0.23.5','01.3.4'],
  ['0..2.4','01.3..','0..21.','0.1.35','0..3.2','01.25.','0..31.','0.2...'],
  ['0..3..','..1..4','0...5.','0..2.3','0.2..5','0.13..','0.....','0..31.'],
  ['013.45','012.34','01.3.2','0.134.','0124.5','01.3.2','0..254','01.3..']
];

const tau = 2*Math.PI;
const hz = n => 440 * 2 ** ((n-69)/12);
const clamp = (x,lo=0,hi=1) => Math.max(lo,Math.min(x,hi));
const SR = 22050;

// Normalize perceived attack instead of peak, preserving the timbre's crest factor.
function level(a,rms,window=a.length) {
  let energy=0;
  for(let i=0;i<window;i++) energy+=a[i]*a[i];
  const gain=rms/Math.sqrt(energy/window || 1);
  for(let i=0;i<a.length;i++) a[i]*=gain;
}

// Sum transient modes by stepping damped quadrature pairs. Slightly
// inharmonic strings and different decays avoid a static oscillator tone.
function partial(a,f,strength,decay,attack,phase=0) {
  if(f>SR*.46) return;
  const w=tau*f/SR, damp=Math.exp(-1/(SR*decay));
  const re=Math.cos(w)*damp, im=Math.sin(w)*damp;
  let x=Math.cos(phase)*strength, y=Math.sin(phase)*strength;
  const age=Math.exp(-1/(SR*attack));
  let start=1;
  for(let i=0,end=Math.min(a.length,SR*decay*8);i<end;i++) {
    a[i]+=y*(1-start);
    const z=x*re-y*im;
    y=y*re+x*im;
    x=z;
    start*=age;
  }
}

function strike(a,key,type,rand) {
  const base=hz(key), bass=clamp((61-key)/28);
  if(type==='bell') {
    const pitches=[1,1.0017,2.004,3.011,4.035,5.23,8.05];
    pitches.forEach((p,i)=>partial(a,base*p,[.88,.35,.1,.14,.22,.045,.033][i],
      [1.36,.87,.44,.13,.32,.11,.07][i],.0018,rand()*tau));
  } else {
    const weights=[.91-.33*bass,.51+.17*bass,.29,.28,.11,.17,.038,.045,.065,.046,.022,.018,.008];
    const stiffness=.0001+.00042*clamp((key-58)/28)**2;
    const sustain=1.1*2**((51-key)/37);
    weights.forEach((weight,i)=>{
      const h=i+1, f=base*h*Math.sqrt(1+stiffness*(h*h-1)), phase=rand()*tau;
      const tail=sustain/(1+.23*i+.096*i*i);
      partial(a,f,weight,tail,.0025+.001*bass,phase);
      partial(a,f*1.00173,weight*.62,tail*1.24,.004,phase+.22);
    });
    // Soft felt contact and a muted soundboard transient.
    partial(a,161,.068,.038,.002);
    let y=0;
    for(let i=0;i<1500;i++) {
      y+=.34*(rand()-.5-y);
      a[i]+=.31*y*Math.exp(-i/280)*Math.min(1,i/40);
    }
  }
  for(let i=1;i<=1200;i++) a[a.length-i]*=i/1200;
  level(a,.19,SR>>2);
}

// A Fourier bank of many very slightly detuned harmonics for bowed and
// choral sections. The inverse transform produces a seamless 2.97 s loop.
function ensemble(a,key,choir,rand) {
  const n=a.length, b=new Float32Array(n), f=hz(key), bin=SR/n;
  for(let h=1;h<=45 && h*f<7000;h++) {
    const freq=h*f, center=freq/bin, spread=Math.max(.93,center*(choir?.0064:.0052));
    const form=(mu,w)=>Math.exp(-.5*((freq-mu)/w)**2);
    const gain=choir
      ? (.23+1.23*form(595,118)+.93*form(1060,162)+.4*form(2560,285))/h**1.05
      : (.8+.62*form(465,144)+.51*form(1180,327)+.31*form(2310,210))/(h**.97*(1+(freq/2160)**2));
    for(let k=Math.max(2,Math.floor(center-spread*4)); k<center+spread*4;k++) {
      const amp=gain*Math.exp(-.5*((k-center)/spread)**2)/Math.sqrt(spread), p=tau*rand();
      a[k]=Math.cos(p)*amp; b[k]=Math.sin(p)*amp;
    }
  }
  for(let i=1,j=0;i<n;i++) {
    let bit=n>>1;
    while(j&bit) { j^=bit; bit>>=1; }
    j^=bit;
    if(i<j) {
      let v=a[i]; a[i]=a[j]; a[j]=v;
      v=b[i]; b[i]=b[j]; b[j]=v;
    }
  }
  for(let len=2;len<=n;len*=2) {
    const mid=len>>1, cos=Math.cos(tau/len), sin=Math.sin(tau/len);
    for(let row=0;row<n;row+=len) {
      let x=1,y=0;
      for(let i=row;i<row+mid;i++) {
        const j=i+mid, u=x*a[j]-y*b[j], v=x*b[j]+y*a[j];
        a[j]=a[i]-u; b[j]=b[i]-v; a[i]+=u; b[i]+=v;
        const t=x*cos-y*sin;
        y=x*sin+y*cos; x=t;
      }
    }
  }
  level(a,.17);
}

function hall(ctx,rand) {
  const sr=ctx.sampleRate, ir=ctx.createBuffer(2,Math.floor(sr*3.15),sr);
  for(let channel=0;channel<2;channel++) {
    const a=ir.getChannelData(channel);
    let y=0;
    for(let i=Math.floor(.026*sr);i<a.length;i++) {
      const t=i/sr;
      y+=(.49/(1+t*2.1))*(2*rand()-1-y);
      a[i]=y*Math.min(1,(t-.026)*17)*Math.exp(-t*2.23);
    }
    level(a,1/Math.sqrt(a.length));
    for(let i=0;i<7;i++) a[Math.floor(sr*(.019+i*.011+.007*rand()))]+=.145-i*.012;
  }
  return ir;
}

export function makeAudio() {
  let ctx, mixer, master, music, effects, distance, air, bed, current, timer;
  let muted=false, mode='title', region=0, running=0, seed=177063;
  const samples=new Map(), last=new Map();
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const gain=(out,amount=1)=>{
    const n=ctx.createGain(); n.gain.value=amount; n.connect(out); return n;
  };
  const target=(param,value,time)=>param.setTargetAtTime(value,ctx.currentTime,time);
  function panned(out,x) {
    if(!ctx.createStereoPanner) return out;
    const p=ctx.createStereoPanner();
    p.pan.value=clamp(x,-1,1); p.connect(out);
    return p;
  }
  function filter(type,hz,q,out) {
    const node=ctx.createBiquadFilter();
    node.type=type; node.frequency.value=hz; node.Q.value=q; node.connect(out);
    return node;
  }

  function sample(type,key=0) {
    const id=type+key;
    if(samples.has(id)) return samples.get(id);
    const loop=type==='strings'||type==='choir';
    const size=loop?65536:(type==='noise'?SR*3:type==='motor'?SR*2:SR*5);
    const b=ctx.createBuffer(1,size,SR), a=b.getChannelData(0);
    if(loop) ensemble(a,key,type==='choir',rand);
    else if(type==='noise') {
      for(let i=0;i<size;i++) a[i]=2*rand()-1;
    } else if(type==='motor') {
      for(let i=0;i<size;i++) {
        const t=i/SR*tau, p=43*t+.19*Math.sin(2*t)+.04*Math.sin(15*t);
        a[i]=.23*Math.sin(p)+.41*Math.sin(2*p)+.135*Math.sin(3*p+.5)+.069*Math.sin(4.5*p)
          +.067*Math.sin(6*p)+.04*Math.sin(9*p);
        a[i]*=.87+.13*Math.sin(t*4.5);
      }
    } else strike(a,key,type,rand);
    samples.set(id,b);
    return b;
  }

  function voice(out,src,at,amp,pan,rise,hold,release,offset=0,shape=0) {
    if(running>=118) return;
    const pos=panned(out,pan), env=gain(pos,0), peak=at+rise, fall=peak+hold, end=fall+release;
    src.connect(env);
    const a=env.gain;
    a.setValueAtTime(0,at);
    a.linearRampToValueAtTime(amp,peak);
    a.linearRampToValueAtTime(amp*(1-shape),fall);
    a.setTargetAtTime(0,fall,release*.215);
    a.setValueAtTime(amp*(1-shape)*.00955,end);
    a.linearRampToValueAtTime(0,end+.016);
    src.onended=()=>{ running--; src.disconnect(); env.disconnect(); if(pos!==out) pos.disconnect(); };
    running++;
    src.start(at,offset);
    src.stop(end+.025);
    return pos;
  }

  function note(out,type,pitch,at,amp,length,pan=0) {
    if(amp<=.001 || running>=110) return;
    const solo=type==='cello', sustained=solo||type==='strings'||type==='choir';
    const spread=sustained?12:6, root=spread*Math.round(pitch/spread);
    const src=ctx.createBufferSource();
    src.buffer=sample(solo?'strings':type,root);
    src.loop=sustained;
    src.playbackRate.value=2**((pitch-root)/12);
    if(sustained) {
      const cents=rand()*4-2;
      src.detune.setValueAtTime(cents-6,at);
      src.detune.linearRampToValueAtTime(cents,at+.16);
      if(solo&&length>.34) {
        const vibrato=new Float32Array(Math.ceil((length+.23)*70));
        const rate=4.82+.54*rand();
        for(let i=0;i<vibrato.length;i++) {
          const t=i/70;
          vibrato[i]=cents+10*Math.min(1,t*4)*Math.sin(t*tau*rate+.11*Math.sin(t*2.8));
        }
        src.detune.setValueCurveAtTime(vibrato,at+.17,length+.23);
      }
      const attack=Math.min(solo?.18:.39,length*.46);
      voice(out,src,at,amp,pan,attack,Math.max(.03,length-attack),.82,rand()*src.buffer.duration,.21);
    } else {
      voice(out,src,at,amp,pan,.002,length,type==='bell'?1.8:.64);
    }
  }

  function beginTrack() {
    if(current) target(current.node.gain,0,.18);
    current={index:region,node:gain(music),bar:0,next:ctx.currentTime+.075,history:[]};
    schedule();
  }

  function schedule() {
    if(!current||ctx.state==='closed'||document.hidden) return;
    const tr=current, m=movements[tr.index];
    if(tr.next<ctx.currentTime-.03) tr.next=ctx.currentTime+.045;
    if(tr.next>ctx.currentTime+.34) return;
    const pos=tr.bar%(m.verses.length*8), section=pos>>3, slot=pos%8;
    const verse=m.verses[section];
    const [name,line,answer]=verses[verse][slot].split(' ');
    const chord=chords[name].map(n=>n+m.key);
    const at=tr.next;
    const beat=20/m.bpm*(slot===7?1.045:1)*(slot===0?.995:1);
    const stage=tr.index, soft=['letter','finish','pause'].includes(mode);
    const peak=(verse==='wing'||verse==='sun'||(verse==='glass'&&section===2));
    const swell=[.92,1,.96,.85,.98,1.05,1,.83][slot];
    const strength=swell*(peak?1.1:1)*(soft?.82:1);
    const on=(type,n,offset,vol,length,pan)=>note(tr.node,type,n,at+offset*beat+rand()*.012,
      vol*strength*(.95+rand()*.09),length,pan);
    tr.history.push({at,chord});
    if(tr.history.length>2) tr.history.shift();
    tr.bar++; tr.next+=beat*6;

    // Bowed lines enter in waves. A single bass voice remains when a letter opens.
    const high=(pos>=2||stage===3);
    const strings=stage===1?.89:stage===2?.78:stage===3?1.12:1;
    if(!soft || slot%2===0) on('strings',chord[0],0,.187*strings,beat*5.76,.04);
    if(!soft&&high) {
      on('strings',chord[2],.04,.155*strings,beat*5.83,-.38);
      on('strings',chord[3],.11,.137*strings,beat*5.7,.42);
      if(peak||stage===3) on('strings',chord[4],.21,.118,beat*5.61,-.11);
      if(stage>=2) on('choir',chord[4]+(peak?12:0),.16,peak?.148:.113,beat*5.74,.31);
    }

    const pattern=parts[stage][(slot+2*section)%8];
    for(let i=0;i<6;i++) {
      const key=pattern[i];
      if(key==='.'||(soft&&i!==0&&i!==3)) continue;
      const p=chord[Number(key)];
      const vol=[.276,.157,.164,.17,.122,.146][i]*(stage===2?.82:1);
      on('piano',p,i+(i%3===0?0:.021),vol,beat*(i===0?4.9:2.86),clamp((p-61)*.013,-.48,.25));
    }

    const play=(melody,lead)=>{
      for(let i=0;i<melody.length;) {
        const n=scale[melody[i]];
        let len=1;
        while(melody[i+len]==='-') len++;
        if(n) {
          const pitch=n+m.key, delay=i+(lead?0:.068), duration=beat*len;
          if(lead) {
            const expression=(i%3===0?1:.86)*(len>=3?1.045:.98);
            if(stage===1&&section<=1&&!soft) {
              on('cello',pitch-12,delay,.368*expression,duration,-.13);
              on('piano',pitch,delay+.02,.216*expression,duration+.24,.17);
            } else {
              on(stage===2?'bell':'piano',pitch,delay,(stage===2?.253:.38)*expression,duration+.23,.085);
              if(!soft&&(peak||stage===3)) {
                on('strings',pitch,delay,.234*expression,duration,.17);
                if(i%3===0&&stage!==2&&pitch<80) on('bell',pitch+12,delay+.036,.093,duration+.14,-.21);
              }
            }
          } else if(!soft&&high) {
            if(stage===2) on('piano',pitch-12,delay,.19,duration+.18,-.28);
            else if(peak||section===1||stage===3) on('strings',pitch-12,delay,.129,duration,-.33);
            else if(i>=3||slot%2===1) on('bell',pitch+12,delay,.085,duration+.16,.33);
          }
        }
        i+=len;
      }
    };
    play(line,true); play(answer,false);
    // A pickup in the harp opens the next phrase. The final bar breathes.
    if(!soft&&slot===7&&section<m.verses.length-1&&(peak||stage!==1)) {
      const lift=[chord[1],chord[2],chord[3],chord[4],chord[2]+12,chord[3]+12];
      lift.forEach((pitch,i)=>on('piano',pitch,3.54+i*.383,.086+i*.012,.57,-.33+i*.112));
    }
    if(!soft&&stage===2&&slot%2===0) {
      on('bell',chord[4]+24,3.3,.062,1.21,-.36);
      on('bell',chord[3]+24,3.98,.047,1.31,.51);
    }
    if(!soft&&stage===3&&pos<24) {
      thump(tr.node,at,hz(chord[0]),.146,.78);
      if(slot===6||slot===4) thump(tr.node,at+beat*3,hz(chord[1]),.087,.6);
      if(slot===7) brush(tr.node,at+3*beat,1.51,.065,525,3720,-.46,.52);
      if(slot===0&&pos>0) brush(tr.node,at,2.3,.062,6515,950,.42,.017);
    }
  }

  function thump(out,at,freq,amp,dur) {
    const s=ctx.createOscillator();
    s.frequency.setValueAtTime(freq*1.61,at);
    s.frequency.exponentialRampToValueAtTime(freq,at+.068);
    s.frequency.exponentialRampToValueAtTime(freq*.91,at+dur);
    voice(out,s,at,amp,0,.003,.018,dur);
  }

  function brush(out,at,dur,amp,from,to,pan=0,rise=.036) {
    const src=ctx.createBufferSource(), bp=filter('bandpass',from,.81,out);
    src.buffer=sample('noise'); src.loop=true;
    bp.frequency.setValueAtTime(from,at);
    bp.frequency.exponentialRampToValueAtTime(to,at+dur);
    const p=voice(bp,src,at,amp,pan,dur*rise,dur*.05,dur*(.95-rise),rand());
    if(p&&p.pan) {
      p.pan.setValueAtTime(pan,at);
      p.pan.linearRampToValueAtTime(-pan,at+dur);
    }
  }

  // One long, bending call and its quieter distant reply.
  function whale(at,freq) {
    function call(start,len,pitch,vol,pan) {
      const src=ctx.createOscillator();
      src.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(6),new Float32Array([0,1,.36,.19,.064,.023])));
      const shape=[.53,.61,.84,.975,1,1.016,.99,.94,.834,.69,.65,.711,.74,.66,.54];
      src.frequency.setValueAtTime(pitch*shape[0],start);
      for(let i=1;i<shape.length;i++) src.frequency.exponentialRampToValueAtTime(pitch*shape[i],start+len*i/(shape.length-1));
      const wobble=new Float32Array(156);
      for(let i=0;i<wobble.length;i++) wobble[i]=11*Math.sin(.51*i)+5*Math.sin(.41*i);
      src.detune.setValueCurveAtTime(wobble,start,len);
      const p=voice(distance,src,start,vol,pan,len*.29,len*.32,len*.39,0,.28);
      if(p&&p.pan) {
        p.pan.setValueAtTime(pan,start);
        p.pan.linearRampToValueAtTime(-pan*.58,start+len);
      }
      brush(distance,start,len,.126,505,980,pan,.32);
    }
    call(at,4.56,freq,.129,-.52);
    call(at+3.25,3.35,freq*.7492,.067,.66);
  }

  function sfx(name,number=0) {
    if(!ctx||muted||document.hidden||mode==='pause'&&name!=='click') return;
    const at=ctx.currentTime+.012;
    const gap=({whale:6,boost:.55,ring:.085,stamp:.17,finale:2,begin:1})[name]||.05;
    if(at-(last.get(name)??-10)<gap) return;
    last.set(name,at);
    const bars=current?.history||[], ch=(bars[1]&&bars[1].at<=at?bars[1]:bars[0])?.chord||chords.D;
    const chime=(p,dt,amp,len=.86,pan=0)=>note(effects,'bell',p,at+dt,amp,len,pan);
    switch(name) {
      case 'click':
        thump(effects,at,416,.054,.089);
        brush(effects,at,.038,.071,2375,1460);
        break;
      case 'begin':
        brush(distance,at,1.66,.29,289,1430,-.5,.31);
        [69,74,76,81].forEach((n,i)=>chime(n,i*.127,.22-i*.034,1.42,-.29+i*.21));
        break;
      case 'ring': {
        const n=Math.abs(Math.round(number)||0)%4, step=[2,3,4,5][n], tone=ch[step]+12;
        const reply=ch[2+(n+2)%4]+(n>=2?24:12);
        chime(tone,0,.301,1.08,-.19);
        chime(reply,.078,.213,.86,.28);
        chime(tone+12,.162,.147,.79,-.04);
        chime(reply+12,.248,.061,.74,.32);
        note(effects,'piano',ch[1]+12,at,.19,.5,-.04);
        brush(effects,at,.59,.127,1553,318,-.38,.19);
        break;
      }
      case 'miss':
        brush(effects,at,.54,.18,947,281,.48,.17);
        note(effects,'piano',ch[3],at,.19,.22,.08);
        break;
      case 'boost':
        brush(effects,at,1.08,.37,275,1150,-.56,.21);
        brush(distance,at+.21,1.38,.15,1856,491,.66,.12);
        thump(effects,at,64,.085,.81);
        break;
      case 'stamp':
        thump(effects,at,129,.25,.21);
        thump(effects,at+.018,246,.125,.16);
        brush(effects,at,.133,.64,2011,418);
        brush(effects,at+.098,.17,.16,863,1522);
        chime(ch[4]+12,.14,.147,.77);
        break;
      case 'page':
        brush(effects,at,.31,.22,1300,2910,.23,.33);
        brush(effects,at+.14,.35,.21,2672,744,-.21,.18);
        brush(effects,at+.31,.12,.17,1630,771);
        break;
      case 'whale': whale(at,hz(ch[4])); break;
      case 'finale': {
        const key=movements[region].key;
        [38,45,54,62,69,74,76,78,81,86].forEach((p,i)=>{
          const t=i*.052+.003*i*i;
          note(distance,i>5?'bell':'piano',p+key,at+t,.27-i*.014,2,-.38+.084*i);
        });
        thump(effects,at,73,.17,1.6);
        brush(distance,at,3,.195,612,2722,-.43,.24);
        break;
      }
      case 'shutter':
        brush(effects,at,.07,.35,4155,1780);
        thump(effects,at+.026,257,.079,.094);
        brush(effects,at+.102,.12,.31,2410,1213);
        break;
      case 'chime':
        chime(ch[3]+12,0,.199);
        chime(ch[5]+12,.115,.15,.7,.13);
        break;
    }
  }

  function atmosphere() {
    const pos=panned(air,0);
    const wind=gain(pos,.08), high=gain(pos,.021), motor=gain(pos,.037);
    const lo=filter('bandpass',325,.66,wind), hi=filter('bandpass',1370,.91,high);
    const loop=(type,dest,offset)=>{
      const source=ctx.createBufferSource();
      source.buffer=sample(type);
      source.loop=true; source.connect(dest); source.start(0,offset);
      return source;
    };
    loop('noise',lo,0); loop('noise',hi,1.83);
    const engine=loop('motor',motor,0);
    return {pos,wind,high,motor,lo,hi,engine,next:0};
  }

  function tick(dt,speed=0,bank=0,boost=0) {
    if(!ctx||!bed||ctx.currentTime<bed.next||document.hidden||muted) return;
    bed.next=ctx.currentTime+.041;
    const v=clamp(speed/60), b=clamp(boost), k=clamp(Math.abs(bank));
    const lift=1+.12*Math.sin(ctx.currentTime*1.28)+.05*Math.sin(ctx.currentTime*3.51);
    target(bed.wind.gain,(.037+.103*v+.115*b)*lift,.21);
    target(bed.high.gain,(.007+.027*v+.067*b+.022*k)*lift,.12);
    target(bed.motor.gain,.019+.037*v+.018*b,.19);
    target(bed.engine.playbackRate,.815+.375*v+.159*b+.03*k,.16);
    target(bed.lo.frequency,220+215*v+340*b+90*k,.18);
    target(bed.hi.frequency,990+700*v+490*b,.14);
    if(bed.pos.pan) target(bed.pos.pan,clamp(bank*.52,-.56,.56),.14);
  }

  function mix() {
    if(!ctx) return;
    const quiet=mode==='pause', letter=mode==='letter', photo=mode==='photo';
    target(master.gain,muted?0:.92,.035);
    target(air.gain,mode==='flight'?.98:photo?.47:quiet?0:.13,.25);
    target(music.gain,quiet?.16:letter?.68:photo?.83:mode==='title'?.82:1,.32);
  }

  function wake() {
    if(!ctx) return;
    if(document.hidden) ctx.suspend().catch(()=>{});
    else if(ctx.state!=='running') ctx.resume().catch(()=>{});
  }

  function start() {
    if(ctx) { wake(); return; }
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio) return;
    try {
      ctx=new Audio();
      wake();
      master=gain(ctx.destination,0);
      const comp=ctx.createDynamicsCompressor();
      comp.threshold.value=-12; comp.knee.value=9; comp.ratio.value=4.2;
      comp.attack.value=.004; comp.release.value=.19; comp.connect(master);
      mixer=filter('highpass',33,.707,comp);
      music=gain(mixer); effects=gain(mixer); distance=gain(mixer,.84); air=gain(mixer,0);
      const room=ctx.createConvolver();
      room.normalize=false; room.buffer=hall(ctx,rand);
      room.connect(filter('highpass',146,.707,mixer));
      music.connect(gain(room,.32)); effects.connect(gain(room,.247)); distance.connect(gain(room,.76));
      bed=atmosphere();
      mix(); beginTrack();
      document.addEventListener('visibilitychange',wake);
      timer=window.setInterval(schedule,64);
    } catch {
      // Some embedded browsers disallow audio contexts. Flight stays usable.
      if(timer) window.clearInterval(timer);
      document.removeEventListener('visibilitychange',wake);
      if(ctx) ctx.close().catch(()=>{});
      ctx=null; current=null; samples.clear();
    }
  }

  function stage(index) {
    const next=clamp(Math.round(index)||0,0,movements.length-1);
    if(next===region) return;
    region=next;
    if(ctx) beginTrack();
  }

  function setMode(next) { mode=next; mix(); }
  function setMuted(value) { muted=!!value; mix(); if(!muted) wake(); }
  return {start,setMuted,stage,setMode,tick,sfx};
}
