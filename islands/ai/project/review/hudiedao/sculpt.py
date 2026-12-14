"""Build the two continuous view-model hand meshes from rounded anatomical forms."""
import numpy as np, itertools, struct
from pathlib import Path
v=lambda a:np.array(a,dtype=np.float32)
norm=lambda p:np.sqrt(np.sum(p*p,axis=-1))
unit=lambda p:p/np.maximum(1e-6,norm(p)[...,None])
sat=lambda t:np.clip(t,0,1)
def blend(a,b,w):
    return np.minimum(a,b)-.25/w*np.maximum(0.,w-np.abs(a-b))**2
class Skin:
    def __init__(self,lower,upper,step=2.75):
        self.step=step
        self.origin=v(lower)
        self.size=np.ceil((v(upper)-self.origin)/self.step).astype(int)+1
        self.field=np.full(tuple(self.size),250.,np.float32)
        self.paint=[]
        self.nails=[]
    def bounds(self,c,r):
        return tuple(slice(max(0,int((a-d-o)/self.step)),int((a+d-o)/self.step+2)) for a,d,o in zip(c,r,self.origin))
    def patch(self,b):
        return np.moveaxis(np.mgrid[b].astype('f'),0,-1)*self.step+self.origin
    def oval(self,c,d,w=9,angle=0):
        c=v(c);d=v(d);a=np.deg2rad(angle)
        mat=v([[np.cos(a),-np.sin(a),0],[np.sin(a),np.cos(a),0],[0,0,1]])
        b=self.bounds(c,np.abs(mat)@d+w+10)
        p=(self.patch(b)-c)@mat/d
        t=norm(p)
        ds=t*(t-1)/np.maximum(.001,norm(p/d))
        self.field[b]=blend(self.field[b],ds,w)
    def strand(self,points,w=6):
        l=v(points);low=np.min(l[:,:3]-l[:,3:],axis=0);hi=np.max(l[:,:3]+l[:,3:],axis=0)
        b=self.bounds((low+hi)*.5,(hi-low)*.5+w+10)
        p=self.patch(b);ds=np.full(p.shape[:-1],250.,np.float32)
        for a,e in zip(l,l[1:]):
            d=e[:3]-a[:3];q=p-a[:3];t=sat((q@d)/(d@d))
            ds=np.minimum(ds,norm(q-t[...,None]*d)-a[3]-t*(e[3]-a[3]))
        self.field[b]=blend(self.field[b],ds,w)
    def nail(self,pt,axis,dorsal,r,length):
        a=unit(v(axis));u=unit(np.cross(v(dorsal),a));n=np.cross(a,u)
        self.nails.append((v(pt),a,u,n,r,length))
    def knuckle(self,pt,r,fold=None):
        self.paint.append((v(pt),r,None if fold is None else unit(v(fold))))
    def emit(self,path):
        # Surface nets with shared vertices at webs and knuckles
        f=self.field;side=(f<0)
        cs=list(itertools.product([0,1],repeat=3))
        mask=np.zeros(tuple(self.size-1),np.uint8)
        for c in cs:mask+=side[tuple(slice(i,i-1 or None) for i in c)]
        base=np.argwhere((mask>0)&(mask<8));ids=np.full(f.shape,-1,int)
        ids[tuple(base.T)]=np.arange(len(base))
        pts=np.zeros_like(base,dtype='f');hits=np.zeros(len(base));tris=[]
        for i in range(3):
            dx=np.eye(3,dtype=int)[i]
            for c in cs:
                if c[i]:continue
                p=base+c
                lo=f[tuple(p.T)];hi=f[tuple((p+dx).T)]
                k=(lo<0)!=(hi<0)
                t=lo[k]/(lo[k]-hi[k])
                pts[k]+=p[k]+dx*t[:,None];hits[k]+=1
                if any(c):continue
                da,db=np.roll(dx,1),np.roll(dx,2)
                quad=np.array([ids[tuple((x[k]).T)] for x in [p,p-da,p-da-db,p-db]]).T
                quad[lo[k]>0]=quad[lo[k]>0][:,::-1]
                tris.extend([quad[:,[0,1,2]],quad[:,[0,2,3]]])
        faces=np.concatenate(tris);assert faces.min()>=0 and len(pts)<65536
        pts=pts/hits[:,None]*self.step+self.origin
        def add(v):
            arr=np.zeros_like(pts)
            for i in range(3):np.add.at(arr,faces[:,i],v)
            return arr
        degree=add(np.ones((len(faces),3)))
        for j in range(3):
            avg=add(pts[faces].sum(1))/degree
            pts+=.32*(avg-3*pts)
        a,b,c=pts[faces.T]
        n=unit(add(np.cross(b-a,c-a)))
        ao=np.ones(len(pts))
        for dist,wt in [(5,.19),(12,.18),(22,.14),(38,.13)]:
            coords=np.rint((pts+n*dist-self.origin)/self.step).astype(int)
            ref=f[tuple(np.clip(coords,0,self.size-1).T)]
            ao-=wt*sat((dist-ref-1.5)/dist)
        blush=0.;nail=np.zeros(len(pts));tip=nail.copy()
        for p,r,axis in self.paint:
            q=pts-p;part=np.exp(-1.8*(norm(q)/r)**2)
            blush=np.maximum(blush,part)
            if axis is not None:
                t=q@axis
                fold=np.exp(-.34*(t+2.6)**2)+.8*np.exp(-.4*(t-2.1)**2)
                ao-=part*.24*fold
        for pt,a,u,b,r,l in self.nails:
            q=pts-pt
            x=(q@a)/l;y=(q@u)/r;z=q@b
            edge=(abs(x)**2.8+abs(y)**2.8)**(1/2.8)
            paint=sat((1.1-edge)*6)*sat((z-r*.4)*.6)
            ao-=.15*np.exp(-((edge-1.12)*9)**2)*sat(z-r*.6)
            nail=np.maximum(nail,paint)
            tip=np.maximum(tip,paint*sat((x-.67)*4))
        with open(path,'wb') as out:
            out.write(struct.pack('<II',len(pts),faces.size))
            out.write(np.rint(pts*64).astype('<i2').tobytes())
            out.write(np.rint(n*127).astype('i1').tobytes())
            out.write(np.rint(sat(np.stack((ao,blush,nail,tip),1))*255).astype('u1').tobytes())
            out.write(faces.astype('<u2').tobytes())
            if hasattr(self,'rig'):
                weights=self.rig(pts)
                # Soften the transition between neighbouring digits across
                # connected webs only. Never blur across a gap between fingers.
                thumb=weights[:,0]==1
                for _ in range(9):
                    mean=weights[faces].sum(1)
                    total=np.zeros_like(weights)
                    for i in range(3):np.add.at(total,faces[:,i],mean)
                    weights+=.25*(total/degree[:,0,None]-3*weights)
                    weights[thumb,0]=1
                    weights[~thumb,0]=np.minimum(.75,weights[~thumb,0])
                out.write(np.rint(sat(weights)*255).astype('u1').tobytes())
        print(path,len(pts),len(faces))
