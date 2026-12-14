const {chromium}=require('C:/Users/chenz/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const {pathToFileURL}=require('url'),assert=require('node:assert/strict');
(async()=>{
let b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
try{
let p=await b.newPage({viewport:{width:1280,height:720}}),errs=[];
p.on('pageerror',e=>errs.push(e.message));
await p.goto(pathToFileURL(require('path').resolve('index.html')).href);
const read=s=>p.evaluate(s),wait=ms=>p.waitForTimeout(ms),press=s=>p.keyboard.press(s);
await read('action=""');
await p.keyboard.down('w');await wait(600);await p.keyboard.up('w');await wait(460);
let z=await read('walk.z');await wait(320);
assert(z>245 && Math.abs(z-await read('walk.z'))<4);
await p.keyboard.down('Shift');await p.keyboard.down('a');await wait(270);
assert(await read('walk.vx<-1560'));
await p.keyboard.up('Shift');await p.keyboard.up('a');
await press('Space');await wait(265);assert(await read('walk.lift>160'));await wait(1080);
await p.keyboard.down('c');await wait(350);assert(await read('walk.crouch>.7'));await p.keyboard.up('c');
await press('z');await wait(1400);assert(await read('Math.hypot(walk.x,walk.z)<25'));
await read('walk.reset=false;walk.x=-1800;walk.z=4200;mouse.x=-1');await wait(750);
await p.screenshot({path:'checks/right.jpg',quality:94});
await press('q');await read('walk.x=1900;walk.z=3940;mouse.x=1');await wait(1600);
assert(await read('walk.dusk>.95'));
await p.screenshot({path:'checks/wide.jpg',quality:94});
console.log(errs);assert.equal(errs.length,0);console.log('Movement checks passed');
}finally{await b.close()}
})();
