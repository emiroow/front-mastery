import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
const root=fileURLToPath(new URL("..",import.meta.url));
const map=JSON.parse(await readFile(join(root,"content","course-map.json"),"utf8"));
const index=map.lessons.map(({position,slug,title,description,track,trackTitle,level,tags,url})=>({id:slug,title,description,track:trackTitle,trackKey:track,level,tags,url,position}));
await writeFile(join(root,"site","assets","search-index.json"),JSON.stringify(index,null,0),"utf8");
console.log(`Synced ${index.length} lessons into site/assets/search-index.json`);
