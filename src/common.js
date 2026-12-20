import * as T from 'three';
export const V=(x,y,z)=>new T.Vector3(x,y,z),tau=Math.PI*2,
  sat=x=>Math.min(1,Math.max(0,x)),clamp=(x,l,h)=>Math.min(h,Math.max(l,x)),mix=(a,b,t)=>a+(b-a)*t,
  smooth=x=>(x=sat(x), x*x*(3-2*x)),damper=(k,dt)=>1-Math.exp(-k*dt);
export function random(seed=1){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
export function buffer(pos,colors,index){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 if(colors)g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 if(index)g.setIndex(index);return g
}
export function shader(vertexShader,fragmentShader,uniforms,extra){return new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,...extra})}
export const stages=[
 {name:'风车岛',eng:'WINDMILL ISLE',post:'01',title:'寄往云的上面',km:1540, ink:'#b54230', sky:[0x0c3997,0x26a4e1,0xfff1ce,0x96d7eb],sun:[.049,.56,-.96],cloud:[0x8cb1d7,0xfffcee,0xfffff4],water:[0x1463a0,0x30bed1],sunlight:0xffecd0,sunpow:2.06,hemi:[0xfff8ee,0xb2c8e0,1.78],fog:0xb3e1ee,night:0},
 {name:'晚钟湾',eng:'BELLFLOWER BAY',post:'02',title:'把落日装进口袋',km:1640,ink:'#c25027',sky:[0x433b85,0xed7995,0xffd784,0xffbc94],sun:[.37,.125,-.915],cloud:[0x8966a1,0xffb171,0xffecac],water:[0x5f5598,0xec89a1],sunlight:0xffbd70,sunpow:2.35,hemi:[0xffdedd,0xba94c2,1.48],fog:0xffbd9f,night:.23},
 {name:'星潮海',eng:'STARDUST SEA',post:'03',title:'听见星星落水',km:1750,ink:'#2a6b80',sky:[0x060d31,0x14235a,0x53abb7,0x25487a],sun:[-.27,.254,-.93],cloud:[0x132148,0x466b99,0x75d4e0],water:[0x060e2c,0x12476e],sunlight:0x9bddff,sunpow:1.6,hemi:[0xb5caff,0x9984cc,1.47],fog:0x254a79,night:1},
 {name:'朝曦港',eng:'FIRST LIGHT',post:'04',title:'天亮以前抵达',km:1700,ink:'#c25832',sky:[0x416baf,0xf5adb0,0xffebad,0xffd1a5],sun:[-.085,.136,-.986],cloud:[0xb986a4,0xffc799,0xffffe5],water:[0x52699d,0xebaea1],sunlight:0xffcf8c,sunpow:2.15,hemi:[0xfff7e9,0xd6b7c9,1.7],fog:0xffd4b3,night:.06}
];
export const codeColor=(n)=>new T.Color(n).convertLinearToSRGB();
