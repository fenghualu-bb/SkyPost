// Four small landscape prints for the postal album. Each print is a self-contained
// SVG so it also travels with a saved postcard, without fonts or network assets.
let serial=0;
const names=['风车岛','晚钟湾','星潮海','朝曦港'];
const face=['07','12','18','24'];
const paper='#ffefc9', ivory='#fff4d2', ink='#192947', coral='#e23b26', lemon='#ffbd43';
const colors=[
  ['#054884','#109ecd','#95e4df','#ffe59e','#0b4346','#eebb55'],
  ['#41246f','#b85b8f','#ff9469','#ffe289','#392751','#ffad66'],
  ['#131e50','#184587','#2889b2','#5ff4c9','#122952','#62e3cd'],
  ['#365e99','#c57a87','#ffad6d','#ffe591','#253f58','#ffbf5e']
];
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const num=x=>+x.toFixed(2);
const p=(d,c,o=1)=>`<path fill="${c}" opacity="${o}" d="${d}"/>`;
const l=(d,c,w,o=1)=>`<path fill="none" stroke="${c}" stroke-width="${w}" opacity="${o}" d="${d}"/>`;
const r=(x,y,w,h,c,o=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" opacity="${o}"/>`;
const dot=(x,y,rad,c,o=1)=>`<circle cx="${num(x)}" cy="${num(y)}" r="${num(rad)}" fill="${c}" opacity="${o}"/>`;
const group=(transform,children)=>`<g transform="${transform}">${children}</g>`;
const place=(x,y,s,children)=>group(`translate(${x} ${y}) scale(${s})`,children);
const rotate=(a,x,y,children)=>group(`rotate(${a} ${x} ${y})`,children);
const star=(x,y,s,c)=>place(x,y,s,p('M0-1 .21-.22 1 0 .21.22 0 1-.21.22-1 0-.21-.22Z',c));
const gull=(x,y,s,c)=>place(x,y,s,p('M-5-2Q-1.9-2.2 0-.3Q1.5-2 4.7-1.7Q1.1-1 0 1Q-1.5-1-5-2Z',c));
const cloud=(x,y,s,c,shadow)=>place(x,y,s,
  p('M-26 1Q-24-1-17-1Q-15-7-10-5Q-9-10-4-10C1-20 12-17 14-9Q21-9 21-4Q25-5 27-2L38 0Z',c)+
  p('M-27 1Q-19-1-9-1Q-8-5-4-4Q-2-7 4-5Q6-11 13-9Q11-8 10-5Q15-5 16-2L34 0Q9 4-27 1',shadow,.75)+
  p('M-24 4Q-18 2-7 3L-.5 4ZM6 5Q9 4 20 5Z',c,.8));
const boat=(x,y,s,c)=>place(x,y,s,p('M-6 0H7L4 2H-4ZM-.8-13V-1H-5ZM.3-10Q4-7 5-1H.3Z',c)+l('M-3 3H6M-2 4H2',c,.5));
const tree=(x,y,s,c)=>place(x,y,s,p('M-.45 0V-2Q-3-2-.1-12Q3-2 .55-2L.5 0Z',c));
const balloon=(x,y,s)=>place(x,y,s,
  l('M-4 8-1.3 15H1.3L4 8M0 8V15','#584461',.62)+
  r(-1.8,13.6,3.6,2.9,'#7e3640')+r(-2.1,13.5,4.2,.8,'#f5b03c')+
  p('M-2.3 11C-17-2-7.8-11 0-11S17-2 2.3 11Z',coral)+
  p('M-1 11C-8.6 1-6-9-.3-11C-8.6-9.5-10 1-1.9 11ZM1 11C8 1 6-9 .3-11C8.6-9.5 10 1 1.9 11Z',ivory)+
  p('M-.5 11C-4 2-2-9 0-11Q4-5 .5 11Z',lemon)+
  p('M-5 7Q6 5 8-6Q12.4 1 2.3 11H-2.3Z','#8d2a46',.34)+
  r(-2.4,10.7,4.8,1.3,ink));
function waves(rand,x,y,tone,flash,shade) {
  const lines=repeat(54,i=>{
    const u=num(4+rand()*111),v=num(y+1.5+rand()*(111-y)),w=num(rand()*12+1);
    return `M${u} ${v}l${w} -.45 -${num(w*.71)} .8Z`;
  });
  const glow=repeat(24,i=>{
    const f=i/24,w=(6+rand()*7)*(1-f*.58),cx=x+(rand()-.5)*(7+8*f),cy=y+f*(111-y);
    return `M${num(cx-w)} ${num(cy)}l${num(w*2)} -.29 -${num(w)} ${num(.58+rand())}Z`;
  });
  return r(4,y,112,117-y,tone)+p(lines,shade,.63)+p(glow,flash,.91);
}

function isle(rand) {
  const pine='#124738',dusk='#207f72';
  const blade=p('M-.7-4V-29H.7V-4Z','#613832')+
    p('M.5-29 7.4-28 4.8-9 1-7Z',ivory)+p('M5.6-28 7.4-28 4.8-9 3.6-8Z','#f0bb69')+
    l('M.5-29 7.4-28 4.8-9 1-7M.8-25 7-24M.9-21 6.5-20M1-17 6-16M1-13 5.4-12','#8b5132',.56);
  return cloud(18,52,.86,ivory,'#91c8ce')+cloud(97,70,.99,ivory,'#95cbd0')+
    cloud(4,79,1.27,'#fff1ca','#96d3d1')+cloud(77,81,.69,'#ffefcc','#a1cfd3')+
    p('M5 85 12 80 23 82 35 90 51 90 69 87 84 76 92 74 100 76 106 73 116 73V118H5Z','#549da0')+
    p('M78 87 87 78 92 74 93 77 97 82 96 90 105 83 110 95 81 103Z','#287584')+
    p('M80 79 89 73 100 74 108 72 117 73 104 78 91 75Z','#c8d661')+
    r(99,75,2.6,16,'#fff5d7')+r(101.6,75,1.1,13,'#5ad4d7')+
    balloon(86,36,.99)+balloon(102,53,.43)+gull(65,23,.71,ink)+gull(71,20,.51,ink)+gull(20,34,.58,ink)+
    cloud(103,98,1.27,ivory,'#76bbca')+cloud(21,99,1.15,'#fff1cf','#87bcca')+
    cloud(65,104,.93,'#fff0cf','#5ca8b2')+
    p('M9 85 30 79 57 76 70 81 89 85 83 94 79 94 76 101 70 99 64 106 51 108 41 115 32 111 29 101 22 99Z','#144854')+
    p('M11 85 52 84 35 95 33 104 26 92 21 94ZM54 87 47 101 44 104 46 94 39 96ZM66 86 65 97 76 89Z','#27796c')+
    p('M9 85Q29 75 41 75L49 76 54 74Q66 74 89 85L78 87 60 85 53 89 32 88Z','#639d35')+
    p('M11 84Q26 78 44 75L53 77Q66 75 87 85L68 84Q47 80 26 86Z','#c7d745')+
    p('M46 79Q63 80 53 83Q44 86 65 88L60 90Q39 86 49 83Q57 80 45 80Z','#ffe6a9')+
    p('M59 87Q61 87 65 86L68 108 58 114Z','#61dae0')+
    p('M59 87H61L60 110H57ZM63 87H65L66 101Z',ivory)+
    tree(23,82,.95,pine)+tree(28,81,1.55,pine)+tree(32,80,.87,dusk)+
    tree(64,79,1.24,pine)+tree(68,80,.88,pine)+tree(80,84,.91,pine)+
    p('M69 81V76L72 73 78 76V82Z',ivory)+p('M67.7 76.3 71.8 72 77 73.1 79.2 77 74.3 76.7 71.8 74 69.7 76.2Z',coral)+
    r(71,77.6,1.7,3,ink)+r(75.4,77.6,1.2,1.6,ink)+
    p('M33 79 38 51 52 51 57 79Q48 82 33 79',ivory)+
    p('M47 52H52L57 79Q53 81 48 80Z','#efad51')+
    p('M33.5 54 44 39 56 52 55 55Z',coral)+p('M44 39 56 52 55 55 49 55Z','#a92b25')+
    p('M33 54Q44 56.2 57 54L57 56Q44 58 33 56Z',ink)+
    p('M42 80V75Q44.5 70 47 75V80ZM42.5 59H45.7V63H42.5Z',ink)+
    l('M32 64V68H57V64M35 64V68M38 64V68M41 64V68M44 64V68M47 64V68M50 64V68M53 64V68M56 64V68M32 64H57','#86452f',.68)+
    r(31,67.5,27,1.7,'#713a2d')+
    place(44,51,1,repeat(4,i=>rotate(-16+90*i,0,0,blade))+dot(0,0,3.4,'#692a20')+dot(0,0,2.1,lemon)+dot(0,0,.96,ink))+
    repeat(26,i=>dot(13+rand()*68,82.8+rand()*2.6,.33+rand()*.63,i%3===0?coral:ivory,.88))+
    cloud(104,113,1.2,'#ffefce','#9cd2ce')+cloud(71,114,.74,ivory,'#7fb5b6')+
    p('M0 95Q8 89 14 99Q23 95 29 104Q37 103 45 110L73 112Q87 105 96 108Q112 98 120 104V120H0Z','#286455')+
    p('M0 100Q24 100 36 111L42 117H0ZM84 117Q108 100 120 106V117Z','#0b4346')+
    repeat(20,i=>dot(i%2===0?8+rand()*19:96+rand()*15,105+rand()*7,.42+rand()*.97,i%3===0?coral:lemon));
}

function bay(rand) {
  const violet='#392751',red='#a2273d',terracotta='#df5244',honey='#ffbe68',sun='#ffe798';
  const clock=place(38,57,1,
    dot(0,0,8.5,'#401937')+dot(0,0,7.2,honey)+dot(0,0,6.6,ivory)+
    repeat(12,i=>rotate(i*30,0,0,l('M0-6.1V-5.1',violet,i%3===0?.95:.53)))+
    l('M-3-2 0 0 2.4-4.3',ink,1.18)+dot(0,0,1,coral));
  return dot(79,66,26,'#ffc371',.27)+dot(79,66,21,sun)+
    p('M55 53Q62 51 67 52L94 52 99 53ZM75 59Q90 56 98 58L117 59ZM42 70 61 69 77 70ZM92 67 103 65H116V67Z','#ffb35e')+
    cloud(102,42,.63,'#ffac81','#e46c66')+cloud(6,55,.8,'#ff9680','#c85b70')+
    gull(73,40,.92,violet)+gull(83,35,.69,violet)+gull(91,42,.51,violet)+gull(69,57,.5,violet)+
    p('M44 81 54 76 59 77 70 70 79 74 91 70 102 62 115 60V86H43Z','#e86e5b')+
    p('M38 75 51 70 66 77 76 77 81 81 89 75 97 77 108 67 114 68V89H36Z','#a34c6b')+
    p('M5 72 12 71 20 79 48 75 62 81 83 85 100 77 107 78 117 73V96H0Z','#733b72')+
    waves(rand,78,83,'#a75b87','#ffe49b','#fba273')+
    boat(76,95,.76,ivory)+boat(98,90,.49,violet)+boat(92,103,.58,ivory)+
    p('M0 72 12 69 20 80 38 72 55 83 62 85 68 94 76 105 62 118H0Z','#643562')+
    p('M8 87 12 77 51 85 61 89 65 97H8Z','#e87350')+
    tree(20,86,1.53,violet)+tree(15,88,1.1,violet)+tree(53,89,1.3,violet)+
    group('translate(2.3 0)',p('M25 90V45L45 45 51 48V88Z','#d76543')+
    p('M44 46 51 47V87H44Z','#ffae57')+r(27,48,1.5,35,'#b04441')+r(45,48,1,34,ivory)+
    p('M26 36H49V47H26Z','#f18c4d')+p('M27 35 38 19 49 35 44 36Z',violet)+
    p('M38 19 49 35 42 35Z',red)+l('M38 27V13',violet,.85)+p('M38 13V18L47 15Z',terracotta)+dot(38,13,.9,sun)+
    r(24,34,27,2,violet)+r(23,45.5,29,2,violet)+r(23,44.5,29,1,honey)+
    repeat(3,i=>place(29.2+i*6.35,37,1,p('M0 7V2Q2-1.3 4 2V7Z',violet)+p('M.2 6.7V4.7L2.2 6.7Z',honey)))+
    clock+r(24,66,28,1.3,violet)+r(24,67.3,28,.86,honey)+
    repeat(3,i=>place(28+i*6.95,71,1,p('M0 11V2Q2.4-1.8 4.8 2V11Z',violet)+r(.63,4,1,5,honey))))+
    p('M4 92H22V81H40V88H54V92H61V109H4Z','#ec8c52')+
    p('M18 82 25 76 32 76 41 82ZM42 88 49 82 58 88ZM3 89 11 80 23 89Z',red)+
    repeat(7,i=>r(10+6.5*i,91-i%3,2.8,4,i%3===1?honey:violet))+
    p('M0 92 13 91 21 96 32 95 45 95 58 101 71 105 74 115H0Z',violet)+
    tree(10,99,2.15,violet)+tree(17,103,1.71,violet)+tree(110,115,1.36,violet)+tree(104,116,1,violet)+
    p('M70 115Q98 102 118 106V117Z',violet)+
    l('M17 98Q33 97 44 100T63 107M41 105Q51 104 63 110',terracotta,.72);
}

const figures={
  0:'M0 5Q0 0 4.55 0T9.1 5V9.4Q9.1 14.3 4.55 14.3T0 9.4ZM2.95 4V10.3Q2.95 12.1 4.55 12.1T6.15 10.3V4Q6.15 2.2 4.55 2.2T2.95 4Z',
  1:'M1 2.2 4.7 0H6.5V11.7H8.6V14H1.3V11.7H3.6V3.6L1 4.8Z',
  2:'M.36 4.6Q.2 0 4.84 0Q9.2 0 9.2 4Q9.2 6.4 6.4 8.9L3.8 11.55H9.2V14H.32V11.5L5 6.7Q7.6 2.55 4.8 2.3Q3 2.26 3.2 4.6Z',
  4:'M.1 8.68 5 0H8.6V8.5H10V10.8H8.6V14H5.9V10.8H.1ZM2.7 8.5H5.9V3Z',
  7:'M.2.27H9.1V2.45L4.66 14H1.52L5.95 2.8H.2Z',
  8:'M1.92 6.76Q.57 5.96.57 3.71Q.57 0 4.6 0Q8.7 0 8.7 3.71Q8.7 5.96 7.3 6.76Q9.18 7.77 9.18 10.13Q9.18 14.3 4.6 14.3Q0 14.3 0 10.13Q0 7.77 1.92 6.76ZM3.22 4Q3.22 5.7 4.6 5.7T5.98 4Q5.98 2.2 4.6 2.2T3.22 4ZM2.9 10Q2.9 12.1 4.6 12.1T6.3 10Q6.3 7.9 4.6 7.9T2.9 10Z'
};
const perf=(n,x,y)=>repeat(n,()=>`l${1.52*x} ${1.52*y}a1.48 1.48 0 0 0 ${2.96*x} ${2.96*y}l${1.52*x} ${1.52*y}`);
const edge='M0 0'+perf(20,1,0)+perf(25,0,1)+perf(20,-1,0)+perf(25,0,-1)+'Z';
function ornament(index) {
  const [, , , ,dark,foil]=colors[index];
  const title=names[index];
  const logo=l('M-6-4H6V4H-6ZM-6-4 0 .4 6-4M-6 4-2-0.8M6 4 2-.8M-17-4H-8M-15-1H-8M-12 2H-8',ivory,1.24);
  const lines=p('M14 121H29L35 122H15ZM17 124H30L28 125H18ZM21 127H27L25 128H22Z',foil)+star(34,125,1.43,ivory);
  const value=place(13,13,.98,p(figures[face[index][0]],ivory)+place(10.4,0,1,p(figures[face[index][1]],ivory)));
  return `<g fill-rule="evenodd">${value}</g>`+place(100,18.2,.99,logo)+
    l('M13 29H32.7',foil,.9)+
    p('M4 114 30 113.5Q60 108.7 90 113.5L116 114V146H4Z',dark)+
    l('M4 114 30 113.5Q60 108.7 90 113.5L116 114',foil,1.05)+
    l('M4 116 30 115.4Q60 110.5 90 115.4L116 116',foil,.39)+
    lines+group('translate(120 0) scale(-1 1)',lines)+
    `<g text-anchor="middle" fill="${ivory}">
      <text x="61.25" y="128.2" letter-spacing="2.5" font-size="12.68" font-family="'Songti SC','Source Han Serif SC','Noto Serif CJK SC',serif" font-weight="900">${title}</text>
      <text x="38.6" y="137.6" letter-spacing="1.26" font-size="6.4" font-family="'PingFang SC','Noto Sans CJK SC',sans-serif" font-weight="700">云上邮局</text>
      <text x="82.4" y="137.6" letter-spacing="1.02" font-size="6.2" font-family="Arial, Helvetica, sans-serif" font-weight="700">SKY POST</text>
    </g>`+star(59,135.5,2.45,foil)+
    l('M9 9H111V141H9Z',ivory,.57,.86);
}

export function stamp(index) {
  const [top,mid,haze,horizon]=colors[index];
  const tag='skypost-print-'+(++serial)+'-';
  let state=47894+index;
  const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  const title=names[index]+' · 云上邮局 '+face[index];
  const view=[isle,bay,ocean,harbor][index](rand,tag);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="150" viewBox="0 0 120 150" role="img" aria-label="${title}">
    <title>${title}</title>
    <defs>
      <linearGradient id="${tag}sky" x1="0" y1="0" x2="0" y2="1">
        <stop stop-color="${top}"/><stop offset=".35" stop-color="${mid}"/><stop offset=".66" stop-color="${haze}"/><stop offset=".9" stop-color="${horizon}"/>
      </linearGradient>
      <clipPath id="${tag}plate"><rect x="6" y="6" width="108" height="138"/></clipPath>
      <pattern id="${tag}dots" width="1.65" height="1.65" patternUnits="userSpaceOnUse" patternTransform="rotate(29)">
        <circle cx=".53" cy=".53" r=".37" fill="#331e27" fill-opacity=".148"/><circle cx="1.25" cy="1.25" r=".32" fill="#fff2b7" fill-opacity=".112"/>
      </pattern>
    </defs>
    ${p(edge,paper)}
    <g clip-path="url(#${tag}plate)" stroke-linejoin="round" stroke-linecap="round">
      ${r(5,5,110,108,'url(#'+tag+'sky)')}${view}
      ${r(5,6,110,108,'url(#'+tag+'dots)')}${ornament(index)}
    </g>
  </svg>`;
}

function ocean(rand) {
  const midnight='#101c49',indigo='#123b6b',teal='#127f94',ice='#91f0e3',gold='#ffcf68';
  const swirl=p('M6 51Q35 44 63 18Q83-2 116 9V43Q81 30 67 49Q38 87 6 67Z','#18c5b0',.28)+
    p('M3 55Q26 55 61 25Q76 10 94 10Q79 15 69 29Q43 67 3 59Z','#39dcba',.58)+
    p('M10 61Q50 60 70 31Q83 10 116 19V40Q80 24 72 44Q43 83 10 61Z','#1cddac',.5)+
    p('M16 65Q42 80 73 41Q81 28 119 41V68Q87 43 80 54Q45 88 16 65Z','#40f5c4',.63)+
    l('M10 61Q49 62 70 31Q82 9 116 18M76 38Q91 28 119 41',ice,1.05,.8)+
    l('M2 53Q29 51 54 29M78 46Q90 32 118 52','#88ffbf',.57);
  const stars=repeat(55,i=>dot(8+rand()*103,9+rand()*73,.18+rand()*.53,ivory,num(.58+rand()*.4)))+
    star(47,19,2.9,ivory)+star(92,45,2.1,ivory)+star(18,40,2.1,ivory)+star(72,27,2.4,ivory)+star(28,83,1.8,ivory);
  const whale=rotate(-1,60,62,
    p('M36 63Q33 70 33 83Q33 87 34 84Q43 73 45 63Z',indigo)+
    p('M15 47Q20 42 36 41C54 39 65 51 76 56Q82 60 89 56L98 45 103 34 105 44 100 57 109 55 100 61Q98 67 86 68Q57 73 42 71Q22 69 15 50Z',midnight)+
    p('M15 48Q26 41 41 42Q52 42 68 53Q50 46 40 46Z',teal)+
    p('M16 48Q35 49 48 57T76 65Q92 66 98 57Q94 71 70 72L41 71Q21 69 16 48Z',ivory)+
    p('M17 51Q34 72 74 70Q92 68 97 61Q91 79 43 72Q23 69 17 51Z','#8cc8ce')+
    repeat(5,i=>l(`M${17+i} ${50-.08*i} Q${27+i*2} ${69-3.5*i} ${55+i*2} ${70-i*1.58}`,'#664e5b',.55,.9))+
    p('M68 55Q76 57 80 53L79 59Z',midnight)+
    p('M82 59Q96 54 102 34Q106 46 100 57Q106 57 111 52Q108 61 97 63L90 62Z',indigo)+
    p('M97 55 102 34Q106 46 100 57Q106 57 111 52Q108 60 99 61L96 59Z',teal)+
    l('M20 48Q38 48 50 56T77 63Q92 64 100 46M44 51 54 47 61 55 66 54 70 59 78 59',gold,.74)+
    l('M27 44 33 46 38 44 43 45M22 50Q31 52 34 51',gold,.49)+
    repeat(18,i=>dot(24+rand()*31,43.7+rand()*4,.22+rand()*.5,i%2?ice:gold))+
    star(53.7,47.8,5.6,gold)+l('M50.3 47.8a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0-6.8 0',gold,.55)+
    star(61,55,1.69,ivory)+star(70,59,1.44,gold)+star(78,59,1.4,ivory)+star(32,46,1.42,ivory)+
    dot(36,50.4,2.26,midnight)+dot(36,50.4,1.46,gold)+dot(35.96,50.2,1,midnight)+dot(35.6,49.7,.5,ivory)+
    p('M40 55Q48 52 55 61C63 70 69 79 84 81Q62 86 40 55Z',midnight)+
    p('M40 55Q48 52 55 61Q66 76 81 81Q67 83 53 65Z',indigo)+
    l('M47 57Q68 81 78 80',gold,.78)+star(55,65,1.45,ivory)+star(64,74,1.38,ivory));
  return swirl+stars+
    p('M60 16A8 8 0 1 0 69 28A10 10 0 0 1 60 16Z',ivory)+
    p('M2 74Q18 78 38 75Q78 68 120 80V105H2Z','#44aabb')+
    p('M5 79 14 77 25 85 28 84 37 90 51 93 66 87 75 90 82 85 91 84 97 78 110 71 119 77V103H5Z','#38789b')+
    p('M5 80 14 85 16 83 27 91 33 89 44 97 78 95 90 91 95 85 103 83 110 80 118 78V101H5Z','#184578')+
    p('M89 85 97 78 110 71 105 76 102 76 99 80 95 80 93 85Z',ice)+
    waves(rand,58,94,indigo,ice,teal)+boat(53,101,.89,gold)+
    p('M2 90 11 88 17 95 26 97 28 104 43 110 48 117H0ZM120 89 111 91 99 100 89 106 80 112 120 116Z',midnight)+
    repeat(8,i=>tree(9+i*2,99+i,num(.56+rand()*.6),midnight))+
    repeat(7,i=>tree(102+i*2,104-i,num(.67+rand()*.8),midnight))+
    star(54,85,2,ivory)+star(98,72,1.54,ivory)+whale+
    star(82,68,1.65,gold)+star(90,77,1.25,ivory)+star(95,74,1.19,ivory)+star(106,30,1.66,gold)+
    dot(103,28,.66,gold)+dot(108,34,.53,ivory)+dot(85,74,.59,ivory);
}

function harbor(rand) {
  const blue='#253f58',violet='#72475d',red='#d92120',shadow='#9d2528',light='#ffe0a0';
  const plane=rotate(-14,60,52,
    l('M23 49Q6 45-10 57M21 52Q2 48-11 66',ivory,1.72,.94)+
    p('M25 51 20 38Q25 34 30 39L40 52Z',red)+
    p('M22 43 21 40H31L33 43Z',ivory)+
    p('M33 53 22 55 13 52 18 50 26 50Z',shadow)+
    p('M67 54 51 35 61 34 77 51Z',shadow)+
    l('M61 45 66 32M67 43 76 32',ink,1.34)+
    p('M55 42Q48 36 42 38T29 35Q36 43 42 40T54 46Z','#f59c20')+
    l('M30 35Q36 39 42 38T54 42',ivory,.78)+
    dot(55,41,4.8,'#64322b')+p('M51 39 50 35 54 37 57 35 58 39Z','#64322b')+
    dot(57,42,2.78,light)+r(54.7,38.77,5.4,2.5,ink)+dot(58.5,39.7,.8,'#4adce4')+dot(52,41,1.7,lemon)+
    p('M20 50Q36 49 49 44Q56 48 61 42Q74 38 83 41Q90 46 86 55Q83 61 76 60Q53 58 20 53Z',shadow)+
    p('M20 50Q36 49 49 44Q56 48 61 42Q74 38 83 41Q87 44 87 49L50 53 20 52Z',coral)+
    p('M22 51 78 48 78 52Z',ivory)+
    p('M76 40Q82 49 77 60L81 59Q86 50 80 40Z',ivory)+
    l('M69 43 76 34M81 43 83 34M59 56 68 68 72 58M69 57 78 66 82 57',ink,1.71)+
    place(68,67,1,dot(0,0,3.44,ink)+dot(0,0,1.66,ivory)+dot(0,0,.8,red))+
    place(78,66,1,dot(0,0,3.44,ink)+dot(0,0,1.66,ivory)+dot(0,0,.8,red))+
    p('M51 54Q68 51 79 53L53 65 35 64Q30 63 35 60Z',shadow)+
    p('M52 53Q68 52 79 53L50 62H33Q35 59 52 53Z',coral)+
    p('M40 57 61 58 56 60 36 59Z',ivory)+
    l('M44 61 63 33M53 61 70 33',ink,1.72)+l('M44 61 70 33M53 61 63 33',ink,.52)+
    p('M57 30 64 28 86 29Q92 31 85 34L57 34Q52 33 57 30Z',shadow)+
    p('M56 30 63 28 86 29Q88 29 88 31L55 32Q54 31 56 30Z',coral)+
    p('M59 29.4 63 28 79 31 70 31.5Z',ivory)+
    `<ellipse cx="91" cy="49" rx="3.08" ry="16" fill="${ivory}" fill-opacity=".21" stroke="${ivory}" stroke-opacity=".8" stroke-width=".64"/>`+
    p('M89 49 88 34 90 35 92 49 93 63 91 62Z',ink)+
    dot(89,49,3.5,lemon)+dot(90,48.4,1.52,ivory));
  const beacon=place(30,102,1,
    p('M-8 0-4-22H4L8 0Z',ivory)+p('M.8-22H4L8 0H3Z','#f2ad71')+
    p('M-5-17H5L6-11H-6ZM-7-6H7L8 0H-8Z',red)+
    r(-4,-29,8,7,ink)+r(-3,-28,6,5,lemon)+r(-1.4,-28,2.8,5,ivory)+r(-6,-23,12,2,ink)+
    l('M-6-23V-25H6V-23M0-32V-35',ink,.76)+p('M-5-29 0-33 5-29Z',red)+
    p('M-2 0V-4Q0-7 2-4V0Z',ink));
  return repeat(10,i=>rotate(-90+i*20,43,82,p('M43 82 36 16 50 17Z','#ffd285',.25)))+
    dot(43,82,24,'#ffe797',.42)+dot(43,82,18,'#fff1b3')+
    cloud(2,55,.87,'#ffb18b','#e97761')+cloud(105,67,1.05,'#ffcf91','#ed8b6c')+
    cloud(72,76,.55,'#ffebbb','#fb926a')+
    p('M2 75 21 78 33 82 51 87 66 84 78 79 85 81 102 73 107 75 116 73V96H2Z','#d56964')+
    p('M2 81 14 79 26 85 37 84 51 89 61 86 68 88 75 85 89 86 99 80 119 78V95H2Z',violet)+
    waves(rand,47,89,'#586b89',light,'#df8a75')+
    p('M2 98 11 97 19 95 33 99 37 98 41 102 52 104 57 112 0 117ZM116 89 110 90 105 98 97 97 92 104 80 108 71 116H120Z',blue)+
    boat(72,98,.85,ivory)+boat(83,94,.43,ivory)+gull(90,72,.86,blue)+gull(97,69,.57,blue)+
    l('M30 77 2 83M30 77 58 83',ivory,.86,.83)+
    p('M30 77 62 79 62 83Z',ivory,.48)+beacon+
    p('M4 103 17 98 23 101 38 100 59 111 67 116H0ZM120 93 109 98 102 101 89 107 80 113H120Z',ink)+
    tree(16,101,1.04,ink)+tree(12,102,1.31,ink)+tree(108,106,1.23,ink)+tree(101,109,.89,ink)+
    plane;
}
