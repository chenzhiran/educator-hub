const {chromium}=require('C:/Users/chenz/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const {pathToFileURL}=require('url'), assert=require('node:assert/strict');
(async()=>{
let b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
try{
let p=await b.newPage({viewport:{width:1280,height:720}}),errors=[];
p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
await p.goto(pathToFileURL(require('path').resolve('index.html')).href);
const read=s=>p.evaluate(s),press=s=>p.keyboard.press(s);
await p.waitForTimeout(1100);
console.log('intro',await read('[action,age,renderer.info.render.calls,renderer.info.render.triangles]'));
await press('m');assert(await read('sound'));
await press('f');await p.waitForTimeout(290);
console.log('show',await read('[action,age]'));
await press('e');await p.waitForTimeout(440);assert(await read('inspect'));
await p.mouse.move(320,230);await p.mouse.down();await p.mouse.move(530,380,{steps:5});await p.mouse.up();
await p.mouse.wheel(0,-90);await press('r');await p.waitForTimeout(120);
assert(await read('rotY>45&&zoom>1&&palette===1'));
await press('e');await press('h');assert(await read('document.body.classList.contains("hide")'));await press('h');
await press('p');await p.waitForTimeout(180);assert(await read('autoplay&&action==="show"'));
await read('playhead=17.96');await p.waitForTimeout(310);assert(await read('playhead<1&&autoplay'));
await p.click('#start');await p.waitForTimeout(740);assert(await read('!autoplay'));
let [x,y]=await read('[bugs[0].x*width/W,bugs[0].y*height/H]');await p.mouse.click(x,y);
console.log('game',await read('[hits,score,chain,ttl]'));assert(await read('score>0'));
await press('Escape');assert(await read('paused'));await p.click('#again');
await read('ttl=80.01');await p.waitForTimeout(310);assert(await read('stage===1'));
await read('ttl=40.01');await p.waitForTimeout(310);assert(await read('stage===2'));
await read('ttl=.02');await p.waitForTimeout(360);assert(await read('paused&&mode==="end"'));
await p.click('#again');assert(await read('score===0 && ttl>117 && !paused'));
await p.click('#pause');await p.click('#leave');assert(await read('!playing&&!paused'));
await p.mouse.click(340,320,{button:'right'});await p.waitForTimeout(210);assert(await read('action==="spin"'));
await press('Escape');await press('Slash');assert(await read('mode==="help"'));await press('Escape');
console.log('errors',errors);assert.equal(errors.length,0);
console.log('passed');
}finally{await b.close()}
})();
