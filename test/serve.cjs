// the built page and its assets, as GitHub Pages serves them
const http=require('http'),fs=require('fs'),path=require('path'),R=path.resolve(__dirname,'..'),T={'.html':'text/html','.glb':'model/gltf-binary'};
const sv=http.createServer((q,w)=>{const u=q.url.split('?')[0],f=path.join(R,u==='/'?'index.html':u);if(!/^\/(index\.html|assets\/\w+\.glb)?$/.test(u)||!fs.existsSync(f)){w.writeHead(404);return w.end()}w.writeHead(200,{'content-type':T[path.extname(f)]});w.end(fs.readFileSync(f))}).listen(0);sv.unref();
module.exports='http://localhost:'+sv.address().port+'/';
