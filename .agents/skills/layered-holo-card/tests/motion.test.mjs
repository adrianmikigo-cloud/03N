import test from 'node:test';
import assert from 'node:assert/strict';
import {sceneState,approach} from '../assets/runtime/motion.js';
import {validateConfig} from '../assets/runtime/card.js';
const config={version:1,size:[1080,1440],background:'background.png',material:'subtle',foil:.28,depth:1,motion:true,frame:false,layers:[{id:'subject',role:'main',src:'subject.png',receiver:'background'},{id:'foreground-accent',role:'accent',src:'foreground-accent.png',receiver:'subject'}]};
test('accent modestly exceeds main parallax and lift',()=>{
 const s=sceneState(config,{x:1,y:.5}).layers;
 assert.equal(s['foreground-accent'].x/s.subject.x,1.15);
 assert.equal(s['foreground-accent'].z/s.subject.z,1.2);
});
test('background is stable; shadow lags caster and softens with height',()=>{
 const a=sceneState(config,{x:0,y:0}).layers,b=sceneState(config,{x:1,y:0}).layers;
 assert.deepEqual(b.background,{x:0,y:0,z:0});
 assert.ok(b.subject.shadow.x<b.subject.x);
 assert.ok(b.subject.shadow.blur>a.subject.shadow.blur);
 assert.ok(b.subject.shadow.opacity<a.subject.shadow.opacity);
 assert.ok(b.subject.shadow.opacity<=.16);
 assert.equal(b['foreground-accent'].shadow.z,b.subject.z+.02);
});
test('reduced motion and depth zero preserve zero displacement',()=>{
 for(const s of [sceneState(config,{x:1,y:1},true),sceneState({...config,depth:0},{x:1,y:1})]){
  for(const layer of Object.values(s.layers)){assert.equal(layer.x,0);assert.equal(layer.y,0);assert.equal(layer.z,0);}
 }
});
test('smoothing is time based, monotone, no overshoot',()=>{
 const twice=approach(approach(0,1,1/60),1,1/60);
 assert.ok(Math.abs(twice-approach(0,1,1/30))<1e-10);
 assert.ok(approach(0,1,1)<1);
});
test('config rejects cycles, invalid ranges and duplicate layers',()=>{
 validateConfig(config);
 for(const invalid of [{...config,depth:99},{...config,layers:[...config.layers,config.layers[0]]},{...config,layers:[{...config.layers[0],receiver:'foreground-accent'},config.layers[1]]}])assert.throws(()=>validateConfig(invalid));
});
test('fixed source-pixel clip is validated independently of motion',()=>{
 validateConfig({...config,layers:[{...config.layers[0],clip:[100,100,500,700]},config.layers[1]]});
 assert.throws(()=>validateConfig({...config,layers:[{...config.layers[0],clip:[-1,0,500,700]},config.layers[1]]}));
 assert.throws(()=>validateConfig({...config,layers:[{...config.layers[0],clip:[100,100,9999,700]},config.layers[1]]}));
});
test('shadow never gets heavy at maximum user depth',()=>{
 const s=sceneState({...config,depth:1.25},{x:0,y:0}).layers;
 assert.ok(s.subject.shadow.opacity<=.16);assert.ok(s['foreground-accent'].shadow.opacity<=.12);
});
test('motion false freezes internal depth, not only whole-card tilt',()=>{
 const still={...config,motion:false};
 assert.deepEqual(sceneState(still,{x:1,y:-1}),sceneState(still,{x:0,y:0}));
 assert.equal(sceneState(still,{x:1,y:1}).layers.subject.z,0);
});
test('restoring depth does not increase shadow weight',()=>{
 const low=sceneState({...config,depth:.35},{x:.8,y:.3}).layers;
 const restored=sceneState({...config,depth:.9},{x:.8,y:.3}).layers;
 assert.ok(restored.subject.shadow.opacity<=low.subject.shadow.opacity);
 assert.ok(restored['foreground-accent'].shadow.opacity<=low['foreground-accent'].shadow.opacity);
});

const occluded=(bounds={x:0,y:0,lift:0})=>({...config,layers:[config.layers[0],{id:'foreground-occluder',role:'foreground_occluder',receiver:'subject',src:'foreground-occluder.png',occlusion:{desiredParallax:1.15,depth:1.15,receiverSource:'occlusion-receiver-source.png',occlusionRisk:'identity-sensitive',fill:'none',safeMotionRange:{...bounds,units:'source-px',proof:'opaque-coverage-chebyshev'},finalParallax:{x:0,y:0,lift:0}}}]});
test('occluder safety does not weaken main motion or add a fake shadow',()=>{
 const c=occluded();validateConfig(c);
 for(let i=0;i<120;i++){
  const pointer={x:Math.sin(i/8),y:Math.cos(i/8)};
  const a=sceneState(c,pointer).layers,b=sceneState(config,pointer).layers;
  assert.deepEqual(a.subject,b.subject);
  for(const axis of ['x','y','z'])assert.equal(a['foreground-occluder'][axis],a.subject[axis]);
  assert.equal(a['foreground-occluder'].shadow.opacity,0);
 }
});
test('occluder clamps each relative axis, not absolute parent position',()=>{
 const c=occluded({x:1,y:2,lift:0}),s=sceneState(c,{x:1,y:-1}).layers;
 assert.ok(Math.abs(s['foreground-occluder'].x-s.subject.x-100/1080)<1e-10);
 assert.ok(Math.abs(s['foreground-occluder'].y-s.subject.y+200/1440)<1e-10);
 assert.equal(s['foreground-occluder'].z,s.subject.z);
 assert.throws(()=>validateConfig(c)); // Recorded final motion must match evidence.
});
