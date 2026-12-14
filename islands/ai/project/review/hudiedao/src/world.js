const $=s=>document.getElementById(s), T=THREE, V=T.Vector3, PI=Math.PI, rad=PI/180,
  {sin,cos,min,max,abs,pow,sqrt}=Math, mix=(a,b,k)=>a+(b-a)*k, sat=x=>max(0,min(1,x)),
  smooth=x=>sat(x)**2*(3-2*sat(x)), rnd=(a,b)=>mix(a,b,Math.random());
const renderer=new T.WebGLRenderer({canvas:$('view'),antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.autoClear=false;
const scene=new T.Scene(), front=new T.Scene(), cam=new T.PerspectiveCamera(49,1,10,80000), lens=new T.PerspectiveCamera(36,1,30,5000);
const fx=$('fx'), ctx=fx.getContext('2d');
let width,height,W,H,px,ratio,F=1350,S=1,clock=0,focus=0,charge=0,palette=0,heat=0;
const keys=new Set(), mouse={x:0,y:0}, eye={x:0,y:0,u:0,v:0}, aim={x:0,y:0};
function size(){
  width=innerWidth;height=innerHeight;ratio=width/height;
  px=min(devicePixelRatio||1,2,2300/width,1600/height);
  renderer.setPixelRatio(px);renderer.setSize(width,height,false);
  fx.width=width*px;fx.height=height*px;
  H=900;W=ratio*H;S=min(1,W/1380);
  lens.aspect=cam.aspect=ratio;lens.position.z=F;
  lens.fov=2*Math.atan(H/2/F)/rad;
  cam.fov=2*Math.atan(min(405,724/ratio)/955)/rad;
  lens.updateProjectionMatrix();cam.updateProjectionMatrix();
}
size();addEventListener('resize',size);
function group(parent){let g=new T.Group();parent.add(g);return g}
function mesh(parent,g,m){let o=new T.Mesh(g,m);parent.add(o);return o}
function worldPt(x,y,d){return new V((x-836)*d/955,(470-y)*d/955,-d)}
// Project the courtyard onto a perspective mesh. Keep architectural planes straight.
const terrain=new T.PlaneGeometry(1,1,356,182), attr=terrain.attributes;
for(let i=0;i<attr.position.count;i++){
  let u=attr.uv.getX(i)*2672-500,v=(1-attr.uv.getY(i))*1210,
  su=clamp(u,0,1672),sv=clamp(v,0,941),
  ground=1690000/max(1,v-470),d=15940;
  // Interpolate inverse depth along the vanishing lines of the paving,
  // parapets and cabinet. Each wall meets the floor without stretched seams.
  let west=194-.188*(max(353,u)-353);
  west=mix(west,60,(1-smooth((u-24)/203))*(1-smooth((v-145)/273)));
  let east=105+.316*(min(u,1550)-997);
  let horizon=max(105,west,east);
  d=min(1690000/horizon,ground);
  let p=worldPt(u,v,d);attr.position.setXYZ(i,p.x,p.y,p.z);
  let beyond=smooth((v-612)/180);
  attr.uv.setXY(i,(su+(su-u)*mix(.06,.56,beyond))/1672,1-(sv-(v-sv)*.52)/941);
}
const atlas=new T.TextureLoader().load(art);atlas.minFilter=T.LinearFilter;atlas.generateMipmaps=false;
const backdrop=new T.ShaderMaterial({uniforms:{photo:{value:atlas},blur:{value:0},tm:{value:0},dusk:{value:0}},
vertexShader:'varying vec2 t;void main(){t=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`uniform sampler2D photo;uniform float blur,tm,dusk;varying vec2 t;
float pool(vec2 center,vec2 r){
 vec2 d=(t-center)/r;return exp(-dot(d,d));
}
void main(){
vec2 q=t;float water=smoothstep(.015,.022,min(abs(t.x-.061),abs(t.x-.10)));
q.x+=(1.-water)*.00053*sin(170.*t.y+5.*tm)*smoothstep(.55,.6,t.y)*(1.-smoothstep(.69,.72,t.y));
vec3 c=texture2D(photo,q).rgb;
if(blur>.01){
vec2 b=vec2(.0013,.0023)*blur;
for(int i=0;i<20;i++){float a=float(i)*2.4;c+=texture2D(photo,q+vec2(cos(a),sin(a))*b*sqrt(float(i)+1.)).rgb;}
c/=21.;
}
float lum=dot(c,vec3(.28,.59,.13));c=mix(vec3(lum),c,.91-.37*blur);
if(dusk>.001){
 vec3 cool=c*vec3(.25,.36,.56)+vec3(.024,.035,.102)*lum+vec3(.014,.021,.052);
 float glint=(.98+.02*sin(tm*4.));
 float lamps=pool(vec2(.405,.621),vec2(.042,.104))+pool(vec2(.584,.621),vec2(.032,.10))+pool(vec2(.690,.621),vec2(.035,.115));
 float light=glint*lamps+pool(vec2(.62,.54),vec2(.055,.061))*.78+pool(vec2(.641,.84),vec2(.05,.072))*.41;
 cool+=vec3(.93,.51,.14)*(light*.64+.42*light*lum);
 cool+=vec3(.46,.25,.062)*pool(vec2(.57,.351),vec2(.21,.073))*lum;
 cool+=vec3(.1,.44,.62)*smoothstep(.09,.38,c.b-c.r)*smoothstep(.5,.83,c.g);
 c=mix(c,cool,dusk);
}
gl_FragColor=vec4(c*vec3(.94,.96,1.)*(1.-blur*.48),1.);
}`});
mesh(scene,terrain,backdrop);
function world(dt){
  travel(dt);flutter(dt);
  backdrop.uniforms.blur.value=focus;backdrop.uniforms.tm.value=clock;
  renderer.clear();renderer.render(scene,cam);renderer.clearDepth();
}
function screen(obj,x,y,z=0){
  let p=new V(x,y,z).applyMatrix4(obj.matrixWorld);
  return [W*.5+p.x*F/(F-p.z),H*.5-p.y*F/(F-p.z)]
}
function haze(x,y,r,c,a=1){
  let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'transparent');
  ctx.globalAlpha=a;ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.globalAlpha=1
}
function poly(c,...ps){
  ctx.beginPath();ctx.moveTo(...ps[0]);for(let i=1;i<ps.length;i++)ctx.lineTo(...ps[i]);
  ctx.closePath();ctx.fillStyle=c;ctx.fill();
}
const leaves=Array.from({length:50},()=>[Math.random(),Math.random(),rnd(.5,1.6),rnd(0,6)]);
function air(){
  ctx.globalAlpha=.8*(1-focus);
  for(let [a,b,s,j] of leaves){
    let t=clock*s,x=W*(a+.04*sin(t*.66+j)-eye.u*.042),y=H*((b+.048*t)%1)-20-eye.v*30;
    ctx.save();ctx.translate(x,y);ctx.rotate(t+j);
    if(j<1.35){ctx.scale(s,s*cos(t*2));poly('#dfa153',[-9,0],[0,-4],[7,0],[1,3]);poly('#ffdd81',[-9,0],[0,-4],[7,0]);}
    else{ctx.fillStyle='#fff1bd';ctx.fillRect(0,0,s*1.8,s*1.8)}
    ctx.restore();
  }ctx.globalAlpha=1;
}

