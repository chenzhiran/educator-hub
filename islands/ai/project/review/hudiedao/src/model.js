const uniforms={uTime:{value:0},energy:{value:0},flash:{value:0},tint:{value:new T.Vector3(1,.36,.045)}};
function finish(kind,col=0xffffff){
  let c=new T.Color(col).convertLinearToSRGB();
  return new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...uniforms,base:{value:c},kind:{value:kind}},
  vertexShader:`varying vec3 n,p,w;void main(){
  n=normalize(normalMatrix*normal);vec4 a=modelViewMatrix*vec4(position,1.);p=-a.xyz;
  w=position;gl_Position=projectionMatrix*a;}`,
  fragmentShader:`uniform float uTime,energy,flash,kind;uniform vec3 base,tint;varying vec3 n,p,w;
  float shine(float x,float k){return pow(max(0.,x),k);}
  void main(){
  vec3 N=normalize(n),V=normalize(p);if(dot(V,N)<0.)N=-N;
  float f=1.-max(0.,dot(N,V));vec3 R=reflect(-V,N);
  vec3 L=normalize(vec3(-.6,.87,.46));
  float key=dot(N,L)*.5+.5,edge=pow(f,2.4);
  float m=R.y+.34*R.x+.24*R.z+.17*sin(R.x*5.+R.z*2.)+.025*sin(uTime*2.);
  float e=.12+.49*smoothstep(-.54,-.16,m)+.29*smoothstep(.37,.77,m);
  e-=.48*smoothstep(.04,.064,m)*(1.-smoothstep(.18,.29,m));
  e+=.52*exp(-abs(m-.39)*18.)+.67*exp(-abs(m+.61)*22.);
  float streak=shine(cos(5.2*R.x+3.2*R.y+R.z),24.);
  float sparkle=shine(cos(11.*m),60.);
  vec3 gold=mix(vec3(.16,.063,.021),vec3(1.,.718,.259),clamp(e,0.,1.));
  gold+=vec3(.33,.49,.76)*smoothstep(.65,1.19,e)+vec3(.63,.58,.37)*streak+.28*sparkle+.37*edge;
  vec3 col=base;
  if(kind<.5){
    float grain=fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.84,82.82)))*4375.545);
    float wrap=.43+.68*key+.09*N.y;
    col=base*wrap+vec3(.18,.14,.128)*shine(dot(R,L),11.)+vec3(.32,.24,.16)*edge*key+vec3(.24,.33,.4)*edge*(1.-key)+.021*(grain-.5);
    col+=vec3(.105,.053,.017)*max(N.y,.0)*(.25+flash);
  }else if(kind<1.5)col=gold*base;
  else if(kind<2.5){
    col=vec3(.038,.034,.054)+vec3(.15,.158,.192)*e+.17*streak+.3*edge+.047*sparkle;
    col*=base;
  }else if(kind<3.5)col=base*(vec3(1.)+.2*flash);
  else if(kind<4.5){
    float wave=.5+.5*cos(w.y*.053-uTime*4.+w.x*.06);
    col=mix(tint,vec3(1.,.965,.72),.13+wave*.46+flash*.27+energy*.23);
  }else{
    float line=shine(cos(.013*w.y-uTime*.76),5.);
    vec3 dark=vec3(.034,.027,.045)+vec3(.13,.13,.18)*e+.17*streak;
    col=mix(dark,gold,clamp(.08+.19*line+.73*energy+flash*.28,0.,1.));
    col+=tint*(.08+flash*.15)*line+.2*edge;
  }
  gl_FragColor=vec4(col,1.);
  }`})
}
const gold=finish(1),bronze=finish(1,0xac805e),lightGold=finish(1,0xfffbe5),night=finish(2),black=finish(2,0x756475),edge=finish(3,0xffedac),white=finish(3,0xfffbd9),flame=finish(4),core=finish(5);
function geo(pts,ind){
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));if(ind)g.setIndex(ind);g.computeVertexNormals();return g
}
function face(parent,m,...v){
  let tris=[];for(let i=1;i<v.length-1;i++)tris.push(v[0],v[i],v[i+1]);return mesh(parent,geo(tris),m)
}
function plate(parent,m,points,z,d,b=0){
  let s=new T.Shape(points.map(p=>new T.Vector2(...p)));s.closePath();
  let g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:1,steps:1});
  let a=mesh(parent,g,m);a.position.z=z;return a
}
function dot(parent,m,x,y,z,r,h,n=12){
 let a=mesh(parent,new T.CylinderGeometry(r,r,h,n),m);a.rotation.x=PI*.5;a.position.set(x,y,z);return a
}
function streak(parent,m,points,r=.8){
 let path=new T.CurvePath();for(let i=1;i<points.length;i++)path.add(new T.LineCurve3(new V(...points[i-1]),new V(...points[i])));
 return mesh(parent,new T.TubeGeometry(path,max(1,points.length*3),r,5,false),m)
}
function jewel(parent,x,y,z,k,m=white){
 const g=group(parent);g.position.set(x,y,z);g.scale.setScalar(k);
 for(let h of [-1,1]){
   face(g,m,[0,1,0],[h*14,13,0],[h*11,4,0],[h*4,0,0]);
   face(g,m,[h*2,-1,0],[h*11,-3,0],[h*5,-10,0]);
 }
 face(g,m,[0,13,0],[2,6,0],[0,2,0],[-2,6,0]);
 face(g,m,[0,-3,0],[1.4,-9,0],[0,-16,0],[-1.4,-9,0]);
 return g
}
const prop=group(front),blade=group(prop),rail=group(prop),wing=group(prop);
const lengthB=383,lengthG=335;
function makeBlade(){
 // Vary the ridge and edge angles to catch different reflections along the length.
 const sections=[[0,14,8],[19,35,14],[65,36,16],[94,31,15],[206,29,13],[246,37,11],[272,31,10],[334,15,6],[383,.04,.04]];
 for(let side of [-1,1]){
   const rings=sections.map(([y,a,b])=>[
      [0,y,b*side],[a*.09,y,b*.96*side],[a*.58,y,b*.66*side],[a*.67,y,b*.70*side],[a*.83,y,b*.5*side],[a*.94,y,b*.27*side],[a,y,0]]);
   for(let h of [-1,1]){
    for(let i=1;i<rings.length;i++){
      let ma=[h===1?gold:bronze,core,h===1?lightGold:gold,h===1?gold:lightGold,flame,white];
      for(let j=0;j<ma.length;j++){
        let quad=[rings[i-1][j],rings[i][j],rings[i][j+1],rings[i-1][j+1]].map(([x,y,z])=>[h*x,y,z]);
        face(blade,ma[j],...quad)
      }
    }
    let tri=(m,...pts)=>face(blade,m,...pts.map(([x,y,z])=>[h*x,y,z*side]));
    tri(edge,[3,71,16],[12,85,14],[6,116,14.8]);
    tri(gold,[9,79,15],[17,86,13],[6,154,14]);
    tri(gold,[27,194,4],[45,239,1],[30,228,6]);
    tri(flame,[45,239,1],[28,275,4],[30,228,6]);
    tri(white,[30,213,5],[45,239,1],[41,238,1]);
    tri(flame,[28,52,8],[41,83,2],[25,115,6]);
    tri(white,[41,83,2],[28,110,5],[32,87,7]);
    tri(edge,[1,242,12],[4,259,12],[0,326,8]);
   }
   jewel(blade,0,46,side*16.8,1.04);
 }
 dot(blade,bronze,0,0,0,15,22);
}
function makeWing(p,h){
  p.position.set(h*18,-2,0);
  const path=[[-11,7],[-6,13],[6,13],[14,5],[15,-61],[10,-74],[11,-210],[17,-251],[17,-309],[-8,-335],[-14,-321],[-13,-249],[-9,-220],[-10,-82],[-15,-70],[-15,-4]];
  function strip(m,path,z,d,b=0){plate(p,m,path.map(([x,y])=>[x*h,y]),z,d,b)}
  strip(black,path,-11,22,2);
  let rim=group(p);rim.scale.x=h;
  for(let v of [-8,8])streak(rim,gold,[[16.8,-6,v],[16.8,-59,v],[11.9,-76,v],[12.8,-209,v],[18.8,-254,v],[18.8,-306,v]],1.25);
  face(rim,bronze,[12.3,-94,-6],[12.6,-115,6],[13,-184,6],[13.1,-206,-6]);
  face(rim,edge,[12.4,-109,-5],[12.8,-130,-2],[13.1,-195,-5]);
  for(let i=0;i<3;i++)face(rim,flame,[19.2,-260-i*10,-6],[19.2,-264-i*10,-6],[19.2,-274-i*10,6],[19.2,-270-i*10,6]);
  for(let side of [-1,1]){
    let a=group(p);a.scale.set(h,1,side);
    function tile(m,points,z,b=.3){plate(a,m,points,z,.75,b)}
    tile(lightGold,path,13,.9);
    tile(night,[[-11,4],[-4,11],[7,8],[12,-3],[12,-58],[6,-75],[8,-215],[15,-256],[14,-306],[-7,-329],[-11,-316],[-10,-253],[-6,-216],[-6,-77],[-12,-68]],15);
    tile(gold,[[-13,-21],[-7,-33],[-7,-54],[6,-69],[8,-83],[1,-79],[-12,-67]],16);
    tile(lightGold,[[12,-32],[12,-61],[8,-74],[6,-61]],16);
    tile(white,[[-14,-15],[-12,-19],[-12,-65],[-14,-64]],16);
    tile(gold,[[-6,-82],[1,-87],[2,-202],[-5,-229]],16);
    tile(edge,[[6,-85],[8,-79],[8,-212],[6,-220]],16);
    tile(gold,[[-9,-239],[9,-209],[15,-255],[14,-305],[-7,-329],[-10,-314]],16);
    tile(black,[[-8,-247],[5,-220],[9,-260],[8,-297],[-6,-316]],17);
    tile(flame,[[-5,-252],[3,-235],[1,-275],[-4,-290]],18);
    tile(white,[[-7,-326],[13,-304],[14,-296]],18);
    tile(edge,[[-4,-27],[1,-21],[5,-27],[0,-49]],16);
    tile(black,[[-1,-28],[1,-25],[3,-28],[0,-43]],17);
    for(let i=0;i<4;i++)tile(bronze,[[-6,-101-i*10],[6,-108-i*10],[6,-111-i*10],[-6,-104-i*10]],17);
    dot(a,gold,0,0,17,12,5,8);dot(a,black,0,0,20,8.4,2,8);dot(a,edge,0,0,22,5.5,2,4);dot(a,flame,0,0,23.5,3.4,1,4);
    for(let y of [-61,-301])dot(a,edge,0,y,19,2.5,2,6);
  }
}

makeBlade();makeWing(rail,1);makeWing(wing,-1);
// Batch fixed surfaces, retaining independent transforms for moving parts.
function batch(root){
 root.updateWorldMatrix(true,true);
 let inv=root.matrixWorld.clone().invert(),data=new Map();
 root.traverse(m=>{
  if(!m.isMesh)return;
  let g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();
  g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,m.matrixWorld));
  if(!data.has(m.material))data.set(m.material,{pos:[],nor:[]});
  let a=data.get(m.material);
  for(let v of g.attributes.position.array)a.pos.push(v);
  for(let v of g.attributes.normal.array)a.nor.push(v);
  g.dispose();m.geometry.dispose();
 });
 root.clear();
 for(let [material,a] of data){
   let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a.pos,3));
   g.setAttribute('normal',new T.Float32BufferAttribute(a.nor,3));mesh(root,g,material)
 }
}
[blade,wing,rail].forEach(batch);
