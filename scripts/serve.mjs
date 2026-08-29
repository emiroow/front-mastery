import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { resolveRequest, sendFile } from "./server-lib.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const output = join(root,"dist");
const port = Number(process.env.PORT || 4173);
const host = process.env.HOST || "0.0.0.0";
createServer(async (req,res) => {
  try {
    const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
    const path = await resolveRequest(output,url.pathname);
    if (path) return await sendFile(res,path);
    res.writeHead(404,{"Content-Type":"text/html; charset=utf-8","Cache-Control":"public, max-age=0, must-revalidate"});
    res.end(await readFile(join(output,"404.html")));
  } catch (error) {
    console.error(error); res.writeHead(500,{"Content-Type":"text/plain; charset=utf-8"}); res.end("Preview server error");
  }
}).listen(port,host,()=>console.log(`Front Mastery preview: http://localhost:${port}`));
