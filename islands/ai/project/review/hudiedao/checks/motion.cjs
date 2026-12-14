const {chromium}=require('C:/Users/chenz/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
(async()=>{
let b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
try{
let p=await b.newPage({viewport:{width:960,height:540}});
await p.addInitScript(()=>{window.requestAnimationFrame=fn=>0});
p.on('pageerror',e=>console.log(e.message));
await p.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href);
await p.waitForTimeout(330);
let sheet=await p.evaluate(()=>{
 let sheet=document.createElement('canvas');sheet.width=1680;sheet.height=4*315;
 let draw=sheet.getContext('2d');
 let i=0;
 for(let [a,t] of [['show',.6],['show',1.08],['show',1.35],['show',2.35],['show',3.39],['show',4.04],['show',4.82],['swipe',.28],['swipe',.38],['spin',.4],['spin',.64],['back',.38]]){
  action=a;age=t;clock=t;historyB.length=historyW.length=sparks.length=0;
  for(let j=6;j>=0;j--){
    age=t-j*.025-.025;frame(last+25)
  }
  for(let el of [canvas,fx])draw.drawImage(el,(i%3)*560,Math.floor(i/3)*315,560,315);
  i++;
 }
 return sheet.toDataURL('image/jpeg',.91)
});
require('fs').writeFileSync('checks/motion.jpg',Buffer.from(sheet.split(',')[1],'base64'));
}finally{await b.close()}
})();
