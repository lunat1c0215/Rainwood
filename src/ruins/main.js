import {rainMixer} from './weather-track.js'
import {nearRail,maskMoss,maskSlab,tread,wildlife,shoreLife,closeLife} from './wildlife.js'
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
const roofLine=new Float32Array(W).fill(999)
function concrete(x,y,w,h,side=false){
 box(x,y,w,h,side?'#465554':'#828b7d')
 box(x,y,w,1,side?'#62736a':'#b2b29a')
 box(x,y+h-1,w,1,'#354749')
 for(let i=0;i<w*h*.18;i++){
 let a=x+r(w-1),b=y+r(h-1)
 box(a,b,1+r(Math.min(3,x+w-a-1)),1,pick(['#1e36354a','#24332e4d','#cfcea02e']))
 }
}
function ivy(x,y,l){
 for(let i=0;i<l;i++){
 x+=r(1.4)-.7;box(x,y+i,1,1,'#203f36')
 if(r()<.58)box(x-2+r(3),y+i,1+r(3),2,pick(['#183f35','#336244','#48724b','#507c49']))
 }}
function ruins(){
 const prior=seed;seed=977
 // Recessed stair core and far columns, with gaps through to the forest.
 for(let j=0;j<5;j++){
 let y=41+j*24
 box(309,y,127,24,'#05182075')
 for(let x of [318,348,378,408,432])box(x,y,4,24,'#24393c')
 box(309,y,127,7,'#0a1e25ae')
 box(366,y,24,24,'#263537')
 for(let i=0;i<11;i++){
 const [x,sy]=tread(j,i)
 box(x,sy,4,3,'#53605a')
 box(x,sy,4,1,'#809082')
 }
 for(let x of [310,340,370,400,430]){
 if(j===0&&x===400)continue
 if(j===1&&x===340){concrete(x,y+15,6,10);continue}
 concrete(x,y,7,25,true);concrete(x,y,4,25)
 box(x,y+3,7,4,'#12282b66')
 }
 for(let x of [315,346,377,406]){
 if(r()<.42||j===4&&x===315)continue
 let height=4+Math.floor(r(12)),width=9+Math.floor(r(15))
 for(let i=0;i<width;i++){
 let h=Math.floor(height*(1-i/width)+r(4))
 box(x+i,y+24-h,1,h,'#536056')
 if(i%4===0)box(x+i,y+24-h,1,h,'#485452')
 }}
 for(let x=306;x<439;x++){
 let damage=(j===0&&x>385&&x<415)||(j===2&&x>315&&x<340)||(j===3&&x>397&&x<413)
 if(damage&&r()<.72)continue
 let h=damage?1+Math.floor(r(3)):4+Math.floor(r(1.12))
 maskSlab(x,y,h+2)
 box(x,y,1,h+2,'#192e33')
 box(x,y,1,h,pick(['#69786f','#768178','#858b7b','#747b6c']))
 box(x,y,1,1,'#a5af99')
 if(r()<.24)box(x,y+2,1,r(3),'#35474199')
 if(j===0)roofLine[x]=y
 }
 if(j===0||j===2||j===3){
 let x=[385,0,315,397][j]
 line(x,y+1,x+24,y+2,'#53392d')
 line(x+4,y+1,x+8,y+8,'#573831')
 line(x+8,y+8,x+15,y+9,'#55352d')
 }
 const facade=c
 c=canvas()
 for(let k=0;k<12;k++){
 let x=308+r(125)
 if(j===0&&x>384&&x<415)continue
 clump(x,y-1,3+r(5),2,['#1e4038','#305e41','#557b44','#71914e'])
 if(k%2===0)ivy(x,y+1,5+r(17))
 }
 facade.drawImage(c.canvas,0,0)
 maskMoss(c.canvas,y)
 c=facade
 }
 for(let x of [311,339,371,431]){
 for(let k=0;k<3;k++){let h=4+r(9);line(x+2*k,40,x+2*k,40-h,'#513c31');line(x+2*k,40-h,x+2*k+r(3),39-h,'#835641')}
 concrete(x,37,6,4)
 }
 for(let x=386;x<415;x++)if(roofLine[x]>100)roofLine[x]=65
 for(let x of [311,328,364,417,433]){
 clump(x,39,7,4,foliage.slice(1,5));grass(x,37,8,'#528052')
 ivy(x,40,15+r(24))
 }
 for(let j=0;j<18;j++){
 let x=310+r(123)
 if(x<322||x>354)concrete(x,155+r(5),4+r(7),3+r(4),true)
 }
 concrete(320,159,37,4);concrete(318,163,40,3)
  seed=prior
}
ruins()


