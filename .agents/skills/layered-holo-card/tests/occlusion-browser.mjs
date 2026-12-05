// Real assembled assets, not a mock renderer. Run against a served output root.
import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const [url,out]=process.argv.slice(2);
if(!url||!out)throw new Error('Usage: node tests/occlusion-browser.mjs URL NEW_OUT');
await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,channel:process.env.LHC_BROWSER_CHANNEL||'msedge'});
try {
 const page=await browser.newPage({viewport:{width:1100,height:1050}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url);await page.waitForFunction(()=>!document.querySelector('#export').disabled);
 const config=await page.evaluate(async()=>await(await fetch('../presentation.json')).json());
 const front=config.layers.find(l=>l.role==='foreground_occluder');assert.ok(front);
 await page.getByText('Inspect actual layers',{exact:true}).click();await page.locator('#inspection').selectOption('internal');
 const box=await page.locator('.lhc').boundingBox(),samples=[];
 for(const [x,y] of [[-.8,0],[.8,0],[0,-.8],[0,.8],[.8,.8],[-.8,-.8],[0,0]]){
  await page.mouse.move(box.x+box.width*(x+1)/2,box.y+box.height*(y+1)/2);await page.waitForTimeout(600);
  const s=await page.locator('.lhc-cutout').evaluateAll(els=>Object.fromEntries(els.map(el=>{const m=new DOMMatrix(getComputedStyle(el).transform);return [el.dataset.layer,[m.m41,m.m42,m.m43]];})));
  const p=s.subject,f=s[front.id],r=front.occlusion.safeMotionRange;
  assert.ok(Math.abs(f[0]-p[0])<=r.x/config.size[0]*box.width+.001);
  assert.ok(Math.abs(f[1]-p[1])<=r.y/config.size[1]*box.height+.001);
  assert.equal(f[2],p[2]);samples.push(s);
 }
 assert.ok(Math.abs(samples[1].subject[0]-samples[0].subject[0])>5);
 await page.screenshot({path:out+'/internal.png',fullPage:true});
 for(const mode of ['subject','occluder']){
  await page.locator('#inspection').selectOption(mode);await page.waitForTimeout(120);
  const shown=await page.locator('.lhc-cutout').evaluateAll(els=>els.filter(e=>getComputedStyle(e).visibility==='visible').map(e=>e.dataset.layer));
  assert.deepEqual(shown,[mode==='subject'?'subject':front.id]);
  await page.screenshot({path:out+'/'+mode+'.png',fullPage:true});
 }
 await page.locator('#inspection').selectOption('all');
 const download=page.waitForEvent('download');await page.locator('#export').click();await(await download).saveAs(out+'/final.png');
 assert.deepEqual(errors,[]);
 await fs.writeFile(out+'/report.json',JSON.stringify({passed:5,failed:0,bounds:front.occlusion,samples},null,2));
 console.log(JSON.stringify({passed:5,failed:0}));
} finally {await browser.close();}
