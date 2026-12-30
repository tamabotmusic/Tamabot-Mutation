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
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto(pathToFileURL(process.cwd()+'/workstation-preview.html').href);
 await page.waitForFunction(()=>!!window.mutationWorkstationAudit);
 await page.waitForTimeout(1000);
 const report=await page.evaluate(()=>{
 const a=window.mutationWorkstationAudit, sources=a.sources(), covered=new Set();
 const root=document.querySelector('#m420');
 const duplicates=[];
 for(let t=0;t<6;t++){a.selectTrack(t);for(const tab of a.tabs){a.selectTab(tab);const ids=a.snapshot();for(const id of ids)covered.add(id);const count=new Map();for(const id of ids)count.set(id,(count.get(id)||0)+1);duplicates.push(...Array.from(count).filter(([,n])=>n>1).map(([id,n])=>({track:t,tab,id,n})));}}
 a.selectTrack(1);a.selectTab('Tone');
 return {total:sources.length,covered:sources.filter(x=>covered.has(x.id)).length,missing:sources.filter(x=>!covered.has(x.id)),duplicates,scroll:root.scrollHeight>root.clientHeight,overflow:root.scrollWidth>root.clientWidth+2};
 });
 await page.screenshot({path:'workstation-'+name+'.png'});
 const demo=page.locator('#m420 button[data-param="demo"]').first();
 await demo.click(); await page.waitForTimeout(1200);
 const play=page.locator('#m420 button[data-param="play"]').first();
 await play.click({timeout:8000}); await page.waitForTimeout(700);
 const audio=await page.evaluate(()=>({state:typeof ac==='undefined'?null:ac?.state,playing:typeof timer==='undefined'?null:!!timer}));
 await page.locator('#m420 button[data-param="stop"]').first().click();
 reports.push({name,report,audio,errors});
 console.log(name,JSON.stringify({report,audio,errors}));
 }catch(e){reports.push({name,error:String(e)});console.error(name,e)}finally{await browser.close()}
 }
 fs.writeFileSync('workstation-audit.json',JSON.stringify(reports,null,2));
 assert(reports.every(x=>!x.error&&!x.errors.length&&!x.report.overflow&&x.report.scroll&&x.audio.state==='running'&&x.audio.playing&&x.report.missing.length===0&&x.report.duplicates.length===0),'Workstation release gates not met; consult audit report');
})().catch(e=>{console.error(e);process.exitCode=1});
