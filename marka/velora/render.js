const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const D=__dirname+'/out/';
 const png=async(svg,out,w,h)=>{await p.setViewportSize({width:w,height:h});await p.setContent(`<html><body style="margin:0;background:transparent">${fs.readFileSync(D+svg,'utf8').replace(/<\?xml[^>]*>/,'').replace(/<svg /,`<svg style="display:block;width:${w}px;height:${h}px" `)}</body></html>`);await p.screenshot({path:D+out,omitBackground:true})};
 await png('velora-etsy-ikon.svg','velora-etsy-ikon.png',1000,1000);
 await png('velora-etsy-ikon-sade.svg','velora-etsy-ikon-sade.png',1000,1000);
 await png('velora-etsy-kapak.svg','velora-etsy-kapak.png',3360,840);
 for(const [n,w] of [['velora-logo-yatay',2400],['velora-logo-yatay-koyu',2400],['velora-logo-dikey',1600]]){const s=fs.readFileSync(D+n+'.svg','utf8');const m=s.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);await png(n+'.svg',n+'.png',w,Math.round(w*m[2]/m[1]))}
 const s=fs.readFileSync(D+'velora-kesim-300mm.svg','utf8');const m=s.match(/width="([\d.]+)mm" height="([\d.]+)mm"/);
 await p.setContent(`<html><head><style>@page{size:${m[1]}mm ${m[2]}mm;margin:0}body{margin:0}</style></head><body>${s.replace(/<\?xml[^>]*>/,'')}</body></html>`);
 await p.pdf({path:D+'velora-kesim-300mm.pdf',width:m[1]+'mm',height:m[2]+'mm',printBackground:true,pageRanges:'1'});
 await b.close()})();
