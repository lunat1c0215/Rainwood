const fs = require('node:fs')
const path = require('node:path')
const esbuild = require('esbuild')
process.chdir(path.join(__dirname, '..'))
const read = file => fs.readFileSync(file,'utf8')
function write(file,data) {
  fs.mkdirSync(path.dirname(file),{recursive:true})
  fs.writeFileSync(file+'.tmp',data)
  fs.renameSync(file+'.tmp',file)
}
const intro = ['lead-r1.ogg','garden-start.ogg','fire-start.ogg']
const beds = ['mist-r1.ogg','steady-r1.ogg','downpour-r1.ogg','fire.ogg','garden-r1.ogg']
function audio(names) {
  return names.map(name => '<script type="application/octet-stream" id="'+name+'">'+fs.readFileSync('assets/audio/'+name).toString('base64')+'</script>').join('')
}
function bundle(scene) {
  return esbuild.buildSync({entryPoints:['src/'+scene+'/main.js'],bundle:true,minify:true,write:false,charset:'ascii'}).outputFiles[0].text
}
function page(title,html) {
  return read('src/page.html').replace('__TITLE__',title).replace('__CONTENT__',()=>html)
}
const script = js => '<script>'+js.replace(/<\/script/gi,'<\\/script')+'</script>'
const ruins = bundle('ruins')
const tower = bundle('tower')
const seeds = audio(intro)
const web = 'document.body.insertAdjacentHTML("beforeend",'+JSON.stringify(seeds)+');'+ruins
const version = require('node:crypto').createHash('sha256').update(web).digest('hex').slice(0,10)
const arrival = read('src/ruins/arrival.html').replace('__SCENE__','assets/web/scene.js?v='+version).replace('__BYTES__',Buffer.byteLength(web))
write('assets/web/scene.js',web)
write('index.html',page('五层遗址',arrival))
write('tower.html',page('塔楼',script(tower)))
write('dist/Rainwood.html',page('五层遗址',seeds+audio(beds)+script(ruins)))
write('dist/Tower.html',read('tower.html'))
console.log('Built index.html, tower.html and offline editions in dist/')
