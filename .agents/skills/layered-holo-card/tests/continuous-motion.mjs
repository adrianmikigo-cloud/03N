// Real runtime regression with a deterministic RAF clock, then real pointer paths.
import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const [url,out,baseline]=process.argv.slice(2);
if(!url||!out)throw new Error('Usage: node tests/continuous-motion.mjs URL NEW_OUT [baseline-card.js]');
await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,channel:process.env.LHC_BROWSER_CHANNEL||'msedge'});
try{
 const p=await browser.newPage();
 if(baseline)await p.route('**/card.js',async route=>route.fulfill({contentType:'text/javascript',body:await fs.readFile(baseline,'utf8')}));
 await p.addInitScript(()=>{
  window.clock=0;window.queue=new Map();window.serial=0;
  performance.now=()=>clock;
  requestAnimationFrame=fn=>{const id=++serial;queue.set(id,fn);return id;};cancelAnimationFrame=id=>queue.delete(id);
  window.tick=t=>{clock=t;const callbacks=[...queue.values()];queue.clear();callbacks.forEach(fn=>fn(t));};
 });
 await p.goto(url);await p.waitForFunction(()=>!document.querySelector('#export').disabled,null,{polling:100});
 const tracking=await p.evaluate(async()=>{
  const c=await(await fetch('../presentation.json')).json();
  document.querySelector('#tilt').click();tick(0);
  const card=document.querySelector('.lhc'),box=card.getBoundingClientRect();const samples=[];
  for(let i=1;i<=60;i++){
   clock=i*1000/60-.2;
   card.dispatchEvent(new PointerEvent('pointermove',{clientX:box.left+box.width*.85,clientY:box.top+box.height*.5}));
   tick(i*1000/60);
   if([6,30,60].includes(i))samples.push(new DOMMatrix(getComputedStyle(document.querySelector('.lhc-cutout')).transform).m41);
  }
  return {samples,expected:box.width*.0145*.7*c.depth};
 });
 assert.ok(tracking.samples[1]/tracking.expected>.98,'continuous input must not restart interpolation');
 assert.ok(tracking.samples[2]/tracking.expected>.995,'subject must catch up');
 await p.close();
 const page=await browser.newPage({viewport:{width:1100,height:950}});
 await page.goto(url);await page.waitForFunction(()=>!document.querySelector('#export').disabled);
 await page.getByText('Inspect actual layers',{exact:true}).click();await page.locator('#foil').uncheck();
 await page.locator('#inspection').selectOption('internal');
 const box=await page.locator('.lhc').boundingBox();
 const modes=['slow-horizontal','vertical','fast-horizontal','circle'];const paths=[];
 for(const mode of modes){
  const samples=[];
  for(let i=0;i<36;i++){
   const a=i/35*Math.PI*2;
   const x=mode==='vertical'?0:mode==='fast-horizontal'?(i%2?.8:-.8):.8*Math.cos(a);
   const y=mode==='vertical'?.8*Math.sin(a):mode==='circle'?.8*Math.sin(a):0;
   await page.mouse.move(box.x+box.width*(x+1)/2,box.y+box.height*(y+1)/2);
   await page.waitForTimeout(mode==='fast-horizontal'?16:32);
   samples.push(await page.locator('[data-layer="subject"]').evaluate(el=>{const m=new DOMMatrix(getComputedStyle(el).transform);return [m.m41,m.m42,m.m43];}));
  }
  assert.ok(samples.flat().every(Number.isFinite));
  const axis=mode==='vertical'?1:0;assert.ok(Math.max(...samples.map(s=>s[axis]))-Math.min(...samples.map(s=>s[axis]))>1);
  paths.push({mode,samples});
 }
 assert.equal(await page.locator('.lhc-plane').evaluate(el=>getComputedStyle(el).transform),'none');
 await page.screenshot({path:out+'/internal-no-foil.png',fullPage:true});
 await page.mouse.move(box.x+box.width*.9,box.y+box.height*.5);await page.waitForTimeout(700);
 const before=await page.locator('[data-layer="subject"]').evaluate(el=>el.style.transform);await page.waitForTimeout(300);
 assert.equal(await page.locator('[data-layer="subject"]').evaluate(el=>el.style.transform),before);
 await page.locator('#inspection').selectOption('tilt');
 await page.mouse.move(box.x+box.width*.85,box.y+box.height*.3);await page.waitForTimeout(700);
 assert.ok(await page.locator('[data-layer="subject"]').evaluate(el=>{const m=new DOMMatrix(getComputedStyle(el).transform);return m.m41===0&&m.m42===0&&m.m43===0;}));
 assert.notEqual(await page.locator('.lhc-plane').evaluate(el=>el.style.transform),'none');
 await page.screenshot({path:out+'/tilt-only.png',fullPage:true});
 for(const mode of ['background','subject']){await page.locator('#inspection').selectOption(mode);await page.waitForTimeout(100);await page.screenshot({path:out+'/'+mode+'.png',fullPage:true});}
 await fs.writeFile(out+'/report.json',JSON.stringify({passed:9,failed:0,tracking,paths},null,2));
 console.log(JSON.stringify({passed:9,failed:0,tracking}));
}finally{await browser.close();}
