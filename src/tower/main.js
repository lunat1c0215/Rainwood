import {wildlife,shoreLife,closeLife} from './wildlife.js'
import * as T from 'three'
const W=512,H=288,Y=169
let seed=8657
function r(n=1){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296*n}
const pick=a=>a[Math.floor(r(a.length))]
function canvas(read=false){let c=document.createElement('canvas');c.width=W;c.height=H;return c.getContext('2d',{willReadFrequently:read})}
let world=canvas(),front=canvas(true),c=world
function box(x,y,w,h,k){c.fillStyle=k;c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))}
function line(x,y,u,v,k,w=1){let n=Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y)))||1;for(let i=0;i<=n;i++)box(x+(u-x)*i/n,y+(v-y)*i/n,w,w,k)}
function oval(x,y,w,h,k){for(let i=-h;i<=h;i++){let d=Math.round(w*Math.sqrt(1-i*i/h/h));box(x-d,y+i,2*d+1,1,k)}}
function grad(x,y,d,a){let g=c.createRadialGradient(x,y,0,x,y,d);g.addColorStop(0,a);g.addColorStop(1,'transparent');box(x-d,y-d,d*2,d*2,g)}
function wash(y,h,a,b){let g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(1,b);box(0,y,W,h,g)}
wash(0,Y,'#75b5b8','#def5ce');grad(211,92,134,'#fffcd8')
function pine(x,y,h,k,lean=0,bark=k){
 let t=y-h;const dx=j=>lean*Math.max(0,1-j/(h*.58))**1.6;for(let j=0;j<h;j++)box(x-1+dx(j),t+j,Math.max(1,h/50),1,bark)
 for(let j=2;j<h*.87;j+=1+r(h*.045)){
 let a=(.03*h+j*.17)*(.52+r(.58))
 for(let s of [-1,1]){
 let b=a*(.65+r(.5));for(let i=0;i<b;i++){
 let z=t+j+i*.48;box(x+dx(j)+s*i,z,1,1+r(2)+a*.31*(1-i/b),k)
 if(r()<.23)line(x+dx(j)+s*i,z,x+dx(j)+s*(i+1),z-2-r(2),k)
 }}}
}
// Backlit woodland: broadleaf crowns above layered trunks and understory.
const woods=[
 ['#88b6ac','#93bfb0','#9fc8b3','#b9d9bd'],
 ['#508e8a','#5c9c90','#76af99','#9bc6a6'],
 ['#296867','#347e72','#49927c','#71ae88'],
 ['#15474f','#1b5c58','#25715d','#428d69']
]
const barkTones=[['#8aaa9f','#9bb9aa'],['#5a837e','#73958a'],['#3b5d59','#526f62'],['#253d42','#3c514b']]
// Tapered, curved limbs; roots stay locked to the forest floor.
function limb(x,y,m,n,u,v,a,b,k){
 let steps=Math.ceil(Math.hypot(u-x,v-y)*1.3)
 for(let j=0;j<=steps;j++){
 let t=j/steps,g=1-t,w=g*a+t*b
 let X=g*g*x+2*g*t*m+t*t*u,Y=g*g*y+2*g*t*n+t*t*v
 box(X-w*.5,Y-w*.5,w,w,k)
 }}
function elder(x,y,w,side,layer,wind){
 const prior=seed;seed=4981+x
 const [k,light]=barkTones[layer],p=woods[layer]
 let at=h=>x+side*(Math.sin(h*.042)*w*.23+h*.062)
 for(let s of [-1,1]){
 limb(x,y-35,x+s*w*.35,y-6,x+s*w*1.38,y-1,w*.56,2,k)
 const fork=42+r(51)+(s===side?12:0),a=at(fork),b=y-fork
 let reach=s*(w*.6+14+r(34)),rise=18+r(32)
 let elbow=a+reach*(.42+r(.25)),ey=b-rise*(.22+r(.54))
 let tip=a+reach,ty=b-rise,rad=w*(.32+r(.25))
 limb(a,b,a+reach*.18,b-r(18),elbow,ey,rad,rad*.64,k)
 limb(elbow,ey,tip-s*r(13),ey+r(9)-6,tip,ty,rad*.65,2,k)
 limb(elbow,ey,elbow-s*r(6),ey-14,elbow+s*(r(28)-10),ey-23-r(21),rad*.45,1,k)
 for(let j=0;j<10;j++)clump(tip+wind*.38+r(32)-16,ty-r(22),6+r(9),4+Math.floor(r(7)),p)
 for(let j=0;j<5;j++)clump(elbow+r(15)-8,ey-rad*.34-r(4),3+r(6),2+Math.floor(r(3)),p)
 const lianas=1+Math.floor(r(3))
 for(let j=0;j<lianas;j++){
 let vx=elbow+r(10)-5,len=7+r(26),phase=r(6)
 for(let n=0;n<len;n++){
 let u=vx+Math.sin(phase+n*.21)*1.2+wind*.52*(n/len)**2
 box(u,ey+n,1,1,p[0])
 if(r()<.19)box(u+r(3)-1.5,ey+n,2,2,p[1])
 }}
 }
 for(let h=0;h<y+5;h++){
 let u=at(h),d=w*(.51-.0016*h+.39*Math.exp(-h/14))+.75*Math.sin(h*.19)
 box(u-d,y-h,d*2,1,k)
 for(let j=0;j<5;j++){
 let q=(j-2)*.37+.095*Math.sin(h*.086+j*3)
 box(u+q*d,y-h,Math.max(1,d*.18),1,j===1||j===4?light+'57':'#132e3812')
 }
 }
 for(let j=0;j<10;j++){
 let h=30+r(67),u=at(h)+side*w*(.13+r(.2))
 clump(u,y-h,2+r(3),1+Math.floor(r(3)),p.slice(0,3))
 }
 for(let j=0;j<14;j++)clump(at(108)+wind*.56+r(56)-28,22+r(26),8+r(12),5+Math.floor(r(8)),p)
 seed=prior
}
function woodland(dir){
 let saved=seed;seed=55103
 for(let [i,p] of woods.entries()){
 let base=146+i*5
 for(let x=55;x<435;x+=6+i*4+r(10+i*3)){
 let dist=Math.abs(x-209),gap=[0,16,47,88][i]
 let high=dist>gap
 let h=high?92+r(80)+i*7:24+r(26)
 if(i===3&&!high)continue
 let y=base-h,thick=2+i*2+Math.floor(r(2+i)),tilt=r(22)-11
 let sway=dir*(.29+r(.51))
 const [trunk,litBark]=barkTones[i]
 if(r()<.19){pine(x,base,h,p[0],sway,trunk);continue}
 let cx=x+tilt
 line(x,base-thick,x+tilt*.33,base-h*.46,trunk,thick)
 line(x+tilt*.33,base-h*.46,cx,y,trunk,Math.max(1,thick-1))
 line(x+1,base-4,x+tilt*.33,base-h*.46,litBark)
 for(let j=0;j<5;j++){
 let sign=j%2?1:-1
 let dy=h*(.1+r(.42)),u=cx+sign*(6+r(15)+i*3),v=y+dy-8-r(12)
 let split=cx-tilt*dy/h
 line(split,y+dy,u,v,trunk,1+Math.floor(i/2))
 line(u,v,u+sign*5,v-8,trunk)
 for(let k=0;k<4;k++){
 let w=4+r(6+i*2),dh=3+Math.floor(r(5+i))
 clump(u+r(18)-9+sway,v+r(14)-10,w,dh,p)
 }
 }
 for(let k=0;k<7;k++)clump(cx+r(28)-14+sway,y+r(21)-14,7+r(11),5+Math.floor(r(7)),p)
 }
 if(i===0)elder(223,base,12,-1,i,dir)
 if(i===1){elder(165,base,17,-1,i,dir);elder(257,base,16,1,i,dir)}
 if(i===2){elder(137,base,26,1,i,dir);elder(290,base,24,-1,i,dir)}
 if(i===3){elder(90,base,30,-1,i,dir);elder(401,base,32,1,i,dir)}
 // Bushes follow a broken shoreline rather than a flat horizon.
 for(let x=83;x<355;x+=2+r(5)){
 let d=Math.abs(x-207)
 if(d<[0,5,23,66][i])continue
 let h=3+Math.floor(r(6)+Math.min(10,d*.064))
 clump(x,base-h*.6+Math.sin(x/13)*4,6+r(9),h,p)
 }
 wash(base-65,68,'#a0d4bb00',['#cbe9d4ae','#bfdfc8ac','#a8dcca99','#7ac3b25e'][i])
 if(i===1)grad(209,103,78,'#f5ffcb85')
 }
 seed=saved
}
const atlas=canvas(),forestSeed=seed;atlas.canvas.height=H*7
for(let dir of [-3,-2,-1,1,2,3,0]){
 c=dir?canvas():world
 if(dir)c.drawImage(world.canvas,0,0)
 seed=forestSeed
for(let [i,k] of ['#a3cabc','#76afaa','#498e91','#246774','#124554'].entries()){
 let y=145+i*6
 for(let x=-6;x<530;x+=2+r(4+i*3)){
 let d=Math.abs(x-210)/220
 let h=17+r(33)+d*(65+r(58))+10*Math.sin(x/29+i*2)
 if(i>=3&&d<.39+(i-3)*.28+.08*Math.sin(x/11))continue
 pine(x,y,h*(i===4?1.52:1),k,dir*(.76+.52*Math.abs(Math.cos(x*23))));box(x-6,y-h*.26,13,h*.26+1,k)
 }
 wash(y-49,51,'#b2e7cf00',i===4?'#65b9af55':'#c4e6cfcc')
 for(let j=0;j<80;j++)oval(r(W),y-r(20),r(60),1,'#daf8df12')
}
 woodland(dir)
 atlas.drawImage(c.canvas,0,(dir+3)*H)
}
seed=421
 for(let x=-8;x<59;x+=8)pine(x,163,119+r(70),'#1b5054')
 for(let j=0;j<36;j++)clump(r(52),96+r(63),7+r(12),5+Math.floor(r(8)),woods[3])
 wash(161,9,'#6faea300','#396f74')
