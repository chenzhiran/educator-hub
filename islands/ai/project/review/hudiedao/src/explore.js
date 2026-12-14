// Persistent player coordinates. Forward is the positive distance down the path.
const walk={x:0,z:0,vx:0,vz:0,lift:0,vy:0,crouch:0,phase:0,stride:0,impact:0,night:false,dusk:0,reset:false};
function clamp(a,b,c){return max(b,min(c,a))}
function footfall(power){
 if(!sound)return;
 const t=ac.currentTime,b=ac.createBufferSource(),g=ac.createGain(),filter=ac.createBiquadFilter();
 b.buffer=noise;filter.type='lowpass';filter.frequency.value=rnd(350,520);
 b.connect(filter);filter.connect(g);g.connect(ac.destination);
 g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.23*power,t+.014);g.gain.exponentialRampToValueAtTime(.001,t+.16);
 b.start(t);b.stop(t+.18);tone(rnd(72,95),.036*power,.1)
}
function moveInput(k){
 if(k==='KeyQ'){
   walk.night=!walk.night;toast(walk.night?'月夜庭院':'晴昼庭院',1200);chime(1,walk.night?1:4,.032)
 }
 if(inspect)return;
 if(k==='KeyZ'){
   walk.reset=true;walk.vx=walk.vz=0;mouse.x=mouse.y=0
 }
 if(k==='Space'&&walk.lift===0&&!keys.has('KeyC')){
   walk.vy=2130;walk.reset=false;footfall(.68)
 }
}
function travel(dt){
 const p=walk,input=(k)=>!inspect&&!autoplay&&keys.has(k)?1:0;
 let x=input('KeyD')-input('KeyA'),z=input('KeyW')-input('KeyS');
 let crouch=input('KeyC')&&!p.lift,run=input('ShiftLeft')||input('ShiftRight');
 let speed=(crouch?620:run?2650:1430)/max(1,Math.hypot(x,z));
 let k=1-Math.exp(-dt*(p.lift?6:15));
 p.vx=mix(p.vx,x*speed,k);p.vz=mix(p.vz,z*speed,k);
 p.crouch=mix(p.crouch,+crouch,1-Math.exp(-dt*13));
 p.dusk=mix(p.dusk,p.night?1:0,1-Math.exp(-dt*3));
 p.impact*=Math.exp(-dt*10);
 if(p.vy||p.lift){
   p.lift+=dt*(p.vy-2530*dt);p.vy-=5060*dt;
   if(p.lift<=0){p.lift=p.vy=0;p.impact=1;footfall(1.55)}
 }
 let wasX=p.x,wasZ=p.z;
 if(x||z)p.reset=false;
 if(p.reset){
   let a=Math.exp(-dt*6);p.x*=a;p.z*=a;
   if(Math.hypot(p.x,p.z)<.8){p.x=p.z=0;p.reset=false}
 }else{
   p.z=clamp(p.z+dt*p.vz,-420,4200);
   let bound=min(1920,1050+p.z*.59);
   p.x=clamp(p.x+dt*p.vx,-bound,bound);
 }
 let dist=p.reset||p.lift?0:Math.hypot(wasX-p.x,wasZ-p.z);
 let cycle=Math.floor(p.phase/PI);
 p.phase+=dist*PI/(run?792:crouch?495:624);
 p.stride=mix(p.stride,min(1.5,dist/max(dt,.001)/1440),1-Math.exp(-dt*13));
 if(cycle<Math.floor(p.phase/PI))footfall(crouch?.35:run?1.12:.73);
 eye.x=p.x;eye.y=p.z;
 eye.u=mix(eye.u,mouse.x,1-Math.exp(-dt*6));eye.v=mix(eye.v,mouse.y,1-Math.exp(-dt*6));
 let y=9*sin(clock*1.34)+cos(p.phase*2)*p.stride*20+p.lift-p.crouch*413-39*p.impact;
 cam.position.set(p.x+22*eye.u+sin(p.phase)*p.stride*21,y,-p.z);
 cam.rotation.set(0,0,-p.vx*.000003+sin(p.phase)*p.stride*.004);
 // The side and floor margins are extended past the initial view. Constrain
 // the off-axis projection within their actual screen-space bounds.
 let tx=min(405*ratio,724)/955,ty=tx/ratio;
 let near=max(450,3010-p.z);
 let fullX=min(.864,(.864*3010+1200-abs(cam.position.x))/near);
 let fullY=min(.48,(.48*3010+820-max(0,y))/near,(.48*15940+min(0,y))/(15940-p.z));
 let fit=min(1,(fullX-.012)/tx,(fullY-.012)/ty);
 tx*=fit;ty*=fit;
 cam.fov=2*Math.atan(ty)/rad;cam.updateProjectionMatrix();
 cam.projectionMatrix.elements[8]=clamp(eye.u*.064,min(0,-fullX+tx+.01),max(0,fullX-tx-.01))/tx;
 cam.projectionMatrix.elements[9]=clamp(-eye.v*.033,min(0,-fullY+ty+.01),max(0,fullY-ty-.01))/ty;
 cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
 backdrop.uniforms.dusk.value=p.dusk;
}
// Gold-winged butterflies beside the flower bed take flight when approached.
const flock=[];
const iridescent=new T.MeshBasicMaterial({color:0xffbb47,side:T.DoubleSide}), ink=new T.MeshBasicMaterial({color:0x452837,side:T.DoubleSide}), fleck=new T.MeshBasicMaterial({color:0xfff6ae,side:T.DoubleSide});
for(let i=0;i<9;i++){
 let root=group(scene),wings=[];
 for(let h of [-1,1]){
   let w=group(root);w.scale.x=h;wings.push(w);
   face(w,ink,[0,0,0],[31,30,0],[56,32,0],[48,5,0],[23,-5,0]);
   face(w,ink,[0,0,0],[40,0,0],[31,-25,0],[13,-28,0]);
   for(let d of [-1,1]){
     face(w,iridescent,[1,0,d],[34,25,d],[46,23,d],[38,5,d],[20,-2,d]);
     face(w,iridescent,[2,-2,d],[34,-3,d],[26,-21,d],[14,-23,d]);
     face(w,fleck,[35,20,d*2],[48,28,d*2],[43,18,d*2]);
     face(w,fleck,[11,0,d*2],[30,8,d*2],[32,4,d*2]);
   }
 }
 let h=i<6?-1:1;
 root.scale.setScalar(rnd(.65,1.12));
 flock.push({root,wings,x:h*(1750+300*(i%3)),z:-(i<6?5650:4650)-(i%4)*410,t:rnd(0,6.28),height:rnd(70,220),alarm:0});
}
function flutter(dt){
 for(let a of flock){
   let t=clock+a.t,dist=Math.hypot(a.x-walk.x,a.z+walk.z);
   a.alarm=mix(a.alarm,dist<4150?1:0,1-Math.exp(-dt*2.6));
   let f=a.alarm;
   a.root.visible=focus<.22;
   a.root.position.set(a.x+(244+420*f)*sin(t*1.22),-1769+a.height+135*(1+sin(t*1.58))+f*(1320+340*sin(2*t)),a.z+192*cos(t)-f*1150);
   a.root.rotation.set(-.5+.28*sin(t),.52*sin(t*.93),cos(t)*.55);
   let flap=.35+.91*sin(21*t);
   a.wings[0].rotation.y=flap;a.wings[1].rotation.y=-flap;
 }
}
