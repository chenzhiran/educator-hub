const leather=finish(0,0x392e35),seam=finish(0,0x201e2a),pad=finish(0,0x59413c),cloth=finish(0,0xcac5bf),trim=finish(0,0x928477);
const left=group(front),right=group(front);
function loft(parent,m,points,guide=[0,0,1],sides=16){
 let pts=[],idx=[],v=new V(...guide);
 let curve=new T.CatmullRomCurve3(points.map(p=>new V(...p.slice(0,3))),false,'catmullrom',.37);
 let count=(points.length-1)*4;
 for(let i=0;i<=count;i++){
   let a=i/count,c=curve.getPoint(a),d=curve.getTangent(a),q=new V().crossVectors(d,v).normalize(),n=new V().crossVectors(q,d).normalize();
   let j=min(points.length-2,Math.floor(i/4)),u=i/4-j;
   let r=mix(points[j][3],points[j+1][3],u),r2=mix(points[j][4]||points[j][3],points[j+1][4]||points[j+1][3],u);
   for(let k=0;k<sides;k++){
     let t=k*PI*2/sides;
     pts.push(c.clone().addScaledVector(q,r*cos(t)).addScaledVector(n,r2*sin(t)).toArray());
     if(!i)continue;
     let f=i*sides+k,g=i*sides+(k+1)%sides;
     idx.push(f-sides,g-sides,g,f-sides,g,f);
   }
 }
 for(let j=1;j<sides-1;j++){let a=sides*count;idx.push(0,j,j+1,a,a+j+1,a+j)}
 return mesh(parent,geo(pts,idx),m)
}
function cuff(p,w,dir){
 let axis=new V(...dir).normalize(),point=(s,r,z)=>[...new V(...w).addScaledVector(axis,s).toArray(),r,z];
 function band(m,...pairs){loft(p,m,pairs.map(a=>point(...a)))}
 band(cloth,[45,63],[100,74],[134,83],[163,74],[187,86],[207,83],[242,95],[289,90],[357,108],[710,130],[1640,145]);
 band(trim,[144,81],[157,78],[160,76]);
 band(trim,[187,87],[191,86],[200,86]);
 band(seam,[-32,55,40],[-16,59,46],[9,60,49],[70,57],[89,67]);
 band(leather,[-34,57,44],[-30,60,46],[-19,61,48],[-15,58,45]);
 for(let j=0;j<3;j++)band(leather,[j*11,61,50+j*2],[j*11+6,62,53+j*2],[j*11+10,61,50+j*2]);
 band(gold,[40,64],[44,66],[48,66]);band(seam,[49,69],[95,76]);
 band(cloth,[51,73],[56,78],[94,80],[99,76]);
 band(trim,[96,79],[102,79],[104,76]);
 band(gold,[91,81],[94,81]);
 let deco=group(p);deco.position.set(...point(74).slice(0,3));deco.position.z+=76;deco.rotation.z=Math.atan2(dir[1],dir[0]);
 plate(deco,gold,[[-18,-23],[-18,24],[0,36],[18,24],[18,-23],[0,-34]],0,4,1.4);
 plate(deco,night,[[-14,-20],[-14,21],[0,30],[14,21],[14,-20],[0,-29]],5,2);
 jewel(deco,0,0,9,1.08,edge)
}