// Stepped banks: the farther shelves disappear into the mist.
const inletProfile=new Uint8Array(W).fill(169)
function shelf(a,b,base,tip,depth,p){
 let dir=Math.sign(b-a)
 for(let x=a;x!==b;x+=dir){
 let t=(x-a)/(b-a),y=Math.round(base+(tip-base)*t+1.1*Math.sin(t*5)+.45*Math.sin(x*.61))
 let h=Math.ceil(depth*(1-.74*t)+r(1.6))
 box(x,y-h,1,h,p[0]);box(x,y-h,1,Math.ceil(h*.54),p[1])
 if(r()<.72)box(x,y-h,1,1,p[3])
 if(r()<.2)box(x,y-1,1,1,p[2])
 inletProfile[x]=y
 if(x%4===0&&t<.89)clump(x,y-h,3+r(5),1+Math.floor(r(4)),p)
 if(r()<.46)grass(x,y-h,1+r(4),pick(p.slice(1)))
 }
}
for(let x=128;x<270;x++)inletProfile[x]=149+Math.round(Math.sin(x*.16)*.48)
shelf(130,198,152,149,4,['#427b76','#5b9383','#6ba187','#84b297'])
shelf(268,213,155,151,5,['#3c7370','#558b78','#6da287','#89b89c'])
shelf(128,182,163,155,6,['#255552','#367463','#558b69','#7ea67a'])
shelf(269,224,163,158,8,['#244f50','#396b58','#528659','#7aa570'])
shelf(269,240,169,164,5,['#153f44','#2d604d','#48805c','#6c965a'])
for(let x=128;x<270;x++)c.clearRect(x,inletProfile[x],1,H-inletProfile[x])
function boulder(x,w,h){
 const base=inletProfile[x]-1
 for(let j=0;j<h;j++){
 let t=j/h,l=Math.floor(w*(1-t*.65)),v=x-l+Math.round(t*w*.35)
 box(v,base-j,l*2+1,1,j===0?'#214b4c':'#48625d')
 box(v,base-j,l,1,j===0?'#315659':'#658379')
 if(j>=h-2)box(v,base-j,l+2,1,j===h-1?'#92a88b':'#688752')
 }
}
for(let [x,w,h] of [[146,6,5],[157,6,5],[164,4,3],[175,3,2],[229,3,3],[249,5,4],[256,3,2]])boulder(x,w,h)
for(let [x,u] of [[233,243],[241,249],[246,251],[255,258]]){
 let y=inletProfile[x]-2
 limb(u,151,u-1,y-2,x,y,2,1,'#394f45')
 line(x,y,u-2,y-2,'#728060')
}
for(let j=0;j<9;j++)clump(242+r(19),148+r(5),4+r(4),2+Math.floor(r(4)),['#2b534e','#396a55','#50825b','#729960'])
for(let x of [148,151,169,171,227,233,236,244,247,258]){
 let y=inletProfile[x]-1,h=4+r(6)
 grass(x,y,h,'#356b58');grass(x,y,h*.73,'#578b60')
 line(x,y,x+1,y-h,'#799964');box(x+1,y-h-1,1,2,'#947749')
}
seed=3438294000
const foliage=['#092932','#0e4041','#17584e','#287059','#479262','#80b866']
function clump(x,y,w,h,p=foliage){
 oval(x,y,w,h,p[0])
 for(let j=0;j<w*h*.53;j++){
 let a=r(6.28),d=Math.sqrt(r()),u=Math.cos(a)*d,v=Math.sin(a)*d
 let n=Math.max(0,Math.min(p.length-1,Math.floor((.23-v*.55+u*.07+r(.37))*p.length)))
 box(x+w*u,y+h*v,1+r(3),1+r(2),p[n])}
}
function grass(x,y,l,k){for(let i=0;i<6;i++)line(x,y,x+(r(2)-1)*l,y-r(l),k)}
function bank(a,b,f,depth){
 for(let x=a;x<b;x++){
 let y=f(x)+r(2),z=y+depth+r(3)
 box(x,y,1,z-y,'#102e36');box(x,y,1,2+r(3),pick(foliage.slice(2,5)))
 if(r()<.45)grass(x,y,2+r(5),pick(foliage.slice(2)))
 if(r()<.23)box(x,z-2,r(7),1,'#488084')
 }}
