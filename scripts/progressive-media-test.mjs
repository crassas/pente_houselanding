import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const script=fs.readFileSync("public/scripts/progressive-media.js","utf8");
for(const page of ["index.html","en/index.html"]){
  const html=fs.readFileSync(page,"utf8");
  const images=[...html.matchAll(/<img\b[^>]*>/gi)].map(m=>m[0]);
  assert.match(images.find(tag=>tag.includes('class="hero-photo"')), /fetchpriority="high"/);
  assert.ok(images.filter(tag=>!tag.includes('class="hero-photo"')).every(tag=>tag.includes('loading="lazy"')));
  const videos=[...html.matchAll(/<video\b[^>]*>[\s\S]*?<\/video>/gi)].map(m=>m[0]);
  assert.equal(videos.filter(tag=>tag.includes("data-progressive-preview")).length,1);
  assert.equal((html.match(/class="gallery-card"/g)||[]).length,6);
  assert.ok(!html.includes('class="video-teaser"'));
  assert.ok(videos.every(tag=>!/<source\s+src=/.test(tag)&&!/<video\b[^>]*\bautoplay\b/.test(tag)));
  assert.ok(videos.every(tag=>tag.includes('preload="none"')));
  assert.ok(html.indexOf('/scripts/progressive-media.js')<html.indexOf('/scripts/pentehouse.js'));
}

function harness({reduced=false,saveData=false}={}){
  const callbacks=[],observers=[],events={};
  const source={dataset:{src:"/video.mp4"}};
  const video={dataset:{},paused:true,loads:0,plays:0,
    querySelectorAll:()=>[source], load(){this.loads++},
    play(){this.paused=false;this.plays++;return Promise.resolve()},pause(){this.paused=true}};
  let locked=true,modal=false;
  const motion={matches:reduced,addEventListener(){}};
  const document={hidden:false,documentElement:{classList:{contains:()=>locked}},
    querySelectorAll:s=>s==="video[data-progressive-preview]"?[video]:[],
    querySelector:()=>modal?{}:null,addEventListener:(name,fn)=>{events[name]=fn}};
  class IO {constructor(cb,options){this.cb=cb;this.options=options;observers.push(this)}observe(){}disconnect(){}unobserve(){}}
  class MO {constructor(fn){callbacks.push(fn)}observe(){}}
  const window={matchMedia:()=>motion,IntersectionObserver:IO,MutationObserver:MO,innerHeight:800};
  vm.runInNewContext(script,{window,document,navigator:{connection:{saveData}},IntersectionObserver:IO,MutationObserver:MO});
  const update=(observer,yes)=>observer.cb([{target:video,isIntersecting:yes,intersectionRatio:yes?1:0}]);
  return {video,source,document,api:window.PentehouseProgressive,
    near:yes=>update(observers[0],yes),visible:yes=>update(observers[1],yes),
    unlock(){locked=false;callbacks.forEach(fn=>fn())},
    modal(value){modal=value;callbacks.forEach(fn=>fn())}};
}
const h=harness();
h.near(true);assert.equal(h.video.loads,0);
h.unlock();assert.equal(h.video.loads,1);assert.equal(h.source.src,"/video.mp4");assert.ok(h.video.paused);
h.visible(true);assert.equal(h.video.plays,1);assert.ok(!h.video.paused);
h.visible(false);assert.ok(h.video.paused);
h.visible(true);h.modal(true);assert.ok(h.video.paused);
h.modal(false);assert.ok(!h.video.paused);
h.document.hidden=true;h.api.refresh();assert.ok(h.video.paused);
assert.equal(h.video.loads,1,"Sources must not be reloaded");
for(const opts of [{reduced:true},{saveData:true}]){
  const x=harness(opts);x.unlock();x.near(true);x.visible(true);
  assert.equal(x.video.loads,0);assert.equal(x.video.plays,0);
  x.api.hydrate(x.video);assert.equal(x.video.loads,1,"Explicit activation must still work");
}
console.log("Progressive media checks passed (PT/EN, visibility, modal, data saver and reduced motion).");
