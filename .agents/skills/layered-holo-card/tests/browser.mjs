// Optional real browser acceptance. Usage: node tests/browser.mjs URL NEW_OUT
import {chromium} from '@playwright/test';
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';

const [url,outArg]=process.argv.slice(2);
if(!url||!outArg)throw new Error('Usage: node tests/browser.mjs PREVIEW_URL NEW_ARTIFACT_DIRECTORY');
const out=path.resolve(outArg);await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.LHC_BROWSER_CHANNEL?{channel:process.env.LHC_BROWSER_CHANNEL}:{})});
const results=[];
try{
 const page=await browser.newPage({viewport:{width:1100,height:900},acceptDownloads:true});
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto(url);
 await page.locator('#export').waitFor({state:'visible'});
 await page.waitForFunction(()=>!document.querySelector('#export').disabled);
 assert.equal(await page.locator('.lhc-cutout').count()>0,true);results.push('real layers loaded');
 await page.locator('#tilt').uncheck();
 const box=await page.locator('.lhc').boundingBox();
 await page.mouse.move(box.x+box.width*.85,box.y+box.height*.25);
 await page.waitForFunction(()=>getComputedStyle(document.querySelector('.lhc-cutout')).transform!=='none');
 // Sampling after smoothing convergence is intentional, not a network retry.
 await page.waitForTimeout(450);
 const state=await page.evaluate(()=>({card:getComputedStyle(document.querySelector('.lhc-plane')).transform,
   layer:getComputedStyle(document.querySelector('.lhc-cutout')).transform,
   shadow:getComputedStyle(document.querySelector('.lhc-shadow')).transform}));
 assert.equal(state.card,'none');assert.notEqual(state.layer,'matrix(1, 0, 0, 1, 0, 0)');results.push('independent parallax with card fixed');
 await page.screenshot({path:path.join(out,'preview.png'),fullPage:true});
 for(const material of ['subtle','rainbow','pearl','cosmic','metal']){
  await page.locator('#material').selectOption(material);
  await page.waitForTimeout(60);
  const downloaded=page.waitForEvent('download');await page.locator('#export').click();
  const download=await downloaded;const file=path.join(out,material+'.png');await download.saveAs(file);
  const png=await fs.readFile(file);assert.equal(png.toString('ascii',1,4),'PNG');
  const size=await page.evaluate(()=>[document.querySelector('.lhc-cutout').naturalWidth,document.querySelector('.lhc-cutout').naturalHeight]);
  assert.equal(png.readUInt32BE(16),size[0]);assert.equal(png.readUInt32BE(20),size[1]);
 }results.push('five material PNGs retain source dimensions');
 await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(100);
 const reduced=await page.locator('.lhc-cutout').evaluateAll(elements=>elements.map(el=>{const m=new DOMMatrix(getComputedStyle(el).transform);return [m.m41,m.m42,m.m43];}));
 assert.ok(reduced.every(values=>values.every(value=>value===0)));results.push('reduced motion');
 const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 await mobile.goto(url);await mobile.waitForFunction(()=>!document.querySelector('#export').disabled);
 const m=await mobile.locator('.lhc').boundingBox();
 const cdp=await mobile.context().newCDPSession(mobile);
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:m.x+m.width*.4,y:m.y+m.height*.4}]});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:m.x+m.width*.8,y:m.y+m.height*.3}]});
 await mobile.waitForTimeout(200);
 await mobile.screenshot({path:path.join(out,'touch.png'),fullPage:true});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});results.push('mobile touch');
 const broken=await browser.newPage();await broken.route('**/subject.png',route=>route.abort());await broken.goto(url);
 await broken.getByRole('alert').waitFor();assert.equal(await broken.locator('.lhc').count(),0);results.push('missing foreground blocks preview');
 const noGpu=await browser.newPage();
 await noGpu.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(kind,...args){return kind==='webgl2'?null:original.call(this,kind,...args);};});
 await noGpu.goto(url);await noGpu.getByRole('alert').waitFor();assert.equal(await noGpu.locator('.lhc').count(),0);results.push('WebGL2 absence is explicit failure');
 const still=await browser.newPage();
 await still.route('**/presentation.json',async route=>{const response=await route.fetch();const config=await response.json();await route.fulfill({response,json:{...config,motion:false}});});
 await still.goto(url);await still.waitForFunction(()=>!document.querySelector('#export').disabled);
 await still.waitForTimeout(100);
 const readStill=()=>still.evaluate(()=>({pixels:document.querySelector('.lhc-surface').toDataURL(),layers:[...document.querySelectorAll('.lhc-cutout')].map(el=>getComputedStyle(el).transform)}));
 const before=await readStill();const sb=await still.locator('.lhc').boundingBox();
 await still.mouse.move(sb.x+sb.width*.9,sb.y+sb.height*.1);await still.waitForTimeout(450);
 assert.deepEqual(await readStill(),before);results.push('motion false freezes foreground and material');
 assert.deepEqual(errors,[]);results.push('no page errors');
 await fs.writeFile(path.join(out,'browser-report.json'),JSON.stringify({passed:results.length,failed:0,checks:results,state},null,2));
 console.log(JSON.stringify({passed:results.length,failed:0,checks:results}));
}finally{await browser.close();}