for(let i=0;i<90;i++){let x=r(W);if(x<132||x>267)clump(x,160-r(6),5+r(10),4+Math.floor(r(7)),foliage.slice(0,4))}
bank(0,144,x=>156+x*.08+Math.sin(x/9),6)
// A narrow shelf of exposed earth and stone below the grassy lip.
{
 const saved=seed;seed=7819
 const lip=x=>Math.floor(169+3*Math.sin((x-58)*.08)+7*Math.exp(-(((x-126)/19)**2))-Math.max(0,x-138)*.48)
 for(let x=47;x<=149;x++){
 let foot=lip(x),top=foot-6-Math.floor(r(2))
 box(x,top,1,foot-top,'#213331')
 box(x,top,1,3+r(2),pick(['#544b39','#455044','#485144']))
 box(x,top-1,1,2,pick(['#315a3b','#527044','#6c8850']))
 if(r()<.52)grass(x,top,3+r(5),pick(foliage.slice(2,5)))
 }
 for(let [x,w,h] of [[58,8,5],[74,5,4],[86,9,6],[98,4,3],[107,6,4],[117,7,6],[126,4,3],[133,6,5],[140,4,3]]){
 let y=lip(x)
 for(let j=0;j<h;j++){
 let half=Math.max(1,Math.floor(w*(1-.58*(j/h)**2)))
 box(x-half,y-j,2*half,1,j===0?'#102d31':'#344747')
 box(x,y-j,half,1,j===0?'#1e3938':'#556562')
 if(j===h-1)box(x-half+1,y-j,2*half-1,1,'#829177')
 }
 if(w>5)clump(x-2,y-h,4,2,['#244733','#416637','#628344'])
 }
 seed=saved
}
// Separate log silhouette: only the part above the waterline is mirrored.
const logLayer=canvas()
{
 const prior=seed;seed=7153;c=logLayer
 const moss=['#153e35','#295d41','#4b7f4d','#86a860']
 const top=x=>149+(x-111)*.315
 line(110,164,144,169,'#152d2d',3)
 line(151,165,146,152,'#36443a',3);line(147,155,141,151,'#36443a',2)
 line(148,154,149,148,'#374338');box(149,148,1,1,'#b99964')
 line(162,166,169,158,'#3c4338',2);line(168,160,172,159,'#574c37')
 for(let j=0;j<13;j++){
 let x=178+[1,0,4,1,3,0,1,1,3,0,0,2,0][j]
 line(111,149+j,x,top(x)+j,j<4?'#64583f':j<8?'#473e33':'#233535')
 line(x-3,top(x)+j-1,x,top(x)+j,j<4?'#ba9363':'#74573d')
 }
 for(let i=0;i<58;i++){
 let x=116+r(56),y=top(x)+2+r(9),w=2+r(6)
 line(x,y,x+w,y+w*.315,pick(['#3c3329','#655439','#233331','#726247']))
 }
 oval(177,175,4,6,'#684b34');oval(178,175,3,5,'#ae8653')
 line(177,175,181,171,'#5b422f');line(176,175,176,171,'#775435')
 for(let i=0;i<20;i++){
 let x=112+r(57),y=top(x)
 clump(x,y,2+r(4),1+Math.floor(r(3)),moss)
 if(r()<.4)box(x,y,1,r(5)+2,'#457257')
 }
 for(let i=0;i<14;i++){
 let x=106+r(32)
 clump(x,159+r(6),3+r(4),2+Math.floor(r(3)),moss)
 }
 for(let x=120;x<145;x+=3)grass(x,165+r(3),4+r(4),pick(moss))
 c=world;seed=prior
}
bank(253,512,x=>164+4*Math.sin(x/32)-.023*(x-253),10)
for(let x=406;x<524;x+=12+r(18))pine(x,165,128+r(110),'#0c3740')
{
 const prior=seed;seed=871
 for(let x=392;x<516;x+=11+r(11)){
 let y=60+r(45)
 limb(x,151,x-4,y,x+4,27,4,2,'#12313a')
 for(let j=0;j<14;j++)clump(x+r(28)-12,y-r(58),5+r(8),3+Math.floor(r(5)),['#0e333b','#123f42','#174847','#22524b'])
 }
 seed=prior
}
// Rainwatch: masonry foot, timber galleries and a bell-shaped slate spire.
const roofLine=new Float32Array(W).fill(999)
function arch(x,y,w,h,k){
 oval(x,y+w,w,w,k);box(x-w,y+w,w*2+1,h-w,k)
}
function lancet(x,y,w,h){
 arch(x,y-2,w+2,h+3,'#22212a');arch(x,y,w,h,'#f89739')
 arch(x,y+1,w-1,h-2,'#ffe199')
 box(x,y,1,h,'#733e2f');box(x-w,y+w+1,w*2+1,1,'#63302a')
 box(x-w-2,y+h,2*w+5,2,'#321f23')
 box(x-w-1,y+h,2*w+3,1,'#ab6e45')
 grad(x,y+h*.52,w*3.9,'#ff982b66')
}
function stone(x,y,w,h,shade){
 box(x,y,w,h,'#233239')
 const colors=shade?['#344246','#435052','#3b4546','#414947']:['#666760','#74716a','#576162','#797367','#67706a']
 for(let j=1;j<h;j+=4){
 for(let i=0;i<w;){
 let z=Math.min(w-i,5+Math.floor(r(7)))
 box(x+i,y+j,z-1,3,pick(colors))
 if(r()<.65)box(x+i,y+j,Math.max(1,z-3),1,shade?'#54605c':'#92907b')
 i+=z
 }}
}
function beam(x,y,u,v){
 line(x,y,u,v,'#281e22',3);line(x,y,u,v,'#754b37')
}
function ledge(x,y,w){
 box(x,y,w,5,'#201e26');box(x,y,w,1,'#ac7a4e');box(x+1,y+1,w-2,2,'#593626')
}
function tower(){
 stone(318,124,44,40,false);stone(362,124,18,40,true)
 for(let x of [315,357,376]){
 stone(x,135,7,28,x>360);box(x-1,134,9,2,'#474b47')
 box(x-2,158,11,6,'#364340')
 }
 arch(337,133,12,30,'#263039');arch(337,135,10,28,'#99917b')
 arch(337,137,8,26,'#2d2224');arch(337,139,6,23,'#66412e')
 for(let x=332;x<344;x+=3)box(x,144,1,18,'#3e2b27')
 arch(337,140,4,7,'#ffbd59')
 for(let i=-1;i<=1;i++)box(337+i*3,141,1,6,'#54312a')
 for(let y of [149,158])box(331,y,13,1,'#201f25')
 box(341,153,2,2,'#efac4a')
 for(let i=0;i<4;i++){
 box(326-i*2,161+i*2,22+i*3,2,'#374245')
 box(326-i*2,161+i*2,22+i*3,1,'#89816a')
 }
 lancet(369,138,2,10)
 line(354,137,348,137,'#1d2026',2);box(350,138,1,4,'#241d24')
 box(348,141,5,8,'#24202a');box(349,142,3,5,'#ffde75')
 grad(350,145,18,'#ff922d9c');grad(337,144,14,'#ff9b3544')
 for(let [y,x,w] of [[104,316,65],[80,319,59]]){
 box(x,y,w,25,'#352729')
 box(x+3,y+1,39,23,'#b19670');box(x+44,y+1,w-46,23,'#706254')
 for(let j=0;j<70;j++)box(x+3+r(36),y+2+r(20),2,1,'#704b343b')
 for(let u of [x,x+20,x+41,x+w-3])beam(u,y,u,y+23)
 beam(x+2,y+4,x+17,y+22);beam(x+24,y+21,x+40,y+4)
 beam(x+44,y+20,x+w-4,y+5)
 box(x,y,w,5,'#211b2388')
 lancet(x+11,y+6,4,13);lancet(x+31,y+6,4,13);lancet(x+50,y+7,3,11)
 ledge(x-3,y+20,w+6)
 }
 for(let x of [312,324,353])beam(x,124,x+7,132)
 ledge(307,124,56)
 for(let x=308;x<363;x+=5)box(x,117,2,7,'#422b26')
 box(307,116,56,2,'#312128');box(307,116,56,1,'#bc8450')
 for(let x of [307,334,360]){box(x,113,3,12,'#32252a');box(x,113,3,1,'#c49464')}
 stone(322,49,10,24,false);box(320,47,14,4,'#273038');box(321,47,12,1,'#77847b')
 for(let x=320;x<=333;x++)roofLine[x]=47
 line(347,28,347,44,'#202532',2);oval(348,33,2,2,'#ba9256')
 line(341,29,354,29,'#483637');line(354,29,351,27,'#483637')
 for(let j=0;j<=46;j++){
 let f=j/46,w=Math.floor(1+23*f+16*f**3),y=35+j
 for(let i=-w;i<=w;i++){
 let x=348+i
 roofLine[x]=Math.min(roofLine[x],y)
 let edge=i/w, seam=(j+Math.floor(Math.abs(edge)*3))%5
 let k=edge<-.58?'#416176':edge<.16?'#2c465e':edge<.76?'#20364b':'#16293a'
 if(seam===0)k='#152737'
 else if(seam===1&&r()<.64)k=edge<0?'#557689':'#355161'
 if(Math.abs(i)===w||Math.abs(i+Math.round(w*.26))===0)k=i<0?'#709399':'#172233'
 box(x,y,1,1,k)
 }}
 ledge(308,81,81);box(309,81,78,1,'#68827c')
 // Small dormer set into the front roof slope.
 for(let j=0;j<12;j++)box(340-j,58+j,j*2+1,11,'#523932')
 line(340,56,328,69,'#192731',3);line(340,56,351,69,'#182532',3)
 line(340,56,328,69,'#8fa6a0')
 lancet(341,65,3,10)
 for(let [x,y,n] of [[317,126,25],[379,106,34],[360,126,10],[321,85,14],[376,84,9]]){
 for(let j=0;j<n;j++){
 let u=x+Math.sin(j*.52)*2
 box(u,y+j,1,2,'#183e39')
 if(r()<.74)box(u+r(6)-3,y+j,2+r(2),2,pick(foliage.slice(1,5)))
 }}
 for(let j=0;j<72;j++){let x=316+r(65);if(x<326||x>347)box(x,157+r(6),1+r(3),2,pick(foliage.slice(0,4)))}
}
tower()
// Low lakeside wing, tucked behind the tower's corner buttress.
function annex(){
 // A squat stone storehouse with a wet, flat roof and timber fascia.
 stone(382,130,52,31,false);stone(434,130,14,31,true)
 for(let x of [383,411,431,445])beam(x,131,x,158)
 box(382,130,66,6,'#17212a7a')
 box(385,133,26,26,'#211d23')
 for(let i=0;i<8;i++){
 let x=386+i*3
 box(x,135,3,22,pick(['#714836','#865b40','#78533b','#654434']))
 box(x,135,1,22,'#493029')
 box(x+1,137+r(6),1,3+r(5),'#be895338')
 }
 for(let x of [386,398]){
 box(x,135,1,23,'#382723')
 for(let y of [136,153]){
 box(x,y,12,3,'#4e3529');box(x,y,12,1,'#946749')
 box(x+(x===386?0:6),y+1,6,2,'#22292c')
 box(x+(x===386?4:7),y+1,1,1,'#909181')
 }
 let a=x===386?1:10,b=11-a
 line(x+a,151,x+b,139,'#493028',2)
 line(x+a,150,x+b,138,'#ad794b')
 }
 box(397,135,2,22,'#2a2020')
 box(395,144,6,2,'#232629');box(397,145,2,2,'#bf8b4a')
 box(385,133,26,2,'#302329')
 box(415,135,15,9,'#20232a');box(416,136,13,6,'#df8b37')
 box(416,138,13,3,'#ffd37c')
 for(let x of [419,423,427])box(x,136,1,6,'#543728')
 box(414,143,17,1,'#997045');grad(422,139,14,'#ff982c55')
 for(let y of [136,139,142])box(437,y,6,2,'#202c31')
 for(let j=0;j<5;j++){
 let x=383-j
 box(x,121+j,69,1,j===0?'#71908d':'#314955')
 for(let i=0;i<9;i++)box(x+r(65),121+j,2+r(3),1,pick(['#517078','#273e48','#43606a']))
 }
 for(let x=379;x<=451;x++)roofLine[x]=Math.min(roofLine[x],121+Math.max(0,383-x))
 box(379,125,73,7,'#162630');box(379,125,73,1,'#789490')
 box(380,127,71,3,'#503c31');box(380,127,71,1,'#896046')
 for(let x=382;x<452;x+=12)box(x,127,2,5,'#23282c')
 for(let i=0;i<28;i++){
 let x=430+r(20);box(x,123+r(3),2,2,pick(foliage.slice(1,4)))
 }
 for(let j=0;j<11;j++)box(445+Math.sin(j)*2,125+j,3,2,pick(foliage.slice(1,4)))
 // Crate under the high window.
 box(415,147,13,12,'#322725');box(416,148,11,9,'#785239')
 line(416,156,426,148,'#bc8754')
 for(let y of [148,156])box(416,y,11,1,'#a4764e')
}
annex()
// Keep environmental scattering independent of the building geometry.
seed=2377547730
for(let i=0;i<46;i++){let x=265+r(207);if(x<316||x>363)clump(x,162-r(4),4+r(9),3+Math.floor(r(6)))}
// Quayside: isolate detail randomness from the rest of the forest.
function quay(){
 for(let i=0;i<12;i++)r()
 const resume=seed
 // Recessed landing, cobbles leading up to the storeroom.
 box(343,161,66,6,'#283839')
 for(let j=0;j<3;j++){
 let u=342+j*2
 while(u<406){
 let w=4+Math.floor(r(7)),y=161+j*2-Math.floor((u-343)/23)
 box(u,y,w,2,pick(['#555950','#676859','#505754','#696553']))
 box(u+1,y,w-2,1,pick(['#8b8871','#8b8469','#747867']))
 u+=w+1
 }}
 box(384,156,27,3,'#393937');box(385,156,25,1,'#a49874')
 for(let i=0;i<4;i++){
 let x=326-i*2,y=161+i*2
 box(x,y,22+i*3,2,'#393b37');box(x,y,21+i*3,1,'#989178')
 box(x+3+r(14),y,1,1,'#55594f');box(x+8,y,6,1,'#bba070')
 }
 for(let x=345;x<409;x+=6){
 let y=168-Math.floor((x-345)/20)
 box(x,y,6,5,'#1c3032');box(x,y,5,3,pick(['#43504c','#374747','#4b5650']))
 box(x,y,4,1,'#637369')
 if(r()<.68)box(x-1,y+1,3,1+r(3),'#286054')
 }
 for(let i=0;i<25;i++){
 let x=349+r(66),y=168-Math.floor((x-345)/20)+r(3)
 grass(x,y,2+r(3),pick(foliage.slice(2,5)))
 if(i%3===0)box(x,y-3,1,1,'#eab960')
 }
 function barrel(x,y){
 oval(x,y,6,1,'#162d30')
 box(x-4,y-10,9,10,'#372729')
 for(let i=-3;i<=3;i++)box(x+i,y-9,1,9,i%2?'#75452e':'#976441')
 for(let j of [2,7]){box(x-4,y-j,9,2,'#263236');box(x-3,y-j,4,1,'#758080')}
 oval(x,y-10,4,1,'#b78150');box(x-3,y-10,7,1,'#583828')
 }
 barrel(419,161);barrel(429,162)
 for(let x of [270,275,290,295,358,362,438]){
 let y=x<300?171:168
 grass(x,y,8,'#41755b');line(x,y,x-1,y-8,'#809156');box(x-1,y-11,1,4,'#ba8743')
 }
 // Tapered planks and damp highlights.
 for(let i=0;i<8;i++){
 let x=306-i*3,y=168+i*2+(i>4?i-4:0),w=35+i
 box(x,y,w,4,'#2d2124');box(x,y,w,i>4?2:1,pick(['#855137','#956548','#75472f','#805740']))
 box(x+2+r(7),y,5+r(10),1,'#b07950')
 box(x+w-5-r(10),y,4+r(3),1,'#668080')
 for(let u of [x+3,x+w-4])box(u,y,1,1,'#352e2c')
 }
 box(285,188,42,2,'#352825');box(285,188,42,1,'#684331')
 function rope(a,b,x,y){
 for(let i=0;i<=24;i++){
 let f=i/24
 box(a+(x-a)*f,b+(y-b)*f+13*f*(1-f),1,1,'#ad8b59')
 }}
 function post(x,y,h){
 box(x-2,y-h,5,h+1,'#231f22');box(x-1,y-h,2,h-1,'#634733')
 box(x-2,y-h,5,1,'#b3986c');box(x-1,y-h,3,1,'#856441')
 for(let i of [3,5])box(x-2,y-h+i,5,1,'#b08855')
 box(x-2,y-1,5,2,'#183537')
 }
 rope(305,161,286,175);rope(340,163,325,177)
 post(305,171,13);post(340,172,12);post(325,191,18);post(286,191,19)
 box(285,149,3,23,'#302326');box(285,150,1,21,'#836046')
 line(286,156,280,150,'#513329',2);box(277,149,13,2,'#422d26')
 box(280,151,1,4,'#272425');box(277,155,7,8,'#251f24');box(278,154,5,1,'#43342a')
 box(278,156,5,5,'#ff9b31');box(279,157,3,4,'#fff1aa')
 box(277,162,7,1,'#69402b');grad(281,158,21,'#ff932888')
 seed=resume
}
quay()
c=front
// Break the straight silhouette below the left fork.
function bole(x,s,y){
 let middle=x+s*(Math.sin(y/48)*8+Math.max(0,y-189)*.33)
 let radius=15+Math.abs(115-y)*.07
 if(s>0){
 // A single lean from the root flare to the upper fork.
 const u=Math.max(0,Math.min(1,(y-35)/166))
 const smooth=u*u*(3-2*u)
 middle=48-26*smooth+1.8*Math.sin(u*7.5+.4)+Math.max(0,y-189)*.33
 radius=12.5+5.4*u+2.4*Math.exp(-(((y-118)/23)**2))+Math.max(0,y-173)*.17
 }else{
 // The right trunk grows inward over the water from a broad root.
 const u=Math.max(0,Math.min(1,(y-27)/166))
 const lean=u*u*(3-2*u)
 middle=465+34*lean+1.65*Math.sin(7*u+.6)-Math.max(0,y-185)*.25
 radius=13+5.5*u+1.6*Math.exp(-(((y-95)/17)**2))+Math.max(0,y-160)*.18
 }
 return [middle,radius]
}
function tree(x,s){
 let k='#082327'
 for(let y=0;y<H;y++){
 let [u,w]=bole(x,s,y)
 box(u-w,y,w*2,1,k)
 // Keep the crown and shoreline seeds independent of the bark.
 for(let j=0;j<8;j++)r()
 }
 if(s>0){
 // Split to the outside of the frame, leaving a fork of sky.
 limb(24,137,16,120,7,112,16,9,k)
 limb(7,112,1,108,-12,105,9,6,k)
 limb(9,114,5,104,6,95,5,2,k)
 limb(6,101,3,98,-3,97,3,1,k)
 limb(16,123,10,115,1,111,3,1,'#0b2b2c')
 }
 // Paint wood before leaves. Branch roots share the trunk's silhouette.
 const crown=canvas(),forks=[]
 for(let i=0;i<9;i++){
 let y=r(s>0?108:79),u=x+s*(42+r(s>0?81:60))
 let start=y+39+4*Math.sin(i*4),base=bole(x,s,start)[0]
 let m=base+(u-base)*(.42+.12*Math.sin(i*5)),h=y+11+i%4*4
 let radius=10+3*Math.cos(i*3)
 limb(base,start+4,base+s*13,h+6,m,h,radius+5,radius*.75,k)
 limb(m,h,m+s*13,h-1,u,y,radius*.81,2,k)
 limb(m,h,m+s*4,y+6,m+s*13,y-8,5,2,k)
 forks.push([m,h,u,y])
 c=crown
 for(let j=0;j<9;j++)clump(u-s*r(42),y-r(13),9+r(13),6+Math.floor(r(9)),foliage.slice(0,4))
 c=front
 }
 oldBark(x,s,forks)
 const saved=seed;seed=583+x
 for(let [m,h,u,y] of forks){
 for(let j=0;j<4;j++){
 let t=r(.58)
 clump(m+(u-m)*t,h-3+(y-h)*t,2+r(5),1+Math.floor(r(3)),['#0b3030','#124033','#1b5141','#27634a'])
 }}
 if(s>0)for(let [u,v] of [[1,105],[5,109],[12,114],[14,116]])clump(u,v,3,2,['#0b2c2d','#103e34','#1a513e'])
 seed=saved
 c.drawImage(crown.canvas,0,0)
}
const vines=[],fronds=[];tree(33,1);tree(491,-1)
function barkField(x,s,forks=[]){
 const prior=seed;seed=217+x
 let center=y=>bole(x,s,y)[0]
 let width=y=>bole(x,s,y)[1]
 c.save()
 c.globalCompositeOperation='source-atop'
 c.globalAlpha=.58
 // One low-contrast bark field over the entire silhouette, including forks.
 let lo=s>0?0:362,hi=s>0?184:W
 for(let i=0;i<495;i++){
 let y=24+r(193),u=lo+r(hi-lo),w=4+r(8),h=4+r(11)
 let f=(u-center(y))*s/width(y)
 let tint=pick(['#072025','#0c2b2b','#0b2829','#0e2c2b','#092429'])
 let lean=f>.73?s*1.12:-s*.17
 for(let j=0;j<h;j+=2)box(u+j*lean+r(1.7),y+j,w+r(1.5),2,tint)
 }
 for(let [m,h,u,y] of forks){
 for(let j=0;j<6;j++){
 let t=r(1.4)-.47,xx=m+(u-m)*t,yy=h+(y-h)*t+r(9)-5
 line(xx,yy,xx+s*(2+r(7)),yy-1-r(3),pick(['#133732','#0b2628','#194037','#071f24']))
 }}
 for(let i=0;i<16;i++){
 let y=64+r(143),u=center(y)+s*(width(y)-1-r(7))
 box(u,y,1+r(2),1+r(2),'#184139')
 }
 c.restore();seed=prior
}
function oldBark(x,s,forks){
 const prior=seed;seed=217+x
 let center=y=>bole(x,s,y)[0],width=y=>bole(x,s,y)[1]
 barkField(x,s,forks)
 c.globalAlpha=.54
 for(let y of (s>0?[108,127,166,194]:[99,147,163,202])){
 let u=center(y)+s*(width(y)-3)
 for(let j=0;j<6;j++)clump(u+s*(r(10)-6),y+r(7),2+r(4),2+Math.floor(r(2)),['#0c3032','#12463d','#1e5945','#397256'])
 for(let j=0;j<4;j++)box(u+r(6)-3,y+3,1,3+r(9),'#185143')
 }
 if(s<0){for(let y of [80,84,119])clump(center(y)+width(y)-2,y,3+r(3),2,foliage.slice(0,3))}
 if(s>0){for(let y of [75,76,131])clump(center(y)-width(y)+1,y,3+r(3),2,foliage.slice(0,3))}
 c.globalAlpha=1;seed=prior
}

