const {chromium}=require('C:/Users/chenz/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
(async()=>{
let b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
try{
let p=await b.newPage();
await p.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href);
let snap=async(name,w,h,s)=>{await p.setViewportSize({width:w,height:h});await p.evaluate(s);await p.waitForTimeout(400);await p.screenshot({path:'checks/'+name+'.jpg',quality:93})};
await snap('right',1280,720,'action="";keys.add("KeyS");keys.add("KeyD");mouse.x=eye.u=1;mouse.y=eye.v=1;eye.y=-510;eye.x=352;');
await snap('small',412,852,'keys.clear();mouse.x=mouse.y=0;');
await snap('wide',1366,578,'activate("spin");age=.19');
await snap('vert',1080,800,'inspect=true;focus=1;rotY=92');
}finally{await b.close()}
})();