def left():
    s=Skin([-177,-143,-155],[257,180,87])
    # Palm and the muscle pads at the base of the thumb and little finger
    s.oval([-77,-47,-1],[73,51,36],13,32)
    s.oval([-7,4,-5],[100,66,31],18,37)
    s.oval([30,37,-11],[62,73,31],14,38)
    s.oval([-13,-31,1],[60,32,29],15,-17)
    s.oval([-43,25,-16],[63,26,22],12,50)
    # Each row goes from the metacarpal to the distal pad.
    fingers=[
    [[-31,-27,2,22],[48,8,3,21],[86,24,6,19],[139,57,-6,16.4],[147,59,-9,17],[181,50,-21,14],[202,31,-37,12.6]],
    [[-43,-7,-8,21],[21,35,-5,21],[63,59,-4,20],[120,99,-16,17],[129,98,-18,17.6],[164,81,-44,14],[182,60,-68,12.8]],
    [[-41,9,-13,20],[3,52,-14,22],[34,84,-16,18],[76,119,-40,15.4],[86,121,-45,16],[120,107,-69,13],[135,86,-91,12]],
    [[-59,18,-16,18],[-25,64,-24,19],[3,96,-33,15],[30,123,-58,13],[36,125,-64,13.4],[63,112,-83,11.3],[71,96,-100,10]]
    ]
    for i,row in enumerate(fingers):
        s.strand(row,7.5)
        root,mid,end,last=[v(row[j][:3]) for j in [2,4,5,6]]
        s.knuckle(root,28)
        s.knuckle(mid,25,mid-root);s.knuckle(end,20,end-mid)
        s.nail(last+unit(end-last)*5,last-end,[0,0,1],9.4-i*.6,11)
        s.strand([[-58-i*6,-37+i*14,24-i*2,3],[20-i*17,7+i*21,23-i*6,3.5],[*list(root+[0,0,row[2][3]-2]),2.8]],7)
    s.oval([40,-19,-3],[45,23,16],14,12)
    s.strand([[-17,-43,6,24],[31,-65,8,25],[67,-72,9,21],[104,-58,14,17.6],[113,-51,15,18],[138,-26,10,15.6]],13)
    s.knuckle([70,-72,9],30);s.knuckle([109,-54,13],25,[1,1,0])
    s.nail([133,-31,11],[1,1,-.2],[.28,-.26,1],11.8,13)
    s.emit('assets/left.mesh')
