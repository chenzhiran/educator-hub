const {chromium}=require('C:/Users/chenz/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:1600,height:900}});
 await p.addInitScript(()=>window.requestAnimationFrame=()=>0);
 await p.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href);
 console.log(await p.evaluate(()=>{
 let ret=[];
 for(let k of [0,1,2]){
   clock=3.08;action='';mouse.x=eye.u=[0,1,-1][k];mouse.y=eye.v=-1;frame(last);
   let g=right.children[0].geometry.attributes.position;
   let pts=[],[x,y]=screen(right,7,0,-5);
   for(let j=0;j<g.count;j++){
    let pt=[g.getX(j),g.getY(j),g.getZ(j)];
    let [u,v]=screen(right,...pt);
    let i=Math.round(((u-x)*1.24+198)/8);
    if(!pts[i]||pts[i][0]>v)pts[i]=[v,pt];
   }
   ret.push(pts.map(([v,pt],i)=>[i*8,Math.round((v-y)*1.24+161),...pt.map(Math.round)]).slice(14,37).map(v=>v.join(' ')).join('\n'))
 }
 return ret
 }));
 }finally{await b.close()}
})();
