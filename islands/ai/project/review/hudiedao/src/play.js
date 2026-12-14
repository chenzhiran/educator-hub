let ac=null,noise=null,sound=false,paused=false,mode='',playing=false,ttl=120,score=0,chain=0,best=0,hits=0,next=0,count=0,stage=0;
const bugs=[],labels=[],canvas=$('view');
function audioToggle(){
 if(!ac){
  ac=new AudioContext();noise=ac.createBuffer(1,ac.sampleRate*.6,ac.sampleRate);
  let a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=rnd(-1,1)
 }
 sound=!sound;
 if(sound){ac.resume();chime(1,0,.055)}else ac.suspend();
 $('waves').setAttribute('d',sound?'M16 8q4 4 0 8m3-11q6 7 0 14':'M17 9l5 6m0-6-5 6');
 $('sound').title=(sound?'关闭':'开启')+'声音 (M)'
}
function tone(hz,vol,d,lag=0){
 if(!sound)return;
 let osc=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+lag;
 osc.frequency.value=hz;osc.connect(g);g.connect(ac.destination);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+d);
 osc.start(t);osc.stop(t+d+.04)
}
function chime(hit,id,vol){
 if(!sound)return;
 let f=hit?[784,880,988,1175,1319,1568,1760][Math.floor(id)%7]:rnd(1200,1550);
 tone(f,vol,hit?.56:.09);tone(f*2.09,vol*.55,hit?.24:.148,.006);tone(f*.364,vol*.67,.066);
}
function whoosh(d=.26,v=.14){
 if(!sound)return;
 let s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime;
 s.buffer=noise;b.type='bandpass';b.frequency.setValueAtTime(2500,t);b.frequency.exponentialRampToValueAtTime(180,t+d);
 s.connect(b);b.connect(g);g.connect(ac.destination);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+d*.33);g.gain.linearRampToValueAtTime(0,t+d);s.start(t);s.stop(t+d)
}
function swish(name){whoosh(name==='show'?.45:.3,.175);chime(0,1,.024)}
let autoplay=false,playhead=0;
const cues=[[0,'show'],[6.51,'spin'],[8.64,'swipe'],[10.5,'back'],[12.06,'spin'],[15.3,'spin']];
function setAuto(on){
 if(on===autoplay||playing)return;
 if(inspect)inspectToggle();
 autoplay=on;
 if(on){
   playhead=0;action=queued='';
   toast('循环演示　·　H 隐藏界面　·　P 停止',2400);
 }else{
   mouse.x=mouse.y=0;charge=0;toast('',0)
 }
 $('transport').setAttribute('d',on?'M7 5h3v14H7zm7 0h3v14h-3z':'M7 4l13 8-13 8z');
 $('auto').title=(on?'停止演示':'循环演示')+' (P)'
}
function demo(dt){
 let t=playhead;playhead+=dt;
 for(let [at,name] of cues)if(t<=at&&playhead>at)activate(name);
 mouse.x=-.89*sin(PI*smooth((t-8.5)/9.5))+.08*sin(t*PI/3);
 mouse.y=.15*sin(t*PI/3);
 charge=smooth((t-11.3)*1.6)*smooth(18-t);
 if(t<11.6&&playhead>=11.6){heat=1;chime(1,4,.06)}
 if(playhead>=18)playhead=0
}
let toastTimer;
function toast(txt,ms=1900){
 clearTimeout(toastTimer);$('toast').textContent=txt;$('toast').style.opacity=1;
 toastTimer=setTimeout(()=>$('toast').style.opacity=0,ms)
}
function changeColor(){palette=(palette+1)%3;heat=1;toast(colors[palette][3],1000);chime(1,palette,.04)}
function inspectToggle(){
 if(playing||paused)return;
 setAuto(false);
 inspect=!inspect;drag=null;action=queued='';rotX=rotY=0;zoom=1;
 $('look').innerHTML='<kbd>E</kbd>'+(inspect?'收起':'检视');
 for(let id of ['walkHint','slash','spin','show'])$(id).hidden=inspect;
 canvas.style.cursor=inspect?'grab':'crosshair';
 if(inspect)toast('拖动旋转　·　滚轮缩放　·　E 返回',3200);
 else toast('',0);
 whoosh()
}
function hud(){
 $('stats').hidden=$('pause').hidden=!playing;
 $('start').hidden=$('auto').hidden=playing;
 $('show').hidden=playing||inspect;$('look').hidden=playing;
 $('score').textContent=score;$('chain').textContent='×'+chain;
 let secs=Math.ceil(ttl);$('time').textContent='0'+Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0');
 $('fill').style.transform='scaleX('+ttl/120+')';
}
function begin(){
 setAuto(false);paused=false;$('modal').hidden=true;
 if(inspect)inspectToggle();document.body.classList.remove('hide');
 playing=true;ttl=120;score=hits=best=chain=count=stage=0;charge=0;
 bugs.length=labels.length=0;next=.18;action=queued='';hud();chime(1,3,.05);
 toast('点击光蝶收集能量，金蝶双倍得分',3100)
}
function spawn(){
 let special=++count%5===0,lifespan=3.7-.53*stage;
 let b={special,age:0,life:lifespan,seed:Math.random()*6.28,r:55-stage*3};
 for(let i=0;i<15;i++){
   b.u=rnd(.18,.82);b.v=rnd(.27,.64);
   if(bugs.every(a=>Math.hypot((a.u-b.u)*W,(a.v-b.v)*H)>170))break
 }
 bugs.push(b)
}
function butterfly(b){
 const s=b.special,hot=s?'#ffb323':'#20d9ff',cool=s?'#a95b0e':'#1254b5';
 let t=b.seed+clock*(2+.35*stage),k=sin(t*4);
 b.x=W*b.u+cos(t)*min(54,W*.064)-eye.u*18;b.y=H*b.v+sin(t*.86)*32-eye.v*10;
 let selected=Math.hypot(aim.x-b.x,aim.y-b.y)<b.r*1.25;
 ctx.save();ctx.translate(b.x,b.y);
 let sz=b.r/54*smooth(b.age*6)*(selected?1.1:1);ctx.scale(sz,sz);
 haze(0,0,87,'#061837',.86);haze(0,0,64,hot,.54);
 ctx.lineWidth=1.5;ctx.strokeStyle='#ffffff6b';ctx.beginPath();ctx.arc(0,0,53,0,2*PI);ctx.stroke();
 ctx.strokeStyle=selected?'white':hot;ctx.lineWidth=selected?3.5:2.4;
 ctx.beginPath();ctx.arc(0,0,53,-PI*.5,-PI*.5+2*PI*max(0,1-b.age/b.life));ctx.stroke();
 ctx.rotate(.22*cos(t));
 ctx.shadowColor=hot;ctx.shadowBlur=13;
 for(let h of [1,-1]){
   ctx.save();ctx.scale(h*(.79+.21*k),1);
   poly('#fffdf0',[1,0],[15,-20],[44,-31],[32,-1],[6,7]);
   poly(hot,[2,0],[17,-19],[40,-27],[30,-2],[6,5]);
   poly(cool,[2,0],[40,-27],[22,-3],[7,5]);
   poly('white',[7,6],[29,2],[15,31],[3,17]);
   poly(hot,[7,7],[26,5],[15,27],[5,17]);
   poly(cool,[7,7],[15,27],[5,17]);ctx.restore()
 }
 poly('#fff',[0,-17],[4,2],[0,21],[-4,2]);ctx.restore()
}
function collect(x,y){
 let b=bugs.filter(a=>isFinite(a.x)).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];
 if(!b||Math.hypot(x-b.x,y-b.y)>max(b.r*1.26,25*H/height)){chain=0;return}
 bugs.splice(bugs.indexOf(b),1);hits++;chain++;best=max(chain,best);
 let bonus=(100+min(10,chain-1)*10)*(b.special?2:1);
 score+=bonus;heat=1;charge=min(1,charge+.22);chime(1,chain-1,.075);
 burst(b.x,b.y,34,b.special?'#ffda56':'#73faff',1.18);
 labels.push({x:b.x,y:b.y,v:bonus,t:0});
 if(chain%10===0)toast(chain+' 连击　·　金辉觉醒',1250);
}
function challenge(dt){
 ttl=max(0,ttl-dt);charge=max(0,charge-dt*.077);
 if(ttl<=0){hud();modal('end');return}
 let phase=min(2,Math.floor((120-ttl)/40));
 if(phase>stage){stage=phase;toast(stage===1?'第二阶段　·　疾飞':'最后阶段　·　流星');chime(1,4,.055)}
 next-=dt;if(next<=0){spawn();next=1.48-.29*stage}
 for(let i=bugs.length-1;i>=0;i--){
   let b=bugs[i];b.age+=dt;
   if(b.age>=b.life){bugs.splice(i,1);chain=0;continue}
   butterfly(b)
 }
 for(let i=labels.length-1;i>=0;i--){
   let p=labels[i];p.t+=dt;if(p.t>.72){labels.splice(i,1);continue}
   ctx.save();ctx.textAlign='center';ctx.fillStyle='#fff1b1';ctx.font='bold 33px Arial';ctx.shadowBlur=9;ctx.shadowColor='#412413';
   ctx.globalAlpha=sat((.72-p.t)*3);ctx.fillText('+'+p.v,p.x,p.y-38-60*p.t);ctx.restore()
 }
 hud()
}
function modal(type){
 mode=type;paused=true;drag=null;keys.clear();$('modal').hidden=false;
 $('leave').hidden=!playing||type==='help';
 $('heading').textContent=type==='end'?'挑战完成':type==='help'?'操作说明':'挑战暂停';
 $('again').textContent=type==='end'?'再来一局':type==='help'?'知道了':'继续挑战';
 $('details').innerHTML=type==='help'?
 [['挥动 / 翻转','鼠标左键 / 右键'],['花式展示 / 检视','F / E'],['切换流光 / 声音','R / M'],['循环演示','P'],['移动 / 加速','W A S D / Shift'],['跳跃 / 按住蹲下','空格 / C'],['切换昼夜 / 回到起点','Q / Z'],['隐藏界面 / 返回','H / Esc']].map(([a,b])=>'<div class="legend"><span>'+a+'</span><kbd>'+b+'</kbd></div>').join('')+'<p>自由展示时按 E，拖动旋转，滚轮缩放。<br>挑战中点击光蝶得分，连续收集可加分。</p>':
 '<div id="grade">'+score+'</div><p>收集 '+hits+' 只光蝶　·　最高 '+best+' 连击</p>';
 if(type==='end'){tone(523,.08,.52);tone(659,.06,.62,.15);tone(784,.05,.8,.29)}
}
function resume(){
 if(mode==='end'){begin();return}
 $('modal').hidden=true;paused=false;last=performance.now()
}
function leave(){
 playing=false;charge=0;bugs.length=labels.length=0;mode='';resume();hud();toast('',0)
}
function escape(){
 if(paused){if(mode==='end')leave();else resume()}
 else if(document.body.classList.contains('hide'))document.body.classList.remove('hide');
 else if(autoplay)setAuto(false);
 else if(playing)modal('pause');
 else if(inspect)inspectToggle();
 else if(action)action=queued='';
 else modal('help')
}
const buttons={start:begin,pause:()=>modal('pause'),again:resume,leave,help:()=>modal('help'),walkHint:()=>modal('help'),sound:audioToggle,
 fs:async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('请用浏览器全屏功能')}},
 auto:()=>setAuto(!autoplay),slash:()=>activate('swing'),spin:()=>activate('spin'),show:()=>activate('show'),look:inspectToggle,color:changeColor};
