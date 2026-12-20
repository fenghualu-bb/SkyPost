// A4 in millimetres. Creases are constructed from the same angle bisectors as the final wing.
import {stamp} from './stamps.js';
const red='#c93624',scarlet='#e3472a',navy='#193d50',gold='#f8ad39',milk='#fff0cb',paper='#fff7e5',sea='#187983';
const rule=(d,c=navy,width=.35,pattern='')=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+width+'" stroke-dasharray="'+pattern+'" stroke-linecap="round" stroke-linejoin="round"/>';
const path=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>';
const safe=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const txt=(s,x,y,px=3.4,color=navy,anchor='start',style='',font='PingFang SC,Microsoft YaHei,sans-serif')=>'<text x="'+x+'" y="'+y+'" fill="'+color+'" text-anchor="'+anchor+'" font-family="'+font+'" font-size="'+px+'" '+style+'>'+safe(s)+'</text>';
const gr=(tr,s)=>'<g transform="'+tr+'">'+s+'</g>';
const badge=(x,y,v,r=2.7,c=navy)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'+txt(v,x,y+r*.41,r*1.15,'white','middle','font-weight="bold"','Georgia,serif');
const star=(x,y,r,c)=>gr('translate('+x+' '+y+') scale('+r+')',path('M0 -1 .2 -.2 1 0 .2 .2 0 1 -.2 .2 -1 0 -.2 -.2Z',c));
const stripes=(y,n=39)=>Array.from({length:n},(_,i)=>path('M'+(9+i*4.92)+' '+y+'h3.17l-1.18 2.5h-3.17Z',i%2?sea:red)).join('');
const A4=(inside)=>'<svg class="foldPage" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 297" width="210mm" height="297mm" role="img">'+inside+'</svg>';
const wingSeal=path('M-23 -4h15v2h-13Zm2 3h13v2h-11zm3 3h10v2h-8zM23 -4H8v2h13Zm-2 3H8v2h11zM18 2H8v2h8z',milk)+rule('M-7 -4H7V4H-7ZM-7 -4L0 1.3 7 -4M-7 4l5-4M7 4 2 0',milk,.83);
function planeSheet(reply){
 const toe=105/Math.tan(Math.PI/8);
 const shape='M105 0 0 '+toe+'V297H80Z';
 const shell=
  path(shape,red)+path('M105 0 0 '+toe+' 0 272 19 244Z',scarlet)+
  path('M105 0 80 297H76Z','#8e2a22')+
  path('M105 0 24 297H16Z',milk)+path('M105 0 13 297H10Z',milk)+
  path('M105 0 0 '+toe+'V282Z',gold)+
  path('M80 297H0V286H80Z','#952823')+
  rule('M80 283H0',milk,.83)+rule('M80 280H0',milk,.45)+
  rule('M78 288 102 32',gold,.49)+
  star(65,140,2.7,milk)+star(71,128,1.34,gold)+star(67,151,1.13,gold)+star(58,160,1.77,milk)+
  path('M75 157q-18 3-20 35 12-28 20-35',gold)+
  rule('M74 165C56 189 65 191 57 197',milk,.39,'1.9 1.55')+
  rule('M104.1 2.2 0 '+toe,navy,.37,'2.4 1.7')+
  rule('M105 0 80 297',navy,.45,'4.7 1.4 .9 1.4')+
  rule('M105 0 0 105',navy,.36,'2.4 1.7');
 const folded=path('M105 0 0 105V297H210V105Z','#f9f2dc')+shell+gr('translate(210 0) scale(-1 1)',shell)+[11,199].map(x=>badge(x,94,2)).join('')+[13.22,196.78].map(x=>badge(x,221.55,3)).join('')+[81.6,128.4].map(x=>badge(x,278.4,4)).join('');
 const left=gr('translate(61.5 242) rotate(5)',
  txt('07',0,10,29,milk,'middle','font-weight="900" letter-spacing="-1.8"','Arial Black,Impact,Arial,sans-serif')+
  txt('S K Y   P O S T',0,19,3.2,milk,'middle','font-weight="bold"','Georgia'));
 const right=gr('translate(150 241) rotate(-5) scale(.863)',wingSeal+txt('云 上 邮 局',0,15,6.8,milk,'middle','','Ink,serif'));
 const wingLabels=txt('A I R   M A I L',51,275,3,milk,'middle','font-weight="bold"','Georgia')+
  txt('F L I G H T    N °    0 7',156,275,3,milk,'middle','font-weight="bold"','Georgia');
 let chars=Array.from(reply.trim().replace(/\s*\n\s*/g,'　')),message='';
 for(let j=0;j<5;j++){
  let w=54+j*10.7,y=-34+6.25*j;
  message+=rule('M'+(-w/2)+' '+(y+1.45)+'h'+w,'#c6ab7a',.26);
  const line=chars.splice(0,[14,15,16,17,18][j]).join('');
  message+=txt(line,-w/2+.43,y,3.4,navy,'start','','Kaiti SC,STKaiti,Songti SC,serif')
 }
 const note=gr('translate(52.5 52.5) rotate(-45)',
  txt('致七岁的我',0,-42.5,5.44,red,'middle','','Ink,serif')+message);
 const art=gr('translate(167 13) rotate(7) scale(.247)',stamp(3).replace('width="120" height="150"','width="120" height="150"'));
 const franking=gr('translate(158 41) rotate(-19)',
   '<circle r="12" stroke="'+navy+'" stroke-width=".54" fill="none"/><circle r="10.8" stroke="'+navy+'" stroke-width=".34" fill="none"/>'+
   rule('M-10 -2.5H10M-10 2.5H10',navy,.35)+txt('云上邮局',0,-4.4,2.66,navy,'middle')+txt('AIR MAIL',0,1.4,3.6,navy,'middle','font-weight="bold"','Georgia')+txt('N° 07',0,7,3.5,navy,'middle','','Georgia'));
 const mid=rule('M105 5V292',navy,.38,'1.4 1.4')+badge(105,288,1)+
 gr('translate(96 248) rotate(-90)',txt('寄往那个画飞机的下午',0,0,3.34,navy,'middle','letter-spacing=".81"'))+
 gr('translate(115 248) rotate(-90)',txt('S K Y   P O S T    /    R E T U R N   M A I L',0,0,2.9,red,'middle','font-weight="bold"','Georgia'));
 const compass=gr('translate(105 148)',star(0,0,6.5,navy)+star(0,0,3.5,gold)+star(0,-14,1.44,navy)+star(0,14,1.44,navy));
 // The thirds of the letter are interior layers. Red graphics stay on the wing surface.
 return A4(folded+left+right+wingLabels+note+art+franking+mid+compass+
 gr('translate(27 139) rotate(-67.5)',txt('03    /    将斜边再折向中线',0,0,2.85,sea,'middle','letter-spacing=".43"'))+
 gr('translate(184 140) rotate(67.5)',txt('03    /    将斜边再折向中线',0,0,2.85,sea,'middle','letter-spacing=".43"')))
}
function guide(){
 const back='#fffdf5',sky='#c7e2e0',edge='#375965',thin='#7f9b9d';
 const paperShape=(d,fill=back)=>path(d,fill)+rule(d,edge,.42);
 function arrow(d){return '<path d="'+d+'" fill="none" stroke="'+red+'" stroke-width=".69" marker-end="url(#foldArrow)"/>'}
 const out='M0 0H33V46.67H0Z',tip='M0 16.5 16.5 0 33 16.5V46.67H0Z',body='M0 39.84 16.5 0 33 39.84V46.67H0Z';
 const crease=rule('M16.5 0V46.67',navy,.36,'1.3 1');
 let sketches=[
  paperShape(out)+crease+arrow('M30 15Q16.5 4 3 15')+arrow('M3 29Q16 38 30 29'),
  paperShape(tip)+paperShape('M0 16.5H16.5V0ZM16.5 0V16.5H33Z',sky)+rule('M0 16.5V0H33V16.5',thin,.32,'1 1')+crease+arrow('M.3 1Q-.2 12 13 14.5')+arrow('M32.7 1Q33.2 12 20 14.5'),
  paperShape(body)+paperShape('M16.5 0V23.3L0 39.84ZM16.5 0V23.3L33 39.84Z',sky)+rule('M0 39.84V16.5L16.5 0 33 16.5V39.84',thin,.32,'1 1')+crease+arrow('M.4 16.5Q2 25 13.2 23.4')+arrow('M32.6 16.5Q29 25 20 23.4'),
  paperShape(body,scarlet)+path('M16.5 0 12.57 46.67H20.43Z',milk)+path('M16.5 0 2 46.67H4ZM16.5 0 31 46.67H29Z',milk)+crease+
   rule('M16.5 0 12.57 46.67M16.5 0 20.43 46.67',edge,.33,'1 1')+
   arrow('M19 31Q28 22 34 32')+arrow('M14 31Q5 22 -1 32')
 ];
 let labels=[
  ['对折，打开','红色朝下，机头朝上。','左右长边对齐，压出中线。'],
  ['折下两个角','把左右上角向中间折，','让两条短边贴齐中线。'],
  ['再折一次','把两条新斜边折向中线，','从机头往下压平折痕。'],
  ['展开机翼','翻面，沿中线让红色相贴。','沿 ④ 向外折，展平两翼。']
 ];
 let panels='';
 for(let i=0;i<4;i++){
  const tx=14+94*(i%2),ty=74+80*Math.floor(i/2);
  panels+=gr('translate('+tx+' '+ty+')',rule('M0 0H88',thin,.28)+badge(4,7,i+1,3.45,red)+
   txt(labels[i][0],11,8.6,5.04,navy,'start','font-weight="600"')+
   gr('translate(28.3 14.2) scale(.93)',sketches[i])+
   txt(labels[i][1],44,64.46,3.95,navy,'middle')+txt(labels[i][2],44,71.1,3.95,navy,'middle'));
 }
 return A4(`<defs><marker id="foldArrow" markerWidth="5" markerHeight="6" refX="4.2" refY="3" orient="auto"><path d="M0 0 5 3 0 6 1.4 3Z" fill="${red}"/></marker></defs>`+
  path('M6 6H204V291H6Z',paper)+stripes(7)+stripes(288)+
  txt('S K Y   P O S T     /     P A P E R   W I N G S',15,22,3.3,red,'start','font-weight="bold"','Georgia')+
  txt('把回信折成飞机',14.8,42,12,navy,'start','font-weight="600"','Songti SC,serif')+
  txt('只印第 1 页。用 A4 纸单面打印，选择实际大小。',15,54,4.04,navy)+
  txt('不用剪，也不用胶水。回信写在左上角的横线上。',15,62,4.04,navy)+
  gr('translate(172 33) rotate(25) scale(.164) translate(-105 -148)',
   path('M105 0 23 253 24 297 105 273 186 297 187 253Z',scarlet)+
   path('M105 0 35 293 44 291Z M105 0 175 293 166 291Z',milk)+
   path('M105 0 98 277 105 297 112 277Z','#942819')+txt('07',70,247,34,milk,'middle','font-weight="bold"')+
   gr('translate(138 235) scale(.84)',wingSeal))+panels+
  rule('M14 235H196',thin,.36)+txt('起飞前',15,249,5.5,red,'start','font-weight="600"')+
  txt('从后面看，红色朝上，两边翼尖比中间稍高一点。',15,259,4.02,navy)+
  txt('捏住机腹，找一片空地，朝前轻轻一送。',15,267,4.02,navy)+
  txt('云上邮局',194,268,8,navy,'end','','Ink,serif')+txt('N °   0 7     /     A I R   M A I L',194,277,2.93,red,'end','font-weight="bold"','Georgia'))
}
export function foldPages(reply=''){return planeSheet(reply)+guide()}
