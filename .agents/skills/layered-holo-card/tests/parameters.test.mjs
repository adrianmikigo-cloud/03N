import test from 'node:test';
import assert from 'node:assert/strict';
import {resolveParameters,controls,presets} from '../assets/runtime/parameters.js';
import {sceneState} from '../assets/runtime/motion.js';
const config={depth:1,frame:false,motion:true,size:[1000,1000],layers:[{id:'subject',role:'main',receiver:'background'},{id:'foreground-accent',role:'accent',receiver:'subject'}]};
test('omitted and explicit defaults produce identical motion',()=>{
 for(let i=0;i<30;i++){
  const p={x:Math.sin(i),y:Math.cos(i)};
  assert.deepEqual(sceneState(config,p),sceneState({...config,parameters:resolveParameters()},p));
 }
 assert.equal(resolveParameters().frameStrength,0);
 assert.equal(resolveParameters({},'default',true).frameStrength,1);
});
test('lift, parallax and tilt are independent',()=>{
 const p={x:.8,y:.4},base=sceneState(config,p);
 const lift=sceneState({...config,parameters:{depthStrength:0}},p);
 assert.equal(lift.layers.subject.x,base.layers.subject.x);assert.equal(lift.layers.subject.z,0);
 const xy=sceneState({...config,parameters:{parallaxStrength:0}},p);
 assert.equal(xy.layers.subject.x,0);assert.equal(xy.layers.subject.z,base.layers.subject.z);
 const tilt=sceneState({...config,parameters:{tiltStrength:0}},p);
 assert.equal(Math.abs(tilt.tiltX),0);assert.deepEqual(tilt.layers,base.layers);
});
test('all ranges and preset overrides validated without coercion',()=>{
 for(const [key,spec] of Object.entries(controls)){
  for(const value of [-1,spec.max+.01,NaN,Infinity,'1',true])assert.throws(()=>resolveParameters({[key]:value}));
  assert.equal(resolveParameters({[key]:0})[key],0);
 }
 assert.throws(()=>resolveParameters({typo:1}));assert.throws(()=>resolveParameters({},'unknown'));
 for(const name of Object.keys(presets))resolveParameters({},name);
 assert.equal(resolveParameters({rainbowStrength:0},'shimmer').rainbowStrength,0);
});
test('accent control leaves main unchanged and shadow remains subtle',()=>{
 const p={x:.8,y:.4},base=sceneState(config,p);
 const changed=sceneState({...config,parameters:{foregroundAccentStrength:1.15}},p);
 assert.deepEqual(base.layers.subject,changed.layers.subject);
 assert.ok(changed.layers['foreground-accent'].z>base.layers['foreground-accent'].z);
 const max=Object.fromEntries(Object.entries(controls).map(([k,v])=>[k,v.max]));
 for(let i=0;i<30;i++)for(const s of Object.values(sceneState({...config,parameters:max},{x:Math.sin(i),y:Math.cos(i)}).layers))if(s.shadow)assert.ok(s.shadow.opacity<=.075);
});
test('maximum parallax cannot bypass occluder coverage or authorize lift',()=>{
 const c={...config,parameters:{parallaxStrength:1.25,depthStrength:1.25},layers:[config.layers[0],{id:'foreground-occluder',role:'foreground_occluder',receiver:'subject',occlusion:{desiredParallax:1.2,safeMotionRange:{x:1,y:0}}}]};
 for(let i=0;i<60;i++){
  const s=sceneState(c,{x:Math.sin(i),y:Math.cos(i)}).layers;
  assert.ok(Math.abs(s['foreground-occluder'].x-s.subject.x)<=.1000000001);
  assert.equal(s['foreground-occluder'].y,s.subject.y);assert.equal(s['foreground-occluder'].z,s.subject.z);
 }
});
