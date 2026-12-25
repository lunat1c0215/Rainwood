const W=512,H=288
function layer(){
 const a=document.createElement('canvas');a.width=W;a.height=H
 return a.getContext('2d')
}
export const shoreLife=layer(),closeLife=layer()
let c=shoreLife
const round=Math.round,sin=Math.sin,clamp=x=>Math.max(0,Math.min(1,x))
function ease(x){x=clamp(x);return x*x*(3-2*x)}
function dot(x,y,k,w=1,h=1){c.fillStyle=k;c.fillRect(round(x),round(y),w,h)}
function line(x,y,u,v,k,w=1){
 let n=Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y)))||1
 for(let i=0;i<=n;i++)dot(x+(u-x)*i/n,y+(v-y)*i/n,k,w,w)
}
function oval(x,y,w,h,k){
 for(let i=-h;i<=h;i++){let r=round(w*Math.sqrt(1-i*i/(h+.24)**2));dot(x-r,y+i,k,2*r+1)}
}
function path(points,col,w=1){for(let i=1;i<points.length;i++)line(...points[i-1],...points[i],col,w)}
const ink='#171e24'
function pose(ctx,x,y,scale,fn){
 c=ctx;c.save();c.translate(round(x),round(y));c.scale(scale,1);fn();c.restore()
}
function blink(t){return t%4.57<.14||t%7.81<.1}
function cat(t,phase){
 const black='#0e111b',blue='#263041',gold='#bd884b'
 let groom=phase>6&&phase<11,sleep=phase>16&&phase<26
 let crouch=ease((phase-14)/2)-ease((phase-26)/1.7)
 let lick=groom&&sin(t*8)>.1,ear=sin(t*2.6)>.91
 let headX=round(-1-crouch-(lick?1:0)),headY=round(-4+2*crouch+(lick?1:0))
 oval(1,0,4,1,'#150f19a6')
 let tip=round((sleep?.4:1.2)*sin(t*1.85))
 path([[1,-1],[3,0],[4,0],[5,-1],[5,-2+tip]],black)
 dot(5,-2+tip,blue)
 oval(1,-2,1,2,black);oval(1,-1,2,1,black)
 line(2,-3,3,-1,blue);dot(1,-3,blue)
 dot(-2,0,black,5);dot(-2,-1,blue)
 if(sleep){line(-2,0,2,0,blue);dot(-3,0,black,3)}
 let x=headX,y=headY
 dot(x-1,y-1,black,4,3)
 dot(x,y+2,black,2)
 dot(x-1,y-2,black,1,2);dot(x+2,y-2+Number(ear),black,1,2)
 dot(x-1,y-2,gold);dot(x+1,y-1,blue)
 dot(x-1,y-1,'#74523e')
 let profile=phase>1.8&&phase<5.5||groom
 if(!sleep&&!lick&&!blink(t)){
 dot(x-1,y,'#c3d26c')
 if(!profile)dot(x+1,y,'#f4dd77')
 }
 if(profile)dot(x-2,y+1,black)
 if(groom){line(-2,0,-3,-2,black);dot(-3,-2,'#6f574b');if(lick)dot(-3,-3,'#bb7962')}
}
// Record the actual front edge, including chipped concrete and the soffit.
export const nearRail=layer()
const slabMask=layer()
// Only the lip of each moss bed is in front of the walking plane.
export function maskMoss(layer,y){
 slabMask.drawImage(layer,0,y-2,W,3,0,y-2,W,3)
}
export function maskSlab(x,y,height){
 slabMask.fillRect(x,y,1,height)
}
// Same left edge and surface as the concrete steps in ruins().
export function tread(floor,k){
 return [floor%2?368+2*k:387-2*k,44+24*floor+2*k]
}
const patrol=[
 [351,162,14,'wash'],[323,164,1.8,'look'],[305,179,11,'water'],
 [323,164,2,'look'],[351,162,24,'nap'],[413,161,2,'door'],
 [365,160,1.2,'inside'],[393,136,6,'look'],[365,112,0],
 [353,112,5,'wash'],[365,112,0],[393,88,8,'look'],
 [365,64,0],[354,64,14,'nap'],[365,64,0],[393,88,2,'look'],
 [365,112,2,'look'],[393,136,3,'look'],[365,160,1,'inside'],
 [413,161,2,'door'],[351,162,26,'nap']
]
let period=0
const trip=patrol.map(([x,y,wait,act],i)=>{
 const [u,v]=patrol[(i+1)%patrol.length],dx=u-x,dy=v-y
 const flight=Math.abs(dy)===24,stair=Math.abs(dy)>2
 const dist=Math.abs(dx),dir=Math.sign(dx)||-1
 const duration=dist/(stair?(dy>0?7.7:9.2):13.5)
 const begin=period;period+=wait+duration
 const points=[[x,y]]
 if(flight){
 const floor=(Math.min(y,v)-40)/24
 for(let k=0;k<11;k++){
 const [px,py]=tread(floor,k)
 points.push([px+1,py-1])
 }
 }else if(stair)points.push([318,166],[313,170],[308,174])
 points.push([u,v]);points.sort((a,b)=>a[0]-b[0])
 function ground(px){
 let k=0
 while(k+1<points.length&&px>=(points[k][0]+points[k+1][0])/2)k++
 return points[k][1]
 }
 const inside=act==='inside'||(y<=136&&v<=160)||act==='door'&&v===160
 return {x,y,dx,dy,wait,act,stair,dist,duration,begin,end:period,dir,ground,inside}
})
function roamingCat(t,a,impacts){
 const time=t%period,i=trip.findIndex(s=>time<s.end),s=trip[i]
 const prev=trip[(i+trip.length-1)%trip.length],next=trip[(i+1)%trip.length]
 const age=time-s.begin,left=s.wait-age,walk=left<0
 const p=walk?-left/s.duration:0
 // Ramp speed only at genuine stops, not between adjoining runs.
 const ramp=.16,acc=s.wait?ramp:0,dec=next.wait?ramp:0
 const u=(p-(acc?(p<acc?p-p*p/(2*acc):acc/2):0)-(dec&&p>1-dec?(p-1+dec)**2/(2*dec):0))/(1-(acc+dec)/2)
 const dist=s.dist*u,px=s.x+s.dx*u,X=round(px)
 const Y=walk?s.ground(X):s.y
 const turn=prev.dir!==s.dir&&s.wait>0
 const face=turn&&left>.4?prev.dir:s.dir
 const pivot=turn&&Math.abs(left-.4)<.23
 const inside=s.act==='door'?(walk?s.inside:prev.inside):s.inside
 const water=s.act==='water'&&left>.68
 const black='#0c101a',rim=Y<138?'#476069':'#374452'
 let reach=0,shake=0
 if(water){
 for(const [at,size] of [[2.2,5],[3.45,7],[7.9,5]]){
 const dt=age-at
 reach=Math.max(reach,ease((dt+.42)/.42)-ease((dt-.09)/.34))
 if(dt>=0&&dt<.32&&t-(triggers.paw??-1)>.65){
 triggers.paw=t-dt
 impacts.push({x:301,y:182,start:t-dt,wet:true,w:size,life:.88,curve:.63,power:.93,quiet:true})
 }
 if(dt>.38&&dt<.88)shake=sin((dt-.38)*32)
 }
 }
 a.save()
 if(inside){
 a.beginPath()
 for(const x of [307,317,347,377,407]){
 const w=x===307?3:23
 a.rect(x,41,w,96)
 }
 a.rect(407,137,23,28)
 a.clip()
 }
 pose(a,X,Y,-face,()=>{
 if(!walk&&!pivot&&!water&&s.wait>3&&age>.42&&left>.7){
 const nap=s.act==='nap',wash=s.act==='wash'
 const phase=nap?13+16*clamp((age-1)/Math.max(1,s.wait-2)):wash?5+7*age/s.wait:age%5.6
 cat(t,phase);return
 }
 const lean=water?ease(age/.9)-ease((age-9.3)/1.1):0
 const cycle=s.stair?4:6
 const phase=dist/cycle
 const pitch=walk&&s.stair?Math.sign(s.dy):0
 const ground=x=>walk?s.ground(x):Y
 const level=x=>(ground(x-1)+ground(x)*2+ground(x+1))/4-Y
 const base=(front)=>level(px+face*(front?1.45:-1.45))
 const sway=sin(t*2.05)+.42*sin(t*3.3)
 const shoulder=round(base(true)-2.35+(walk?.36*sin(phase*12.566):.12*sway))
 const hip=round(base(false)-2.4+(walk?.34*sin(phase*12.566-1.6):.1*sway))
 if(!pitch)oval(0,0,3,1,'#0c172155')
 if(pivot){
 const q=1-Math.abs(left-.4)/.23
 const head=round(-2*(1-q))
 line(1,-2,round(4*(1-q)),-3,black)
 oval(0,-2,2,2,black);dot(head-1,-5,black,3,3);dot(head-1,-6,black);dot(head+1,-6,black)
 dot(head-1,-4,'#e1c471');dot(head+1,-4,'#e1c471')
 dot(-1,0,rim);dot(1,0,black);return
 }
 const tail=round(hip-(walk?1.6:2.5)+sway*.65-pitch)
 path([[1,hip],[3,hip-1],[4,tail],[5,tail+round(sway*.65)]],black)
 dot(5,tail+round(sway*.65),rim)
 for(let n=0;n<4;n++){
 const front=n<2,by=front?shoulder:hip,bx=front?-2:2
 if(water&&n===1)continue
 // Stance locks each paw in world space. The hind paw follows the forepaw's print.
 const ph=(phase+[.23,.73,0,.5][n])%1
 const swing=ease((ph-.58)/.42)
 const anchor=px+face*((front?1.65:-1.65)+cycle*(.29-ph))
 const land=walk?round(anchor+face*cycle*swing):X-face*bx
 const footX=(X-land)*face
 const footY=ground(land)-Y-round(Math.sin(swing*Math.PI)*(s.stair?1.5:1))
 const knee=round((bx+footX)*.5)+(front?0:1)
 const color=n%2?black:'#23303b'
 line(bx,by,knee,round((by+footY)/2),color)
 line(knee,round((by+footY)/2),footX,footY,color)
 }
 line(-2,shoulder-1,1,hip-1,black,2);line(-2,shoulder,1,hip,black,2)
 line(-1,shoulder-1,1,hip-1,rim)
 const hx=-3,hy=round(base(true)-4+lean+(walk?.25*sin(phase*6.28):.45*sway))
 dot(hx-1,hy-1,black,4,3);dot(hx-1,hy-2,black);dot(hx+1,hy-2,rim);if(water)dot(hx-1,hy-2,"#997052")
 dot(hx-2,hy+1,black)
 if(!blink(t))dot(hx-1,hy,'#e9ce79')
 if(water){
 const pawY=round(-1+reach*4+shake)
 line(-2,-1,-4,pawY,black);dot(-4,pawY,reach>.85?'#a2cebe':rim)
 if(reach>.87)dot(-5,2,'#89c6c1')
 }
 })
 if(inside||Y>=153&&X>=307&&X<=347){
 // Only the cat has been drawn to this layer. Keep the facade in front.
 a.globalCompositeOperation='destination-out'
 a.drawImage(inside?slabMask.canvas:nearRail.canvas,X-8,Y-12,17,17,X-8,Y-12,17,17)
 }
 a.restore()
}