for(let i=0;i<160;i++){
 let x=r(W),y=24+Math.cos(x/31)*10+r(22)-40*Math.sin(x/162)
 clump(x,y,11+r(23),8+Math.floor(r(16)),foliage.slice(0,4))
 if(r()<.25){
 let buds=[]
 for(let j=0;j<r(15)+12;j++)buds.push(r()<.48?r(2):null)
 if(y>0)vines.push({x,y,buds})
 }
}
// Lift the overhanging bough only above the finial.
const lift=x=>Math.round(25*Math.exp(-((x-352)**2)/780))
const bough=canvas();bough.drawImage(front.canvas,0,0)
for(let x=277;x<431;x++){
 let h=lift(x)
 if(!h)continue
 front.clearRect(x,0,1,75-h)
 front.drawImage(bough.canvas,x,h,1,75-h,x,0,1,75-h)
}
for(let v of vines)v.y-=lift(v.x)
// Moss clings to the bough; only the trailing tendrils move.
{
 const prior=seed,mask=front.getImageData(0,0,W,155).data
 seed=873
 for(let [x,len] of [[58,14],[75,21],[81,10],[119,14],[145,9],[172,18],[179,8],[245,11],[280,17],[298,8],[390,12],[428,20],[435,9],[462,18]]){
 let y=138
 while(y>0&&!mask[(y*W+x)*4+3])y--
 if(!y)continue
 for(let j=0;j<5;j++)clump(x+r(10)-5,y-3-r(3),2+r(4),1+Math.floor(r(3)),['#0a2d31','#123f38','#1c5042','#2a654b'])
 const buds=Array.from({length:len},()=>r()<.36?r(3):null)
 vines.push({x,y:y-3,buds,curve:r(6)+1})
 }
 seed=prior
}
function shore(x){return 269-65*Math.pow(Math.abs(x-254)/256,2)+7*Math.sin(x/34)}
for(let x=0;x<W;x++){let y=shore(x);box(x,y,1,100,'#061c26')}
for(let i=0;i<225;i++){let x=r(W);clump(x,shore(x)+r(28),5+r(19),4+Math.floor(r(10)),foliage.slice(0,5))}
// Root buttresses on a near spit, separated from the far bank by open water.
{
 const saved=seed;seed=591
 let moss=['#0b302d','#154839','#28604a','#447d4a']
 for(let x=0;x<98;x++){
 let y=191+Math.floor(Math.max(0,x-33)*.32+1.5*Math.sin(x*.24)+r(2))
 let bottom=x<64?Math.floor(218+Math.min(14,(64-x)*.74)):Math.floor(218-(x-64)*.14)
 box(x,y,1,bottom-y,'#102428')
 box(x,y,1,Math.min(bottom-y,3+r(4)),'#204039')
 }
 for(let j=0;j<110;j++){
 let x=r(91),y=194+Math.max(0,x-33)*.32+r(6)
 box(x,y,2+r(4),1+r(2),pick(['#243933','#2b3730','#122a29','#354a3c']))
 }
 // Wet soil between the buttresses and the grass; hide root tips under litter.
 for(let x=18;x<90;x++){
 let u=(x-54)/36,span=Math.sqrt(1-u*u)
 let y=216+u*3-13*span+r(2)
 box(x,y,1,228+u*3-y,'#24312a')
 box(x,y+1,1,5+9*span+r(3),'#403c2e')
 }
 for(let j=0;j<184;j++){
 let x=21+r(65),y=208+r(16)+.13*(x-50)
 box(x,y,1+r(4),1+r(1.4),pick(['#273329','#504936','#303729','#374031','#192d28']))
 }
 for(let [x,y] of [[47,218],[65,215],[76,222],[56,223],[34,219]]){
 oval(x,y,3,1,'#1a2926');box(x-2,y-1,4,1,'#59604a')
 }
 const rootWood=canvas();c=rootWood
 for(let y=157;y<211;y++){
 let [u,w]=bole(33,1,y),t=(y-157)/54
 let left=u-w-10*t*t,right=u+w+18*t**3
 c.globalAlpha=Math.min(1,t*3)
 box(left,y,right-left,1,'#082327')
 }
 c.globalAlpha=1
 function root(a,b,m,n,x,y,w){
 limb(a,b,m,n,x,y,w,2,'#082327')
 }
 root(17,166,21,201,2,213,16)
 root(31,163,34,198,69,202,17)
 root(58,199,74,198,84,211,6)
 root(25,166,25,207,60,214,15)
 root(23,176,27,202,17,219,10)
 root(32,198,37,215,48,219,7)
 barkField(33,1)
 c=front;c.drawImage(rootWood.canvas,0,0)
 for(let [x,y,w,h] of [[13,201,6,4],[43,212,4,2],[57,208,3,2],[68,215,8,5],[81,214,5,4],[93,213,6,4],[104,216,3,2]]){
 oval(x,y,w,1,'#071d22')
 for(let j=1;j<h+1;j++){
 let u=Math.round(w*(1-.61*(j/h)**2))
 box(x-u,y-j,2*u,1,j===1?'#142e31':'#304544')
 box(x,y-j,u,1,j===h?'#718471':'#445d57')
 }
 if(w>5)clump(x-2,y-h,3,2,moss)
 }
 for(let [x,y] of [[6,196],[33,190],[45,192],[54,198],[67,197],[27,207],[39,211],[83,206]]){
 for(let i=0;i<4;i++)clump(x+r(7)-3,y+r(3)-2,2+r(4),2,moss)
 }
 for(let x of [50,56,62,72,75,85,88]){
 let y=192+(x-33)*.32
 grass(x,y,4+r(6),pick(moss.slice(1)))
 }
 for(let x of [72,86,89]){
 let y=192+(x-33)*.32
 line(x,y,x+2,y-9,'#658054');box(x+2,y-11,1,3,'#9b7646')
 }
 for(let j=0;j<18;j++){let x=14+r(49);clump(x,222+(x-14)*.13+r(5),3+r(5),2+Math.floor(r(3)),moss.slice(0,3))}
 seed=saved
}
function fern(x,y,h){
 for(let j=-3;j<=3;j++){
 let d=h*j*.39,b=h*(1-r(.35))
 fronds.push({x,y,d,b,j})
 }}
