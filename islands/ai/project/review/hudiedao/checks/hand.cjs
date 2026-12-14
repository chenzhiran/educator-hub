const {chromium}=require('C:/Users/chenz/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const {pathToFileURL}=require('url'), fs=require('fs'), path=require('path');
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
 try{
   const tab=await b.newPage({viewport:{width:1600,height:900}});
   await tab.addInitScript(()=>{window.requestAnimationFrame=()=>0});
   tab.on('pageerror',e=>console.log(e.message));tab.on('console',m=>{if(m.type()==='error')console.log(m.text())});
   await tab.goto(pathToFileURL(path.resolve('index.html')).href);
   await tab.waitForTimeout(220);
   const data=await tab.evaluate(()=>{
     const board=document.createElement('canvas');board.width=1584;board.height=4*312;
     const draw=board.getContext('2d');
     const samples=[['',1],['',3.08],['',6.6],['intro',.46],['intro',.91],['spin',.48],['spin',.66],['spin',.93],['show',1.8],['show',3.35],['show',4.85],['show',5.3],['swipe',.24],['swipe',.36],['back',.38],['back',.73]];
     let i=0;
     for(const [a,t] of samples){
       action=a;fromPose=null;age=t;clock=t;historyB.length=historyW.length=sparks.length=0;
       frame(last);
       let [x,y]=screen(right,7,0,-5);
       const w=396,h=312,dx=i%4*w,dy=Math.floor(i/4)*h;
       draw.save();draw.beginPath();draw.rect(dx,dy,w,h);draw.clip();
       draw.drawImage(canvas,dx+198-x*1.24,dy+161-y*1.24,W*1.24,H*1.24);
       draw.fillStyle='rgba(0,0,0,.75)';draw.fillRect(dx,dy,105,21);draw.fillStyle='#fff';draw.font='13px Arial';draw.fillText((a||'idle')+' '+t,dx+8,dy+15);draw.restore();i++;
     }
     return board.toDataURL('image/jpeg',.96)
   });
   fs.writeFileSync('checks/hand.jpg',Buffer.from(data.split(',')[1],'base64'));
 }finally{await b.close()}
})();