const olive='#517945',lime='#87ad59',deep='#203c32',belly='#b6bf76'
function frogBlink(t){return (t+2.4)%10.7<.16}
function frog(t,squat){
 const y=squat?-3:-4
 oval(-1,-2,4,2,olive)
 oval(2,y,3,2,lime)
 dot(-4,-3,lime,3)
 dot(0,y+1,belly,5)
 dot(2,y-3,lime,2,2)
 dot(3,y-3,deep,1,frogBlink(t)?1:2)
 dot(-4,0,olive,3);dot(2,0,olive,3)
 if(!squat&&sin(t*1.21)>.72)dot(2,y+2,belly,2)
}
function leap(f){
 let rise=f<.5,dy=rise?-2:2,knee=rise?3:-3
 for(let s of [-1,1]){
 path([[-1,0],[-4,knee+s],[-8,knee+s*2]],olive,2)
 dot(-9,knee+s*2,lime,3)
 line(1,0,4,dy+s*2,olive)
 }
 oval(0,0,4,2,olive);oval(3,dy,3,2,lime)
 dot(4,dy-2,'#ffdd67',2,2);dot(5,dy-2,ink);dot(5,dy+1,deep,2)
 line(-2,-1,2,dy-1,'#b7d465')
}
function pond(t,a,b,impacts){
 const startX=94,startY=209,x=127,y=213
 // Extend only the quiet shore phase, preserving gravity and splash timing.
 const cycleTime=t%58
 const u=cycleTime-34,flight=.55,age=u-8-flight
 if(u<8){
 const justLanded=t>=58&&cycleTime<1.25
 pose(b,startX,startY,justLanded&&cycleTime<.94?-1:1,()=>{
 oval(0,0,5,1,'#0c2426a8')
 if(justLanded&&cycleTime>.74&&cycleTime<1.12){
 oval(0,-2,4,2,olive);oval(0,-3,3,2,lime)
 for(let s of [-2,2]){dot(s,-6,lime,2,2);dot(s,-6,ink)}
 dot(-2,-2,belly,5)
 }else frog(t,u>7.66||(justLanded&&cycleTime<.26))
 })
 }else if(age<.23){
 let f=clamp((u-8)/flight)
 let px=startX+(x-5-startX)*f,py=startY-3+(y-2-startY+3)*f-48*f*(1-f)
 // Water clips the diving sprite; its submerged silhouette continues forward.
 if(age>0){px+=age*38;py+=age*61}
 b.save();b.beginPath();b.rect(0,0,W,y);b.clip();pose(b,px,py,1,()=>leap(f));b.restore()
 if(age<0){
 a.save();a.beginPath();a.rect(0,y,W,H-y);a.clip()
 a.translate(px,y+(y-py)*.66);a.scale(1,-.66);a.globalAlpha=.21*f
 pose(a,0,0,1,()=>leap(f));a.restore()
 }
 }
 if(age>=0&&age<.8){
 c=b
 for(let j=0;j<10;j++){
 let s=j%2?1:-1,d=.29+.065*(j%5),v=age/d
 let end=x+s*(4+j*.9),base=y+(j%3)-1
 if(v<1){
 let lift=4*v*(1-v)*(4+(j*7)%9)
 dot(x+(end-x)*v,base-lift,'#ace2db',1,lift>5?2:1)
 }else if(age-d<.15)dot(end,base,'#8dcac0',2)
 }
 if(age<.24){
 let r=round(age*37)
 for(let s of [-1,1])line(x+s*r,y,x+s*(r+3),y-1,'#d1f5de')
 }
 }
 function wave(id,delay,cx,cy,r,life,power){
 let dt=age-delay
 if(dt>=0&&dt<.25&&t-(triggers[id]??-99)>2){
 triggers[id]=t
 impacts.push({x:cx,y:cy,start:t-dt,wet:true,w:r,life,curve:.64,power})
 }}
 wave('dive',0,x,y,22,1.55,1.85);wave('echo',.19,x,y,17,1.38,1.18)
 wave('sprayL',.45,x-9,y+1,5,.64,.72);wave('sprayR',.54,x+11,y-1,6,.65,.85)
 if(age>=0&&age<3){
 a.save();a.globalAlpha=.42*(1-age/3);c=a
 let dx=x+15*age,dy=y+3*age
 oval(dx,dy,4,2,'#092e34')
 for(let s of [-1,1])line(dx-2,dy,dx-6+sin(age*11)*2,dy+s*2,'#123f3e')
 a.restore()
 for(let j=0;j<5;j++){
 let v=age-j*.18
 if(v>0&&v<.7)dot(x+3*j,y+j%2+2-v*3,'#a9ded499')
 }
 }
 if(u>17&&u<23.25){
 let f=ease((u-17)/6.25),cx=151-44*f,cy=222-8*f
 c=b;b.save();b.globalAlpha=ease((u-17)*3)
 const kick=.5+.5*sin(t*3.3)
 oval(cx+1,cy+1,5,1,'#123536aa')
 oval(cx,cy-1,4,1,olive);dot(cx-4,cy-1,lime,5)
 for(let i of [-3,0]){
 dot(cx+i,cy-3,deep,2,2);dot(cx+i,cy-3,'#e0c45c',2)
 if(!frogBlink(t))dot(cx+i,cy-3,ink)
 }
 dot(cx-4,cy,'#76b3a8',6)
 for(let sign of [-1,1]){
 line(cx+2,cy+sign,cx+6+kick*2,cy+sign*2,'#91cac3a0')
 dot(cx+9+kick*2,cy+sign*3,'#95d3c580',3)
 }
 b.restore()
 for(let j=0;j<6;j++)wave('wake'+j,8.8+j,151-44*ease((j+.35)/6.25),222-8*ease((j+.35)/6.25),7,.95,.76)
 }
 if(u>=23.25){
 const f=clamp((u-23.44)/.49),reach=ease((u-23.25)/.19)
 const cx=109-2*reach-13*f,cy=216-2*reach-5*f-24*f*(1-f)
 wave('exit',14.89,108,214,7,.55,.79)
 b.save();b.beginPath();b.rect(0,0,W,215);b.clip()
 pose(b,cx,cy,-1,()=>{
 if(f===1)oval(0,0,5,1,"#0c2426a8")
 if(f>0&&f<.89){
 const ext=sin(f*Math.PI)
 line(-1,-2,-3-4*ext,ext*2,olive,2)
 line(2,-2,4+ext,0,lime)
 }
 frog(t,f<.12||f>.76)
 })
 b.restore()
 }
}

