async function decode(ac,name){
 const node=document.getElementById(name)
 let bytes
 if(node){
 const data=node.textContent.trim()
 bytes=(Uint8Array.fromBase64?Uint8Array.fromBase64(data):Uint8Array.from(atob(data),v=>v.charCodeAt(0))).buffer
 node.remove()
 }else{
 const response=await fetch('./assets/audio/'+name)
 if(!response.ok)throw Error(name+' '+response.status)
 bytes=await response.arrayBuffer()
 }
 return ac.decodeAudioData(bytes)
}
// Equal-power overlap, with zero slope at both ends. Continue from the exact next sample.
export function wrap(buf,seconds){
 const rate=buf.sampleRate,a=Math.round(rate*.12),end=buf.length-a
 // Match both channels on decoded PCM; encoder delay varies by browser.
 let fade=Math.round(rate*seconds),best=Infinity
 const channels=Array.from({length:buf.numberOfChannels},(_,ch)=>buf.getChannelData(ch))
 for(let k=-40;k<=40;k++){
   const n=Math.round(rate*(seconds+k*.01)),p=a+n
   let cost=Math.abs(k)*.002
   for(const s of channels){
     let left=0,right=0
     for(let j=0;j<rate*.5;j+=4){
       left+=s[p-j-1]**2;right+=s[p+j]**2
     }
     cost+=Math.abs(10*Math.log10((left+1e-8)/(right+1e-8)))+18*Math.abs(s[p]-s[p-1])
   }
   if(cost<best){best=cost;fade=n}
 }
 for(let ch=0;ch<buf.numberOfChannels;ch++){
   const s=buf.getChannelData(ch)
   for(let j=0;j<fade;j++){
     const u=j/(fade-1),theta=u*u*(3-2*u)*Math.PI/2
     s[end-fade+j]=s[end-fade+j]*Math.cos(theta)+s[a+j]*Math.sin(theta)
   }
 }
 return [(a+fade)/rate,end/rate]
}
export function rainMixer(ac){
 const bus=ac.createGain(),lim=ac.createDynamicsCompressor()
 bus.gain.value=0;bus.connect(ac.destination)
 lim.threshold.value=-15;lim.ratio.value=4;lim.attack.value=.004;lim.release.value=.38
 lim.connect(bus)
 // Independent, continuously running bed: time of day and rain have separate envelopes.
 const fireLevel=ac.createGain(),dusk=ac.createGain()
 fireLevel.gain.value=0;dusk.gain.value=0
 fireLevel.connect(dusk).connect(lim)
 // The garden fades behind the rain and yields to the fire at dusk.
 const gardenLevel=ac.createGain(),daylight=ac.createGain()
 gardenLevel.gain.value=0;daylight.gain.value=1
 gardenLevel.connect(daylight).connect(lim)
 // Start the embedded loops before requesting the long recordings.
 function ambience(key,track,output,head,tail,fade){
   const short=decode(new OfflineAudioContext(2,1,24000),key+'-start.ogg').then(buf=>{
     const src=ac.createBufferSource(),g=ac.createGain()
     src.buffer=buf;src.loop=true
     const [start,end]=wrap(buf,2.8)
     src.loopStart=start;src.loopEnd=end
     g.gain.value=0;g.gain.setTargetAtTime(1,ac.currentTime,.22)
     src.connect(g).connect(output);src.start(0,start)
     return {src,g}
   }).catch(e=>console.warn(key+' intro',e.message))
   let pending
   function loadFull(){
     if(pending)return
     pending=short.then(async intro=>{
       const buf=await decode(new OfflineAudioContext(2,1,24000),track)
       const sr=buf.sampleRate,n=fade*sr
       for(let ch=0;ch<buf.numberOfChannels;ch++){
         const a=buf.getChannelData(ch)
         for(let k=0;k<n;k++){
           const t=k/(n-1)*Math.PI/2
           a[tail*sr-n+k]=a[tail*sr-n+k]*Math.cos(t)+a[head*sr+k]*Math.sin(t)
         }
       }
       const src=ac.createBufferSource(),full=ac.createGain()
       src.buffer=buf;src.loop=true;src.loopStart=head+fade;src.loopEnd=tail
       const now=ac.currentTime+.04,d=3.2
       full.gain.value=0
       src.connect(full).connect(output);src.start(now,head)
       const incoming=Float32Array.from({length:129},(_,i)=>Math.sin(Math.PI*i/256))
       full.gain.setValueCurveAtTime(incoming,now,d)
       if(intro){
         intro.g.gain.cancelAndHoldAtTime(now)
         intro.g.gain.setValueCurveAtTime(incoming.slice().reverse(),now,d)
         intro.src.stop(now+d+.03)
       }
     }).catch(e=>{pending=null;console.warn(key+' long recording',e.message)})
   }
   return {short,loadFull}
 }
 const garden=ambience('garden','garden-r1.ogg',gardenLevel,5,590,8)
 const fire=ambience('fire','fire.ogg',fireLevel,3,589,6)
 function night(on){
   if(on)fire.loadFull()
   else garden.loadFull()
   daylight.gain.setTargetAtTime(on?0:1,ac.currentTime,on ? .46 : .64)
   dusk.gain.setTargetAtTime(on?1:0,ac.currentTime,on ? .59 : .38)
 }
 const layers=[],names=['lead','mist','steady','downpour'],levels=[.30,.30,.54,.81]
 const fades=[1.9,5.35,3.85,3.9]
 let mode=1,selected=-1,lastFlash=-30
 // Evaluate the previous envelope analytically so rapid switches never reset the volume.
 function at(l,t){
   const u=Math.min(1,Math.max(0,(t-l.t)/l.duration))
   const p=Math.sin(Math.PI*.5*u)**2
   return Math.sqrt(l.from*l.from*(1-p)+l.to*l.to*p)
 }
 function cross(){
   const id=mode===0?-1:layers[mode]?mode:layers[selected]?selected:layers[0]?0:-1
   if(id===selected)return
   const time=ac.currentTime,seconds=id<0?3.7:selected<0 ? .72:selected===0?2.4:3.2
   selected=id
   layers.forEach((l,i)=>{
     const from=at(l,time),to=id===i?levels[i]:0
     Object.assign(l,{from,to,t:time,duration:seconds})
     const g=l.gain.gain
     g.cancelScheduledValues(time);g.setValueAtTime(from,time)
     if(from===to)return
     for(let j=1;j<=96;j++){
       const t=time+seconds*j/96
       g.linearRampToValueAtTime(j===96?to:at(l,t),t)
     }
   })
 }
 async function load(i){
   const buf=await decode(ac,names[i]+'-r1.ogg')
   const src=ac.createBufferSource(),gain=ac.createGain()
   gain.gain.value=0;src.buffer=buf;src.loop=true
   const [start,end]=wrap(buf,fades[i]);src.loopStart=start;src.loopEnd=end
   const compressor=ac.createDynamicsCompressor()
   compressor.threshold.value=i===2?-29:i===3?-23:-16
   compressor.knee.value=5;compressor.ratio.value=4;compressor.attack.value=.012;compressor.release.value=.65
   src.connect(compressor).connect(gain).connect(lim)
   const t=ac.currentTime
   layers[i]={src,gain,t,from:0,to:0,duration:1,began:t,start,span:end-start}
   src.start(t,start);cross()
 }
 const first=load(0).catch(e=>console.warn('Rain intro',e.message))
 window.firstRain=Promise.all([first,garden.short,fire.short])
 const ready=first.then(()=>Promise.allSettled([1,2,3].map(load)))
 return {bus,ready,night,weather(value){
   mode=value;cross()
   gardenLevel.gain.setTargetAtTime([.30,.146,.087,.046][mode],ac.currentTime,.95)
   fireLevel.gain.setTargetAtTime([.29,.205,.18,.145][mode],ac.currentTime,1.05)
 },active(on){bus.gain.setTargetAtTime(on ? .86:0,ac.currentTime,on ? .25:.05)},
 lightning(){
   const l=layers[3],now=ac.currentTime
   if(!l||at(l,now)<.32||now-lastFlash<15)return false
   const pos=1.45+l.start+(now-l.began)%l.span
   if(![5.2,51.1,90.2,120.2].some(k=>pos>=k&&pos<k+.22))return false
   lastFlash=now;return true
 }}
}
