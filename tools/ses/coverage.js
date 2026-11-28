// Üretilen seslerin kapsamını ölçer: her sayfada biraz oynayıp okunan cümlelerin kaçının kaydı var?
const {chromium}=require('playwright');
const STEP=require('fs').readFileSync('/tmp/claude-0/-home-user/d5f36704-6746-5dca-bb1e-252291f3eef4/scratchpad/crawl_worlds.js','utf8').match(/const STEP=\(\)=>\{[\s\S]*?\n\};/)[0];
const FN=STEP.slice('const STEP='.length).replace(/;\s*$/,'');
(async()=>{
  const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const errs=[];
  const pages=[['index.html',null],['ingilizce/index.html','__pip'],['matematik/index.html','__kas'],['turkce/index.html','__kit'],['hayat/index.html','__kes'],['orman/index.html',null],['blok/index.html',null]];
  for(const [path,G] of pages){
    const p=await b.newPage({viewport:{width:820,height:1180}});p.on('pageerror',e=>errs.push(path+': '+e.message));
    await p.addInitScript(()=>{const o=window.setTimeout;window.setTimeout=(f,ms,...a)=>o(f,Math.min(ms||0,8),...a)});
    await p.goto('http://localhost:8768/'+path);
    await p.waitForFunction(()=>window.SES&&SES.ready,null,{timeout:10000});
    await p.mouse.click(3,3);
    if(path==='index.html'){
      await p.evaluate(()=>{save.voice=true;for(const a of ACTS.filter(x=>x.kind==='quiz').slice(0,40)){const l=buildRound(a,1);l.forEach(q=>speak(qSegs(q),true))}});
    }else if(G){
      await p.click('#playBtn');
      for(let i=0;i<3;i++){await p.evaluate(([G,i])=>window[G].startCh(i),[G,i]);for(let s=0;s<60;s++){if(!(await p.$eval('#modal',m=>m.hidden)))break;await p.evaluate('('+FN+')()');await p.waitForTimeout(15)}}
    }else{
      for(let s=0;s<300;s++){try{await p.evaluate(()=>{const bs=[...document.querySelectorAll('button')].filter(b=>{const r=b.getBoundingClientRect();return r.width>0&&!/home|Home/.test(b.id)});if(bs.length)bs[Math.floor(Math.random()*bs.length)].click()})}catch(e){break}if(!p.url().includes(path.split('/')[0]))break;await p.waitForTimeout(8)}
    }
    const r=await p.evaluate(()=>{let hit=0,miss=0,mc=0,hc=0;const ms=[];for(const [k,c] of SES.log){const [l,...t]=k.split('|');if(SES.canSay(t.join("|"),l)){hit++;hc+=c}else{miss++;mc+=c;ms.push(k)}}return {hit,miss,hc,mc,ms:ms.slice(0,4)}}).catch(e=>({err:e.message}));
    console.log(path,JSON.stringify(r));await p.close();
  }
  console.log('errors',errs.slice(0,5));await b.close();
})();