def right():
    s=Skin([-116,-219,-123],[132,126,106],2.25)
    # A tapered carpus, a single arch across the metacarpals, and a shallow
    # thumb web. The back of the hand recedes behind the thumb in profile.
    s.oval([33,-132,-28],[45,64,32],12,-10)
    s.oval([34,-68,-30],[46,68,32],18,-6)
    s.oval([19,-20,-43],[35,64,24],13,18)
    s.oval([-4,-7,-50],[33,67,22],15,6)
    s.oval([44,-1,-20],[17,48,25],14,16)
    s.oval([60,-36,0],[27,60,27],18,-4)
    s.strand([[45,-78,-11,19],[60,-39,3,27],[64,-4,10,25],[59,26,20,23]],17)

    # The thumb has its own saddle and two phalanges, ending to the side
    # of the index pad. Model the intervening gap before posing the fingers.
    thumb=[[61,-35,8,23],[64,1,16,24],[62,28,26,23],
           [54,49,37,21.5],[43,57,44,18.9],[25,68,49,17.3],
           [18,71,50,18],[-6,77,48,15.9],[-11,78,46,13.5]]
    s.strand(thumb,15)
    s.knuckle([54,49,37],26,[-.64,.71,.31])
    s.knuckle([19,71,50],24,[-1,.31,-.04])
    s.nail([-4,76,48],[-1,.22,-.14],[-.15,.22,1],11.7,13.1)
    # Joint centres are unevenly spaced, with raised middle knuckle and
    # shorter little finger. Keep the proximal skin continuous at the webs.
    rows=[]
    for i,(y,r,x,fy,tx,tz) in enumerate([
            (54,16.9,-52,36,-9,39),(17,17.5,-55,0,0,39),
            (-20,16.5,-53,-33,-5,38),(-54,14.1,-48,-62,-19,36)]):
        start=[4,19,25,24][i]
        row=[[start,y-9,-44,r+2],[-9,y,-53,r+2],[x+21,y+2,-46,r+1.8],
             [x+6,y+2,-32,r],[x,y+1,-21,r+.4],[x-1,y-1,4,r-1.4],
             [x,y-2,12,r-.7],[x+6,y-6,25,r-1.7],
             [x+13,y-9,32,r-1.3],[(x+tx+12)*.5,fy+3,tz,r-3.1],
             [tx,fy,tz,r-3.5],[tx+4,fy-1,tz-1,r-5.3]]
        s.strand(row,3.4)
        s.knuckle(row[2][:3],26)
        s.knuckle(row[4][:3],23,[-.22,-.04,1])
        s.knuckle(row[8][:3],20,[.86,-.24,.45])
        s.nail([tx-2,fy,tz],[1,-.17,-.08],[.04,-.04,1],r*.55,r*.704)
        rows.append(row)
    def rig(pts):
        # Bind each vertex once to the nearest part of a digit, using
        # arclength along its own centreline. Wrist and web stay stationary.
        best=np.full(len(pts),1e6)
        bind=np.zeros((len(pts),4))
        def ramp(a,b,x):
            u=sat((x-a)/(b-a))
            return u*u*(3-2*u)
        for finger,line in enumerate(rows+[thumb]):
            for j,(start,end) in enumerate(zip(v(line),v(line[1:]))):
                d=end[:3]-start[:3];q=pts-start[:3]
                t=sat((q@d)/(d@d))
                dist=norm(q-t[:,None]*d)-start[3]-t*(end[3]-start[3])
                near=dist<best
                best[near]=dist[near]
                at=j+t[near]
                if finger==4:
                    bind[near]=np.stack([at*0+1,at*0,at*0,ramp(1.8,5.8,at)],axis=1)
                else:
                    bind[near]=np.stack([at*0+finger/4,ramp(1.6,3.45,at),
                                        ramp(3.1,5.4,at),ramp(6.1,9.1,at)],axis=1)
        return bind
    s.rig=rig
    s.emit('assets/right.mesh')
if __name__=='__main__':
    left()
    right()
