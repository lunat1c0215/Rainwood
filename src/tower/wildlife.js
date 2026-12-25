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
function cat(t){
 const black='#0e111b',blue='#263041',gold='#bd884b'
 let phase=t%31,groom=phase>6&&phase<11,sleep=phase>16&&phase<26
 let crouch=ease((phase-14)/2)-ease((phase-26)/1.7)
 let lick=groom&&sin(t*8)>.1,ear=sin(t*2.6)>.91
 let headX=round(-1-crouch*2-(lick?1:0)),headY=round(-5+3*crouch+(lick?1:0))
 oval(1,0,5,1,'#150f19a6')
 let tip=round((sleep?.4:1.2)*sin(t*1.85))
 path([[1,-1],[4,0],[6,0],[7,-1],[7,-2+tip]],black)
 dot(7,-2+tip,blue)
 oval(1,-2,2,2,black);oval(2,-1,2,1,black)
 line(3,-3,4,-1,blue);dot(1,-4,blue,2)
 dot(-2,0,black,6);dot(-2,-1,blue)
 if(sleep){line(-2,0,3,0,blue);dot(-4,0,black,3)}
 let x=headX,y=headY
 dot(x-2,y-1,black,5,3)
 dot(x-1,y+2,black,3)
 dot(x-2,y-2,black,1,2);dot(x+2,y-2+Number(ear),black,1,2)
 dot(x-2,y-2,gold);dot(x+1,y-1,blue)
 dot(x-2,y-1,'#74523e')
 let profile=phase>1.8&&phase<5.5||groom
 if(!sleep&&!lick&&!blink(t)){
 dot(x-1,y,'#c3d26c')
 if(!profile)dot(x+1,y,'#f4dd77')
 }
 if(profile)dot(x-3,y+1,black)
 if(groom){line(-2,0,-3,-2,black);dot(-3,-2,'#6f574b');if(lick)dot(-3,-3,'#bb7962')}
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
 const turn=t>=58&&cycleTime<.54
 pose(b,startX,startY,turn?-1:1,()=>{
 oval(0,0,5,1,'#0c2426a8')
 frog(t,u>7.66||(t>=58&&(cycleTime<.19||Math.abs(cycleTime-.54)<.11)))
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
 if(u>17&&u<23.55){
 let f=ease((u-17)/6.55),cx=151-44*f,cy=222-8*f
 c=a;a.save();a.globalAlpha=ease((u-17)*3)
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
 a.restore()
 for(let j=0;j<6;j++)wave('wake'+j,8.8+j,151-44*ease((j+.35)/6.55),222-8*ease((j+.35)/6.55),7,.95,.76)
 }
 if(u>=23.55){
 let f=(u-23.55)/.45
 wave('exit',15,107,214,7,.44,.88)
 pose(b,107-13*f,214-5*f-26*f*(1-f),-1,()=>frog(t,true))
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
 pose(a,351,162,1,()=>cat(t))
 pond(t,a,b,impacts)
 c=a;for(let i=0;i<3;i++)fish(t,i,impacts)
}
