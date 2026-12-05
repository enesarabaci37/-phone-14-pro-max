const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
 for(const f of fs.readdirSync('dosya').filter(f=>f.endsWith('.svg')&&!f.startsWith('00'))){
  const s=fs.readFileSync('dosya/'+f,'utf8').replace(/<\?xml[^>]*>/,'').replace('width="100mm" height="100mm"','width="1200" height="1200"');
  await p.setViewportSize({width:1200,height:1200});await p.setContent('<body style="margin:0;background:transparent">'+s+'</body>');await p.screenshot({path:'dosya/'+f.replace('.svg','.png'),omitBackground:true});}
 const s=fs.readFileSync('dosya/00-deneme-kesim-500x380mm.svg','utf8').replace(/<\?xml[^>]*>/,'');
 await p.setContent('<html><head><style>@page{size:500mm 380mm;margin:0}body{margin:0}</style></head><body>'+s+'</body></html>');
 await p.pdf({path:'dosya/00-deneme-kesim-500x380mm.pdf',width:'500mm',height:'380mm',pageRanges:'1'});await b.close()})();
