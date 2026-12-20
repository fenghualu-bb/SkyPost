// Four foil record sleeves built around the same postage stamps used in flight.
const fs=require('fs'), {chromium}=require('playwright');
const sheets=[
 ['#103a40','#267673','#ffbe62','#ffe8a8','Windmill Isle'],
 ['#461833','#a1434c','#ffad78','#ffe3a9','Evening Bell Bay'],
 ['#111934','#24477c','#55d5cb','#ffe5a7','Sea of Stars'],
 ['#672729','#c55c39','#ffb85c','#ffe7b2','Dawn Harbor']
];
function art(index,stamp) {
  const [shade,mid,edge,foil,title]=sheets[index];
  const font=fs.readFileSync('assets/ink.woff2').toString('base64');
  let seed=9997;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const star=(x,y,s)=>`<path fill="${foil}" d="M0-1Q.1-.1 1 0Q.1.1 0 1Q-.1.1-1 0Q-.1-.1 0-1" transform="translate(${x} ${y}) scale(${s})"/>`;
  const wing=`<path d="M89 131H210L222 138H108ZM111 146H208L219 152H125ZM138 160H199L208 164H149Z" fill="url(#foil)"/>${star(235,143,13)}`;
  const angle=[-7,5,-5,6][index];
  const ticks=Array.from({length:180},(_,i)=>`<path d="M500 198v${i%5?5:12}" transform="rotate(${2*i} 500 550)" stroke="${foil}" stroke-width="${i%5?.8:1.5}" opacity=".56"/>`).join('');
  const grains=Array.from({length:193},()=>{
    let x=55+890*rand(), y=199+680*rand();
    if(x>214&&x<786&&y>232&&y<834) return '';
    return `<circle cx="${x}" cy="${y}" r="${.6+1.1*rand()}" fill="${foil}" opacity="${.13+.52*rand()}"/>`;
  }).join('');
  const grooves=Array.from({length:36},(_,i)=>`<circle cx="500" cy="550" r="${206+3.9*i}" stroke="${foil}" stroke-width=".75" opacity="${.057+rand()*.12}"/>`).join('');
  return `<!DOCTYPE html><html><head><style>
    @font-face{font-family:Ink;src:url(data:font/woff2;base64,${font})}
    html,body{width:1000px;height:1000px;margin:0;overflow:hidden;background:${shade};color:${foil}}
    svg,canvas{position:absolute;top:0;left:0}
    .ink{position:absolute;left:0;right:0;top:76px;text-align:center;padding-left:13px;font:109px/1.17 Ink;letter-spacing:8px;transform:rotate(-3deg);color:#fff2cf}
    .stamp{position:absolute;left:263px;top:254px;width:474px;height:592.5px;transform:rotate(${angle}deg);filter:drop-shadow(0 14px 8px #150e1b56) drop-shadow(1px 2px 1px #180d18bd)}
    .stamp svg{width:100%;height:100%}
    .footer{position:absolute;top:898px;left:5px;right:0;text-align:center;font:22px/38px Georgia,serif;letter-spacing:5.8px;}
    canvas{mix-blend-mode:overlay;opacity:.117;width:100%;height:100%;pointer-events:none}
  </style></head><body>
  <svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000" viewBox="0 0 1000 1000">
    <defs>
      <radialGradient id="bg" cx=".53" cy=".48" r=".67"><stop stop-color="${mid}"/><stop offset="1" stop-color="${shade}"/></radialGradient>
      <linearGradient id="foil" x1="0" y1="0" x2="1" y2=".5"><stop stop-color="${edge}"/><stop offset=".45" stop-color="${foil}"/><stop offset="1" stop-color="${edge}"/></linearGradient>
      <path id="orbit" d="M-70 714C112 747 205 610 157 581C93 541 68 670 242 664S628 341 827 404C925 433 907 532 855 519C782 501 921 364 1075 315"/>
      <path id="corner" d="M61 45H134M45 61V134M46 46l27 27M58 74l-5 16M74 58l16-5" stroke="${foil}" stroke-width="1.4" fill="none"/>
      <clipPath id="page"><rect x="45" y="45" width="910" height="910"/></clipPath>
    </defs>
    <rect width="1000" height="1000" fill="url(#bg)"/>
    <g fill="none" stroke="url(#foil)">
      <rect x="35" y="35" width="930" height="930" stroke-width="2.2"/>
      <rect x="45" y="45" width="910" height="910" stroke-width="1.15"/>
      <circle cx="500" cy="550" r="343" opacity=".6"/>
      <circle cx="500" cy="550" r="356" opacity=".35" stroke-width=".7"/>
      ${grooves}
    </g>${ticks}
    <use href="#corner"/><use href="#corner" transform="rotate(90 500 500)"/><use href="#corner" transform="rotate(180 500 500)"/><use href="#corner" transform="rotate(270 500 500)"/>
    ${grains}
    ${wing}<g transform="translate(1000 0) scale(-1 1)">${wing}</g>
    ${star(171,268,22)}${star(850,740,19)}${star(883,703,7)}${star(812,257,13)}${star(147,294,8)}${star(95,535,8)}${star(145,826,17)}${star(90,774,6)}
    <g clip-path="url(#page)">
      <use href="#orbit" stroke="${foil}" fill="none" stroke-width="2.2" stroke-dasharray="9 9" opacity=".69"/>
      <g transform="translate(890 413) rotate(-30) scale(.94)">
        <path fill="${shade}" d="M-44-27L50 0-24 18-18 1Z"/>
        <path fill="${foil}" d="M-48-31L52 0-25 19-17 3 33 0-19-2ZM-30-6L-23 4-31 14Z"/>
      </g>
    </g>
    <g font-family="Georgia,Times New Roman" text-anchor="middle" fill="${foil}">
      <text x="505" y="75" font-size="17" letter-spacing="9">SKY POST</text>
      <text x="149" y="924" font-size="23" letter-spacing="1.6" font-style="italic">Nº 0${index+1}</text>
      <text x="857" y="924" font-size="16" letter-spacing="2.9">STEREO</text>
    </g>
    <path fill="none" stroke-width="1" stroke="${foil}" d="M208 917H249M751 917H791"/>
    ${star(257,917,6)}${star(743,917,6)}
  </svg>
  <div class="ink">云上邮局</div>
  <div class="stamp">${stamp}</div>
  <div class="footer">ORIGINAL SOUNDTRACK</div>
  <canvas width="1600" height="1600"></canvas>
  <script>
    const c=document.querySelector('canvas').getContext('2d');
    const pat=c.createImageData(1600,1600);
    let s=947;
    for(let i=0;i<pat.data.length;i+=4){
      s=Math.imul(s,1664525)+1013904223>>>0;
      const q=(s>>>24);
      pat.data[i]=pat.data[i+1]=pat.data[i+2]=q;pat.data[i+3]=255;
    }
    c.putImageData(pat,0,0);
  </script>
  </body></html>`;
}
(async()=>{
 const {stamp}=await import('data:text/javascript;base64,'+fs.readFileSync('src/stamps.js').toString('base64'));
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']});
 try {
   const p=await browser.newPage({viewport:{width:1000,height:1000},deviceScaleFactor:1.6});
   for(let i=0;i<4;i++){
     await p.setContent(art(i,stamp(i)));
     await p.evaluate(()=>document.fonts.ready);
     await p.screenshot({path:'checks/audio_cover_'+i+'.jpg',type:'jpeg',quality:94});
     if(i===0) await p.screenshot({path:'checks/audio_cover_check.png',scale:'css'});
   }
   await p.setViewportSize({width:1000,height:1000});
   const covers=[0,1,2,3].map(i=>'<img width="498" height="498" src="data:image/jpeg;base64,'+fs.readFileSync('checks/audio_cover_'+i+'.jpg').toString('base64')+'"/>');
   await p.setContent('<body style="padding:0;margin:0;background:#111;display:grid;gap:4px;grid-template-columns:498px 498px;">'+covers.join('')+'</body>');
   await p.screenshot({path:'checks/audio_cover_set.png',scale:'css'});
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
