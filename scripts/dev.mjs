import { createServer } from "node:http";
import { watch } from "node:fs";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { resolveRequest, sendFile } from "./server-lib.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const source = join(root,"site");
const port = Number(process.env.PORT || 5173);
const host = process.env.HOST || "0.0.0.0";
const clients = new Set();
const liveReload = `<script>(()=>{const s=new EventSource('/__front_mastery_reload');s.onmessage=()=>location.reload();s.onerror=()=>{};})();</script>`;

const server = createServer(async (req,res) => {
  try {
    const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
    if (url.pathname === "/__front_mastery_reload") {
      res.writeHead(200,{"Content-Type":"text/event-stream","Cache-Control":"no-store","Connection":"keep-alive"});
      res.write("retry: 800\n\n"); clients.add(res); req.on("close",()=>clients.delete(res)); return;
    }
    const path = await resolveRequest(source,url.pathname);
    if (path) return await sendFile(res,path,{dev:true,inject:liveReload});
    const notFound = join(source,"404.html");
    res.writeHead(404,{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store"});
    res.end(await readFile(notFound));
  } catch (error) {
    console.error(error); res.writeHead(500,{"Content-Type":"text/plain; charset=utf-8"}); res.end("Development server error");
  }
});

let timer;
watch(source,{recursive:true},(_event,file) => {
  clearTimeout(timer);
  timer=setTimeout(()=>{ for (const client of clients) client.write(`data: reload\n\n`); console.log(`↻ ${file || "site"}`); },80);
});
server.listen(port,host,()=>console.log(`Front Mastery dev server: http://localhost:${port}`));
for (const signal of ["SIGINT","SIGTERM"]) process.on(signal,()=>{ for(const c of clients)c.end(); server.close(()=>process.exit(0)); });