// Three-bay night market
function kiosk(){
 const d='#271927',wood='#633128',oak='#a55532',gold='#da9146',milk='#ffdfa0',lit='#fff8bf',teal='#224342'
 c.save();c.beginPath();c.rect(305,140,102,23);c.clip()
 // Leave the original load-bearing columns in front of the shop.
 c.save();c.beginPath()
 for(const x of [317,347,377])c.rect(x,140,23,21)
 c.clip()
 for(const x of [317,347,377]){
 box(x,140,23,20,d)
 for(let k=1;k<22;k+=4)box(x+k,143,3,10,k%3?'#522a28':'#442428')
 box(x,143,23,1,'#bc6d35')
 grad(x+11,146,11,'#f895333d')
 }
 box(316,153,84,7,d)
 for(let x=317;x<400;x+=7){
 box(x,155,6,4,wood);box(x,155,6,1,oak);box(x,156,1,3,'#87402b')
 box(x+2,156,3,2,'#472129')
 }
 box(317,158,82,1,'#ae6a39')
 box(315,153,86,1,'#88412a');box(315,152,86,1,gold)
 for(const x of [320,348,377])box(x,152,15,1,milk)
 // A greenhouse fitted within the three existing bays.
 const deep='#103e35',jade='#238253',lime='#96c758',mint='#58ac68'
 function trail(x,y,h,flip=1){
 for(let i=0;i<h;i++){
 let u=x+flip*Math.round(Math.sin(i*.75))
 box(u,y+i,1,1,deep)
 if(i%2===0){
 let t=i%4?flip:-flip
 box(u+(t<0?-2:0),y+i,3,2,i%6?jade:deep)
 box(u+t,y+i,2,1,i%6?mint:lime)
 box(u+t,y+i+2,1,1,jade)
 }
 }
 }
 function palm(x,y,h,pot){
 box(x-2,y-3,5,3,pot);box(x-3,y-3,7,1,'#ecae62')
 box(x-2,y-2,1,2,'#f8ce8966');box(x+2,y-2,1,2,'#47272499')
 const base=y-4
 for(let [dx,dy] of [[-4,2],[4,3],[-2,h],[3,h-1],[0,h-2],[-3,1],[2,1]]){
 const tx=x+dx,ty=base-dy
 line(x,base,tx,ty,deep,2)
 line(x,base,tx,ty,dx<0?jade:mint)
 box(tx,ty,2,1,Math.abs(dx)>2?lime:'#a7d56a')
 }
 }
 box(318,147,21,1,oak)
 palm(321,152,5,'#bc5934');palm(335,152,3,'#82afa1')
 for(let x of [326,329]){
 box(x,149,2,3,teal);box(x,148,1,1,gold);box(x,150,2,1,milk)
 }
 trail(319,152,6);trail(322,153,3,-1);trail(338,151,5,-1)
 // Framed chalkboard and red enamel espresso machine
 box(357,144,12,8,gold);box(358,145,10,7,'#172f32')
 box(360,146,5,1,milk)
 for(let k=0;k<2;k++){box(359,148+2*k,4+k,1,'#9ca995');box(365,148+2*k,2,1,gold)}
 box(346,146,9,6,d);box(346,146,9,2,'#bc4327');box(347,146,7,1,'#ef9961')
 box(346,148,2,4,'#9d4127');box(353,148,2,4,'#942f20');box(349,148,2,1,gold)
 box(349,150,3,2,milk);box(352,150,1,1,lit);box(348,145,2,1,milk)
 box(365,150,3,2,lit);box(368,150,1,1,milk);box(364,151,5,1,'#e2ac70')
 // Terracotta and glazed pots, tiny blossoms and a suspended fern.
 palm(381,152,3,'#b75c38');palm(390,152,5,'#ce7541')
 palm(397,152,4,'#628e85')
 for(const [x,y] of [[386,145],[393,144],[395,147],[382,148],[332,146],[335,147]]){
 box(x,y,2,1,'#f28b63');box(x,y-1,1,1,milk)
 }
 for(const [x,h] of [[379,4],[386,3],[391,6],[395,4],[399,7],[349,3],[368,3]])trail(x,152,h)
 box(315,140,86,2,deep)
 for(const [x,h] of [[318,5],[323,3],[326,2],[332,4],[338,2],[347,4],[351,1],[358,2],[364,1],[369,4],[378,2],[384,5],[389,2],[394,3],[398,6]])trail(x,140,h,x%2?-1:1)
 line(328,140,326,144,gold);line(328,140,330,144,gold)
 box(326,144,5,2,oak);box(325,144,7,1,gold)
 trail(325,143,4);trail(329,143,2,-1)
 for(let k=0;k<84;k++){
 let x=316+k,y=140+Math.round(1.4*Math.sin(k%28*Math.PI/28))
 box(x,y,1,1,d)
 if(k%4===1){box(x,y+1,1,1,lit);grad(x+.5,y+1,2.8,'#ffab3d88')}
 }
 for(let x of [337,354,380]){
 box(x,141,1,4,d);box(x-1,144,3,1,teal);box(x-2,145,5,1,'#37615a')
 box(x-1,146,3,1,lit);grad(x,147,6,'#ffac3895');grad(x,152,8,'#ff9f373f')
 }
 c.restore()
 for(const x of [310,340,370,400]){
 if(x!==400)box(x+6,143,1,16,'#ffb45a70')
 if(x!==310)box(x,145,1,13,'#de954448')
 }
 // Hanging enamel cup sign
 box(306,142,10,1,d);box(308,143,1,2,wood);box(314,143,1,2,wood)
 box(306,144,11,9,d);box(307,145,9,7,gold);box(308,145,7,6,teal)
 box(309,148,4,2,lit);box(313,148,1,1,milk);box(310,146,1,1,milk);box(309,150,5,1,gold)
 for(let x of [328,336,362,381]){
 box(x-2,160,6,1,d);box(x,157,2,4,d);box(x,157,1,3,'#925634')
 box(x-2,156,6,2,'#762c25');box(x-2,156,6,1,'#d27942');box(x-1,156,3,1,'#eca658')
 }
 c.restore()
}
kiosk()