for(let [id,fn] of Object.entries(buttons))$(id).onclick=()=>{$(id).blur();if(['slash','spin','show','color'].includes(id))setAuto(false);fn()};
function cursor(e){
 aim.x=e.clientX/width*W;aim.y=e.clientY/height*H;
 mouse.x=2*aim.x/W-1;mouse.y=2*aim.y/H-1;
}
canvas.onpointermove=e=>{
 if(paused)return;
 if(inspect){
   if(drag){rotY+=(e.clientX-drag.x)*.52;rotX+=(e.clientY-drag.y)*.47;drag={x:e.clientX,y:e.clientY}}
 }else if(!autoplay)cursor(e)
};
canvas.oncontextmenu=e=>e.preventDefault();
canvas.onpointerdown=e=>{
 if(paused)return;
 if(inspect){drag={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);canvas.style.cursor='grabbing';return}
 setAuto(false);cursor(e);
 if(e.button===2)activate('spin');
 if(e.button===0){if(playing)collect(aim.x,aim.y);activate('swing')}
};
canvas.onpointerup=canvas.onpointercancel=()=>{drag=null;if(inspect)canvas.style.cursor='grab'};
canvas.onwheel=e=>{if(inspect)zoom=min(1.65,max(.56,zoom*Math.exp(-e.deltaY*.001)))};
addEventListener('keydown',e=>{
 if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
 let k=e.code;if(k==='Escape'){escape();return}if(paused)return;
 keys.add(k);
 if(['KeyW','KeyA','KeyS','KeyD','KeyC','KeyZ'].includes(k))setAuto(false);
 moveInput(k);
 if(k==='KeyP')setAuto(!autoplay);
 if(['KeyR','KeyF','Space'].includes(k))setAuto(false);
 if(k==='KeyH')document.body.classList.toggle('hide');
 if(k==='KeyM')audioToggle();if(k==='KeyR')changeColor();
 if(k==='KeyE')inspectToggle();if(k==='KeyF'&&!playing)activate('show');
 if(k==='Space')e.preventDefault();
 if(k==='Slash')modal('help')
});
addEventListener('keyup',e=>keys.delete(e.code));
addEventListener('blur',()=>{keys.clear();drag=null;if(playing&&!paused)modal('pause')});
let last=performance.now();
function frame(now){
 requestAnimationFrame(frame);
 let elapsed=max(0,(now-last)*.001);last=now;
 if(paused)return;
 let dt=min(.08,elapsed);clock+=dt;
 if(autoplay)demo(dt);
 world(dt);pose(dt);
 ctx.setTransform(fx.width/W,0,0,fx.height/H,0,0);ctx.clearRect(0,0,W,H);
 air();effects(dt);
 if(playing)challenge(elapsed);
 if(!inspect&&!playing&&!document.body.classList.contains('hide')){
   ctx.save();ctx.translate(W*.5,H*.5);ctx.shadowBlur=3;ctx.shadowColor='#311e10';ctx.fillStyle='#fffedf';
   for(let i=0;i<4;i++){ctx.rotate(PI/2);ctx.fillRect(-1,-7,2,4)}ctx.restore()
 }
}
activate('intro');requestAnimationFrame(frame);


