const {chromium}=require('C:/Users/chenz/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const {pathToFileURL}=require("url");
(async()=>{
let b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling']});
try{
let p=await b.newPage({viewport:{width:1440,height:810}});
p.on('pageerror',e=>console.log('error',e));p.on('console',m=>console.log(m.type(),m.text().slice(0,1200)));
await p.goto(pathToFileURL(require('path').resolve('index.html')).href);
await p.waitForTimeout(700);
let snap=async(name,code='')=>{if(code)await p.evaluate(code);await p.waitForTimeout(230);await p.screenshot({path:'checks/'+name+'.jpg',quality:92})};
await snap('idle','action="";clock=1;');
if(process.argv.includes('full')){
await snap('lift','action="intro";age=.84;');
await snap('look','inspect=true;focus=1;action=""');
await snap('play','inspect=false;focus=0;begin()');
}
}finally{await b.close()}
})();
