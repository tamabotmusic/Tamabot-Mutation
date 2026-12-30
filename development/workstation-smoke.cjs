const { chromium, firefox, webkit } = require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const http=require('node:http');
(async()=>{
 const server=http.createServer((req,res)=>{const file=req.url==='/gesture-check.html'?null:req.url==='/index.html'?'index.html':'workstation-preview.html';res.setHeader('Content-Type','text/html; charset=utf-8');if(file)res.end(fs.readFileSync(file));else res.end('<button id="go">Go</button><script>go.onclick=()=>{window.gesture=!!navigator.userActivation?.isActive;window.checkCtx=new AudioContext();checkCtx.resume().then(()=>window.resumed=true).catch(e=>window.gestureError=String(e))}</script>')});await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;server.unref();
 const baseline=fs.readFileSync('index.html','utf8'),candidate=fs.readFileSync('workstation-preview.html','utf8');
 assert(candidate.startsWith(baseline),'Official engine bytes changed');
 const reports=[];
 for(const [name,engine] of Object.entries({chromium,firefox,webkit})){
 const browser=await engine.launch({headless:true});
 try {
 const page=await browser.newPage({viewport:{width:1180,height:820},hasTouch:true});
 const errors=[];page.setDefaultTimeout(12000);page.on('pageerror',e=>errors.push(String(e)));
 await page.goto(url+'/workstation-preview.html');
 await page.waitForFunction(()=>!!window.mutationWorkstationAudit);
 await page.waitForTimeout(1000);
 const start=page.locator('#mutationWelcome[open] button').first();if(await start.isVisible())await start.click();
 const midi=page.locator('#midiStartup153[open] button').last();try{await midi.waitFor({state:'visible',timeout:3000});await midi.click()}catch{}
 await page.locator('#m420 button[data-param="demo"]').first().click(); await page.waitForTimeout(1200);
 const report=await page.evaluate(()=>{
 const a=window.mutationWorkstationAudit, sources=a.sources(), covered=new Set();
 const root=document.querySelector('#m420');
 const duplicates=[],typeMismatches=[];
 for(let t=0;t<6;t++){a.selectTrack(t);for(const tab of a.tabs){a.selectTab(tab);window.refreshWorkstationSeq?.();const ids=a.snapshot();for(const id of ids)covered.add(id);for(const el of root.querySelectorAll('.field[data-param]')){const src=document.getElementById(el.dataset.param),input=el.querySelector('input,select,textarea');if(!src||!input)continue;if(src.type!==input.type||src.multiple!==input.multiple&&src.tagName==='SELECT'||src.type==='range'&&(src.min!==input.min||src.max!==input.max))typeMismatches.push({id:src.id,source:src.type,ui:input.type})}const count=new Map();for(const id of ids)count.set(id,(count.get(id)||0)+1);duplicates.push(...Array.from(count).filter(([,n])=>n>1).map(([id,n])=>({track:t,tab,id,n})));}}
 a.selectTrack(1);a.selectTab('Tone');
 return {total:sources.length,covered:sources.filter(x=>covered.has(x.id)).length,missing:sources.filter(x=>!covered.has(x.id)),duplicates,typeMismatches,legacyInventory:JSON.parse(document.getElementById('inventory62').textContent).length,scroll:root.scrollHeight>root.clientHeight,overflow:root.scrollWidth>root.clientWidth+2};
 });
 console.log('AUDIT '+name+' '+JSON.stringify(report));fs.writeFileSync('workstation-'+name+'-coverage.json',JSON.stringify(report,null,2));
 await page.screenshot({path:'workstation-'+name+'.png'});
 await page.setViewportSize({width:820,height:1180});await page.waitForTimeout(100);report.portraitOverflow=await page.evaluate(()=>document.querySelector('#m420').scrollWidth>document.querySelector('#m420').clientWidth+2);await page.screenshot({path:'workstation-'+name+'-portrait.png'});await page.setViewportSize({width:1180,height:820});
 const binding=await page.evaluate(()=>{
 const a=window.mutationWorkstationAudit;a.selectTrack(1);a.selectTab('Tone');
 const target=document.getElementById('pitch1'),other=document.getElementById('pitch2');
 const field=document.querySelector('#m420 [data-param="pitch1"] input');
 if(!target||!other||!field)return {ok:false,reason:'pitch binding missing'};
 const initial=target.value,otherInitial=other.value;
 const value=Number(initial)===Number(target.max)?target.min:target.max;
 field.value=value;field.dispatchEvent(new Event('input',{bubbles:true}));field.dispatchEvent(new Event('change',{bubbles:true}));
 const ok=target.value===String(value)&&other.value===otherInitial;
 field.value=initial;field.dispatchEvent(new Event('input',{bubbles:true}));field.dispatchEvent(new Event('change',{bubbles:true}));
 return {ok};
 });
 const oscillatorReport=[];
 for(const t of [0,1,2,3,4,5]){
  await page.evaluate(t=>{const a=window.mutationWorkstationAudit;a.selectTrack(t);a.selectTab('Tone')},t);
  const panel=page.locator('#m420 #mutationPanel200 .u300');
  await panel.waitFor({state:'visible',timeout:6000});
  assert.equal(await panel.locator('.u300card').count(),4,'Four oscillators absent on track '+t);
  const mode=panel.locator('.u300card select').nth(1);
  const original=await mode.inputValue();
  const next=original==='granular'?'wavetable':'granular';
  await mode.selectOption(next);
  await page.waitForFunction(({t,next})=>window.mutation200.getConfig().tracks[t].u300.osc[1].mode===next,{t,next});
  await panel.locator('.u300editor .u300params input').first().waitFor({state:'visible',timeout:5000});
  await panel.locator('.u300card select').nth(1).selectOption(original);
  oscillatorReport.push({t,cards:4,modeChanged:next,engineParams:true});
 }
 console.log('OSCILLATORS '+name+' '+JSON.stringify(oscillatorReport));
 await page.evaluate(()=>{const a=window.mutationWorkstationAudit;a.selectTrack(1);a.selectTab('Tone')});
 assert.equal(await page.locator('#m420 #play').count(),1,'Native trusted transport absent');
 const region=page.getByRole('button',{name:'Library / Regions',exact:true});await region.click();await page.waitForSelector('#m420 #sampleEditor106',{timeout:5000});
 await page.getByRole('button',{name:'Close library',exact:true}).click();
 await page.locator('#m420 .lane button').first().click();
 const play=page.locator('#m420 button[data-param="play"]').first();
 if(name==='webkit')await play.tap({timeout:8000});else await play.click({timeout:8000}); try{await page.waitForFunction(()=>typeof ac!=='undefined'&&ac?.state==='running'&&typeof timer!=='undefined'&&!!timer,{},{timeout:5000})}catch{} await page.waitForTimeout(500);
 const audio=await page.evaluate(()=>({state:typeof ac==='undefined'?null:ac?.state,playing:typeof timer==='undefined'?null:!!timer,peak:document.getElementById('peak340')?.value}));
 console.log('AUDIO '+name+' '+JSON.stringify(audio));
 let recovery=null;
 if(audio.playing&&audio.state==='running'){
  await page.evaluate(()=>ac.suspend());
  await page.waitForFunction(()=>!document.querySelector('#m420 .m487audioNotice').hidden&&!document.querySelector('#m420 button[data-param=play]').disabled);
  await play.click();
  await page.waitForFunction(()=>ac.state==='running'&&!!timer,{}, {timeout:5000});
  const resumed=await page.evaluate(()=>({state:ac.state,playing:!!timer}));
  await page.locator('#m420 button[data-param="stop"]').first().click();
  await page.waitForFunction(()=>!timer);
  await play.click();
  await page.waitForFunction(()=>ac.state==='running'&&!!timer,{}, {timeout:5000});
  recovery={resumed, restarted:await page.evaluate(()=>!!timer)};
 }
 let diagnostic=null;if(name==='firefox'&&!audio.playing){const check=await browser.newPage();await check.goto(url+'/gesture-check.html');await check.locator('#go').click();await check.waitForTimeout(1000);diagnostic=await check.evaluate(()=>({activation:window.gesture,state:window.checkCtx?.state,resumed:window.resumed,error:window.gestureError}));await check.close();const ref=await browser.newPage({viewport:{width:1180,height:820}});await ref.goto(url+'/index.html');const first=ref.locator('#mutationWelcome[open] button').first();if(await first.isVisible())await first.click();const midiRef=ref.locator('#midiStartup153 button').last();if(await midiRef.isVisible())await midiRef.click();await ref.locator('#retro57 #global135').click();const refDemo=ref.locator('#retro57 [data-source=demo] button,#retro57 button[data-source=demo]').first();if(await refDemo.isVisible()){await refDemo.click();await ref.waitForTimeout(1000);await ref.locator('#retro57 #rhead button[data-source=play]').click();await ref.waitForTimeout(1200);diagnostic.baseline=await ref.evaluate(()=>({state:ac?.state,playing:!!timer}))}await ref.close()}
 await page.locator('#m420 button[data-param="stop"]').first().click();
 reports.push({name,report,audio,binding,errors,diagnostic,recovery,oscillatorReport});
 console.log(name,JSON.stringify({report,audio,binding,errors,diagnostic,recovery,oscillatorReport}));
 }catch(e){reports.push({name,error:String(e)});console.error(name,e)}finally{await browser.close()}
 }
 fs.writeFileSync('workstation-audit.json',JSON.stringify(reports,null,2));
 assert(reports.every(x=>!x.error&&!x.errors.length&&!x.report.overflow&&x.report.scroll&&x.audio.state==='running'&&x.audio.playing&&x.recovery?.resumed.playing&&x.recovery?.restarted&&x.oscillatorReport?.length===6&&x.binding.ok&&x.report.missing.length===0&&x.report.duplicates.length===0&&x.report.typeMismatches.length===0&&!x.report.portraitOverflow),'Workstation release gates not met; consult audit report');
})().catch(e=>{console.error(e);process.exitCode=1});
