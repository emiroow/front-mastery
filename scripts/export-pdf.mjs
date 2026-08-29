import { access, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";

const root=fileURLToPath(new URL("..",import.meta.url));
const dir=join(root,"site","downloads");
const source=join(dir,".front-mastery-pdf-source.html");
const output=join(dir,"front-mastery-handbook.pdf");
const map=JSON.parse(await readFile(join(root,"content","course-map.json"),"utf8"));
await mkdir(dir,{recursive:true});
const escape=s=>String(s??"").replace(/[&<>\"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const strip=s=>String(s??"").replace(/<[^>]+>/g," ").replace(/&nbsp;/g," ").replace(/&amp;/g,"&").replace(/\s+/g," ").trim();
const sections=[];
for(const lesson of map.lessons){
  const html=await readFile(join(root,"site","learn",lesson.slug,"index.html"),"utf8");
  const headings=[...html.matchAll(/<h[34][^>]*>([\s\S]*?)<\/h[34]>/gi)].map(m=>strip(m[1])).filter(Boolean).slice(0,10);
  sections.push(`<article><div class="num">${lesson.position}</div><div><small>${escape(lesson.trackTitle)} • ${escape(lesson.level)}</small><h2>${escape(lesson.title)}</h2><p>${escape(lesson.description)}</p>${headings.length?`<h3>سرفصل‌های کلیدی</h3><ul>${headings.map(x=>`<li>${escape(x)}</li>`).join("")}</ul>`:""}<p class="tags">${(lesson.tags||[]).map(x=>`#${escape(x)}`).join(" · ")}</p></div></article>`);
}
const tracks=Object.entries(map.tracks).map(([key,t])=>`<li><b>${escape(t.title||key)}</b> — ${(map.lessons.filter(x=>x.track===key).length)} فصل</li>`).join("");
const css=`@page{size:A4;margin:14mm 13mm 16mm}@page{@bottom-center{content:counter(page);font-size:8pt;color:#777}}*{box-sizing:border-box}html{direction:rtl}body{font-family:Tahoma,"Segoe UI",Arial,sans-serif;color:#172033;font-size:10pt;line-height:1.65;margin:0}.cover{min-height:255mm;display:flex;flex-direction:column;justify-content:center;text-align:center;page-break-after:always}.cover h1{font-size:30pt;color:#40349e;margin:5mm 0 1mm;direction:ltr}.cover .fa-title{font-size:18pt;color:#25205c;font-weight:800;margin:1mm 0 5mm}.cover p{color:#667085;font-size:12pt}.guide{page-break-after:always}.guide h2{color:#40349e}article{display:grid;grid-template-columns:12mm 1fr;gap:5mm;border-top:1px solid #dfe4ef;padding:6mm 0;break-inside:avoid}.num{width:10mm;height:10mm;border-radius:3mm;background:#eeecff;color:#5142d5;display:flex;align-items:center;justify-content:center;font-weight:700}small{color:#667085}h2{font-size:14pt;margin:1mm 0 2mm;color:#25205c}h3{font-size:10pt;margin:3mm 0 1mm}p{margin:1.5mm 0}ul{margin:1mm 0;padding-inline-start:6mm}.tracks{list-style:none;padding:0;display:grid;gap:2mm}.tracks li{padding:2.2mm 3mm;background:#f7f6ff;border:1px solid #ece9ff;border-radius:2mm}.tags{font-size:8pt;color:#667085}.note{border-right:1mm solid #6557e8;background:#f7f6ff;padding:4mm;margin:5mm 0;border-radius:2mm}`;
const html=`<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><title>Front Mastery Handbook</title><style>${css}</style></head><body><section class="cover"><p>FRONT MASTERY • 2026</p><h1>Front Mastery</h1><p class="fa-title">مرجع جامع مهندسی فرانت‌اند</p><p>کتابچه آفلاین فشرده • ۱۱۰ فصل • فارسی RTL</p><p>برای متن کامل تمام فصل‌ها، فایل Standalone HTML همین بسته را استفاده کنید.</p></section><section class="guide"><h2>نقشه فایل</h2><p>این PDF برای مرور، رودمپ و بازیابی سریع ساخته شده است. نسخه HTML آفلاین شامل متن کامل، مثال‌ها و بانک کامل مصاحبه است و از داخل مرورگر می‌تواند به PDF کامل Print شود.</p><div class="note"><b>پیشنهاد:</b> برای مطالعه عمیق از HTML کامل؛ برای مرور قبل مصاحبه و انتخاب مسیر از این PDF استفاده کنید.</div><ul class="tracks">${tracks}</ul></section>${sections.join("\n")}</body></html>`;
await writeFile(source,html,"utf8");
const whichWeasy=spawnSync("sh",["-lc","command -v weasyprint || true"],{encoding:"utf8"}).stdout.trim();
let result;
if(process.env.WEASYPRINT_BIN || whichWeasy){
  const bin=process.env.WEASYPRINT_BIN || whichWeasy;
  result=spawnSync(bin,[source,output],{encoding:"utf8",timeout:90000,maxBuffer:5_000_000});
}else{
  const candidates=[process.env.CHROMIUM_BIN,"/usr/bin/chromium","/usr/bin/chromium-browser","/usr/bin/google-chrome"].filter(Boolean);
  let browser=null;for(const c of candidates){try{await access(c);browser=c;break}catch{}}
  if(!browser) throw new Error("No PDF renderer found. Install WeasyPrint or set CHROMIUM_BIN.");
  result=spawnSync(browser,["--headless","--no-sandbox","--disable-gpu","--disable-dev-shm-usage","--disable-extensions",`--print-to-pdf=${output}`,"--print-to-pdf-no-header",pathToFileURL(source).href],{encoding:"utf8",timeout:90000,maxBuffer:5_000_000});
}
await rm(source,{force:true});
if(result.status!==0) throw new Error(result.stderr||`PDF renderer exited with ${result.status}`);
console.log(`PDF handbook generated: ${output}`);