seed=2377547730
for(let i=0;i<46;i++){let x=265+r(207);if(x<316||x>363)clump(x,162-r(4),4+r(9),3+Math.floor(r(6)))}
// Broken concrete apron
{
 for(let i=0;i<12;i++)r()
 const prior=seed;seed=366
 function slab(x,y,w,dh,h){
 for(let i=0;i<w;i++){
 let v=y+Math.floor(dh*i/w),chip=r()<.15?1:0
 box(x+i,v+chip,1,h+1-chip,'#253c3e')
 box(x+i,v+chip,1,h-1-chip,pick(['#53615b','#4a5d57','#59655c']))
 box(x+i,v+chip,1,2,pick(['#869184','#777f71','#71817d']))
 if(i%9===1)box(x+i,v+2,1,2,'#233739')
 }}
 slab(366,165,29,-2,5);slab(398,160,21,6,6)
 for(let x of [367,382,406,424,361])for(let i=0;i<6;i++)slab(x+r(9),164-r(5),3+Math.floor(r(6)),r(4)-2,3)
 const rust='#895338',iron='#172b2d'
 line(390,164,388,154,iron,2);line(388,154,397,157,rust);line(419,150,413,155,rust)
 for(let i=0;i<32;i++){
 let x=361+r(87),y=165+r(4)
 clump(x,y,2+r(4),2,foliage.slice(0,4))
 if(i%2)grass(x,y,4+r(7),pick(foliage.slice(2,5)))
 }
 // Landing: wet paving, recessed retaining wall, waterline
 box(288,162,71,9,'#203438')
 for(let j=0;j<4;j++){
 box(289-j,162+j,70,1,'#687672')
 for(let u of [302,320,343])box(u-j,162+j,1,1,'#374a47')
 }
 box(286,165,70,1,'#97a08b')
 for(let x=288;x<358;x+=10){
 box(x,166,9,3,'#405258');box(x,169,9,1,'#2f4647')
 }
 for(let i=0;i<45;i++)box(290+r(65),163+r(7),1+r(2),1,pick(['#172e3244','#b6ae8155']))
 // Eroded noses and broken outer corners; the lowest tread dips into water.
 for(let i=0;i<4;i++){
 const x=311-5*i,y=164+4*i
 for(let j=0;j<5;j++){
 const left=x-2*Math.min(j,2)+(i===3&&j>2?2:0)
 const cut=[0,2,1,5][i]+(j>=2?[1,1,3,2][i]:0)
 const w=26-cut
 box(left,y+j,w+2,1,'#233b3e')
 box(left,y+j,w,1,[i>1?'#61726b':'#78837b','#67766e',i===3?'#708b80':'#a19f87','#445653','#283d3d'][j])
 box(left+w-2,y+j,2,1,j<2?'#475853':'#314845')
 }
 const crack=x+[9,15,6,12][i]
 line(crack,y,crack-3,y+2,'#394a46')
 box(crack-4,y+2,3+i,1,'#465550')
 box(crack-2,y+3,2,1,'#233737')
 box(x+1,y+1,4,1,'#acaf9570')
 box(x-3,y+2,3,1,'#bfb397')
 }
 for(const [x,y] of [[311,165],[304,169],[319,173],[300,174],[294,178],[307,178]]){
 box(x,y,4,1,'#485c3f');box(x+1,y-1,2,1,'#748453');box(x+2,y+1,1,2,'#325441')
 }
 // Broken concrete cheek, descending from the quay to the submerged toe.
 for(let x=312;x<=339;x++){
 const k=339-x
 const chip=x<316?2:x===323||x===324?1:0
 const top=163+Math.floor(k*.56)+chip
 const wet=170+Math.floor(k*.42)
 const height=wet-top
 box(x,top,1,height+1,'#142e34')
 box(x,top+1,1,height-2,x<321?'#344c4c':'#405456')
 box(x,top,1,2,x<321?'#697966':'#808b78')
 if(x!==323&&x!==317)box(x,top,1,1,x<320?'#8b9980':'#adb097')
 if(height>4)box(x,wet-1,1,1,'#243d40')
 if(k%7===2&&height>5)box(x,top+2,1,2,'#2d4244')
 }
 line(332,168,330,170,'#253c3f');box(330,170,1,2,'#23383a')
 box(334,165,3,1,'#687855');box(335,166,2,2,'#455b43')
 box(326,170,3,1,'#657346');box(327,171,1,2,'#496047')
 box(321,175,2,1,'#536562')
 box(315,180,5,1,'#588282');box(322,177,4,1,'#567775')
 box(334,172,3,1,'#587671')
 box(310,180,3,1,'#536762')
 for(const x of [292,299,304,313])box(x,180,3,1,'#618581')
 // The left rail has folded outwards into the bank, still attached at the landing.
 box(309,164,4,1,iron)
 line(310,164,307,158,iron,2);line(310,163,307,158,rust)
 for(const [x,y,u,v] of [[307,158,301,165],[301,165,296,168],[296,168,287,170]]){
 line(x,y,u,v,iron,2);line(x,y,u,v,'#966044')
 }
 line(305,160,302,164,'#be8451')
 line(301,171,296,168,iron,2);line(301,171,296,168,rust)
 box(300,171,4,1,iron)
 for(const x of [288,290,295]){
 box(x,169,2,3,'#234537');line(x,170,x-1,167+x%2,'#597744')
 box(x+1,168,1,1,'#84a05b')
 }
 const landingContext=c;c=nearRail
 // Remnant of the matching rail, torn away above the lowest tread.
 for(const [x,y] of [[336,165],[327,170]]){
 box(x-1,y-1,4,1,iron);box(x,y-11,2,11,iron);box(x,y-10,1,8,rust)
 }
 line(321,163,336,154,iron,2);line(321,163,336,154,'#ba8054')
 line(336,154,339,154,rust)
 line(321,163,319,167,iron,2);line(321,163,319,166,rust)
 box(319,167,1,1,'#bd8457')
 box(315,177,4,1,iron);line(316,176,315,172,iron,2)
 line(316,176,315,172,rust);box(315,172,1,1,'#ba8054')
 c=landingContext;c.drawImage(nearRail.canvas,0,0)

 for(let x of [271,274,287,290,339,355,360]){
 let y=x<300?173:169
 clump(x,y,4,2,foliage.slice(0,4));grass(x,y,5+r(4),'#597756')
 }
 // Cast metal beacon with a protective cage and bolted concrete foot
 box(275,172,13,2,'#182e31');concrete(277,165,9,7,true)
 box(276,165,11,1,'#98a28d');box(278,166,2,5,'#736956')
 box(280,161,3,4,iron);box(280,162,1,3,rust)
 box(278,164,7,1,iron);box(278,161,7,1,'#975133')
 box(277,155,9,6,iron);box(278,156,7,5,'#c85419')
 box(279,156,5,4,'#ffaf32');box(280,156,2,4,'#fff2aa')
 box(278,158,7,1,'#9b46247a');box(277,160,9,1,iron)
 box(276,154,11,2,iron);box(278,153,7,1,'#645549');box(277,154,6,1,'#b08455')
 grad(281,158,13,'#ff802c75')
 seed=prior
}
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
const mushrooms=[62,76,89,405,417,447,143,152].map((x,i)=>({
 x:x+1,y:Math.floor(shore(x)+7),h:5+Math.floor(r(10)),lean:[0,-1,1,-1,1,1,-1,1][i],i
}))
// Draw at native pixel scale: damp cap, folded underside and a curved stipe.
function mushroom({x,y,h,lean,i}){
 const big=h>=10,w=Math.max(4,Math.round(h*.55)),cx=x+lean,cy=y-h
 const light=x<250?1:-1
 oval(x,y,5,1,'#041c22ba');oval(x-1,y-1,3,1,'#0a2624')
 for(let n=0;n<h;n++){
 const a=x+Math.round(lean*(1-n/h)**2),u=cy+n
 box(a-1,u,3,1,n<4?'#61362a':n>h-4?'#785338':'#9f6240')
 box(a,u,1,1,n<3?'#a05b36':n>h-4?'#b38a54':'#ecc180')
 if(n>=3&&n<h-3)box(a+light,u,1,1,'#d79b5c')
 }
 if(big){box(cx-2,cy+3,4,1,'#bf7942');box(cx,cy+3,2,1,'#efbd76')}
 const crown=big?5:3+(i%2)
 for(let k=-w;k<=w;k++){
 const f=k/w,slope=Math.round(f*lean*.75)
 const edge=cy+slope,depth=Math.round((1-f*f)*(big?2:1))
 const top=edge-Math.round(crown*Math.sqrt(1-f*f))
 box(cx+k,edge,1,depth+1,'#632c26')
 if(depth)box(cx+k,edge,1,depth,(k+w)%3?'#ad5532':'#e48a45')
 if(depth===2&&k%3===0)box(cx+k,edge+1,1,1,'#ca7341')
 box(cx+k,top,1,edge-top+1,'#a64125')
 if(top<edge)box(cx+k,top,1,edge-top,f*light<-.45?'#c95726':'#ec7525')
 if(top<edge-1&&f*light>-.34)box(cx+k,top,1,Math.max(1,edge-top-2),'#ff9937')
 if(Math.abs(f)<.67)box(cx+k,top,1,1,'#ffb54e')
 }
 box(cx+light,cy-crown+1,big?2:1,1,'#ffeaac')
 if(big){
 box(cx-2*light,cy-2,1,1,'#ffbe68');box(cx+4*light,cy-2,1,1,'#ffe69a')
 box(cx-3*light,cy-1,2,1,'#c65026')
 }
 // Low moss hides the point where the stem enters the ground.
 for(const [dx,dy,k] of [[-4,0,'#104039'],[1,0,'#143f38'],[-2,-1,'#205842'],[2,-2,'#27664b']]){
 box(x+dx,y+dy,3,2,k);box(x+dx+1,y+dy-1,1,1,'#408359')
 }
}
for(const m of mushrooms)mushroom(m)
function capGrass(t){
 for(const {x,y,h,i} of mushrooms){
 const drift=bend(t-.32,x,i)*.85,side=i%2?1:-1
 for(const [dx,tip,rise] of [[-5,-2,5],[4,1,4],[2,-1,3],[-3,-6,3]]){
 const u=x+side*dx,v=x+side*tip+drift
 const b=y-Math.min(h-1,rise+i%3)
 const mid=Math.round(u*.6+v*.4)
 line(u,y+1,mid,b+2,'#164c40')
 line(mid,b+2,v,b,dx===2?'#428859':'#296c4d')
 if(dx===-5&&i%3===0)box(v,b,1,1,'#8ac489')
 }
 }
}
for(let i=0;i<95;i++){let x=r(W);box(x,shore(x)+r(25),2,2,pick(['#c7d95c','#6fb451','#ffb54d']))}
// Understory: keep a separate seed so the rain and forest remain unchanged.
const meadow=canvas(),tufts=[]
{
 const saved=seed;seed=27751;c=meadow
 const caps=mushrooms.map(m=>m.x-1)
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
 let shift=bend(t-.32,x,x)*h*.14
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
// A travelling gust with a quick onset and a soft rebound.
function squall(t){
 const n=Math.floor(t/18),a=t-18*n-5-3*noise(n+73)
 if(a<0||a>5)return 0
 return (1+.23*noise(n+49))*(Math.sin(Math.PI*Math.min(1,a/3.2))**2-.18*Math.sin(Math.PI*Math.max(0,a-3.2)/1.8))
}
function gust(t){return noise(.56*t)*.42+noise(t*1.42+15)*.21+squall(t)*1.18}
function bend(t,x,id){
 return -.28-gust(t-.94+x*.0012)+.27*noise(1.8*t+id*17)+.11*noise(3.7*t+id*8)
}
function foliageFrame(t){
 c=front;c.clearRect(0,0,W,H);c.drawImage(fixed.canvas,0,0)
 for(let {x,y,buds,curve} of vines){
 let dx=bend(t+.51,x,x)*buds.length*.18
 for(let j=0;j<buds.length;j++){
 let f=j/buds.length,u=x+dx*f*f+(curve?1.45*Math.sin(curve+j*.31):0),v=y+j*2
 box(u,v,1,2,'#10383b')
 if(buds[j]!=null)box(u-buds[j],v,curve?2:3,curve?3:4,curve?'#235644':'#175047')
 }}
 for(let {x,y,d,b,j} of fronds){
 let dx=bend(t-.24-j*.035,x,x+j*.014)*b*.113
 for(let i=0;i<16;i++){
 let f=i/16,offset=dx*f*f
 let u=x+d*f+offset,v=y-b*(f*1.8-f*f*Math.abs(j)*.38)+offset*j*.12
 let k=foliage[2+Math.floor(i/7)]
 line(u,v,u-(1-f)*5,v-3,k);line(u,v,u+(1-f)*5,v-3,k)
 }}
 c.drawImage(meadow.canvas,0,0);grassFrame(t)
 c.drawImage(details.canvas,0,0);capGrass(t)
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
let uniforms={mistLift:{value:0},flash:{value:0},cloudCover:{value:0},farAnimal:{value:tex(shoreLife)},nearAnimal:{value:tex(closeLife)},night:{value:0},hover:{value:0},bankMap:{value:null},fallen:{value:tex(logLayer)},normals:{value:normals},forest:{value:tex(atlas)},wind:{value:new T.Vector3()},land:{value:tex(world)},nearby:{value:tex(front)},air:{value:tex(air)},weather:{value:tex(fx)},time:{value:0}}
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,2)
camera.position.z=1
scene.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms,
vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
fragmentShader:`
uniform sampler2D bankMap,fallen,land,nearby,air,weather;
uniform float time,night,hover,cloudCover,mistLift,flash;uniform sampler2D farAnimal,nearAnimal; uniform sampler2D normals,forest; uniform vec3 wind;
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
 float warm= pool(p,vec2(289.,173.),vec2(19.,9.))*.66+
 pool(p,vec2(281.,158.),vec2(15.,13.))*.34+
 0.;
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
 float wharf=smoothstep(266.,285.,x)*(1.-smoothstep(427.,450.,x));
 float gap=max(0.,y-bankHeight);
 if(wharf>0.){
 q.y=mix(q.y,168.-(y-169.)*.91+grain,wharf);
 q+=wharf*(slope*vec2(2.,3.)+vec2(grain*1.8,(a-.5)*1.35));
 }
 if(x>40.&&x<275.){
 float localEdge=floor(texture2D(bankMap,vec2(q.x/512.,.5)).r*255.+.5);
 float farY=167.-(y-169.)*.88+grain;
 q.y=mix(min(q.y,localEdge-1.),farY,smoothstep(172.,197.,y)*inlet);
 }
 vec3 ref=landscape(q);
 vec3 bent=landscape(q+slope*vec2(2.6,4.2));
 ref=mix(ref,bent,min(.58,length(slope)*1.1));
 if(wharf>0.){
 vec2 nearQ=vec2(q.x,bankHeight-1.-gap+grain+slope.y*1.7);
 vec3 footing=landscape(nearQ);
 ref=mix(ref,footing,wharf*(1.-smoothstep(1.,8.,gap)));
 ref*=1.-wharf*.42*exp(-gap*.55);
 }
 col.rgb=mix(ref*vec3(.83,.94,.99),vec3(.026,.20,.25),min(.95,.26+d*.0054+wharf*.21*smoothstep(26.,68.,d)));
 if(wharf>0.){
 float amber=max(0.,ref.r-ref.b);
 col.rgb+=wharf*amber*vec3(.43,.21,.06)*(.42+a*.7);
 col.rgb+=vec3(.22,.35,.33)*wharf*exp(-gap*.39)*max(0.,grain+.06);
 }
 col.rgb+=vec3(.48,.82,.82)*(slope.y*.18+length(slope)*.095+max(0.,a-.83)*.18);
 if(inlet>0.){
 float distanceToBank=max(0.,y-bankHeight);
 float contact=exp(-distanceToBank*.53)*inlet;
 float sideShore=smoothstep(5.,36.,abs(x-203.));
 col.rgb*=1.-contact*(.12+.34*sideShore);
 col.rgb+=vec3(.36,.53,.48)*inlet*exp(-distanceToBank*.19)*max(0.,grain+.13)*step(1.,distanceToBank);
 }
 // The last tread casts a short, rippled cat silhouette.
 if(x>=300.&&x<317.&&y>181.&&y<196.){
 vec2 catUV=vec2(x+grain*1.4,361.-y)+slope*2.;
 vec4 shadowCat=texture2D(farAnimal,uv(catUV));
 col.rgb=mix(col.rgb,shadowCat.rgb,.38*shadowCat.a*(1.-smoothstep(182.,194.,y)));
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
 float light=exp(-abs(q.x-281.)*.16)*exp(-d*.046);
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
 // Cool, irregular ribbons of evaporating water, behind the near bank.
 if(mistLift>.001&&y>98.&&y<210.){
 float h=mistLift;
 float veil=pool(p,vec2(196.+14.*sin(t*.071),167.-23.*h),vec2(74.,6.+11.*h));
 veil+=.59*pool(p,vec2(233.-17.*sin(t*.11),182.-11.*h),vec2(56.,7.));
 veil+=.47*pool(p,vec2(137.+18.*sin(t*.086),183.-6.*h),vec2(46.,6.));
 col.rgb=mix(col.rgb,vec3(.73,.90,.87),h*.29*veil*(.86+.14*hash(floor(p/2.))));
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
 // Cloud shadow falls most strongly on the clearing and its reflection.
 float opening=pool(p,vec2(206.,104.),vec2(94.,79.));
 float glint=pool(p,vec2(211.,194.),vec2(85.,39.));
 float skyMask=clamp(opening+.78*glint,0.,1.);
 float source=smoothstep(.035,.22,day.r-day.b)*smoothstep(.23,.65,day.r);
 float shopMask=smoothstep(306.,318.,x)*(1.-smoothstep(396.,409.,x))*smoothstep(138.,145.,y)*(1.-smoothstep(154.,162.,y));
 float shade=cloudCover*(1.-max(source,.76*shopMask));
 vec3 overcast=day*vec3(.67,.76,.88)*(1.-.24*skyMask);
 overcast+=vec3(.023,.038,.052)*skyMask;
 col.rgb=mix(day,overcast,shade);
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
 float glow=dock;
 float burn=smoothstep(.08,.49,day.r-day.b)*smoothstep(.22,.77,day.r);
 float insect=smoothstep(.12,.5,rain.r-rain.b)*rain.a;
 float spill=pool(p,vec2(291.,174.),vec2(25.,16.)*1.18);
 float glass=smoothstep(304.,317.,x)*(1.-smoothstep(399.,411.,x))*smoothstep(137.,143.,y)*(1.-smoothstep(155.,168.,y));
 float litArea=clamp(1.32*glow+.48*spill+.93*glass,0.,1.);
 float warm=max(burn*(.065+.935*litArea),insect);
 vec3 gold=day*vec3(1.12,.96,.69);
 vec3 dark=mix(blue,gold,max(warm,glass*.82));
 dark+=glass*vec3(.115,.053,.009)*(.23+brightness);
 dark+=vec3(.62,.285,.062)*glow*(.24+.66*brightness);
 dark+=vec3(.43,.24,.064)*pool(p,vec2(292.,174.),vec2(17.,8.)*1.18)*brightness;
 if(y>169.&&col.a<.5&&f.a<.5){
 float lightRipples=hash(floor(p/vec2(4.,1.)));
 float reflections=pool(p,vec2(281.,186.),vec2(6.,17.)*1.18);
 float shop=pool(p,vec2(356.,190.),vec2(48.,16.));
 dark+=shop*(vec3(.45,.20,.04)*brightness*(.15+lightRipples*.6)+gold*burn*1.8);
 dark+=vec3(.58,.28,.049)*reflections*(.06+lightRipples*.52)*brightness;
 }
 if(x>80.&&x<130.&&y>170.)dark+=animal.rgb*animal.a*.18;
 if(x>=300.&&x<425.&&y>48.&&y<184.){
 float rim=1.-texture2D(farAnimal,uv(p+vec2(-.5,-1.))).a;
 vec3 edgeLight=mix(vec3(.09,.16,.23),vec3(.42,.255,.10),glass);
 dark+=fauna.a*(fauna.rgb*.40+edgeLight*rim);

 }

 col.rgb=mix(col.rgb,dark,night);
 }
 // Steam from the cup at the pass
 if(x>363.&&x<370.&&y>144.&&y<150.){
 float rise=150.-y;
 float wisp=366.5+floor(.5+sin(rise*.93-time*2.)*rise*.27);
 col.rgb+=vec3(.95,.83,.64)*(1.-step(.51,abs(x-wisp)))*(.07+.12*sin(time*1.6-rise*.9)+.08)*(1.-rise/6.);
 }
 col.rgb+=vec3(.23,.136,.039)*hover*pool(p,vec2(281.,158.),vec2(10.,11.));
 if(flash>.001){
 float sky=pool(p,vec2(224.,61.),vec2(100.,104.));
 float ruin=pool(p,vec2(344.,83.),vec2(85.,59.))*smoothstep(.12,.56,day.g);
 float shine=pool(p,vec2(222.,185.),vec2(66.,29.));
 float light=(.42*sky+.34*ruin+.12*shine)*(1.-f.a)*flash;
 col.rgb+=vec3(.69,.83,1.)*light*(1.-col.rgb);
 }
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
let rainMode=1,rainDensity=.26
const rainNames=['雨停','小雨','中雨','大雨']
let dryTime=0,stormWait=6,flashAge=100,echo=-1,thunderAudio
let mixer,muted=false
function syncSound(){
 if(mixer)mixer.active(!paused&&!muted&&!document.hidden)
}
function startSound(){
 if(!window.AudioContext)return
 if(!thunderAudio){
   thunderAudio=new AudioContext({sampleRate:44100})
   mixer=rainMixer(thunderAudio)
   mixer.weather(rainMode);mixer.night?.(target)
   syncSound()
 }
 if(thunderAudio.state==='suspended')thunderAudio.resume()
}
document.addEventListener('pointerdown',startSound,{capture:true})
document.addEventListener('visibilitychange',syncSound)
document.addEventListener('keydown',e=>{
 if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return
 if(e.code==='KeyM')muted=!muted
 if(['KeyM','Enter','Space'].includes(e.code)){startSound();syncSound()}
})
// A low, diffuse rumble with two softer rolling tails. No external audio.
function thunder(){
 const ac=thunderAudio
 if(!ac||ac.state!=='running'||document.hidden)return
 const buffer=ac.createBuffer(1,Math.ceil(ac.sampleRate*5),ac.sampleRate)
 const data=buffer.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 const src=ac.createBufferSource(),low=ac.createBiquadFilter(),cut=ac.createBiquadFilter(),gain=ac.createGain()
 src.buffer=buffer;cut.type='highpass';cut.frequency.value=38
 low.type='lowpass';low.Q.value=.55
 const now=ac.currentTime
 gain.gain.setValueAtTime(0,now)
 low.frequency.setValueAtTime(235,now);low.frequency.exponentialRampToValueAtTime(83,now+4)
 for(const [at,level] of [[0,0],[.16,.62],[.57,.24],[.87,.42],[1.58,.15],[1.98,.26],[3.3,.065],[4.95,0]])
 gain.gain.linearRampToValueAtTime(level,now+at)
 src.connect(cut).connect(low).connect(gain).connect(mixer.bus);src.start()
}
function skyWeather(dt){
 dryTime=rainMode===0?dryTime+dt:0
 const mist=uniforms.mistLift
 mist.value+=((dryTime>1.6?1:0)-mist.value)*(1-Math.exp(-dt*(dryTime ? .13 : .46)))
 flashAge+=dt
 if(rainMode===3&&mixer?.lightning){
 if(mixer.lightning())flashAge=0
}else if(rainMode===3){
 stormWait-=dt
 if(stormWait<=0){
 flashAge=0;stormWait=22+Math.random()*24;echo=1.9+Math.random()*1.8
 }
 }else stormWait=6
 uniforms.flash.value=Math.min(1,flashAge*18)*Math.exp(-Math.max(0,flashAge-.06)*5.8)
 if(echo>=0){echo-=dt;if(echo<0)thunder()}
}

{
 const saved=seed
 for(let i=0;i<760;i++){
 const d={z:particles[i].z}
 spawn(d,true);particles.push(d)
 }
 seed=saved
 particles.forEach((d,i)=>d.threshold=(i>=760?1:0)+((i*293)%760+.5)/760)
}
// Rain on exposed paving only. Independent timing keeps the forest seed intact.
const pavingDrops=[],railDrops=[
 {x:305,y:161,end:170,wait:1.2},
 {x:294,y:167,end:177,wait:3.6},
 {x:319,y:167,end:173,wait:.4},
 {x:331,y:159,end:166,wait:2.5}
]
let wetSeed=2751,pavingWait=.08
function wetRandom(){wetSeed=(Math.imul(wetSeed,1664525)+1013904223)>>>0;return wetSeed/4294967296}
function landingRain(dt){
 const old=c;c=air;c.save()
 const rate=rainDensity,ink='#c7eff2'
 pavingWait-=dt*(.66*Math.min(1,rate*4)+3.5*rate)
 if(pavingWait<=0){
 pavingWait=.43+wetRandom()*1.15
 const row=Math.floor(wetRandom()*7)
 const x=row<4?310-row*5+Math.floor(wetRandom()*(row===3?13:18)):row===4?290+Math.floor(wetRandom()*15):318+Math.floor(wetRandom()*36)
 const y=row<4?164+row*4+Math.floor(wetRandom()*2):162+Math.floor(wetRandom()*3)
 pavingDrops.push({x,y,age:-.08,h:1+wetRandom()*1.4,sign:wetRandom()<.5?-1:1})
 }
 for(const d of railDrops){
 if(d.wait>0){d.wait-=dt*(.3*Math.max(0,1-dryTime/23)+.83*rate);continue}
 d.age=(d.age||0)+dt
 const {x,y,end,age}=d,fall=Math.sqrt((end-y-1)/240)
 if(age<.72){
 const offset=Math.max(0,Math.round(4-age*10))
 c.globalAlpha=.24+.36*age
 box(x+offset,y-Math.round(offset*.7),1,age>.56?2:1,ink)
 }else if(age<.72+fall){
 c.globalAlpha=.59
 box(x,y+1+240*(age-.72)**2,1,1,ink)
 }else{
 pavingDrops.push({x,y:end,age:0,h:1.4,sign:1})
 d.wait=1.9+wetRandom()*4.6;d.age=0
 }
 }
 for(let k=pavingDrops.length-1;k>=0;k--){
 const d=pavingDrops[k],{x,y,sign,h}=d
 d.age+=dt
 if(d.age<0){
 c.globalAlpha=.22;box(x-d.age*15,y+d.age*119,1,2,ink);continue
 }
 const u=d.age/.22
 if(u>=1){pavingDrops.splice(k,1);continue}
 c.globalAlpha=(1-u)*.36
 box(x-1,y,2+Math.floor(2*u),1,ink)
 c.globalAlpha=(1-u)*.52
 box(x+sign*2.6*u,y-4*h*u*(1-u),1,1,ink)
 if(h>1.55)box(x-sign*2*u,y-4*u*(1-u),1,1,ink)
 }
 c.restore();c=old
}
// Drift from the underside of the canopy to clear water, then ride the current.
const flotsam=[]
let leafWait=1.4
function leafFrame(t,dt){
 const wind=squall(t-.35)
 leafWait-=dt*(1+Math.max(0,wind)*2.7)
 if(leafWait<=0&&flotsam.length<6){
 const start=120+Math.floor(Math.random()*158)
 let x=start,y=0
 for(let j=start;j<start+7;j++)for(let k=0;k<124;k++){
 if(canopy[(k*W+j)*4+3]>160&&k>y){x=j;y=k}
 }
 if(y>0)flotsam.push({x,y,age:0,phase:Math.random()*6.28,speed:22+Math.random()*13,
 surface:201+Math.random()*29,life:16+Math.random()*12,wet:false,flow:.85+Math.random()*1.1,
 color:['#b48a42','#92a753','#9b7238','#769144'][Math.floor(Math.random()*4)]})
 leafWait=5+Math.random()*8
 }
 const saved=c;c=air;c.save()
 for(let i=flotsam.length-1;i>=0;i--){
 const d=flotsam[i]
 d.age+=dt
 const a=d.phase+3*d.age
 if(!d.wet){
 d.x+=dt*(11*Math.sin(a)-2.2-8*wind)
 d.y+=dt*d.speed*(1+.31*Math.cos(2*a))
 if(d.y>=d.surface){
 d.y=d.surface;d.wet=true;d.age=0
 impacts.push({x:d.x,y:d.y,start:t,wet:true,quiet:true,w:5.5,life:.81,curve:.61,power:.54})
 }
 }else{
 d.x-=dt*(d.flow+.54*noise(t*.41+d.phase)+.68*wind)
 d.y+=dt*(.35+.23*Math.sin(t*.83+d.phase))
 }
 const x=Math.round(d.x),y=Math.round(d.y)
 if(d.wet&&(d.age>d.life||x<82||y>=shore(x)-3)){flotsam.splice(i,1);continue}
 if(d.wet){
 c.globalAlpha=.85*Math.min(1,(d.life-d.age)/4,(x-82)/10)
 box(x-2,y+1,4,1,'#113b3db5');box(x-2,y,4,1,d.color)
 box(x,y-1,2,1,'#ab9e56');box(x+2,y,1,1,'#5c4a27')
 if(d.age<1.6)box(x-1,y,2,1,'#d6bb71')
 }else{
 c.globalAlpha=.87
 const dx=Math.round(1.6*Math.cos(a)),dy=Math.round(1.5*Math.sin(a))
 line(x-dx,y-dy,x+dx,y+dy,d.color)
 box(x,y,2,1,'#c2ac61');box(x+dx,y+dy,1,1,'#67582c')
 }
 }
 c.restore();c=saved
}
function rainFrame(t){
 const dt=Math.max(0,Math.min(.075,t-clockTime));clockTime=t
 skyWeather(dt)
 rainDensity+=([0,.26,1,2][rainMode]-rainDensity)*(1-Math.exp(-dt*(rainMode?3:1.25)))
 if(rainMode===0&&rainDensity<.002)rainDensity=0
 uniforms.cloudCover.value+=([0,0,.48,1][rainMode]-uniforms.cloudCover.value)*(1-Math.exp(-dt*1.45))
 let breeze=.115+.075*gust(t)
 for(let d of particles){
 if(d.threshold>rainDensity)continue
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
 let wet=!roof&&!(j>140&&j<182&&h<176)&&h>coast[j]&&h<shore(j)-2&&!leaves[4*(Math.floor(h)*W+j)+3]
 if((wet&&(!d.sheltered||z<=.72))||roof&&r()<.48)impacts.push({x:u,y:h,start:t-(d.y-h)/d.v,wet,life:wet?.54+r(.54):.15,w:3.7+z*3.5+r(5.6),curve:.46+r(.44),power:.65+r(.6)})
 }
 spawn(d);continue
 }
 if(x>=W||y<0)continue
 if(!near&&y>40&&y<100&&(x<116||x>411)&&leaves[4*(y*W+x)+3]){d.sheltered=true}
 if(d.sheltered&&z>.72)continue
 c=near?fx:air
 let strength=d.alpha*(.78+.22*rainDensity)*(near?.62:1)*(.78+.22*Math.sin(t*3+x*.041+y*.033))
 for(let k=0;k<d.size;k++){
 c.globalAlpha=strength*(1-k/d.size)
 box(d.x+k*slant,d.y-k,1,1,'#d5f5ff')
 }
 }
 fx.globalAlpha=air.globalAlpha=1;c=air
 slopes.fill(128);normals.needsUpdate=true;
 leafFrame(t,dt)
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
 landingRain(dt)
 uniforms.air.value.needsUpdate=true
}
// Hang a bead from a solid canopy pixel, then release it into free fall.
const runoff=[]
function spout(x,y,end,lake=false){
 runoff.push({x,y,end,lake,next:r(1.5),grow:.38+r(.67),stage:'wait'})
}
for(let [x,y,end] of [[307,46,65],[369,46,65],[433,46,65],[324,94,113],[362,118,137],[308,142,158],[403,142,156]])spout(x,y,end)
const canopy=fixed.getImageData(0,0,W,150).data
for(let start of [112,155,202,249,288]){
 let tip=0,at=0
 for(let x=start;x<start+24;x++)for(let y=tip;y<145;y++)
 if(canopy[(y*W+x)*4+3]>200){tip=y;at=x}
 if(tip)spout(at,tip+1,194+r(28),true)
}
function dripFrame(t){
 for(let d of runoff){
 if(t<d.next||(d.stage==='wait'&&dryTime>(d.lake?32:16)))continue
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
 d.stage='wait';d.next=t+.12+r(big?1.55:.94)+dryTime*.24;d.grow=.32+r(.8)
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

 wildlife(t,impacts);uniforms.farAnimal.value.needsUpdate=true;uniforms.nearAnimal.value.needsUpdate=true
 dripFrame(t)

 rainFrame(t)
 c=fx
 for(let [a,b,p] of motes){
 let x=a+Math.sin(t*.61+p)*6,y=b+Math.cos(t*.93+p)*4
 c.globalAlpha=Math.pow(.5+.5*Math.sin(p*9+t*1.64),2)
 grad(x,y,6,'#ffc53677');box(x,y,2,1,'#fff79b')
 }
 c.globalAlpha=1;grad(281,158,14+Math.sin(t*4),'#ff9e3559')
 uniforms.weather.value.needsUpdate=true;uniforms.time.value=t
 renderer.render(scene,camera);if(window.forestReady){const ready=window.forestReady;window.forestReady=null;ready()}
}
// Keep the light switch aligned with the artwork, even in fullscreen.
const view=renderer.domElement,button=document.createElement('button')
button.style.cssText='position:fixed;border:0;padding:0;background:transparent;cursor:pointer;touch-action:manipulation;border-radius:50%;outline-color:#ffc566'
const label=()=>{button.title=target?'点击警示灯，切换到白天':'点击警示灯，切换到夜晚';button.setAttribute('aria-label',button.title)}
const posts=[312,342].map((x,i)=>{
 const el=button.cloneNode(false)
 el.style.webkitTapHighlightColor='transparent'
 el.ondblclick=e=>e.stopPropagation()
 el.onclick=e=>{
 rainMode=Math.max(0,Math.min(3,rainMode+(i?1:-1)))
 startSound();mixer?.weather(rainMode)
 rainLabel()
 if(e.detail)el.blur()
 }
 document.body.appendChild(el)
 return {el,x}
})
function rainLabel(){
 posts.forEach(({el},i)=>{
 el.setAttribute('aria-label',(i?'增加雨量':'减少雨量')+'，当前'+rainNames[rainMode])
 el.setAttribute('aria-disabled',String(rainMode===i*3))
 })
}
rainLabel()
function locate(){
 const b=view.getBoundingClientRect(),size=Math.max(44,b.width*24/W)
 const w=Math.min(size,b.width*30/W)
 for(const {el,x} of posts)Object.assign(el.style,{left:(b.left+b.width*x/W-w/2)+'px',top:(b.top+b.height*34/H-size/2)+'px',width:w+'px',height:size+'px'})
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
 from=uniforms.night.value;target=1-target;mixer?.night?.(target);start=performance.now();label()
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
if(window.forestReady)startSound()
requestAnimationFrame(animate)
document.onkeydown=e=>{if(e.target!==button&&!posts.some(({el})=>el===e.target)&&e.code==='Space'&&!e.repeat){paused=!paused;syncSound();if(paused)stop=performance.now();else delay+=performance.now()-stop}}
document.ondblclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
