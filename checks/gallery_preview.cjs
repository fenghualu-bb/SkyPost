const {chromium}=require('playwright'),fs=require('node:fs');
const out='dist/云上邮局 · 桌面壁纸';
(async()=>{
 const images=fs.readdirSync(out).filter(n=>n.endsWith('.jpg')).sort();
 if(images.length!==4)throw Error('Expected four JPEGs.');
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--disable-background-networking']});
 try{
 const page=await browser.newPage();
 page.on('console',m=>console.log(m.text()));
 const files=images.map(name=>'data:image/jpeg;base64,'+fs.readFileSync(out+'/'+name).toString('base64'));
 const sheet=await page.evaluate(async arr=>{
   const c=document.createElement('canvas');c.width=1612;c.height=1012;
   const ctx=c.getContext('2d');ctx.fillStyle='#fff5df';ctx.fillRect(0,0,c.width,c.height);
   ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
   for(let i=0;i<4;i++){
     let img=new Image();img.src=arr[i];await img.decode();
     console.log('Wallpaper',i+1,img.naturalWidth,img.naturalHeight);
     if(img.naturalWidth!==3200||img.naturalHeight!==2000)throw Error('resolution');
     ctx.drawImage(img,812*(i%2),512*Math.floor(i/2),800,500);
   }
   return c.toDataURL('image/jpeg',.98);
 },files);
 fs.writeFileSync('checks/gallery_preview.jpg',Buffer.from(sheet.split(',')[1],'base64'));
 }finally{await browser.close()}
})();
