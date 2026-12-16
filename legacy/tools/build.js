// Builds a standalone, installable web app from the artifact page.
// usage: node build.js <srcHtml> <outDir>
const fs = require("fs"), path = require("path");
const [src, out] = process.argv.slice(2);
let page = fs.readFileSync(src, "utf8");
const must = (s, label) => { if (!page.includes(s)) throw new Error("anchor not found: " + label); };

// 1. Print + backup controls instead of the claude-only download note
const noteStart = page.indexOf('<div class="printnote">');
const noteEnd = page.indexOf("</div>", noteStart) + 6;
if (noteStart < 0) throw new Error("printnote not found");
page = page.slice(0, noteStart) + `<div class="printnote">
    <p><b>Print or save as PDF.</b> Prints every month's calendar with tick boxes, the full food guide and all recipes. <span class="muted">Your ticks are saved on this device. Use Back up to move them to another phone or computer.</span></p>
    <div class="seg">
      <button class="btn primary" id="printbtn">Print planner</button>
      <button class="btn" id="backup">Back up ticks</button>
      <label class="btn" for="restore" style="cursor:pointer">Restore backup</label>
      <input type="file" id="restore" accept="application/json,.json" hidden>
    </div>
  </div>` + page.slice(noteEnd);

// 2. Standalone script additions
must("renderAll();\n</script>", "end of script");
page = page.replace("renderAll();\n</script>", `renderAll();
setSync("Saved on this device");
$("printbtn").addEventListener("click",()=>{renderPrint();window.print()});
$("backup").addEventListener("click",()=>{const b=new Blob([JSON.stringify(state,null,1)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="first-100-foods-backup-"+TODAY+".json";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000);toast("Backup file saved")});
$("restore").addEventListener("change",async e=>{const f=e.target.files[0];if(!f)return;try{const d=JSON.parse(await f.text());if(!d||typeof d!=="object"||!d.done)throw 0;state=normalize(d);saveLocal();renderAll();toast("Restored "+doneCount()+" ticked foods")}catch(err){toast("That file isn't a planner backup")}e.target.value=""});
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
</script>`);

// 3. Full document shell (the artifact host normally adds this)
const doc = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="description" content="Plan, track and print 100 first foods for babies 6 to 12 months, with serving guides and recipes.">
<meta name="theme-color" content="#2d6a4c">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="First Foods">
<style>:root{color-scheme:light;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}body{margin:0;font:14px system-ui,sans-serif}img{max-width:100%}[hidden]{display:none!important}</style>
</head>
<body>
${page.replace('<meta name="claude:viewport-fit-sides" content="cover">\n', "")}
</body>
</html>
`;
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, "index.html"), doc);

fs.writeFileSync(path.join(out, "manifest.webmanifest"), JSON.stringify({
  name: "First 100 Foods Planner", short_name: "First Foods",
  description: "Plan, track and print 100 first foods for babies 6 to 12 months.",
  start_url: "./", scope: "./", display: "standalone",
  background_color: "#f4f7f2", theme_color: "#2d6a4c",
  icons: [
    { src: "icon-192.png", sizes: "192x192", type: "image/png" },
    { src: "icon-512.png", sizes: "512x512", type: "image/png" },
    { src: "icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    { src: "icon.svg", sizes: "any", type: "image/svg+xml" }
  ]
}, null, 2));

fs.writeFileSync(path.join(out, "sw.js"), `// Offline support: app files cache-first, fonts cached as they load.
const CACHE="first-foods-v1";
const FILES=["./","index.html","manifest.webmanifest","icon.svg","icon-192.png","icon-512.png","apple-touch-icon.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);if(e.request.method!=="GET")return;
  if(u.origin===location.origin){
    // network first for the page so updates arrive, cache fallback offline
    if(e.request.mode==="navigate"){e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put("index.html",c));return r}).catch(()=>caches.match("index.html")));return}
    e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));return;
  }
  if(/fonts\\.(googleapis|gstatic)\\.com$/.test(u.hostname)){
    e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{const c=res.clone();caches.open(CACHE).then(x=>x.put(e.request,c));return res})));
  }
});
`);

fs.writeFileSync(path.join(out, "icon.svg"), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="#2d6a4c"/><circle cx="256" cy="256" r="170" fill="#f4f7f2"/><circle cx="256" cy="256" r="128" fill="none" stroke="#dcebe1" stroke-width="10"/><text x="256" y="300" text-anchor="middle" font-family="Segoe UI,Arial,sans-serif" font-weight="800" font-size="130" fill="#2d6a4c">100</text></svg>`);
console.log("built", out);