limb(472,108,452,89,413,93,7,2,'#082327')
line(413,92,435,91,'#19473e');line(420,92,416,88,'#143632',2)
const fixed=front,details=canvas()
front=canvas();c=details
for(let i=0;i<38;i++){let x=r(W);fern(x,shore(x)+r(39),8+r(18))}
for(let x of [62,76,89,405,417,447,143,152]){
 let y=shore(x)+7,h=5+Math.floor(r(10));box(x,y-h,3,h,'#d89460')
 oval(x+1,y-h,h*.57,3,'#bf4e25');oval(x,y-h-2,h*.44,2,'#ff9234');box(x-2,y-h-3,2,2,'#ffdf90')
}
for(let i=0;i<95;i++){let x=r(W);box(x,shore(x)+r(25),2,2,pick(['#c7d95c','#6fb451','#ffb54d']))}
// Understory: keep a separate seed so the rain and forest remain unchanged.
const meadow=canvas(),tufts=[]
{
 const saved=seed;seed=27751;c=meadow
 const caps=[62,76,89,405,417,447,143,152]
 function leaf(x,y,dx,dy,hue,vein){
 let width=1+Math.floor(r(2))
 for(let i=0;i<=9;i++){
 let f=i/9,b=Math.round(width*4*f*(1-f))
 let u=x+dx*f,v=y-dy*f-1.7*Math.sin(Math.PI*f)
 box(u-b,v,2*b+1,1,hue)
 if(i>2)box(u,v,1,1,vein)
 }}
 for(let [x,z,w,h] of [[20,27,13,7],[49,32,10,6],[114,13,13,8],[184,15,9,5],[312,20,14,8],[365,12,10,6],[460,26,15,9],[493,32,10,6]]){
 let y=Math.floor(shore(x)+z)
 oval(x,y,w+3,3,'#061b22')
 for(let j=0;j<h;j++){
 let a=Math.floor(w*(1-.62*(j/h)**2))
 box(x-a+j*.22,y-j,a*2,1,j<2?'#102d32':'#26484a')
 box(x-a+j*.22,y-j,a*.82,1,j<2?'#193337':'#3a5955')
 if(j>h*.68)box(x-a+j*.22,y-j,a*1.75,1,'#52716b')
 }
 for(let i=0;i<7;i++)clump(x-w*.7+r(w),y-h+r(3),2+r(3),1+Math.floor(r(2)),['#173e37','#275643','#448154','#759a5d'])
 for(let i=0;i<5;i++)oval(x+r(3*w)-w*1.5,y+r(4),1+r(2),1,'#304b48')
 }
 for(let i=0;i<152;i++){
 let x=r(W),depth=14+r(58),y=shore(x)+depth
 if(y>299)continue
 let dark=depth>35
 for(let j=0;j<5;j++)leaf(x,y,r(19)-9,3+r(10),pick(dark?['#092b30','#0a3634','#0f3d38']:['#103a38','#145143','#1a5946']),dark?'#195044':'#34795b')
 }
 for(let i=0;i<125;i++){
 let x=r(W),y=shore(x)+r(36)+2
 if(y>294||caps.some(a=>Math.abs(x-a)<6&&y<shore(x)+15))continue
 let h=5+r(10),blades=[]
 for(let j=0;j<5;j++)blades.push([r(14)-7,h*(.45+r(.7)),pick(['#175540','#287559','#3c855b','#579459']),r()<.065])
 tufts.push({x,y,h,blades})
 }
 for(let [cx,z,petal] of [[31,15,'#91bccc'],[96,15,'#ffe8a2'],[131,7,'#9bbce6'],[203,10,'#b9dada'],[286,6,'#ffda82'],[344,13,'#a3b4ea'],[389,12,'#ffdea0'],[471,11,'#b3bce9']]){
 for(let i=0;i<5;i++){
 let x=cx+r(16)-8,y=shore(x)+z+r(6),u=x+r(9)-4,v=y-7-r(12)
 line(x,y,u,v,'#5a9657')
 leaf(x,y,4,5,'#1d6344','#468452')
 box(u-1,v,3,1,petal);box(u,v-1,1,3,petal);box(u,v,1,1,'#eda43c')
 }}
 c=details;seed=saved
}
function grassFrame(t){
 for(let {x,y,h,blades} of tufts){
 let shift=bend(t,x,x)*h*.14
 for(let [dx,dy,k,dew] of blades){
 let u=x+dx+shift,v=y-dy,m=x+dx*.28+shift*.22
 line(x,y,m,y-dy*.6,'#154e40')
 line(m,y-dy*.6,u,v,k)
 if(dew){
 box(u,v,1,2,'#6caf9c')
 c.globalAlpha=.38+.55*Math.max(0,noise(t*1.3+x+dy))
 box(u,v,1,1,'#e6fff1');c.globalAlpha=1
 }
 }}
}
// Separate wind from rigid silhouettes. Only the free ends flex.
function noise(t){
 let n=Math.floor(t),f=t-n
 function value(k){let h=Math.sin(k*37.71+1.23)*43758.545;return 2*(h-Math.floor(h))-1}
 return value(n)+(value(n+1)-value(n))*f*f*(3-2*f)
}
function gust(t){return noise(.56*t)*.78+noise(t*1.42+15)*.38}
function bend(t,x,id){
 return -.28-gust(t+x*.002)+.27*noise(1.8*t+id*17)+.11*noise(3.7*t+id*8)
}
function foliageFrame(t){
 c=front;c.clearRect(0,0,W,H);c.drawImage(fixed.canvas,0,0)
 for(let {x,y,buds,curve} of vines){
 let dx=bend(t,x,x)*buds.length*.18
 for(let j=0;j<buds.length;j++){
 let f=j/buds.length,u=x+dx*f*f+(curve?1.45*Math.sin(curve+j*.31):0),v=y+j*2
 box(u,v,1,2,'#10383b')
 if(buds[j]!=null)box(u-buds[j],v,curve?2:3,curve?3:4,curve?'#235644':'#175047')
 }}
 for(let {x,y,d,b,j} of fronds){
 let dx=bend(t-j*.035,x,x+j*.014)*b*.113
 for(let i=0;i<16;i++){
 let f=i/16,offset=dx*f*f
 let u=x+d*f+offset,v=y-b*(f*1.8-f*f*Math.abs(j)*.38)+offset*j*.12
 let k=foliage[2+Math.floor(i/7)]
 line(u,v,u-(1-f)*5,v-3,k);line(u,v,u+(1-f)*5,v-3,k)
 }}
 c.drawImage(meadow.canvas,0,0);grassFrame(t)
 c.drawImage(details.canvas,0,0)
}
foliageFrame(0)
let air=canvas(),fx=canvas(),renderer=new T.WebGLRenderer({antialias:false})
renderer.setSize(W,H,false);document.body.appendChild(renderer.domElement)
function tex(ctx){
 let t=new T.CanvasTexture(ctx.canvas);t.minFilter=t.magFilter=T.NearestFilter;t.generateMipmaps=false;return t
}
// Signed surface slopes, written only around actual impacts.
const slopes=new Uint8Array(W*H*2)
const normals=new T.DataTexture(slopes,W,H,T.RGFormat)
function ripple(x,y,u,radius,curve,power){
 let r0=radius*u**curve,aspect=.29+.0016*(y-Y),extent=Math.ceil(r0+3),height=Math.ceil(extent*aspect)
 for(let j=Math.floor(y-height);j<=y+height;j++)for(let i=Math.max(0,Math.floor(x-extent));i<=Math.min(W-1,x+extent);i++){
 let dx=i+.5-x,dy=(j+.5-y)/aspect,d=Math.hypot(dx,dy),q=(d-r0)*.87
 if(Math.abs(q)>2||d<.01)continue
 let amp=242*power*q*Math.exp(-q*q)*(1-u)**1.12/d
 let k=((H-1-j)*W+i)*2
 slopes[k]=Math.max(0,Math.min(255,Math.round(slopes[k]+dx*amp)))
 slopes[k+1]=Math.max(0,Math.min(255,Math.round(slopes[k+1]+dy*amp)))
 }}
