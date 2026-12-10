
const uxImage=src=>{const im=new Image();im.src='assets/'+src;return im};
function uxSprite(c,im,x,y,w,h){if(im?.complete&&im.naturalWidth)c.drawImage(im,x,y,w,h)}
document.body.insertAdjacentHTML('beforeend',`<div class="achievement hide" id="achievement"><img src="assets/medal.png" alt=""><div><small>Progress</small><b id="achievementTitle"></b><span id="achievementSub"></span></div></div><div id="confetti" aria-hidden="true"></div><button class="guideOpen" id="guideOpen">? Guide</button><div class="overlay hide" id="guideOverlay"><section class="sheet guideSheet"><button class="close" id="guideClose" aria-label="Close guide">×</button><div class="eyebrow" id="guideTag">Mission guide</div><h2 id="guideTitle"></h2><div id="guideBody"></div><button class="primary" id="guideContinue">Got it, let us go →</button></section></div><div class="nextTask" id="nextTask"><span>Next step</span><b id="nextTaskTitle"></b><small id="nextTaskDesc"></small></div>`);
let uxAwardTimer,uxGuideActive=false,uxGuideAfter=null,uxGuidePause=false;
function uxChime(){[523.25,659.25,783.99,1046.5].forEach((f,i)=>setTimeout(()=>beep(f,.22),i*85))}
function uxAward(title,sub=''){clearTimeout(uxAwardTimer);$('achievementTitle').textContent=title;$('achievementSub').textContent=sub;$('achievement').classList.remove('hide');uxChime();for(let i=0;i<30;i++){const p=document.createElement('i');p.style.cssText=`--x:${Math.random()*100}vw;--d:${Math.random()*.5}s;--r:${Math.random()*720}deg;background:${['#f9d37b','#79e6d3','#e2adfa','#fff2b8'][i%4]}`;$('confetti').append(p);setTimeout(()=>p.remove(),2000)}uxAwardTimer=setTimeout(()=>$('achievement').classList.add('hide'),2600)}
function uxGuide(title,html,after=null,tag='Mission guide'){uxGuideActive=true;uxGuideAfter=after;uxGuidePause=paused;paused=true;$('guideTitle').textContent=title;$('guideBody').innerHTML=html;$('guideTag').textContent=tag;$('guideOverlay').classList.remove('hide')}
function uxGuideClose(){uxGuideActive=false;paused=uxGuidePause;$('guideOverlay').classList.add('hide');const fn=uxGuideAfter;uxGuideAfter=null;if(fn)fn()}
$('guideClose').onclick=uxGuideClose;$('guideContinue').onclick=uxGuideClose;
const uxOriginalPause=pause;pause=function(){if(uxGuideActive){uxGuideClose();return}uxOriginalPause()};$('pause').onclick=pause;$('resume').onclick=pause;
function uxNext(title,desc=''){$('nextTaskTitle').textContent=title;$('nextTaskDesc').textContent=desc}
function uxSteps(steps){return '<ol class="guideSteps">'+steps.map(s=>'<li>'+s+'</li>').join('')+'</ol>'}
function uxPortrait(src,caption=''){return '<figure class="portrait"><img src="assets/'+src+'" alt="'+caption+'"><figcaption>'+caption+'</figcaption></figure>'}
function uxMedal(){return '<img class="successMedal" src="assets/medal.png" alt="Mission success badge">'}
window.addEventListener('keydown',e=>{if(e.code==='F1'){e.preventDefault();$('guideOpen').click()}});
