// Tiny static server for local testing: node serve.js <dir> <port>
const http=require("http"),fs=require("fs"),path=require("path");
const [dir,port]=[process.argv[2],Number(process.argv[3]||5173)];
const types={".html":"text/html; charset=utf-8",".js":"text/javascript",".webmanifest":"application/manifest+json",".png":"image/png",".svg":"image/svg+xml",".json":"application/json"};
http.createServer((q,s)=>{let p=decodeURIComponent(new URL(q.url,"http://x").pathname);if(p.endsWith("/"))p+="index.html";
const f=path.join(path.resolve(dir),path.normalize(p));if(!f.startsWith(path.resolve(dir))){s.writeHead(403);return s.end()}
fs.readFile(f,(e,b)=>{if(e){s.writeHead(404);return s.end("not found")}s.writeHead(200,{"Content-Type":types[path.extname(f)]||"application/octet-stream"});s.end(b)})}).listen(port,()=>console.log("serving on "+port));