// The keel follows the projected edges of the pier. Store the waterline
// per column so the reflected hull meets the lake all along its length.
const dinghy=canvas(),keel=new Uint8Array(W),rimY=new Uint8Array(W)
const keelMap=new T.DataTexture(keel,W,1,T.RedFormat)
function skiff(t){
 c=dinghy;c.clearRect(310,163,80,63);keel.fill(0);rimY.fill(255)
 let bob=Math.round(.82*Math.sin(t*1.73)+.34*noise(t*1.5)),drift=Math.round(1.25*noise(t*.58+8))
 let pitch=.033*Math.sin(t*1.62+.8)
 function pt(x,y){return [x+drift,Math.round(y+bob+(x-352)*pitch)]}
 function stroke(a,b,k,w=1){line(...pt(...a),...pt(...b),k,w)}
 function path(a,k,w=1){for(let i=1;i<a.length;i++)stroke(a[i-1],a[i],k,w)}
 function fill(points,k,mask=false){
 let p=points.map(v=>pt(...v))
 for(let x=328;x<383;x++){
 let ys=[]
 for(let i=0;i<p.length;i++){
 let [a,b]=p[i],[u,v]=p[(i+1)%p.length]
 if(x>=Math.min(a,u)&&x<Math.max(a,u))ys.push(b+(x-a)*(v-b)/(u-a))
 }
 if(ys.length<2)continue
 let top=Math.round(Math.min(...ys)),base=Math.round(Math.max(...ys))
 box(x,top,1,base-top+1,k)
 if(mask){keel[x]=base;rimY[x]=top}
 }}
 const left=[[333,204],[336,193],[344,184],[359,175]],right=[[378,177],[372,186],[361,196],[347,202],[333,204]]
 const bottom=[[333,204],[335,210],[349,208],[363,201],[374,191],[378,177]]
 fill([...left,...bottom.slice().reverse()],'#1e2025',true)
 fill([...left,...right],'#482b23')
 fill([[337,201],[344,190],[359,179],[373,180],[359,194],[346,200]],'#271f21')
 path(left,'#ae7144',2);path(left,'#e4ae70')
 stroke([359,175],[377,177],'#b97a47',2);stroke([359,175],[377,177],'#edba76')
 for(let [x,y,w] of [[355,180,16],[346,187,17],[340,194,14]]){
 stroke([x,y],[x+w,y+2],'#68402a',3);stroke([x,y],[x+w,y+2],'#b87c4d',2)
 stroke([x,y],[x+w,y+2],'#e5aa69')
 }
 // Cargo follows the same pitch and heave as the hull.
 function loadOval(x,y,w,h,k){oval(...pt(x,y),w,h,k)}
 loadOval(370,180,6,2,'#251b1c')
 for(let x=366;x<=374;x++)stroke([x,172],[x,179],x%2?'#593528':'#995f37')
 for(let y of [174,178]){
 stroke([366,y],[374,y],'#263234')
 stroke([367,y],[369,y],'#8a9381')
 }
 loadOval(370,171,5,2,'#372724')
 loadOval(370,171,4,1,'#b7814c')
 stroke([367,171],[373,171],'#573525')
 loadOval(360,181,5,1,'#261c1c')
 loadOval(360,178,4,3,'#514032')
 loadOval(360,177,3,3,'#ab9164')
 stroke([358,177],[358,179],'#d1b47a')
 stroke([362,177],[361,180],'#826744')
 stroke([359,175],[358,173],'#d1b47a',2)
 stroke([360,174],[362,173],'#a89366')
 stroke([358,175],[361,175],'#5c3a24')
 // Hemp coil tucked in the bow.
 loadOval(342,201,5,2,'#41261d')
 loadOval(342,200,4,2,'#ae7945')
 loadOval(342,200,3,1,'#63422a')
 stroke([340,200],[343,200],'#dfaf70')
 stroke([345,200],[349,198],'#c58d58')
 // One oar rests along the port side; the other lies across the thwart.
 function oar(handle,neck,blade,shine){
 stroke(handle,neck,'#301d19',2)
 stroke(handle,neck,'#edb36b')
 fill(blade,'#c68040');path(blade,'#6b3821')
 stroke(shine[0],shine[1],'#ffd18a')
 stroke(handle,[handle[0]+1,handle[1]],'#ffe1a2')
 }
 oar([364,178],[346,192],[[346,191],[348,193],[342,199],[339,198],[340,195],[346,191]],[[346,192],[340,197]])
 oar([345,197],[361,188],[[360,187],[367,182],[370,184],[368,187],[362,190],[360,187]],[[362,187],[368,184]])
 fill([...right,...bottom.slice(1)],'#422624')
 path([[335,207],[348,205],[361,199],[372,189],[377,180]],'#84452c',2)
 path([[335,208],[349,206],[362,200],[373,190]],'#b16a40')
 path(bottom,'#171f24')
 path(right,'#633522',2);path(right,'#e2a45b')
 stroke([333,203],[335,209],'#b37446',2)
 for(let [x,y] of [[344,205],[358,200],[368,193]])stroke([x,y],[x,y],'#1e2530')
 // Mooring line from the dock to the port gunwale.
 let [mx,my]=pt(337,192)
 for(let i=0;i<=16;i++){let f=i/16;box(325+(mx-325)*f,177+(my-177)*f+13*f*(1-f),1,1,'#c09a67')}
 stroke([334,203],[334,190],'#392322',2);stroke([334,190],[327,190],'#372423',2)
 stroke([334,190],[334,202],'#c68c51');stroke([328,191],[333,195],'#6a4228')
 let [lx,ly]=pt(328,198),light=.94+.05*noise(t*5)+.05*noise(t*9)
 box(lx,ly-7,1,4,'#211d22');box(lx-2,ly-3,5,7,'#271d22')
 box(lx-3,ly-3,7,1,'#513326');box(lx-1,ly-4,3,1,'#38231d')
 box(lx-1,ly-2,3,5,'#ff9b26');box(lx,ly-1,1,3,'#fff6b3')
 box(lx-2,ly+3,5,1,'#57301c')
 c.globalAlpha=light;grad(lx,ly,14,'#ff8d286e');c.globalAlpha=1
 uniforms.lamp.value.set(lx+.5,ly+.5,light)
 keelMap.needsUpdate=true;uniforms.boat.value.needsUpdate=true
}
let uniforms={farAnimal:{value:tex(shoreLife)},nearAnimal:{value:tex(closeLife)},night:{value:0},hover:{value:0},bankMap:{value:null},fallen:{value:tex(logLayer)},boat:{value:tex(dinghy)},keelMap:{value:keelMap},lamp:{value:new T.Vector3()},normals:{value:normals},forest:{value:tex(atlas)},wind:{value:new T.Vector3()},land:{value:tex(world)},nearby:{value:tex(front)},air:{value:tex(air)},weather:{value:tex(fx)},time:{value:0}}
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,2)
camera.position.z=1
scene.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms,
vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
fragmentShader:`
uniform sampler2D bankMap,fallen,land,nearby,air,weather,boat; uniform sampler2D keelMap; uniform vec3 lamp;
uniform float time,night,hover;uniform sampler2D farAnimal,nearAnimal; uniform sampler2D normals,forest; uniform vec3 wind;
vec2 uv(vec2 p){return vec2(p.x/512.,1.-p.y/288.);}
float hash(vec2 p){return fract(sin(dot(p,vec2(47.1,12.3)))*4342.76);}
float pool(vec2 p,vec2 source,vec2 radius){
 vec2 delta=(p-source)/radius;return exp(-dot(delta,delta));
}
vec3 illuminate(vec3 ink,vec2 p){
 float clearing=pool(p,vec2(205.,91.),vec2(104.,96.));
 float skylight=pool(p,vec2(215.,90.),vec2(178.,160.));
 float reflectance=smoothstep(.045,.44,ink.g);
 float ember=smoothstep(.12,.48,ink.r-ink.b)*smoothstep(.42,.86,ink.r);
 vec3 shade=ink*(vec3(.68,.77,.87)+skylight*vec3(.33,.26,.17));
 vec3 lit=mix(shade,ink,ember);
 lit+=vec3(.12,.128,.098)*clearing*(.18+.82*reflectance);
 // Light catches wet surfaces below the lanterns, not the air behind them.
 if(p.x>248.){
 float warm=pool(p,vec2(338.,163.),vec2(15.,6.))*.48+
 pool(p,vec2(349.,147.),vec2(10.,14.))*.38+
 pool(p,vec2(289.,173.),vec2(19.,9.))*.66+
 pool(p,vec2(281.,158.),vec2(15.,13.))*.34+
 pool(p,vec2(339.,123.),vec2(22.,5.))*.21+
 pool(p,vec2(420.,147.),vec2(12.,9.))*.22;
 lit+=vec3(.58,.29,.071)*warm*(.13+reflectance)*(.97+.03*sin(time*3.2));
 float side=smoothstep(311.,339.,p.x)*(1.-smoothstep(340.,373.,p.x));
 lit+=side*pool(p,vec2(316.,74.),vec2(28.,42.))*vec3(.075,.104,.13)*reflectance;
 }
 return lit;
}
vec3 landscape(vec2 p){
 vec3 base=texture2D(land,uv(p)).rgb;
 if(p.x>=52.&&p.y<=136.&&p.x<=304.){
 float f=mix(wind.x,wind.y,smoothstep(100.,210.,p.x));
 f=mix(f,wind.z,smoothstep(210.,294.,p.x));
 float weight=(1.-smoothstep(123.,136.,p.y))*(1.-smoothstep(284.,304.,p.x));
 float phase=3.+clamp(f,-.999,.999)*3.;
 vec2 st=vec2(p.x/512.,1.-(floor(phase)+p.y/288.)/7.);
 vec3 tip=mix(texture2D(forest,st).rgb,texture2D(forest,st-vec2(0.,1./7.)).rgb,fract(phase));
 base=mix(base,tip,weight);
 }
 return illuminate(base,p);
}
void main(){
 vec2 p=vec2(gl_FragCoord.x,288.-gl_FragCoord.y);
 float x=p.x,y=p.y,t=time;
 vec4 col=texture2D(land,uv(p));
 col.rgb=landscape(p);
 float inlet=smoothstep(120.,151.,x)*(1.-smoothstep(246.,274.,x));
 float bankHeight=floor(texture2D(bankMap,vec2(x/512.,.5)).r*255.+.5);
 float margin=mix(169.,bankHeight,smoothstep(37.,62.,x)*(1.-smoothstep(252.,275.,x)));
 float d=max(0.,y-margin);
 if(col.a<.5 && y>=146.){
 float a=hash(vec2(floor(y),floor(x/13.)));
 vec2 slope=(texture2D(normals,uv(p)).rg*255.-128.)/128.;
 float grain=hash(vec2(floor((x+y*3.)/6.),floor(y)))-.5;
 vec2 q=vec2(x+(grain+a-.5)*(.7+d*.018),min(margin-2.,margin-2.-d*.88+grain*1.5)+inlet*min(d*.44,169.-margin)*smoothstep(0.,54.,d));
 if(x>279.&&x<333.&&y>191.&&y<211.){
 float nearPier=smoothstep(279.,286.,x)*(1.-smoothstep(325.,333.,x))*(1.-smoothstep(193.,211.,y));
 q.y=mix(q.y,190.-(y-191.)+grain,nearPier);
 }
 if(x>40.&&x<275.){
 float localEdge=floor(texture2D(bankMap,vec2(q.x/512.,.5)).r*255.+.5);
 float farY=167.-(y-169.)*.88+grain;
 q.y=mix(min(q.y,localEdge-1.),farY,smoothstep(172.,197.,y)*inlet);
 }
 vec3 ref=landscape(q);
 vec3 bent=landscape(q+slope*vec2(2.6,4.2));
 ref=mix(ref,bent,min(.58,length(slope)*1.1));
 col.rgb=mix(ref*vec3(.83,.94,.99),vec3(.026,.20,.25),.26+d*.0054);
 col.rgb+=vec3(.48,.82,.82)*(slope.y*.18+length(slope)*.095+max(0.,a-.83)*.18);
 if(inlet>0.){
 float distanceToBank=max(0.,y-bankHeight);
 float contact=exp(-distanceToBank*.53)*inlet;
 float sideShore=smoothstep(5.,36.,abs(x-203.));
 col.rgb*=1.-contact*(.12+.34*sideShore);
 col.rgb+=vec3(.36,.53,.48)*inlet*exp(-distanceToBank*.19)*max(0.,grain+.13)*step(1.,distanceToBank);
 }
 // Fish stay below the surface highlights and the rain.
 if(x>122.&&x<300.&&y>181.){
 vec4 swimmer=texture2D(farAnimal,uv(p+slope*2.6));
 float surface=clamp(.89-.37*length(slope)-night*.24,.24,1.);
 col.rgb=mix(col.rgb,swimmer.rgb,swimmer.a*surface);
 }
 float sheen=pool(p,vec2(206.,180.),vec2(51.,50.));
 col.rgb+=vec3(.13,.165,.145)*sheen*(.62+a*.38+slope.y*.35);
 col.rgb*=1.-.21*exp(-d*.09)*(1.-sheen);
 float light=exp(-abs(q.x-283.)*.14)*exp(-d*.047)+.54*exp(-abs(q.x-340.)*.064)*exp(-d*.017)+.26*exp(-abs(q.x-369.)*.11)*exp(-d*.022)+.19*exp(-abs(q.x-422.)*.15)*exp(-d*.026);
 col.rgb+=vec3(1.,.43,.08)*light*(.12+a*.38+slope.x*.24);
 }
 float fog=exp(-abs(y-149.)*.09)*(.55+.45*sin(x*.031+t*.36));
 if(x<270.&&y<169.)col.rgb=mix(col.rgb,vec3(.74,.95,.88),fog*.23*smoothstep(0.,40.,270.-x));
 if(x>99.&&x<190.&&y>138.&&y<207.){
 vec2 slope=(texture2D(normals,uv(p)).rg*255.-128.)/128.;
 float level=mix(bankHeight,min(176.,171.+max(x-145.,0.)*.18),smoothstep(140.,149.,x));
 float dy=y-level;
 vec4 timber=texture2D(fallen,uv(p));
 if(dy<0.){
 vec3 wood=illuminate(timber.rgb,p);
 wood=mix(wood,vec3(.12,.23,.21),.45*smoothstep(-3.,0.,dy));
 col.rgb=mix(col.rgb,wood,timber.a);
 }else if(x>139.&&y>=bankHeight){
 float flick=hash(vec2(floor(x/6.),floor(y)));
 vec2 q=vec2(x+(flick-.5)*2.,level-dy)+slope*2.;
 vec4 mirrored=texture2D(fallen,uv(q));
 col.rgb=mix(col.rgb,mirrored.rgb*vec3(.61,.86,.84),mirrored.a*(.74-.18*flick)*(1.-smoothstep(3.,23.,dy)));
 col.rgb=mix(col.rgb,vec3(.12,.26,.24),timber.a*.58*exp(-dy*.39));
 if(x>143.&&x<185.&&dy<2.)col.rgb+=vec3(.18,.32,.28)*flick*(1.-dy*.5);
 }
 }
 if(x>40.&&x<155.&&y>=bankHeight){
 float h=y-bankHeight;
 float fade=smoothstep(40.,67.,x)*(1.-smoothstep(140.,155.,x));
 float jitter=hash(vec2(floor(x/5.),floor(y)));
 col.rgb*=1.-fade*.44*exp(-h*.72);
 col.rgb=mix(col.rgb,vec3(.07,.245,.26),fade*.33*exp(-h*.08));
 if(h>1.&&h<6.)col.rgb+=vec3(.31,.52,.48)*max(jitter-.46,0.)*fade*exp(-.37*(h-1.));
 }
 if(x>309.&&x<388.&&y>165.&&y<253.){
 float waterline=floor(texture2D(keelMap,vec2(x/512.,.5)).r*255.+.5)+1.;
 float gap=y-waterline;
 vec2 n=(texture2D(normals,uv(p)).rg*255.-128.)/128.;
 if(gap>0.&&gap<18.){
 float jitter=hash(floor(p/vec2(5.,1.)));
 vec4 mirror=texture2D(boat,uv(vec2(x+(jitter-.5)*2.,waterline-gap)+n*3.));
 col.rgb=mix(col.rgb,mirror.rgb*vec3(.59,.76,.84),mirror.a*.68*(1.-smoothstep(0.,16.,gap)));
 col.rgb+=vec3(.22,.33,.32)*jitter*(1.-smoothstep(.5,2.,gap));
 }
 float z=y-lamp.y-10.;
 if(z>0.){
 float grain=hash(floor(vec2(x/3.,y)));
 float dx=x-lamp.x+n.x*4.+(hash(vec2(floor(y),2.))-.5)*(1.8+z*.12);
 float streak=exp(-abs(dx)/(1.7+z*.085))*exp(-z*.06);
 float glint=exp(-abs(dx)*.45-abs(z-9.+n.y*5.)*.19);
 col.rgb+=lamp.z*(vec3(1.,.49,.11)*streak*(.48+grain*.92)+vec3(1.,.8,.31)*glint*(.4+grain));
 }
 vec4 hull=texture2D(boat,uv(p));float oil=pool(p,lamp.xy,vec2(15.,12.))*lamp.z;
 hull.rgb=hull.rgb*vec3(.78,.82,.87)+vec3(.48,.24,.053)*oil*(.46+hull.g);
 col.rgb=mix(col.rgb,hull.rgb,hull.a);
 }
 if(x>54.&&x<112.&&y>211.&&y<238.){
 float depth=y-(218.-clamp(x-64.,0.,32.)*.14);
 if(depth>0.){
 vec2 n=(texture2D(normals,uv(p)).rg*255.-128.)/128.;
 float grain=hash(floor(vec2(x*.24,y)));
 vec4 root=texture2D(nearby,uv(vec2(x+grain*2.-1.,y-2.*depth)+n*2.));
 float shade=(1.-smoothstep(93.,110.,x))*(1.-smoothstep(2.,18.,depth));
 col.rgb=mix(col.rgb,root.rgb*vec3(.61,.82,.86),shade*root.a*.78);
 col.rgb+=vec3(.13,.28,.25)*max(0.,grain-.44)*shade*exp(-.18*depth);
 }
 }
 vec4 fauna=texture2D(farAnimal,uv(p));
 float farOpacity=step(300.,x);
 col.rgb=mix(col.rgb,fauna.rgb,fauna.a*farOpacity);
 vec4 mistRain=texture2D(air,uv(p));col.rgb=mix(col.rgb,mistRain.rgb,mistRain.a);
 vec4 f=texture2D(nearby,uv(p));
 if(f.a>.01){
 vec2 L=normalize(vec2(206.,88.)-p);
 float edge=1.-texture2D(nearby,uv(p+L*1.6)).a;
 float scatter=1.-texture2D(nearby,uv(p+L*5.)).a;
 float wet=smoothstep(.07,.4,f.g);
 float openSky=pool(p,vec2(210.,118.),vec2(230.,167.));
 f.rgb*=vec3(.70,.78,.87)+vec3(.31,.26,.17)*openSky;
 f.rgb+=vec3(.36,.58,.49)*(.17+.83*wet)*(.26+.74*openSky)*(.27*edge+.13*scatter);
 }
 col.rgb=mix(col.rgb,f.rgb,f.a);
 vec4 animal=texture2D(nearAnimal,uv(p));
 col.rgb=mix(col.rgb,animal.rgb,animal.a);
 vec4 rain=texture2D(weather,uv(p));
 col.rgb=mix(col.rgb,rain.rgb,rain.a);
 // Moonlight separates the far mist, the shore and the dark canopy.
 vec3 day=col.rgb;
 if(night>0.){
 float brightness=dot(day,vec3(.24,.65,.11));
 float clearing=pool(p,vec2(204.,102.),vec2(76.,78.));
 vec3 blue=vec3(.009,.014,.052)+day*vec3(.104,.21,.36)
          +brightness*vec3(.035,.048,.093);
 blue+=vec3(.11,.205,.25)*clearing*brightness*brightness;
 float lake=pool(p,vec2(205.,184.),vec2(44.,46.));
 blue+=vec3(.07,.22,.31)*lake*brightness*(.5+.44*hash(floor(p/vec2(7.,1.))));
 float wick=.97+.03*sin(3.2*time);
 float dock=pool(p,vec2(281.,158.),vec2(19.,19.)*1.18)*wick;
 float windows=pool(p,vec2(339.,103.),vec2(35.,28.)*1.18)+
 .72*pool(p,vec2(343.,146.),vec2(23.,22.)*1.18)+
 .65*pool(p,vec2(422.,140.),vec2(14.,11.)*1.18);
 float oil=pool(p,lamp.xy,vec2(15.,14.)*1.18)*lamp.z;
 float glow=dock+.44*windows+oil;
 float burn=smoothstep(.08,.49,day.r-day.b)*smoothstep(.22,.77,day.r);
 float insect=smoothstep(.12,.5,rain.r-rain.b)*rain.a;
 float spill=pool(p,vec2(291.,174.),vec2(25.,16.)*1.18)+.72*pool(p,vec2(332.,213.),vec2(14.,19.)*1.18);
 float glass=pool(p,vec2(340.,72.),vec2(8.,10.))+pool(p,vec2(344.,104.),vec2(43.,27.))+pool(p,vec2(422.,139.),vec2(12.,8.))+pool(p,vec2(349.,146.),vec2(24.,14.));
 float litArea=clamp(1.32*glow+.48*spill+.93*glass,0.,1.);
 float warm=max(burn*(.065+.935*litArea),insect);
 vec3 gold=day*vec3(1.12,.96,.69);
 vec3 dark=mix(blue,gold,warm);
 dark+=vec3(.62,.285,.062)*glow*(.24+.66*brightness);
 dark+=vec3(.43,.24,.064)*pool(p,vec2(292.,174.),vec2(17.,8.)*1.18)*brightness;
 if(y>169.&&col.a<.5&&f.a<.5){
 float lightRipples=hash(floor(p/vec2(4.,1.)));
 float reflections=pool(p,vec2(281.,186.),vec2(6.,17.)*1.18)+
 .7*pool(p,vec2(lamp.x,lamp.y+22.),vec2(5.,13.)*1.18)+
 .46*pool(p,vec2(343.,223.),vec2(20.,24.)*1.18);
 dark+=vec3(.58,.28,.049)*reflections*(.06+lightRipples*.52)*brightness;
 }
 if(x>80.&&x<130.&&y>170.)dark+=animal.rgb*animal.a*.18;
 if(x>338.&&x<380.&&y>145.){
 float rim=1.-texture2D(farAnimal,uv(p+vec2(-.5,-1.))).a;
 dark+=fauna.a*(fauna.rgb*.38+vec3(.42,.255,.10)*rim);
 }
 col.rgb=mix(day,dark,night);
 }
 col.rgb+=vec3(.23,.136,.039)*hover*pool(p,vec2(281.,158.),vec2(10.,11.));
 gl_FragColor=vec4(col.rgb,1.);
}` })))
// Derive lake boundaries from the actual bank and foliage silhouettes.
const landPixels=world.getImageData(0,0,W,H).data
const leaves=front.getImageData(0,0,W,H).data
const coast=Array.from({length:W},(_,x)=>{
 let y=192;while(y>145&&landPixels[4*((y-1)*W+x)+3]<128)y--
 return y
})
uniforms.bankMap.value=new T.DataTexture(Uint8Array.from(coast),W,1,T.RedFormat)
uniforms.bankMap.value.needsUpdate=true
function hitRoof(x,y){
 return y>=roofLine[x]&&y<=roofLine[x]+10
}
let particles=[],impacts=[],clockTime=0
function spawn(d,initial=false){
 let z=d.z,near=z>1,far=z<.34
 d.x=r(568)-8
 d.floor=near?305:far?142+z*80:170+106*(z-.34)/.66
 d.y=initial?r(d.floor):-r(34)
 d.v=(94+z*z*220)*(.83+r(.35))
 d.bias=r(.08)-.04
 d.size=(1.3+z*z*6.8)*(.52+r(.83))
 d.alpha=(.09+z*.32)*(.45+r(.75))
 d.sheltered=false
}
for(let i=0;i<760;i++){
 let d={z:i<355?r(.34):i<740?.34+r(.66):1+r(.27)}
 spawn(d,true);particles.push(d)
}
function rainFrame(t){
 const dt=Math.max(0,Math.min(.075,t-clockTime));clockTime=t
 let breeze=.115+.075*gust(t)
 for(let d of particles){
 let z=d.z,near=z>1,slant=breeze+d.bias+.05*Math.sin(d.x*.026+t*2+z*4)
 let prev=d.y
 d.y+=d.v*dt;d.x-=d.v*dt*slant
 let x=Math.floor(d.x),y=Math.floor(d.y)
 if(x<0){spawn(d);continue}
 let roof=z<.39&&hitRoof(x,y)
 if(roof||d.y>=d.floor){
 let h=roof?Math.max(prev,roofLine[x]):d.floor
 let u=d.x+(d.y-h)*slant,j=Math.floor(u)
 if(j>=0&&j<W&&!near){
 let wet=!roof&&!(j>140&&j<182&&h<176)&&!(h>=rimY[j]&&h<=keel[j])&&h>coast[j]&&h<shore(j)-2&&!leaves[4*(Math.floor(h)*W+j)+3]
 if((wet&&(!d.sheltered||z<=.72))||roof&&r()<.48)impacts.push({x:u,y:h,start:t-(d.y-h)/d.v,wet,life:wet?.54+r(.54):.15,w:3.7+z*3.5+r(5.6),curve:.46+r(.44),power:.65+r(.6)})
 }
 spawn(d);continue
 }
 if(x>=W||y<0)continue
 if(!near&&y>40&&y<100&&(x<116||x>411)&&leaves[4*(y*W+x)+3]){d.sheltered=true}
 if(d.sheltered&&z>.72)continue
 c=near?fx:air
 let strength=d.alpha*(near?.62:1)*(.78+.22*Math.sin(t*3+x*.041+y*.033))
 for(let k=0;k<d.size;k++){
 c.globalAlpha=strength*(1-k/d.size)
 box(d.x+k*slant,d.y-k,1,1,'#d5f5ff')
 }
 }
 fx.globalAlpha=air.globalAlpha=1;c=air
 slopes.fill(128);normals.needsUpdate=true;
 impacts=impacts.filter(p=>{
 let age=t-p.start,u=age/p.life
 if(u>=1)return false
 let {x,y}=p
 if(age<.14&&!p.quiet){
 let a=age/.14
 for(let i of [-1,1])box(x+i*a*2,y-8*a*(1-a),1,1,'#d4faff58')
 }
 if(p.wet){
 ripple(x,y,u,p.w,p.curve,p.power)
 }
 return true
 })
 uniforms.air.value.needsUpdate=true
}
// Hang a bead from a solid canopy pixel, then release it into free fall.
const runoff=[]
function spout(x,y,end,lake=false){
 runoff.push({x,y,end,lake,next:r(1.5),grow:.38+r(.67),stage:'wait'})
}
for(let [x,y,end] of [[309,86,115],[385,86,121],[412,132,153],[450,132,156],[308,129,155],[361,129,153]])spout(x,y,end)
const canopy=fixed.getImageData(0,0,W,150).data
for(let start of [112,155,202,249,288]){
 let tip=0,at=0
 for(let x=start;x<start+24;x++)for(let y=tip;y<145;y++)
 if(canopy[(y*W+x)*4+3]>200){tip=y;at=x}
 if(tip)spout(at,tip+1,194+r(28),true)
}
function dripFrame(t){
 for(let d of runoff){
 if(t<d.next)continue
 c=d.lake?fx:air
 let age=t-d.next,big=d.lake,ink=big?'#b5e8ee':'#a5d5de'
 if(age<d.grow){
 d.stage='gather'
 let f=age/d.grow,h=1+Math.floor(f*f*(big?4:2))
 c.globalAlpha=.26+.58*f
 box(d.x,d.y,1,h,ink)
 if(f>.52){box(d.x-1,d.y+h-1,big?3:2,1,'#79b7c5');box(d.x,d.y+h-1,1,1,'#efffff')}
 }else{
 let a=age-d.grow,y0=d.y+(big?4:2),gravity=big?275:215,fall=Math.sqrt((d.end-y0)/gravity)
 let x=d.x-(big?6:2)*Math.min(a,fall)**2
 if(a<fall){
 d.stage='fall'
 let y=y0+gravity*a*a,h=1+Math.floor(5*a)
 box(x,y-h,1,h,'#a8deed98')
 if(big)box(x-1,y-1,2,2,'#7bb6c8c9')
 box(x,y,1,1,'#e5ffffee')
 }else{
 let u=(a-fall)/.19
 if(d.stage!=='splash'&&big&&u<1)impacts.push({x,y:d.end,start:t-u*.19,wet:true,life:.86+r(.25),w:10+r(4),curve:.58,power:1.28})
 d.stage='splash'
 if(u<1){
 c.globalAlpha=.82*(1-u)
 for(let j of [-1,1])box(x+j*u*(big?5:3),d.end-(big?15:9)*u*(1-u),1,1,ink)
 }else{
 d.stage='wait';d.next=t+.12+r(big?1.55:.94);d.grow=.32+r(.8)
 }
 }
 }
 c.globalAlpha=1
 }
}
let motes=Array.from({length:34},()=>[r(W),128+r(138),r(7)])
c=fx
function render(ms){
 let t=ms*.001
 const drift=(lag,key)=>-.76*gust(t-lag)+.47*noise(t*.88+key)+.19*noise(t*1.6+key*2)
 uniforms.wind.value.set(drift(.67,7),drift(.36,42),drift(.08,83))
 foliageFrame(t);uniforms.nearby.value.needsUpdate=true;fx.clearRect(0,0,W,H);c=air;c.clearRect(0,0,W,H)
 for(let i=0;i<17;i++){
 let z=(t*.19+i/17)%1
 oval(327-z*28+2*Math.sin(7*z+t),47-z*39,2+z*10,2+Math.floor(z*4),'rgba(221,239,220,'+(.12*(1-z))+')')
 }
 wildlife(t,impacts);uniforms.farAnimal.value.needsUpdate=true;uniforms.nearAnimal.value.needsUpdate=true
 dripFrame(t)
 skiff(t)
 rainFrame(t)
 c=fx
 for(let [a,b,p] of motes){
 let x=a+Math.sin(t*.61+p)*6,y=b+Math.cos(t*.93+p)*4
 c.globalAlpha=Math.pow(.5+.5*Math.sin(p*9+t*1.64),2)
 grad(x,y,6,'#ffc53677');box(x,y,2,1,'#fff79b')
 }
 c.globalAlpha=1;grad(350,145,11+Math.sin(t*3),'#ffa54247');grad(281,158,14+Math.sin(t*4),'#ff9e3559')
 uniforms.weather.value.needsUpdate=true;uniforms.time.value=t
 renderer.render(scene,camera)
}
// Keep the light switch aligned with the artwork, even in fullscreen.
const view=renderer.domElement,button=document.createElement('button')
button.style.cssText='position:fixed;border:0;padding:0;background:transparent;cursor:pointer;touch-action:manipulation;border-radius:50%;outline-color:#ffc566'
const label=()=>{button.title=target?'点击挂灯，切换到白天':'点击挂灯，切换到夜晚';button.setAttribute('aria-label',button.title)}
function locate(){
 const b=view.getBoundingClientRect(),size=Math.max(44,b.width*24/W)
 Object.assign(button.style,{left:(b.left+b.width*281/W-size/2)+'px',top:(b.top+b.height*158/H-size/2)+'px',width:size+'px',height:size+'px'})
}
let target=0,from=0,start=-2000,dirty=true
document.body.appendChild(button);label();locate()
new ResizeObserver(locate).observe(view);window.addEventListener('resize',locate)
button.onpointerenter=()=>{uniforms.hover.value=1;dirty=true}
button.onpointerleave=()=>{uniforms.hover.value=0;dirty=true}
button.ondblclick=e=>e.stopPropagation()
button.onclick=e=>{
 if(e.detail>1)return
 from=uniforms.night.value;target=1-target;start=performance.now();label()
 if(e.detail)button.blur()
}
let last=-100,paused=false,delay=0,stop=0
function animate(ms){
 requestAnimationFrame(animate)
 let u=Math.min(1,Math.max(0,(ms-start)/1450))
 let n=u===1?target:from+(target-from)*u*u*(3-2*u)
 if(n!==uniforms.night.value){uniforms.night.value=n;dirty=true}
 if(!paused&&ms-last>=15){last=ms;render(ms-delay);dirty=false}
 else if(dirty){renderer.render(scene,camera);dirty=false}
}
requestAnimationFrame(animate)
document.onkeydown=e=>{if(e.target!==button&&e.code==='Space'&&!e.repeat){paused=!paused;if(paused)stop=performance.now();else delay+=performance.now()-stop}}
document.ondblclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
