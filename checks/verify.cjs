const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict');
fs.mkdirSync('tmp/pdfs',{recursive:true});let failures=[];
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-background-networking']});
 try{
 const page=await b.newPage({viewport:{width:1280,height:800},acceptDownloads:true});
 page.on('console',m=>{if(!/ReadPixels/.test(m.text())){console.log(m.type(),m.text());if(m.type()==='error')failures.push(m.text())}});
 page.on('pageerror',e=>{failures.push(e.message);console.error(e)});
 page.on('request',r=>{if(/^https?:/.test(r.url()))failures.push('HTTP '+r.url())});
 page.setDefaultTimeout(20000);
 const click=async s=>{await page.locator(s).click({timeout:7500})};
 const snap=async id=>{await page.waitForTimeout(810);await page.screenshot({path:'checks/'+id+'.jpg',quality:93});console.log('ok',id)};
 const mode=async m=>{await page.waitForSelector('body[data-mode="'+m+'"]');await page.waitForTimeout(200)};
 const press=async k=>await page.keyboard.press(k);
 const dl=async(s,name)=>{let res=page.waitForEvent('download');await click(s);const d=await res;await d.saveAs('checks/'+name+'.png');console.log(d.suggestedFilename(),fs.statSync('checks/'+name+'.png').size)};
 await page.goto('file://'+process.cwd()+'/checks/game.html');await page.waitForFunction(()=>window.sim&&document.querySelector('#loader').hidden);await page.evaluate(()=>sim.freeze(true));
 await click('#shelf');await mode('album');await snap('empty');await click('#back');
 await click('#go');await mode('flight');await page.waitForTimeout(610);
 await page.evaluate(()=>{sim.step(1,.02);});
 await click('#steer');
 console.log('controls',await page.locator('#controls').innerText(),await page.locator('#pause').isVisible());
 await snap('start');
 await click('#pause');await mode('pause');await snap('paused');await press('Escape');await mode('flight');
 await press('r');assert.ok(await page.evaluate(()=>sim.world.f.roll>0));
 await page.evaluate(()=>sim.step(35));await press('p');await mode('photo');
 await page.mouse.move(610,353);await page.mouse.down();await page.mouse.move(345,317,{steps:3});await page.mouse.up();
 await snap('photo');await dl('#shoot','card');await dl('#saveRaw','raw');await click('#unfreeze');await mode('flight');
 for(let n=0;n<4;n++){
  if(n!==0){await click('#next');await mode('flight');await page.waitForTimeout(600)}
  await page.evaluate(()=>sim.step(1850));
  await mode('letter');await snap('mail'+n);
  const score=await page.evaluate(()=>sim.world.f.score);
  console.log('score',n,score);assert.equal(score,10);
 }
 await click('#next');await mode('finish');await snap('end');
 await page.fill('#reply','今天我看见那头鲸了。\n真的，比整条街还要大。');await dl('#printReply','reply');
 await page.evaluate(()=>{window.print=()=>{window.printOpened=true}});
 await click('#foldReply');
 assert.ok(await page.evaluate(()=>window.printOpened&&document.querySelectorAll('.foldPage').length===2));
 await page.pdf({path:'tmp/pdfs/in-game.pdf',printBackground:true,preferCSSPageSize:true});
 console.log('personalized printable');
 await click('#toHome');await mode('title');await page.waitForTimeout(800);await click('#shelf');await mode('album');await snap('shelf');
 await click('[data-open="2"]');await snap('review');await click('#back');
 await page.setViewportSize({width:390,height:844});await snap('smallbook');await click('[data-open="3"]');await snap('smallletter');await click('#back');
 await click('#postAgain');await snap('smallend');await click('#goFree');await mode('flight');await page.waitForTimeout(600);
 await page.evaluate(()=>{sim.step(1,.02);});await snap('mobileflight');
 await page.reload();await page.waitForFunction(()=>window.sim&&document.querySelector('#loader').hidden);
 console.log('persist',await page.evaluate(()=>sim.state));assert.equal(await page.evaluate(()=>sim.state.count),4);await snap('smallhome');
 console.log('Errors',failures);assert.equal(failures.length,0)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
