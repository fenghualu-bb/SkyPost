const fs = require('fs'), zlib = require('zlib');
const data=fs.readFileSync('checks/vol.raw');
const buf=n=>{let a=Buffer.alloc(4);a.writeUInt32BE(n>>>0);return a}
const chunk=(type,b)=>{let t=Buffer.concat([Buffer.from(type),b]);return Buffer.concat([buf(b.length),t,buf(zlib.crc32(t))])}
for(let i=0;i<4;i++){
const pieces=[Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([buf(648),buf(388),Buffer.from([8,4,0,0,0])]))]
let rows=[];for(let y=0;y<388;y++){let pos=(i*388+y)*1296;let row=Buffer.from(data.subarray(pos,pos+1296));for(let j=row.length-1;j>=2;j--)row[j]-=row[j-2];rows.push(Buffer.from([1]),row)}
pieces.push(chunk('IDAT',zlib.deflateSync(Buffer.concat(rows))),chunk('IEND',Buffer.alloc(0)))
fs.writeFileSync('assets/c'+i+'.png',Buffer.concat(pieces))
}
