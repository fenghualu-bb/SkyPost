import {makeHarp} from './harp.js';
import {icon,button} from './icons.js';
import {tau,sat,random} from './common.js';
const {sin,cos}=Math;
// This room only stores the key number and position in a twelve-second cycle.
const letters='ASDFGHJK',pitches=['D','E','F♯','A','B','D','E','F♯'],colors=['#82d6ff','#87fff3','#7afbd4','#fff7b1','#ffdb7d','#ffb1b7','#e1afff','#bacaff'];
const cycle=12,$=id=>document.getElementById(id);
export function makeRoom({back,quiet,flipSound,toast}){
 const root=document.createElement('section');root.id='nightroom';root.hidden=true;document.body.appendChild(root);
 const harp=makeHarp(),seed=random(931);
 let running=false,paused=false,rendering=false,pointer=null;
 let events=[],clock=0,before=0,motes=[],spots=[],hits=[],pulse=[],latest=-100;
 let ctx,canvas,ratio=1,dim='',total=0,initialized=false;
 function create(){
  root.innerHTML=`
  <canvas id="constellation"></canvas>
  <div class="concertTitle"><div><h2>鲸歌</h2><small>W H A L E S O N G</small></div></div>
  <div class="exitNight">${button('harpMute','sound','声音 M')}<button id="leave" class="secondary">${icon('left')}返回邮局</button></div>
  <div id="harpHelp">轻触星星，或按键盘 A 到 K　·　旋律每 12 秒循环，可叠加</div>
  <div id="keybed">${[...letters].map((v,i)=>'<button aria-label="音符 '+pitches[i]+' 键盘 '+v+'" data-tone="'+i+'" style="--cc:'+colors[i]+'"><i></i><span>'+v+'</span></button>').join('')}</div>
  <div class="transport"><div class="ticker"><div id="sequencer"></div><i id="sweep"></i></div>
  <div class="trackRow">
  <button id="erase" class="secondary">${icon('restart')}清空</button>
  <button id="hold" class="secondary">${icon('pause')}暂停循环</button>
  <button id="wave" class="ticket">${icon('download')}保存乐曲</button></div></div>`;
  canvas=$('constellation');ctx=canvas.getContext('2d');
  $('leave').onclick=back;$('harpMute').onclick=flipSound;
  $('hold').onclick=()=>{
    paused=!paused;
    $('hold').innerHTML=icon(paused?'play':'pause')+(paused?'继续循环':'暂停循环');sync()
  };
  $('erase').onclick=()=>{
   events=[];clock=0;paused=false;latest=-100;$('sequencer').innerHTML='';$('sweep').style.left=0;
   $('hold').innerHTML=icon('pause')+'暂停循环';sync()
  };
  $('wave').onclick=async()=>{
   if(!events.length||rendering)return;
   rendering=true;sync();
   try{
    const blob=await harp.exportWave(events.slice().sort((a,b)=>a.time-b.time),cycle);
    const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='鲸歌 · '+new Date().toISOString().slice(0,10)+' · 云上邮局.wav';
    document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);toast('你的鲸歌已生成')
   }catch(err){console.error(err);toast('乐曲导出失败，请用最新版 Chrome 重试。')}
   finally{rendering=false;sync()}
  };
  let lastKey=-1;
  $('keybed').addEventListener('pointerdown',e=>{
   const b=e.target.closest('[data-tone]');if(!b)return;
   pointer=e.pointerId;e.preventDefault();$('keybed').setPointerCapture(pointer);lastKey=+b.dataset.tone;play(lastKey)
  });
  $('keybed').addEventListener('pointermove',e=>{
   if(e.pointerId!==pointer)return;
   let el=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-tone]');
   if(el&&lastKey!==+el.dataset.tone){lastKey=+el.dataset.tone;play(lastKey)}
  });
  $('keybed').addEventListener('lostpointercapture',()=>{pointer=null;lastKey=-1});
  $('keybed').addEventListener('click',e=>{
   const btn=e.target.closest('[data-tone]');if(btn&&e.detail===0)play(+btn.dataset.tone)
  });
  initialized=true
 }
 function setMute(){
  harp.setMuted(quiet());
  if(initialized)$('harpMute').innerHTML=icon(quiet()?'mute':'sound')
 }
 function sync(){
  $('hold').disabled=!events.length;$('erase').disabled=!events.length;$('wave').disabled=!events.length||rendering;
  $('wave').innerHTML=icon('download')+(rendering?'编曲中…':'保存乐曲');
  $('harpHelp').textContent=paused?'循环已暂停　·　现在可以自由弹奏':!events.length?(matchMedia('(pointer: coarse)').matches?'触碰星星，试着划过夜空':'点亮星星，或按 A S D F G H J K')+'　·　每 12 秒循环':events.length>=96?'星图已满　·　可以保存乐曲了':'已点亮 '+events.length+' 个音　·　每 12 秒循环，可继续叠加'
 }
 function layout(){
  const w=innerWidth,h=innerHeight;
  dim=w+'x'+h;ratio=Math.min(devicePixelRatio,1.65);canvas.width=w*ratio;canvas.height=h*ratio;
  ctx.setTransform(ratio,0,0,ratio,0,0);
  const left=w*.5-Math.min(.402*w,.64*h),bw=w-left*2,amp=Math.min(.049*h,bw*.08);
  spots=Array.from({length:8},(_,i)=>({x:left+(i+.5)*bw/8,y:h*.657+amp*[.35,-.48,-.09,.58,.1,-.45,.41,-.34][i]}));
  for(let [i,p] of spots.entries()){
   let btn=$('keybed').children[i];btn.style.left=p.x+'px';btn.style.top=p.y+'px';btn.style.width=bw/8+'px'
  }
 }
 function ring(i){
  let el=$('keybed').children[i];el.classList.remove('lit');void el.offsetWidth;el.classList.add('lit');
  const p=spots[i];pulse.push({...p,i,age:0});
  for(let j=0;j<24;j++){
   let a=seed()*tau,r=seed()*.21;
   motes.push({...p,i,age:0,vx:cos(a)*r,vy:sin(a)*r-.13,life:.4+seed()*.96,size:seed()*2.8+.36})
  }
  hits.push({...p,i,age:0,size:seed()*22+12,vx:(seed()-.5)*.26});
  harp.play(i)
 }
 function play(i){
  if(i<0||i>7||!running)return;
  let t=performance.now()/1000;
  if(t-latest<.036)return;
  latest=t;ring(i);
  if(paused||events.length>=96)return;
  if(!events.length){clock=0;before=t}
  const time=(clock+Math.max(0,Math.min(1,t-before)))%cycle;
  events.push({time,i,start:clock+Math.max(0,Math.min(1,t-before))});
  const e=document.createElement('b');
  e.style.left=(time/cycle*100)+'%';e.style.top=(7-i)*2.41-8.5+'px';e.style.background=colors[i];$('sequencer').appendChild(e);
  sync()
 }
 function tick(){
  if(!running)return;
  if(dim!==innerWidth+'x'+innerHeight)layout();
  const now=performance.now()*.001,delta=Math.max(0,now-before);before=now;
  const dt=delta>1?0:delta;
  total+=dt;const w=innerWidth,h=innerHeight;
  if(!paused&&events.length){
   const next=clock+dt;
   for(const item of events)if(item.start+cycle<=next&&Math.floor((clock-item.time)/cycle)<Math.floor((next-item.time)/cycle))ring(item.i);
   clock=next;$('sweep').style.left=(clock%cycle/cycle*100)+'%'
  }
  ctx.clearRect(0,0,w,h);ctx.globalCompositeOperation='lighter';
  ctx.beginPath();ctx.moveTo(spots[0].x,spots[0].y);
  for(let i=1;i<8;i++)ctx.lineTo(spots[i].x,spots[i].y);
  ctx.strokeStyle='#f2edcc77';ctx.lineWidth=1;ctx.setLineDash([3,5]);ctx.stroke();ctx.setLineDash([]);
  for(let p of spots){
   let rad=36+sin(p.x+total)*9,grad=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,rad);
   grad.addColorStop(0,'#ffdc9944');grad.addColorStop(1,'#ffdc9900');ctx.fillStyle=grad;ctx.fillRect(p.x-rad,p.y-rad,rad*2,rad*2)
  }
  for(let a of pulse){
   a.age+=dt;ctx.globalAlpha=Math.pow(sat(1-a.age/.79),2)*.94;ctx.strokeStyle=colors[a.i];
   ctx.beginPath();ctx.arc(a.x,a.y,10+Math.sqrt(a.age)*116,0,tau);ctx.stroke()
  }
  pulse=pulse.filter(x=>x.age<.8);
  for(let m of motes){
   m.age+=dt;ctx.globalAlpha=sat(1-m.age/m.life);ctx.fillStyle=colors[m.i];
   m.x+=m.vx*dt*h;m.y+=m.vy*dt*h;m.vy+=dt*.1;
   ctx.fillRect(m.x,m.y,m.size,m.size)
  }
  motes=motes.filter(m=>m.age<m.life);
  for(let p of hits){
   p.age+=dt;
   ctx.fillStyle=colors[p.i];
   for(let j=0;j<32;j++){
    const a=p.age-j*.012;if(a<0)break;
    ctx.globalAlpha=Math.pow(1-j/32,2)*sat(1.2-a);
    const x=p.x+p.vx*a*w+sin(6*a)*p.size,y=p.y-h*.53*a;
    ctx.beginPath();ctx.arc(x,y,3.11*(1-j/35),0,tau);ctx.fill()
   }
  }
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';hits=hits.filter(m=>m.age<1.63)
 }
 function open(){
  if(!initialized)create();
  root.hidden=false;running=true;before=performance.now()*.001;motes=[];pulse=[];hits=[];layout();sync();setMute();harp.start()
 }
 function close(){running=false;root.hidden=true;harp.stop();pointer=null}
 function key(k){
  if(k==='Escape')return back();
  if(k==='Space'&&events.length)return $('hold').click();
  if(k.startsWith('Key'))play(letters.indexOf(k.slice(3)))
 }
 return {open,close,play,tick,key,setMute}
}
