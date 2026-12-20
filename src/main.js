import {foldPages} from './fold.js';
import {makeRoom} from './constellation.js';
import {World} from './world.js';
import {stages,clamp} from './common.js';
import {makeAudio} from './audio.js';
import {stamp} from './stamps.js';
import {button,icon,wings,change,flightPath} from './icons.js';
const $=id=>document.getElementById(id);
const canvas=$('world'),menu=$('menu'),hud=$('hud'),overlay=$('overlay'),controls=$('controls'),photo=$('photo'),sound=makeAudio();
const touch=matchMedia('(pointer: coarse)').matches;
let room=null,world,mode='title',busy=false,freeze=false,muted=false,auto=false,keys=new Set(),drag=null,press=false;
let state={count:0,best:[0,0,0,0],completed:false,reply:'',last:0},recordKey='SkyPost.game.2026';
try{
 let data=JSON.parse(localStorage.getItem(recordKey)||'null');
 if(data&&Array.isArray(data.best)&&data.best.length===4&&data.count>=0&&data.count<=4)Object.assign(state,data);
 muted=localStorage.getItem('SkyPost.quiet')==='yes'
}catch{}
function save(){try{localStorage.setItem(recordKey,JSON.stringify(state))}catch{}}
function modeTo(m){
 mode=m;canvas.style.cursor='';document.body.dataset.mode=m;
 sound.setMode(m==='album'?'letter':m);
 if(m!=='flight'){drag=null;keys.clear();press=false}
}
let timeout;
function toast(text,duration=2350){
 const el=$('toast');el.textContent=text;el.classList.add('shown');
 clearTimeout(timeout);timeout=setTimeout(()=>el.classList.remove('shown'),duration)
}
function flash(){let f=$('flash');f.classList.remove('on');void f.offsetWidth;f.classList.add('on')}
function swap(fn){
 if(busy)return;
 busy=true;$('veil').classList.add('on');
 setTimeout(()=>{fn();requestAnimationFrame(()=>requestAnimationFrame(()=>{$('veil').classList.remove('on');busy=false}))},480)
}
function startSound(){sound.start();sound.setMuted(muted||mode==='music')}
function setSound(){
 sound.setMuted(muted||mode==='music');room?.setMute();change($('volume'),muted?'mute':'sound',muted?'打开声音  M':'静音  M');
 try{localStorage.setItem('SkyPost.quiet',muted?'yes':'no')}catch{}
}
function weather(id='wx',n=0){
 return '<div class="weather" id="'+id+'">'+['sun','sunset','moon','rise'].map((key,i)=>'<button data-day="'+i+'" class="'+(i===n?'on':'')+'" title="'+['晴空','晚霞','星夜','破晓'][i]+'">'+icon(key)+'</button>').join('')+'</div>'
}
function connectWeather(id){
 $(id).onclick=e=>{
  let btn=e.target.closest('button[data-day]');if(!btn)return;
  let n=Number(btn.dataset.day);
  for(let b of $(id).children)b.classList.toggle('on',b===btn);
  if(world.day!==n){world.setTime(n);sound.stage(n);sound.sfx('chime')}
 }
}
function positionSong(){
 const btn=$('sing');if(!btn||!world)return;
 const m=world.aspect<.8;
 btn.style.left=(m?16:world.aspect>2?56:52.6)+'%';
 btn.style.top=(m?33:13.5)+'%';
}
function overWhale(x,y){
 const mob=world.aspect<.8,cx=mob?.51:.704,cy=mob?.35:.2;
 const w=mob?.39:Math.min(.225,.347/world.aspect);
 return ((x/innerWidth-cx)/w)**2+((y/innerHeight-cy)/(mob?.051:.088))**2<=1
}
function sing(){
 if(mode!=='title'||busy)return;
 if(!room)room=makeRoom({
  back:()=>{if(busy)return;room.close();sound.setMuted(muted);home()},
  quiet:()=>muted,flipSound:()=>{muted=!muted;setSound()},toast
 });
 sound.setMuted(true);canvas.style.cursor='';
 modeTo('music');world.concert=true;world.setTime(2,true);room.open()
}
function home(){
 modeTo('title');world.home();sound.stage(0);overlay.hidden=photo.hidden=true;
 const go=state.count>0&&!state.completed?'继续送信':state.completed?'重飞航线':'启程送信';
 menu.innerHTML=`
 <div class="brand">${wings}<div><b>航空邮政</b><em>AIR MAIL · 07</em></div></div>
 <button id="sing" title="听听星鲸的歌" aria-label="听听星鲸的歌">♫</button>
 <main class="cover">
 <div class="mast">${flightPath}<h1><span>云</span><span>上</span><span>邮</span><span>局</span></h1></div>
 <div class="english"><i></i>SKY POST<i></i></div>
 <div class="menu-actions">
 <button class="ticket" id="go">${icon('plane').replace('icon','icon depart')}${go}${icon('right')}</button>
 <button class="secondary" id="free">${icon('compass')}自由飞行</button>
 </div></main>
 <div class="corner-left"><button class="album-btn" id="shelf">${icon('album')}集邮册 <small>${state.count} / 4</small></button></div>
 <div class="corner-right">${weather()}</div>`;
 connectWeather('wx');$('sing').onclick=sing;positionSong();
 $('go').onclick=()=>launch(state.completed?0:Math.min(state.count,3));
 $('free').onclick=()=>launch(world.day,true);$('shelf').onclick=()=>album();
}
function launch(n,free=false){
 if(busy)return;
 sound.sfx('begin');swap(()=>{
  overlay.hidden=true;photo.hidden=true;world.launch(n,free,auto);modeTo('flight');sound.stage(n);
  flightHud();
 })
}
const input=()=>{
 let x=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'));
 let y=Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown'));
 let pointer=null;
 if(drag&&mode==='flight'){
  if(world.f.free){x=clamp((drag.x-drag.sx)/64,-1,1);y=clamp((drag.sy-drag.y)/64,-1,1)}
  else {let k=Math.min(innerWidth,innerHeight)/61;pointer={x:drag.dx+(drag.x-drag.sx)/k,y:drag.dy+(drag.sy-drag.y)/k}}
 }
 return {x,y,pointer,boost:press||keys.has('Space')||keys.has('ShiftLeft')}
}
function init(){
 try{world=new World(canvas,eventOf)}
 catch(err){console.error(err);$('loader').innerHTML='<span>云上邮局</span><p>飞行需要 WebGL 2，请用支持硬件加速的浏览器打开。</p>';return}
 controls.innerHTML=button('volume','sound','声音 M')+button('fullscreen','full','全屏 F')+button('pause','pause','暂停 Esc');
 setSound();$('volume').onclick=()=>{muted=!muted;setSound()};
 $('fullscreen').onclick=toggleFull;$('pause').onclick=pause;
 document.addEventListener('fullscreenchange',()=>change($('fullscreen'),document.fullscreenElement?'small':'full',document.fullscreenElement?'退出全屏  F':'全屏  F'));
 if(!document.fullscreenEnabled&&!document.documentElement.webkitRequestFullscreen)$('fullscreen').hidden=true;
 window.addEventListener('resize',()=>{world.resize();positionSong();if(mode==='photo')world.cameraOrbit();else if(mode==='title')world.frame(0,input());else if(freeze||['letter','finish','pause'].includes(mode))world.frame(0,null,true)});
 document.addEventListener('pointerdown',startSound,{once:true,capture:true});
 document.addEventListener('click',startSound,{once:true,capture:true});
 document.addEventListener('keydown',startSound,{once:true,capture:true});
 document.addEventListener('click',e=>{if(mode!=='music'&&e.target.closest('button'))sound.sfx('click')},true);
 home();bind();world.frame(.016,input());
 document.fonts.ready.then(()=>{requestAnimationFrame(()=>{$('loader').style.opacity=0;setTimeout(()=>$('loader').hidden=true,550)})});
 if(TEST)window.sim={world,mode:()=>mode,state,launch,home,freeze:v=>{freeze=v},to:(n,r=0,free=false)=>{overlay.hidden=true;photo.hidden=true;world.launch(n,free,true);modeTo('flight');flightHud();let f=world.f;f.z=f.km*r;f.next=f.gates.filter(g=>g.z<f.z).length;f.elapsed=10;f.bearing=f.dir(f.z);f.yaw=f.bearing;f.pitch=f.climb(f.z);[f.dx,f.dy]=f.target(f.z);world.frame(.016,input());updateHud()},emit:eventOf,step:(count,dt=.05)=>{for(let i=0;i<count;i++)world.f?.advance(dt,input(),eventOf);world.frame(.016,input());updateHud()}};
 let last=performance.now(),slow=0,frames=0;
 function animate(now){
  requestAnimationFrame(animate);
  let dt=Math.max(.001,Math.min((now-last)/1000,.068));last=now;
  if(document.hidden||freeze)return;
  // Lower just the drawing buffer on a sustained slowdown. Text and exports stay sharp.
  if((mode==='flight'||mode==='title')&&!busy){
   slow+=dt;frames++;
   if(frames===55){
    if(slow/frames>.035&&world.pixels>1040000){
     world.pixels=Math.max(1040000,Math.round(world.pixels*.72));
     if(world.canvas.width*world.canvas.height>world.pixels*1.08)world.resize();
    }
    slow=0;frames=0
   }
  }
  if(mode==='music'){world.frame(dt,null);room.tick()}
  else if(mode==='title'||mode==='flight'){
   world.frame(dt,input());
   if(mode==='flight')updateHud();
   let f=world.f;sound.tick(dt,f?.speed||0,f?.bank||0,f?.boost||0);
  }else if(!world.rendered)world.frame(0,null,true)
 }
 requestAnimationFrame(animate)
}
async function toggleFull(){
 try{
  if(document.fullscreenElement)await document.exitFullscreen();
  else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();
  else document.documentElement.webkitRequestFullscreen();
 }catch{toast('当前窗口未允许全屏')}
}
function eventOf(type,i,dist){
 if(type==='ring')world.fx.pop(world.t,world.f,i);
 sound.sfx(type,i);
 if(type==='arrive')arrive();
 else if(type==='ring'||type==='miss')feedback(type,i,dist)
}
let hudCache={},hintClock=0,boostStamp=0;
function flightHud(){
 const f=world.f,n=f.n,q=stages[n];
 hudCache={};hintClock=0;
 hud.innerHTML=`
 <div id="location"><div class="sealno">${f.free?icon('compass'):q.post}</div><div><b>${f.free?'自由飞行':q.name}</b><small>${f.free?'FREE FLIGHT':q.eng}</small></div></div>
 ${f.free?'':`<div id="rail"><div id="line"><div id="fill"></div>${f.gates.map(o=>'<i style="left:'+100*o.z/f.km+'%"></i>').join('')}</div><strong id="letters">0 / 10</strong></div>`}
 <div class="hint" id="guide"></div>
 <div id="hit"></div><div id="nav"></div>
 <div class="corner-left gauges">
 <div class="dial"><b id="speed">0</b><small>KM/H</small></div>
 <div class="readout"><span>高度 <b id="alt">0</b> m</span><span id="distance"></span></div></div>
 <div class="corner-right tools">
 ${f.free?weather('freeTime',n):'<button id="steer" class="tool" title="自动穿过金环  H">'+icon('auto')+'<span>领航</span></button>'}
 <button id="lens" class="tool" title="定格拍照  P">${icon('camera')}<span>拍照</span></button>
 <button id="flip" class="tool" title="桶滚  R">${icon('roll')}<span>翻滚</span></button>
 <button id="jet" class="tool" title="按住加速  空格">${icon('fast')}<span>加速</span></button></div>
 <div id="stick"><div></div></div>`;
 $('lens').onclick=enterPhoto;$('flip').onclick=roll;
 if(f.free)connectWeather('freeTime');else{$('steer').onclick=toggleGuide;setGuide()}
 $('jet').onpointerdown=e=>{e.currentTarget.setPointerCapture(e.pointerId);press=true;boostSound()};
 $('jet').onlostpointercapture=()=>press=false;
 guideText(f.free?'拖动或用方向键转弯升降　·　按 P 定格拍照':auto?'领航中　·　按方向键可随时接手':n===0?'拖动或用方向键穿过金环　·　按 H 自动领航':q.title, f.free||n===0?6:4)
}
function guideText(text,duration=3){
 let guide=$('guide');if(!guide)return;
 guide.innerHTML='<span></span>';guide.firstChild.textContent=text;
 guide.classList.add('shown');hintClock=(world.f?.elapsed||0)+duration
}
function setGuide(){
 if(!$('steer'))return;
 $('steer').classList.toggle('active',auto);$('steer').lastElementChild.textContent=auto?'领航中':'领航';$('steer').setAttribute('aria-pressed',String(auto))
}
function toggleGuide(){
 let f=world.f;if(!f||f.free)return;
 f.kx=f.ky=0;auto=!auto;f.automatic=auto;setGuide();guideText(auto?'领航已接管　·　可随时接手':'现在由你驾驶',2.5)
}
function boostSound(){if(world.t-boostStamp>.83){boostStamp=world.t;sound.sfx('boost')}}
function roll(){if(mode==='flight'&&world.f.barrel())sound.sfx('boost')}
function updateHud(){
 let f=world.f;if(!f||mode!=='flight')return;
 if(hudCache.next!==f.next){
  hudCache.next=f.next;
  if(!f.free){
   $('letters').textContent=f.score+' / 10';
   [...$('line').querySelectorAll('i')].forEach((e,j)=>e.className=f.gates[j].result>0?'met':f.gates[j].result<0?'lost':'')
  }
 }
 $('jet').classList.toggle('active',press||keys.has('Space')||keys.has('ShiftLeft'));
 if(!f.free){
  $('fill').style.transform='scaleX('+f.ratio+')';
  const o=f.gates[f.next],nav=$('nav');let text='';
  if(o&&o.z-f.z<120&&!auto&&f.elapsed>4){
   const dx=o.x-f.dx,dy=o.y-f.dy;
   if(Math.hypot(dx,dy)>7){
    const angle=Math.atan2(-dy,dx);
    nav.style.setProperty('--a',angle+'rad');text='调整航向'
   }
  }
  if(hudCache.nav!==text){
   hudCache.nav=text;nav.classList.toggle('shown',!!text);
   if(text)nav.innerHTML=icon('right');
  }
 }else if((f.wall>.32||f.p.y<14||f.p.y>250)&&f.elapsed>hintClock){
  guideText(f.wall>.32?'到达云海边界，正在调头':'已接近飞行高度边界',2.2)
 }
 let key=Math.floor(f.elapsed*8);
 if(hudCache.frame!==key){
  hudCache.frame=key;$('speed').textContent=Math.round(f.speed*3.6);$('alt').textContent=Math.round(f.p.y+83);
  $('distance').textContent=f.free?'航向 '+String((Math.round(-f.yaw*180/Math.PI)%360+360)%360).padStart(3,'0')+'°':'余程 '+Math.max(0,Math.ceil(f.km-f.z))+' m';
  if(f.elapsed>hintClock)$('guide').classList.remove('shown');
  if(!f.free&&f.n===0&&f.elapsed>=8&&f.elapsed<8.3&&!hudCache.tutorial){
   hudCache.tutorial=true;guideText(touch?'按住加速　·　点按翻滚或拍照':'按住空格加速　·　R 翻滚　·　P 拍照',4.3)
  }
  if(!f.free&&f.n===2&&f.ratio>.53&&f.ratio<.56&&!hudCache.whale){hudCache.whale=true;guideText(touch?'星鲸靠近了　·　点拍照留住这一刻':'星鲸靠近了　·　按 P 留住这一刻',4)}
 }
}
function feedback(type,i,dist){
 const e=$('hit');if(!e)return;
 e.className='';void e.offsetWidth;
 const f=world.f;
 if(type==='ring'){
  e.innerHTML='<b>'+(dist<2.5?'正中圆心':f.chain>1?'连续穿环':'穿环成功')+'</b>'+(f.chain>1?'<span> × '+f.chain+'</span>':'');
  e.className='plus'
 }else{
  e.textContent='跟上下一道光';e.className='minus'
 }
}
function openBox(m,html,extra=''){
 modeTo(m);overlay.className=extra;overlay.innerHTML=html;overlay.hidden=false
}
function resume(){
 overlay.hidden=true;modeTo('flight');canvas.focus()
}
function pause(){
 if(mode==='pause'){resume();return}
 if(mode!=='flight'||busy)return;
 const f=world.f;
 openBox('pause',`<div class="paper pausesheet">
 <div class="eyebrow">${wings} FLIGHT MANUAL</div>
 <h2>飞行暂停</h2>
 <div class="explain">${f.free?'自由探索浮岛，也可以切换四种天色。':'飞机会沿航线前进。穿过金环收集星光，飞抵终点即可读信。'}</div>
 <div class="keys">
 <span><kbd>W A S D</kbd> 或 <kbd>↑ ↓ ← →</kbd></span><span>${f.free?'转弯升降':'调整位置'}</span>
 <span>按住并拖动</span><span>鼠标或触屏驾驶</span>
 <span><kbd>空格</kbd> / <kbd>R</kbd></span><span>加速 / 翻滚</span>
 <span><kbd>P</kbd> / <kbd>Esc</kbd></span><span>拍照 / 暂停</span>
 ${f.free?'':'<span><kbd>H</kbd></span><span>开关自动领航</span>'}
 </div>
 <div class="row"><button class="ticket" id="resume">${icon('play')}继续飞行</button></div>
 <div class="row links"><button id="retry">${icon('restart')}重新起飞</button><button id="exit">${icon('home')}返回邮局</button></div>
 </div>`);
 $('resume').onclick=resume;$('retry').onclick=()=>launch(f.n,f.free);$('exit').onclick=()=>swap(home)
}
function bind(){
 let pinch=new Map(),pinchDist=0;
 document.addEventListener('keydown',e=>{
  const k=e.code;
  if(e.target.matches('input,textarea')){if(k==='Escape')e.target.blur();return}
  if(e.altKey||e.metaKey||e.ctrlKey||busy)return;
  if(k==='Space'&&mode==='flight')e.preventDefault();
  if(e.repeat)return;
  keys.add(k);
  if(k==='KeyM'){muted=!muted;setSound();return}
  if(mode==='music'){if(k==='Space')e.preventDefault();return room.key(k)}
  if(k==='KeyF')return void toggleFull();
  if(k==='Escape'){
   if(mode==='photo')return closePhoto();
   if(mode==='album')return $('back')?.click();
   if(mode==='flight'||mode==='pause')return pause();
  }
  if(k==='Enter'&&!e.target.closest('button')){
   if(mode==='title')return $('go').click();
   if(mode==='letter')return $('next')?.click();
   if(mode==='pause')return resume()
  }
  if(mode==='photo'){
   if(k==='KeyP')closePhoto();
   if(k==='Space'){e.preventDefault();$('shoot').click()}
   return
  }
  if(mode!=='flight')return;
  if(k==='KeyP')return enterPhoto();
  if(k==='KeyR')return roll();
  if(k==='KeyH')return toggleGuide();
  if(k==='Space'||k==='ShiftLeft')boostSound();
  if(world.f.automatic&&/^(Arrow(Left|Right|Up|Down)|Key[WASD])$/.test(k))toggleGuide()
 });
 window.addEventListener('keyup',e=>keys.delete(e.code));
 window.addEventListener('blur',()=>{keys.clear();press=false;stopDrag()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='flight'&&!busy)pause()});
 canvas.addEventListener('pointerdown',e=>{
  if(mode==='title'&&overWhale(e.clientX,e.clientY)){sing();return}
  if(busy||!(mode==='flight'||mode==='photo'))return;
  const f=world.f;canvas.setPointerCapture(e.pointerId);
  if(mode==='flight'&&f.automatic)toggleGuide();
  if(mode==='photo')pinch.set(e.pointerId,[e.clientX,e.clientY]);
  drag={id:e.pointerId,sx:e.clientX,sy:e.clientY,x:e.clientX,y:e.clientY,dx:f.dx,dy:f.dy};
  if(mode==='flight'&&e.pointerType!=='mouse'){
   let s=$('stick');s.style.left=e.clientX+'px';s.style.top=e.clientY+'px';s.style.display='grid';
   s.firstChild.style.transform=''
  }
 });
 window.addEventListener('pointermove',e=>{
  if(mode==='title'){canvas.style.cursor=overWhale(e.clientX,e.clientY)?'pointer':'';world.parallax[0]=(e.clientX/innerWidth-.5)*2;world.parallax[1]=(e.clientY/innerHeight-.5)*2}
  if(mode==='photo'&&pinch.has(e.pointerId)&&pinch.size===2){
   pinch.set(e.pointerId,[e.clientX,e.clientY]);let [a,b]=[...pinch.values()];let d=Math.hypot(a[0]-b[0],a[1]-b[1]);
   if(pinchDist>0)zoom((pinchDist-d)*.008);pinchDist=d;return
  }
  if(!drag||e.pointerId!==drag.id)return;
  if(mode==='photo'){
   let o=world.orbit;o.angle-=(e.clientX-drag.x)*.008;o.elevation=clamp(o.elevation+(e.clientY-drag.y)*.007,-1.38,1.38);world.cameraOrbit()
  }
  drag.x=e.clientX;drag.y=e.clientY;
  if(mode==='flight'&&e.pointerType!=='mouse'){
   let dx=drag.x-drag.sx,dy=drag.y-drag.sy,d=Math.max(1,Math.hypot(dx,dy)/38);
   $('stick').firstChild.style.transform='translate('+dx/d+'px,'+dy/d+'px)'
  }
 });
 function stopDrag(){drag=null;pinch.clear();pinchDist=0;if($('stick'))$('stick').style.display='none'}
 for(const type of ['pointercancel','pointerup','lostpointercapture'])canvas.addEventListener(type,e=>{
  pinch.delete(e.pointerId);if(drag?.id===e.pointerId)stopDrag();if(pinch.size<2)pinchDist=0
 });
 canvas.addEventListener('wheel',e=>{if(mode==='photo'){e.preventDefault();zoom(e.deltaY*.0013)}},{passive:false});
 canvas.addEventListener('contextmenu',e=>e.preventDefault());
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(mode==='flight')pause();toast('图形设备正在恢复…',4000)});
 canvas.addEventListener('webglcontextrestored',()=>{world.rendered=false;toast('已恢复画面')});
}
import {photoCard,replyCard,dateLine,download} from './print.js';
function enterPhoto(){
 if(mode!=='flight'||busy)return;
 modeTo('photo');world.enterPhoto();photo.hidden=false;
 photo.innerHTML=`
 <div class="photocorners"></div>
 <div class="cameraTop">
 <button class="secondary" id="unfreeze">${icon('left')}继续飞行</button>
 <div class="cBrand">${wings} SKY POST <span>/</span> ${stages[world.day].name}</div></div>
 <div class="photoHelp">拖动环绕飞机　·　滚轮或双指缩放</div>
 <div class="cameraFoot">
 <button class="round" id="camreset" title="还原镜头">${icon('restart')}</button>
 <button class="ticket" id="shoot">${icon('camera')}保存明信片</button>
 <button class="round" id="saveRaw" title="保存无边框原图">${icon('download')}</button></div>`;
 $('unfreeze').onclick=closePhoto;$('camreset').onclick=()=>{world.leavePhoto();world.enterPhoto();world.frame(0,null,true)};
 $('shoot').onclick=()=>snapshot(true);$('saveRaw').onclick=()=>snapshot(false)
}
function closePhoto(){
 if(mode!=='photo')return;world.leavePhoto();photo.hidden=true;resume()
}
function zoom(d){
 let o=world.orbit;if(!o)return;
 o.dist=clamp(o.dist*Math.exp(d),6.4,73);world.cameraOrbit()
}
async function snapshot(card){
 if(busy)return;
 busy=true;
 const name='云上邮局 · '+stages[world.day].name+' · '+Date.now();
 try{
  let cap=world.capture();
  sound.sfx('shutter');flash();
  await download(card?await photoCard(cap,world.day):cap,name);
  toast(card?'明信片已生成':'照片已生成')
 }catch(err){console.error(err);toast('保存失败，请检查浏览器的下载权限')}
 finally{busy=false}
}
const letters=[
 {dear:'长大后的我，你好！',paragraphs:[
 '老师让我们给长大后的自己写一封信。我写了四页，信封只装得下三页。',
 '所以我把四页都交给了窗台上的猫。它说它缺一架飞机。我就拿红蜡笔，给它画了一架。',
 '你要是已经坐上去了，摸摸座椅底下。我藏了一颗糖。']},
 {dear:'找到糖了吗？',paragraphs:[
 '今天放学，我没舍得吃最后那颗橘子糖。我剥开糖纸，举到眼睛前面。整条街一下子就到了傍晚。',
 '我想，你长大以后，有时候会不会忙到连太阳下山都看不见？',
 '那种时候，记得把糖纸拿出来。']},
 {dear:'这一页有点湿。',paragraphs:[
 '我问爸爸，大人还会趴在窗台上看云吗？他说会呀，等有空的时候。',
 '我陪他等了好久。天都黑了，只有我跟猫看见了那头鲸。它一翻身，星星就从背上掉下来，变成了鱼。',
 '你也看见了吧？那我就有两个证人了。']},
 {dear:'最后一个问题。',paragraphs:[
 '你长大以后，还愿不愿意花一个下午，陪我做一件一点用也没有、可是特别好玩的事？',
 '等等。猫刚才在这行字上踩了一脚。',
 '对哦。你都开着我画的飞机，飞到第四页了。']}
];
const paw=`<svg class="paw" viewBox="0 0 92 86" fill="currentColor"><ellipse cx="14" cy="36" rx="8" ry="13" transform="rotate(-23 14 36)"/><ellipse cx="34" cy="19" rx="9" ry="14"/><ellipse cx="57" cy="18" rx="9" ry="14" transform="rotate(8 57 18)"/><ellipse cx="77" cy="34" rx="8" ry="13" transform="rotate(23 77 34)"/><path d="M16 65Q18 54 35 41Q47 31 58 42Q70 53 75 67Q77 83 59 78Q46 72 32 78Q11 84 16 65"/></svg>`;
function cancel(n){
 return `<div class="postmark"><b>✧ ${stages[n].name} ✧</b><em>${dateLine()}</em><small>SKY POST</small><svg viewBox="0 0 110 60">${[0,1,2,3].map(i=>'<path d="M0 '+(10+i*12)+'q12-8 26 0t26 0t26 0t30 0" fill="none" stroke="currentColor" stroke-width="2"/>').join('')}</svg></div>`
}
function arrive(){
 const f=world.f,n=f.n;
 state.count=Math.max(state.count,n+1);state.last=n;state.best[n]=Math.max(state.best[n],f.score);
 if(n===3)state.completed=true;
 save();sound.sfx(n===3?'finale':'stamp');letter(n,false)
}
function letter(n,review){
 let q=stages[n],story=letters[n];
 const action=review?'回到集邮册':n===3?'写封回信':'飞往'+stages[n+1].name;
 openBox(review?'album':'letter',`
 <article class="paper letter">
 <div class="stampCluster">${stamp(n)}${cancel(n)}</div>
 <div class="pageHead">
 <div class="eyebrow">${wings} SKY POST</div>
 <div class="station">${q.name}<span> · </span>第${'一二三四'[n]}页</div>
 <small>${q.eng}　/　0${n+1}</small></div>
 <div class="message">
 <h2>${story.dear}</h2>
 ${story.paragraphs.map(p=>'<p>'+p+'</p>').join('')}
 ${n===3?paw+'<div class="signed">七岁的你</div>':''}</div>
 <div class="letterFoot"><span>${review?'最佳穿环':'本次穿环'} <b>${review?state.best[n]:world.f.score} / 10</b></span>
 <button class="ticket" id="${review?'back':'next'}">${action}${icon(n===3&&!review?'pen':'right')}</button></div>
 </article>`,'read');
 if(review){$('back').onclick=album;return}
 $('next').onclick=()=>{if(n<3)launch(n+1);else finish()}
}
function album(){
 sound.sfx('page');
 openBox('album',`<article class="paper postbook">
 <div class="eyebrow">${wings} THE STAMP BOOK</div>
 <h2>飞行集邮册</h2>
 <div class="stamps">${stages.map((q,i)=>{
  const unlocked=i<state.count;
  return '<div class="slot"><button class="print" data-open="'+i+'" '+(unlocked?'':'disabled')+'>'+ (unlocked?stamp(i):'<div class="unseen">'+icon('lock')+'<b>'+q.post+'</b></div>')+'</button><b>'+q.name+'</b><small>'+(unlocked?'穿环　'+state.best[i]+' / 10':'尚未抵达')+'</small>'+(unlocked?'<button data-again="'+i+'" class="again">'+icon('restart')+'重飞</button>':'')+'</div>'
 }).join('')}</div>
 <div class="caption">${state.count===0?'每送达一页信，就会收到一枚纪念邮票。':'点击邮票重读来信　·　已收集 '+state.count+' / 4'}</div>
 <div class="row">${state.completed?'<button id="postAgain" class="plain">'+icon('pen')+'写封回信</button>':''}
 <button id="back" class="ticket">${icon('left')}返回邮局</button></div></article>`);
 $('back').onclick=home;
 if($('postAgain'))$('postAgain').onclick=finish;
 overlay.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>{sound.sfx('page');letter(+b.dataset.open,true)});
 overlay.querySelectorAll('[data-again]').forEach(b=>b.onclick=()=>launch(+b.dataset.again))
}
const replyDefault='今天我和猫一起飞过了云层。我看见了那头鲸。\n糖纸也收好了，等下次日落，我们一起看。';
let finalImage=null;
function finish(){
 sound.sfx('page');
 // Pose a dawn portrait of the two travellers and their escort for the stamp sheet.
 world.home();world.setTime(3,true);world.parallax=[0,0];world.t=1.21;world.frame(.01,input());
 const cam=world.camera;
 let aspect=world.aspect;
 try{
  world.aspect=1.685;cam.aspect=world.aspect;world.islands.titleView(world.aspect);world.frame(.01,input());
  finalImage=world.capture(2250)
 }finally{world.aspect=aspect;cam.aspect=aspect;world.islands.titleView(aspect);world.frame(.01,input())}
 sound.stage(3);
 openBox('finish',`<div class="paper finishsheet">
 <div class="eyebrow">${wings} RETURN MAIL</div>
 <h2>致七岁的我</h2>
 <div class="keepsake">
 <div class="prints">${[0,1,2,3].map(stamp).join('')}</div>
 <div class="inkline">四站投递完成　·　最佳穿环 ${state.best.reduce((s,x)=>s+x,0)} / 40</div></div>
 <div class="write"><textarea id="reply" aria-label="给七岁的自己写封回信" maxlength="72" placeholder="给七岁的自己写几句话……" rows="4"></textarea><span id="limit"></span></div>
 <div class="caption">回信会和这趟旅程的合影一起，印在一张明信片上。</div>
 <div class="row"><button class="ticket" id="printReply">${icon('download')}保存回信</button><button class="plain" id="foldReply">${icon('plane')}折成纸飞机</button></div>
 <div class="row links"><button id="goFree">${icon('compass')}自由飞行</button><button id="toHome">${icon('home')}返回邮局</button></div>
 </div>`);
 const text=$('reply');
 text.value=state.reply||replyDefault;
 text.oninput=()=>{
  if(text.value.split('\n').length>3)text.value=text.value.replace(/^(.*\n.*\n)([\s\S]*)$/,(m,h,t)=>h+t.replaceAll('\n','　'));
  state.reply=text.value;$('limit').textContent=Array.from(text.value).length+' / 72';
  $('printReply').disabled=!text.value.trim();save()
 };text.oninput();
 $('printReply').onclick=async()=>{
  let btn=$('printReply');btn.disabled=true;
  try{
   const card=await replyCard(finalImage,text.value.trim(),state.best);
   await download(card,'云上邮局 · 给七岁的回信');sound.sfx('stamp');toast('回信已生成，藏好你的这张明信片。')
  }catch(err){console.error(err);toast('生成失败，请检查下载权限后重试。')}
  finally{btn.disabled=false}
 };
 $('foldReply').onclick=()=>{
  let div=$('presswork');
  if(!div){div=document.createElement('div');div.id='presswork';document.body.appendChild(div)}
  div.innerHTML=foldPages(text.value);
  sound.sfx('page');window.print()
 };
 $('goFree').onclick=()=>launch(3,true);$('toHome').onclick=()=>swap(home)
}
init();
