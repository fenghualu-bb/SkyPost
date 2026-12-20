const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict'),{pathToFileURL}=require('url');
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-background-networking']});
 let errors=[];
 try{
 const page=await b.newPage({viewport:{width:1440,height:900},acceptDownloads:true});
 page.on('console',m=>{if(!/ReadPixels/.test(m.text())&&['error','warning'].includes(m.type())){console.log(m.type(),m.text());if(m.type()==='error')errors.push(m.text())}});
 page.on('pageerror',e=>{errors.push(e.message);console.error(e)});
 page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('external '+r.url())});page.setDefaultTimeout(40000);
 const file=process.argv[2]||'dist/云上邮局.html',click=async s=>page.locator(s).click(),wait=t=>page.waitForTimeout(t);
 const snap=async id=>{await wait(700);await page.screenshot({path:'checks/'+id+'.jpg',quality:94});console.log('ok',id)};
 const mode=async m=>{await page.waitForSelector('body[data-mode="'+m+'"]');await wait(450)};
 await page.goto(pathToFileURL(file).href);await page.waitForSelector('#loader',{state:'hidden'});await wait(600);
 console.log('Production game, debug hooks',await page.evaluate(()=>typeof window.sim));
 await snap('cover');
 await click('#sing');await mode('music');
 for(let note of ['a','d','h','g','d','j','k','s','f']){await page.keyboard.press(note);await wait(150)}
 await snap('song');
 console.log('keys',await page.locator('#sequencer b').count());
 await click('#hold');let dl=page.waitForEvent('download');await click('#wave');await(await dl).saveAs('checks/wave.wav');
 await page.setViewportSize({width:390,height:844});await snap('songmobile');await click('#erase');assert.equal(await page.locator('#sequencer b').count(),0);
 await click('#leave');await mode('title');await page.setViewportSize({width:1170,height:746});
 await click('#wx [data-day="2"]');await wait(1200);await snap('starcover');
 await click('#go');await mode('flight');await wait(1200);
 await page.keyboard.down('d');await page.keyboard.down('Space');await wait(920);await page.keyboard.up('d');await page.keyboard.up('Space');await page.keyboard.press('h');await page.keyboard.press('r');await wait(500);
 await page.keyboard.press('p');await mode('photo');await page.mouse.move(471,353);await page.mouse.down();await page.mouse.move(275,362,{steps:3});await page.mouse.up();await snap('motion');
 await page.keyboard.press('Escape');await mode('flight');await wait(700);await click('#pause');await mode('pause');await click('#exit');await mode('title');await wait(860);await click('#free');await mode('flight');await wait(800);
 await click('#freeTime [data-day="3"]');await page.keyboard.down('w');await wait(450);await page.keyboard.up('w');await snap('freegame');
 console.log('current speed',await page.locator('#speed').textContent());console.log('Errors',errors);assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
