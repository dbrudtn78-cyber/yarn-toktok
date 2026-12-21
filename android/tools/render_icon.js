// renders SVGs to PNG keeping transparency. usage: node render_icon.js '[["icon/foreground.svg","out.png",432], ...]' (432px = xxxhdpi 108dp)
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
const jobs=JSON.parse(process.argv[2]);
for(const [svg,out,px] of jobs){await p.setViewportSize({width:px,height:px});
 await p.setContent(`<html><body style="margin:0;background:transparent"><img src="data:image/svg+xml;base64,${fs.readFileSync(svg).toString('base64')}" style="width:${px}px;height:${px}px;display:block"></body></html>`);
 await p.waitForTimeout(150);await p.screenshot({path:out,omitBackground:true,clip:{x:0,y:0,width:px,height:px}})}
await b.close()})();
