const fs = require('node:fs')
const path = require('node:path')
const http = require('node:http')
const assert = require('node:assert/strict')
const {chromium} = require('playwright-core')
const root = path.resolve(__dirname,'..')
const server = http.createServer((req,res)=>{
  const file = new URL(req.url,'http://localhost').pathname.slice(1) || 'index.html'
  if(!/^(index\.html|tower\.html|assets\/(web|audio)\/[\w.-]+)$/.test(file)||!fs.existsSync(path.join(root,file))) return res.writeHead(404).end()
  const type = file.endsWith('.html')?'text/html; charset=utf-8':file.endsWith('.ogg')?'audio/ogg':'application/javascript'
  res.writeHead(200,{'Content-Type':type})
  fs.createReadStream(path.join(root,file)).pipe(res)
})
async function test() {
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const errors=[]
  for(const entry of ['index.html','tower.html','dist/Rainwood.html','dist/Tower.html']){
   const p=await browser.newPage({viewport:{width:1024,height:576}})
   p.on('pageerror',e=>errors.push(e.message))
   p.on('response',r=>{if(!r.ok()&&!r.url().endsWith('favicon.ico'))errors.push(r.url())})
   await p.addInitScript(()=>{
     window.beds=0
     const start=AudioBufferSourceNode.prototype.start
     AudioBufferSourceNode.prototype.start=function(...args){if(this.loop)window.beds++;return start.apply(this,args)}
   })
   await p.goto(entry.startsWith('dist/')?require('node:url').pathToFileURL(path.join(root,entry)).href:'http://127.0.0.1:'+server.address().port+'/'+entry)
   await p.waitForFunction(()=>!document.querySelector('#arrival')&&document.querySelector('canvas')?.width===512,null,{timeout:20000})
   if(entry==='index.html'||entry==='dist/Rainwood.html'){
     await p.mouse.click(684,68)
     assert.match(await p.locator('button').first().getAttribute('aria-label'),/中雨/)
     await p.mouse.click(562,316)
     await p.waitForFunction(()=>window.beds>=8,null,{timeout:20000})
   }
   assert.deepEqual(errors,[])
   console.log('OK',entry)
   await p.close()
  }
 }finally{await browser.close()}
}
server.listen(0,'127.0.0.1',()=>test().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>server.close()))
