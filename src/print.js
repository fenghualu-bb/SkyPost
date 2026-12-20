// Offline print shop. Every card is drawn at print resolution in the browser.
import {stamp} from './stamps.js';
import {stages} from './common.js';
const cream='#fcf0d5',navy='#19384b',red='#c34030',blue='#27677c';
export const dateLine=()=>{
 const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join(' . ')
};
const imageCache=[];
function stampArt(i){
 if(!imageCache[i]){
  const src=stamp(i).replace('width="120" height="150"','width="720" height="900"');
  imageCache[i]=new Promise((resolve,reject)=>{
   const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;
   img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(src)
  })
 }
 return imageCache[i]
}
const surface=(w,h)=>{let c=document.createElement('canvas');c.width=w;c.height=h;return c};
function type(g,str,font,color,x,y,align='left',max=10000){
 g.font=font;g.textAlign=align;g.fillStyle=color;g.fillText(str,x,y,max);
}
function stripe(g,x,y,w,height){
 g.save();g.beginPath();g.rect(x,y,w,height);g.clip();
 for(let j=-1;j<w/(height*4.9)+1;j++){
  g.fillStyle=j%2?blue:red;
  const a=j*height*4.9+x;
  g.beginPath();g.moveTo(a,y);g.lineTo(a+height*3.1,y);g.lineTo(a+height*2.5,y+height);g.lineTo(a-height*.6,y+height);g.closePath();g.fill()
 }
 g.restore()
}
function cancel(g,x,y,scale,i){
 const n=stages[i];g.save();g.translate(x,y);g.scale(scale,scale);g.rotate(-.22);g.globalAlpha=.81;
 g.strokeStyle=navy;g.lineWidth=3.4;
 for(let r of [92,83]){
  g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.stroke()
 }
 g.lineWidth=2.9;
 for(let k=-2;k<=2;k++){
  g.beginPath();g.moveTo(-317,20*k);
  for(let j=0;j<=5;j++)g.quadraticCurveTo(-297+j*36,20*k+(j%2?10:-10),-281+j*36,20*k);
  g.stroke();
 }
 for(let h of [-20,19]){g.beginPath();g.moveTo(-80,h);g.lineTo(80,h);g.stroke()}
 type(g,'✧ '+n.name+' ✧','bold 21px sans-serif',navy,0,-34,'center');
 type(g,dateLine(),'bold 18px Georgia',navy,0,6,'center',146);
 type(g,'SKY POST','bold 19px Georgia',navy,0,51,'center');
 g.restore()
}
function cover(g,img,x,y,w,h){
 let iw=img.width,ih=img.height,scale=Math.max(w/iw,h/ih);
 g.drawImage(img,(iw-w/scale)*.5,(ih-h/scale)*.5,w/scale,h/scale,x,y,w,h)
}
export async function photoCard(img,i){
 await document.fonts.ready;const art=await stampArt(i);
 let w=2160,h=Math.round(2020*img.height/img.width);
 if(h>3030){w=Math.round(3030*img.width/img.height)+140;h=3030}
 const c=surface(w,h+381),g=c.getContext('2d');
 g.fillStyle=cream;g.fillRect(0,0,w,c.height);stripe(g,0,0,w,20);
 cover(g,img,70,69,w-140,h);
 g.fillStyle=navy;g.fillRect(72,h+287,w-144,1.7);
 type(g,'云上邮局','94px Ink,serif',navy,72,h+198);
 type(g,'S K Y   P O S T    /    0 7','600 26px Georgia',red,81,h+263);
 if(w>1280){
  type(g,stages[i].name,'60px Print,"Songti SC",serif',navy,529,h+196);
  type(g,stages[i].eng,'bold 23px Georgia',blue,534,h+255);
 }
 type(g,'A I R   M A I L      •      '+dateLine(),'bold 22px Georgia',navy,74,h+339);
 type(g,'07   /   '+stages[i].post,'bold 24px Georgia',red,w-76,h+340,'right');
 g.save();g.translate(w-307,h+7);g.rotate(.094);g.shadowColor='#1e191643';g.shadowBlur=19;g.shadowOffsetY=8;g.drawImage(art,0,0,211,264);g.restore();
 cancel(g,w-319,h+148,1.14,i);return c
}
function writing(g,text,x,y,w){
 const letters=Array.from(text),rows=[];
 g.font='52px "Kaiti SC","STKaiti","Songti SC",serif';
 let line='';
 for(let c of letters){
  if(g.measureText(line+c).width>w||c==='\n'){
   if(rows.length===3){line+=c==='\n'?'　':c;continue}
   rows.push(line);line=''
  }
  if(c!=='\n')line+=c
 }
 if(line)rows.push(line);
 for(let j=0;j<4;j++){
  g.fillStyle='#bfa982';g.fillRect(x,y+25+j*106,w,1.6);
  if(j<rows.length)type(g,rows[j],g.font,navy,x,y+106*j,'left',w)
 }
}
export async function replyCard(img,reply,best){
 await document.fonts.ready;let arts=await Promise.all([0,1,2,3].map(stampArt));
 const w=2160,h=1490,c=surface(w,h*2+62),g=c.getContext('2d');
 g.fillStyle=cream;g.fillRect(0,0,w,c.height);
 cover(g,img,56,56,w-112,h-278);
 type(g,'云上邮局','100px Ink,serif',navy,76,h-67);
 type(g,'S K Y   P O S T    /    N ° 0 7','bold 29px Georgia',red,544,h-91);
 type(g,'我坐上了你画的飞机。','52px "Songti SC",serif',navy,w-72,h-85,'right');
 g.fillStyle='#d7bf97';g.fillRect(0,h,w,62);
 g.setLineDash([14,18]);g.strokeStyle='#fff6dc';g.lineWidth=3;g.beginPath();g.moveTo(0,h+31);g.lineTo(w,h+31);g.stroke();g.setLineDash([]);
 g.translate(0,h+62);
 stripe(g,0,0,w,26);stripe(g,0,h-26,w,26);
 type(g,'致七岁的我','112px Ink,serif',navy,112,232);
 type(g,'A I R    M A I L    /    R E P L Y','bold 31px Georgia',red,123,306);
 for(let i=0;i<4;i++){
  g.save();g.translate(1152+i*219,107+(i%2)*8);g.rotate([-.06,.035,-.026,.06][i]);g.shadowColor='#5e44173c';g.shadowBlur=16;g.shadowOffsetY=8;g.drawImage(arts[i],0,0,202,252);g.restore()
 }
 cancel(g,1772,333,1.24,3);
 writing(g,reply,119,572,1912);
 type(g,'长大后的我','84px Ink,serif',navy,2010,1100,'right');
 type(g,dateLine(),'36px Georgia',red,2004,1175,'right');
 g.fillStyle='#b59667';g.fillRect(118,1233,1920,2);
 for(let i=0;i<4;i++){
  let x=121+i*488;
  type(g,stages[i].name,'43px Print,serif',navy,x,1330);
  type(g,stages[i].eng,'bold 22px Georgia',blue,x,1380);
  type(g,best[i]+' / 10','italic 43px Georgia',red,x+378,1340,'right');
 }
 return c
}
export function download(c,name){
 return new Promise((resolve,reject)=>{
  c.toBlob(blob=>{
   if(!blob){reject(new Error('Unable to export image'));return}
   const url=URL.createObjectURL(blob),a=document.createElement('a');
   a.href=url;a.download=name+'.png';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);resolve()
  },'image/png')
 })
}