const fishInk=layer()
const tau=2*Math.PI
const shoal=[
 // centre, orbit, duration, start angle, body length, lateral colour
 [211,209,67,14,32,.04,15,'#477f79'],
 [210,216,56,12,35,-.42,12,'#658d80'],
 [226,220,55,14,40,-.84,10,'#54777f']
]
function swim(t,i){
 const [cx,cy,rx,ry,period,offset,L]=shoal[i]
 let a=t*tau/period+offset
 let theta=a+.24*sin(2*a+i)+.08*sin(5*a)
 let dx=Math.cos(theta),dy=Math.cos(theta*2+i)*.26-sin(theta)*.34
 let norm=Math.hypot(dx,dy)
 let v=t%period
 let surface=i===0?5.2:i===1?19:29
 let dt=v-surface
 let rise=Math.exp(-dt*dt*1.7)
 let depth=clamp(.43+.26*sin(a*2+.3+i)+.16*sin(a*3-i)-rise)
 let x=cx+rx*sin(theta),y=cy+ry*Math.cos(theta)+3*sin(theta*2+i)
 let ux=dx/norm,uy=dy/norm
 let len=L*(.69+.31*Math.abs(ux))
 let speed=1+.46*Math.cos(2*a+i)+.35*Math.cos(5*a)
 let beat=t*5.1+sin(2*a+i)*4+1.4*sin(5*a)+2*i
 function at(f,lateral=0){
 let wave=(.21+.05*speed)*sin(beat-f*4.3)*f*f*2.55
 let side=wave+lateral,along=(.5-f)*len
 return [round(x+along*ux-side*uy),round(y+along*uy*.63+side*ux*.82)]
 }
 return {at,depth,rise,dt,beat,len,speed}
}
function fish(t,i,impacts){
 let {at,depth,rise,dt,beat,len,speed}=swim(t,i)
 let k=shoal[i][7],back='#103338',dark='#082a32',silver='#9ec5af'
 // Bend the spine first, then attach fins to it.
 let alpha=(.79-.56*depth)*(i===0?1:.92)
 const surface=c
 c=fishInk;c.clearRect(115,176,190,77);c.save()
 for(let s of [-1,1]){
 let tail=at(1.22,2.3*s),base=at(.86)
 line(...base,...tail,back)
 line(...at(.96),...at(1.17,s*1.4),k)
 line(...at(.32),...at(.55,s*(2.1+sin(beat*.65)*.8)),back)
 }
 for(let j=round(len*4);j>=0;j--){
 let f=j/round(len*4),r=(i===0?2.65:1.95)*Math.sqrt(Math.max(0,sin(f*Math.PI)))*(1.28-f)
 line(...at(f,-r),...at(f,r),dark)
 }
 line(...at(.18,-.6),...at(.58,-.8),k)
 line(...at(.35,.2),...at(.55,.3),back)
 line(...at(.22,-1.2),...at(.25,.4),'#306061')
 dot(...at(.1,-.6),'#d6c187')
 c.globalAlpha=(.12+.62*Math.max(0,sin(beat*.48+i))**4)
 for(let f of [.26,.38,.53,.62])dot(...at(f,-.8),silver)
 c.restore();c=surface;c.save();c.globalAlpha=alpha;c.drawImage(fishInk.canvas,115,176,190,77,115,176,190,77);c.restore()
 let [x,y]=at(0)
 if(Math.abs(dt)<.38){
 c.save();c.globalAlpha=rise*.72
 dot(x-1,y-1,'#b4daca',3);dot(x,y,back)
 c.restore()
 }
 // Sample the nose at contact time, even when the display skips a frame.
 for(let j=0;j<2;j++){
 let age=dt-.23*j,key='sipFish'+i+'_'+j
 if(age>=0&&age<.3&&t-(triggers[key]??-20)>2){
 let [px,py]=swim(t-age,i).at(0)
 triggers[key]=t
 impacts.push({x:px,y:py,start:t-age,wet:true,life:j?.65:1.04,w:j?5:10,curve:.69,power:j?.61:1.04,quiet:true})
 }}
 if(dt>.15&&dt<1.1){
 c.save();c.globalAlpha=.54*(1-dt/1.1)
 for(let j=0;j<3;j++)dot(...at(.7+j*.15,-dt*(j+1)),'#bde7d7')
 c.restore()
 }
}

const triggers={}
export function wildlife(t,impacts){
 for(let l of [shoreLife,closeLife])l.clearRect(0,0,W,H)
 const a=shoreLife,b=closeLife
 roamingCat(t,a,impacts)
 pond(t,a,b,impacts)
 c=a;for(let i=0;i<3;i++)fish(t,i,impacts)
}
