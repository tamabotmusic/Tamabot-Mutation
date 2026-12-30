const { chromium, firefox, webkit } = require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {pathToFileURL}=require('node:url');
(async()=>{
 const baseline=fs.readFileSync('index.html','utf8'),candidate=fs.readFileSync('workstation-preview.html','utf8');
 assert(candidate.startsWith(baseline),'Official engine bytes changed');
 const reports=[];
 for(const [name,engine] of Object.entries({chromium,firefox,webkit})){
 const browser=await engine.launch({headless:true});
 try {
 const page=await browser.newPage({viewport:{width:1180,height:820},hasTouch:true});
 const errors=[];page.setDefaultTimeout(12000);page.on('pageerror',e=>errors.push(String(e)));
 await page.goto(pathToFileURL(process.cwd()+'/workstation-preview.html').href);
 await page.waitForFunction(()=>!!window.mutationWorkstationAudit);
 await page.waitForTimeout(1000);
 const start=page.locator('#mutationWelcome[open] button').first();if(await start.isVisible())await start.click();
 const midi=page.locator('#midiStartup153 button').last();if(await midi.isVisible())await midi.click();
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
 const region=page.getByRole('button',{name:'Library / Regions',exact:true});await region.click();await page.waitForSelector('#m420 #sampleEditor106',{timeout:5000});
 await page.getByRole('button',{name:'Close library',exact:true}).click();
 await page.locator('#m420 .lane button').first().click();
 const play=page.locator('#m420 button[data-param="play"]').first();
 await play.click({timeout:8000}); try{await page.waitForFunction(()=>typeof ac!=='undefined'&&ac?.state==='running'&&typeof timer!=='undefined'&&!!timer,{},{timeout:5000})}catch{} await page.waitForTimeout(500);
 const audio=await page.evaluate(()=>({state:typeof ac==='undefined'?null:ac?.state,playing:typeof timer==='undefined'?null:!!timer,peak:document.getElementById('peak340')?.value}));
 await page.locator('#m420 button[data-param="stop"]').first().click();
 reports.push({name,report,audio,binding,errors});
 console.log(name,JSON.stringify({report,audio,binding,errors}));
 }catch(e){reports.push({name,error:String(e)});console.error(name,e)}finally{await browser.close()}
 }
 fs.writeFileSync('workstation-audit.json',JSON.stringify(reports,null,2));
 assert(reports.every(x=>!x.error&&!x.errors.length&&!x.report.overflow&&x.report.scroll&&x.audio.state==='running'&&x.audio.playing&&x.binding.ok&&x.report.missing.length===0&&x.report.duplicates.length===0&&x.report.typeMismatches.length===0&&!x.report.portraitOverflow),'Workstation release gates not met; consult audit report');
})().catch(e=>{console.error(e);process.exitCode=1});
