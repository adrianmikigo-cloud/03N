// Real-browser parameter regression. Baseline is an untouched pre-change runtime.
// Usage: node tests/parameters-browser.mjs PREVIEW_URL BASELINE_RUNTIME NEW_QA_DIR
import {chromium} from '@playwright/test';
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
const [url,baseline,out]=process.argv.slice(2);
if(!url||!baseline||!out)throw new Error('Expected preview URL, baseline runtime, QA directory');
await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,channel:process.env.LHC_BROWSER_CHANNEL||'msedge'});
const checks=[];
try{
 const page=await browser.newPage({viewport:{width:1100,height:1000}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/baseline/*',async route=>{
  const name=new URL(route.request().url()).pathname.split('/').pop();
  if(!['optics.js','motion.js'].includes(name))throw new Error('Unexpected baseline module');
  await route.fulfill({contentType:'text/javascript',body:await fs.readFile(path.join(baseline,name),'utf8')});
 });
 await page.goto(url);await page.waitForFunction(()=>document.querySelector('#export')?.disabled===false);
 const numerical=await page.evaluate(async()=>{
  const {createOptics:oldOptics}=await import('/baseline/optics.js');
  const {createOptics:newOptics}=await import('./optics.js');
  const {sceneState:oldScene}=await import('/baseline/motion.js');
  const {sceneState:newScene}=await import('./motion.js');
  const config=await (await fetch('../presentation.json')).json();
  const image=new Image();image.src='../'+config.background;await image.decode();
  const canvases=[document.createElement('canvas'),document.createElement('canvas')];
  const engines=[oldOptics(canvases[0],image,()=>{}),newOptics(canvases[1],image,()=>{})];
  const pixels=(index,p,material,params,foil=config.foil)=>{
   engines[index].draw(p,foil,material,256,384,params);
   const data=new Uint8Array(256*384*4),gl=canvases[index].getContext('webgl2');
   gl.readPixels(0,0,256,384,gl.RGBA,gl.UNSIGNED_BYTE,data);return data;
  };
  let maxError=0,motionEqual=true;
  for(const p of [{x:0,y:0},{x:.8,y:-.7},{x:-.65,y:.9}]){
   motionEqual&&=JSON.stringify(oldScene(config,p))===JSON.stringify(newScene(config,p));
   for(const m of ['subtle','rainbow','pearl','cosmic','metal']){
    const a=pixels(0,p,m),b=pixels(1,p,m);
    for(let i=0;i<a.length;i++)maxError=Math.max(maxError,Math.abs(a[i]-b[i]));
   }
  }
  const original=pixels(1,{x:.4,y:-.2},'cosmic');
  const changes={};
  for(const key of ['glareStrength','textureStrength']){
   const b=pixels(1,{x:.4,y:-.2},'cosmic',{[key]:0});changes[key]=b.some((v,i)=>v!==original[i]);
  }
  const offA=pixels(0,{x:.4,y:-.2},'rainbow',{},0),offB=pixels(1,{x:.4,y:-.2},'rainbow',{glareStrength:2,textureStrength:2},0);
  const zeroEqual=offA.every((v,i)=>v===offB[i]);
  engines.forEach(e=>e.dispose());return {maxError,motionEqual,changes,zeroEqual};
 });
 assert.equal(numerical.maxError,0);checks.push('default optical pixels equal original for five materials and three poses');
 assert.equal(numerical.motionEqual,true);checks.push('default layer/shadow/tilt states equal original');
 assert.ok(Object.values(numerical.changes).every(Boolean));assert.ok(numerical.zeroEqual);checks.push('glare and texture controls work; zero foil remains exact');
 await page.locator('#tuning summary').click();
 assert.equal(await page.locator('#tuning input[type=range]').count(),10);checks.push('ten intuitive controls');
 const getDefaults=()=>page.locator('#tuning input[type=range]').evaluateAll(items=>Object.fromEntries(items.map(el=>[el.id,el.value])));
 const defaults=await getDefaults();
 await page.locator('#preset').selectOption('shimmer');assert.equal(await page.locator('#rainbowStrength').inputValue(),'1.5');
 await page.locator('#reset-parameters').click();assert.deepEqual(await getDefaults(),defaults);checks.push('preset and reset restore defaults');
 const slide=async(key,value)=>page.locator('#'+key).evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));},String(value));
 await slide('tiltStrength',0);
 await page.locator('.lhc').scrollIntoViewIfNeeded();const box=await page.locator('.lhc').boundingBox();
 await page.mouse.move(box.x+box.width*.8,box.y+box.height*.25);await page.waitForTimeout(500);
 const read=()=>page.evaluate(()=>{
  const m=new DOMMatrix(getComputedStyle(document.querySelector('.lhc-cutout')).transform),t=new DOMMatrix(getComputedStyle(document.querySelector('.lhc-plane')).transform);
  return {x:m.m41,y:m.m42,z:m.m43,tiltIdentity:t.isIdentity};
 });
 const internal=await read();assert.ok(internal.tiltIdentity&&Math.abs(internal.x)>1&&internal.z>0);checks.push('zero tilt preserves internal depth');
 await slide('parallaxStrength',0);await page.waitForTimeout(100);const lift=await read();assert.equal(lift.x,0);assert.ok(Math.abs(lift.z-internal.z)<.001);checks.push('parallax independent from lift');
 await slide('frameStrength',1);await page.waitForTimeout(100);assert.ok(await page.locator('.lhc').evaluate(el=>el.classList.contains('lhc-frame')));checks.push('frame is adjustable without recomposition');
 await page.locator('#reset-parameters').click();await page.waitForTimeout(350);
 await page.screenshot({path:path.join(out,'parameters.png'),fullPage:true});
 await page.locator('#tuning input[type=range]').evaluateAll(items=>items.forEach(el=>{el.value=el.max;el.dispatchEvent(new Event('input',{bubbles:true}));}));
 await fs.mkdir(path.join(out,'maximum-exports'),{recursive:true});
 for(const material of ['subtle','rainbow','pearl','cosmic','metal']){
  await page.locator('#material').selectOption(material);
  const pending=page.waitForEvent('download');await page.locator('#export').click();
  const download=await pending;await download.saveAs(path.join(out,'maximum-exports',material+'.png'));
 }
 checks.push('all maximum parameters export through the same renderer');
 await page.locator('#reset-parameters').click();assert.deepEqual(await getDefaults(),defaults);
 assert.deepEqual(errors,[]);checks.push('no runtime errors');
 await fs.writeFile(path.join(out,'parameters-report.json'),JSON.stringify({passed:checks.length,failed:0,numerical,checks},null,2));
 console.log(JSON.stringify({passed:checks.length,failed:0,numerical}));
}finally{await browser.close();}
