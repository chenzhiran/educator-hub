const {chromium}=require('C:/Users/chenz/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
(async()=>{
let b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
try{
let p=await b.newPage({viewport:{width:800,height:450}});
await p.addInitScript(()=>{window.requestAnimationFrame=fn=>0});
await p.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href);
await p.waitForTimeout(320);
for(let [width,height] of [[800,450],[800,350],[600,480],[390,800]]){
await p.setViewportSize({width,height});
console.log(width,height,await p.evaluate(()=>{
size();const gl=renderer.getContext(),a=new Uint8Array(4),errors=[];
for(let x of [-1,1])for(let y of [-1,1])for(let z of [-420,0,1450,4200]){
 Object.assign(walk,{x:x*Math.min(1920,1050+z*.59),z,crouch:y<0?1:0,lift:y>0?450:0});
 eye.v=y;eye.u=x;world(0);
 for(let i of [0,canvas.width-1])for(let j of [0,canvas.height-1]){
 gl.readPixels(i,j,1,1,gl.RGBA,gl.UNSIGNED_BYTE,a);
 if(a[0]+a[1]+a[2]<10)errors.push([x,y,z,i,j])
 }
}
return errors
}))
}
console.log(await p.evaluate(()=>{
begin();let iterations=0;
while(!paused&&iterations<1300){
 challenge(.1);clock+=.1;iterations++;if(iterations%11===0&&bugs.length)collect(bugs[0].x,bugs[0].y)
}
return {iterations,mode,hits,count,score,best,ttl}
}));
}finally{await b.close()}
})();
