const rest=[255,-230,62,62,62,-20,-12,-13,0],key=(t,k=0)=>[t,...rest.map((x,i)=>x+(i===3||i===4?k:0))];
// time, screen offset, three local animation tracks, camera depth, tumble, finger relaxation
const moves={
 intro:[[0,476,-510,42,-138,-318,30,32,-11,1],[.32,292,-102,13,-168,-157,25,-9,24,.85],[.59,274,-102,9,-274,-87,52,5,4,.7],[.82,252,-62,11,-356,23,61,-4,-6,.3],[1.21,240,-72,17,-343,17,51,-4,18,0],[1.65,248,-244,65,-295,65,-28,-15,-16,0],[1.92,...rest]],
 spin:[key(0),[.16,324,-216,20,50,66,46,6,11,.3],[.34,314,-125,0,164,174,5,14,9,.8],[.49,262,-85,6,268,117,-28,14,-13,.96],[.67,248,-92,10,377,-28,40,-13,-11,.6],[.89,240,-74,18,378,18,65,-4,18,.08],[1.22,276,-242,66,426,66,-12,-12,-12,0],key(1.43)],
 swipe:[key(0),[.105,376,-158,33,33,33,95,9,4,0],[.23,98,9,68,68,68,-133,-35,-7,0],[.37,-269,-115,88,88,88,25,-19,28,0],[.49,-207,-236,74,74,74,70,-29,25,0],[.73,269,-241,63,63,63,-23,-9,-17,0],key(.92)],
 back:[key(0),[.13,167,-302,84,84,84,84,-12,22,0],[.26,270,32,74,74,74,22,-39,8,.1],[.4,457,-63,13,13,13,32,0,19,.5],[.6,359,-190,-4,-143,136,0,16,25,.85],[.78,244,-131,15,-312,47,0,9,0,.25],[1,260,-233,63,-297,63,-16,-12,-9,0],key(1.1)],
 show:[key(0),[.38,-85,-96,21,21,21,56,1,26,.4],[.65,-98,-1,4,4,55,90,8,-2,.85],
 [.93,-31,36,-22,-46,176,41,-10,9,1],[1.23,94,-32,-19,-174,55,-102,34,0,1],
 [1.51,203,24,8,-316,-100,-50,-15,-32,.8],[1.83,266,-104,29,-331,29,98,3,7,0],
 [2.21,341,-219,45,-192,198,-12,21,-10,1],[2.57,211,-122,20,-102,196,-48,9,8,1],
 [2.86,293,-45,-7,23,73,-86,12,21,.7],[3.12,314,-110,-11,174,169,-50,-16,31,.6],
 [3.44,228,-138,17,285,92,52,-20,-12,.85],[3.7,173,-86,18,381,-38,30,0,4,.35],
 [3.96,260,-32,2,485,-145,-43,15,-3,.95],[4.2,295,-135,16,549,-157,-20,-16,-11,.7],
 [4.52,226,-43,14,732,12,56,4,-6,.3],[4.74,195,-56,12,732,12,61,1,22,0],
 [5.2,183,-46,14,734,14,62,2,-26,0],[5.63,255,-247,65,785,65,-20,-15,-10,0],key(5.96,720)]
};
moves.intro.at(-1)[4]-=360;moves.spin.at(-1)[4]+=360;moves.back.at(-1)[4]-=360;moves.show.at(-1)[5]-=720;
let action='',age=0,queued='',alt=false,inspect=false,rotX=0,rotY=0,zoom=1,drag=null;
let fromPose=null,currentPose=rest,passing=0,fromPass=0;
function sample(seq,t){
 let i=0;while(i<seq.length-2&&t>seq[i+1][0])i++;
 let a=seq[max(0,i-1)],b=seq[i],c=seq[i+1],d=seq[min(i+2,seq.length-1)],k=sat((t-b[0])/(c[0]-b[0]));
 return b.slice(1).map((v,j)=>{
   j++;let end=c[j],s=(c[0]-b[0]);
   let u=(end-a[j])*s/(c[0]-a[0]),w=(d[j]-v)*s/(d[0]-b[0]);
   return mix(v,end,smooth(k))+k*(1-k)*((1-k)*u-k*w)
 })
}
function activate(name){
 if(paused||inspect)return;
 if(action&&action!=='intro'&&age<.25){queued=name;return}
 if(name==='swing'){name=alt?'back':'swipe';alt=!alt}
 fromPose=name==='intro'?null:currentPose;fromPass=passing;
 age=0;action=name;queued='';historyB.length=historyW.length=0;swish(name);
}
function pose(dt){
 let prev=age;age+=dt;
 if(action&&age>=moves[action].at(-1)[0]){action='';if(queued)activate(queued)}
 let seq=moves[action],t=clock;
 if(seq){
   const beats={show:[.39,.96,1.8,2.4,3.14,3.72,4.12,4.55,5.48],spin:[.28,.68,.87],intro:[.36,.85,1.4],swipe:[.29],back:[.37,.78]}[action];
   for(let v of beats)if(prev<v&&age>=v){chime(0,age,.042);if(action==='show'||action==='spin'){heat=1;whoosh(.16,.045)}}
 }
 focus=mix(focus,inspect?1:0,1-Math.exp(-dt*10));
 let blend=fromPose&&seq?smooth(age/.14):1;
 currentPose=seq?sample(seq,age):rest;
 if(blend<1)currentPose=currentPose.map((v,i)=>{
   let source=fromPose[i];
   if(i===3||i===4)source-=360*Math.round((source-v)/360);
   return mix(source,v,blend)
 });
 let [x,y,a,b,c,z,rx,ry,loose]=currentPose;
 let flourish=action==='show'?smooth((age-4.12)*3)*smooth((5.9-age)*3):0;
 let f=smooth(focus),step=sin(walk.phase),swing=step*walk.stride;
 let bob=sin(1.96*t)*4+cos(2*walk.phase)*7*walk.stride-13*walk.lift/435-14*walk.impact;
 let handoff=passing=mix(fromPass,action==='show'?smooth((age-.08)*3)*smooth((1.7-age)*2.6):0,blend);
 let baseX=x*S+max(0,(W-1600)*.17)*S+sin(t*1.2)*7-eye.u*21+13*swing;
 let baseY=y*S-345*(1-S)+bob+eye.v*12-13*walk.stride;
 prop.position.set(mix(baseX,0,f),mix(baseY,0,f),mix(z,0,f));
 prop.scale.setScalar(mix(S,min(1.44,W/845)*zoom,f));
 prop.rotation.set(rad*mix(rx+2.1*cos(t*1.32)+eye.v*6,rotX,f),rad*mix(ry+6*sin(t*1.61)-eye.u*9,rotY+12*sin(t*1.2),f),rad*mix(a+1.1*sin(t*1.85),W<850?9:57,f),'ZXY');
 blade.rotation.z=(b-a)*rad*(1-f);wing.rotation.z=(c-a)*rad*(1-f);
 prop.updateMatrixWorld(true);
 handPose(loose,handoff,t,f,dt);
 let lower=seq?min(1,loose+.28):0;
 if(action==='swipe'||action==='back')lower=sin(PI*age/seq.at(-1)[0]);
 left.position.set(mix(-W*.285+eye.u*18+sin(t*1.4)*5,-224*S,handoff),mix(-300+bob-145*lower,-154*S-345*(1-S),handoff)-f*560,mix(20,126,handoff));
 left.position.x-=swing*13;left.position.y+=swing*11;
 left.rotation.set(-.24+.05*cos(t*1.53)+.18*handoff,-.08+.05*sin(t*1.7),.055+.03*sin(t*1.3)+handoff*.09+swing*.034);
 left.scale.setScalar(S*(1+.15*handoff));
 heat=max(0,heat-dt*2.2);
 uniforms.uTime.value=t;uniforms.energy.value=max(charge,flourish,palette===1?1:0);
 uniforms.flash.value=max(heat,flourish);uniforms.tint.value.fromArray(colors[palette][0]);
 renderer.render(front,lens);
}
const colors=[[[1,.19,.015],'#ff490b','#ff8735','赤焰'],[[1,.63,.07],'#ffab0d','#ffdf78','鎏金'],[[.06,.68,1],'#108eff','#49eeff','冰蓝']];
const historyB=[],historyW=[],sparks=[];
function burst(x,y,n,col,force=1){
 for(let i=0;i<n;i++){
   let a=rnd(0,2*PI),v=rnd(48,410)*force;
   sparks.push({x,y,vx:cos(a)*v,vy:sin(a)*v,life:rnd(.19,.62),r:rnd(2,6)*force,col})
 }
}
function trail(obj,len,list,dt,weight){
 const [x,y]=screen(obj,0,len),[ox,oy]=screen(obj,0,0);
 let l=list.at(-1),speed=l?Math.hypot(l.x-x,l.y-y)/max(dt,.006):0;
 for(let a of list)a.age+=dt;
 while(list[0]?.age>.155)list.shift();
 list.push({x,y,ox,oy,age:0,s:sat((speed-470)/1650)*weight});
 if(!action||focus>.1){list.length=0;return}
 if(speed>1160)burst(x,y,Math.ceil(dt*90),colors[palette][2],.8);
 for(let i=1;i<list.length;i++){
   let a=list[i-1],b=list[i],k=(1-a.age/.16)*b.s;
   if(k<.015)continue;
   let at=(p,t)=>[mix(p.ox,p.x,t),mix(p.oy,p.y,t)];
   let g=ctx.createLinearGradient(...at(b,.38),b.x,b.y);
   g.addColorStop(0,'transparent');g.addColorStop(.66,colors[palette][1]);g.addColorStop(.96,colors[palette][2]);g.addColorStop(1,'#ffffad');
   ctx.globalAlpha=.71*k;poly(g,at(a,.38),at(b,.38),at(b,1),at(a,1));
   ctx.globalAlpha=.83*k;poly('#fff7aa',at(a,.993),at(b,.983),at(b,1),at(a,1));
 }
 ctx.globalAlpha=1;
}
function effects(dt){
 ctx.globalCompositeOperation='lighter';
 let tip=screen(blade,0,383),base=screen(blade,0,20);
 let flicker=.75+.2*sin(clock*4);
 for(let h of [-1,1]){
   let pts=[[h*32,20],[h*35,75],[h*30,129],[h*30,210],[h*37,246],[h*25,295],[0,383]];
   ctx.beginPath();pts.forEach(([x,y],i)=>ctx[i?'lineTo':'moveTo'](...screen(blade,x,y)));
   for(let w of [38,24,14,7,2]){
     ctx.lineWidth=w*S*(1+focus*.4);ctx.strokeStyle=w<3?'#fff4a2':colors[palette][1];ctx.globalAlpha=(.07+1.04/w)*flicker*(1+.5*heat);ctx.stroke()
   }
 }
 ctx.globalAlpha=1;haze(...tip,50*S,colors[palette][2],.6);haze(...base,72*S,colors[palette][1],.25+.4*heat);
 let gleam=pow(.5+.5*sin(clock*2.4),16);
 if(gleam>.02){
   let u=.24+((clock*.73)%1)*.66;
   let p=screen(blade,u<.65?30:30*(1-u)/.35,383*u);
   ctx.save();ctx.translate(...p);ctx.rotate(-.24);
   haze(0,0,45,colors[palette][2],.43*gleam);
   ctx.globalAlpha=gleam*.92;let r=32*S;
   poly('#fff9d0',[-r,0],[-2,-2],[0,-r*.56],[2,-2],[r,0],[2,2],[0,r*.56],[-2,2]);ctx.restore()
 }
 trail(blade,lengthB,historyB,dt,1);trail(wing,-lengthG,historyW,dt,.6);
 for(let i=sparks.length-1;i>=0;i--){
   let p=sparks[i];p.life-=dt;if(p.life<0){sparks.splice(i,1);continue}
   p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=340*dt;
   ctx.save();ctx.translate(p.x,p.y);ctx.rotate(clock*5+p.vx);ctx.globalAlpha=sat(p.life*4);
   poly(p.col,[-p.r,0],[0,-p.r*.42],[p.r*1.7,0],[0,p.r*.64]);ctx.restore()
 }
 ctx.globalCompositeOperation='source-over';
}
