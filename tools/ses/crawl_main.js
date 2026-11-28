// Ana sayfada sesli okunacak bütün cümleleri SES.log'a toplar.
const {chromium}=require('playwright');const fs=require('fs');
const OUT=process.argv[2]||'/tmp/claude-0/-home-user/d5f36704-6746-5dca-bb1e-252291f3eef4/scratchpad/keys_main.json';
const ROUNDS=+(process.argv[3]||25);
(async()=>{
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:820,height:1180}});
  await p.addInitScript(()=>{const stub={speak(u){setTimeout(()=>{u.onend&&u.onend()},0)},cancel(){},getVoices(){return []},addEventListener(){}};Object.defineProperty(window,'speechSynthesis',{value:stub,configurable:true});window.SpeechSynthesisUtterance=function(t){this.text=t};
    const o=window.setTimeout;window.setTimeout=(f,ms,...a)=>o(f,Math.min(ms||0,5),...a)});
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file:///home/user/ders-bahcesi/index.html');
  await p.evaluate(()=>{save.voice=true;save.muted=false});
  // 1) soru turları
  const n=await p.evaluate(async R=>{
    const sp=(s,f)=>speak(s,true);let cnt=0;
    const praises=['Doğru!','Aferin!','Harika!','Süper!','Bravo!','Çok iyi!'];
    for(const a of ACTS){
      if(a.kind!=='quiz')continue;
      const max=a.max||5;
      for(let L=1;L<=max;L++)for(let r=0;r<R;r++){
        let list;try{list=buildRound(a,L)}catch(e){continue}
        for(const q of list){cnt++;
          if(q.passage)sp([[q.passage.title+'. '+q.passage.text,'tr']]);
          sp(qSegs(q));
          sp('İpucu: '+(q.hint||'Bir daha düşün.'));
          sp([[q.exp||'Doğru cevabı yeşil ile gösterdim.','tr'],...(q.after||[])]);
          if(q.after)sp([[praises[0],'tr'],...q.after]);
        }
      }
    }
    praises.forEach(x=>sp(x));
    return cnt},ROUNDS);
  console.log('questions',n);
  // 2) tanıtımlar, ders anlatımları, kartlar
  const ids=await p.evaluate(()=>ACTS.filter(a=>!a.href).map(a=>a.id));
  for(const id of ids){
    await p.evaluate(id=>{const a=ACTS.find(x=>x.id===id);try{if(a.intro){const it=a.intro();speak(it.say,true)}}catch(e){}},id);
    // kart etkinlikleri: her karta dokun
    await p.evaluate(id=>{const a=ACTS.find(x=>x.id===id);if(a.kind!=='cards')return;startAct(id,1);
      const tabs=[...document.querySelectorAll('#stage .tab')];const clickAll=()=>document.querySelectorAll('#stage .wc,#stage button.say').forEach(b=>b.click());
      if(tabs.length)tabs.forEach(t=>{t.click();clickAll()});else clickAll()},id);
    // ders anlatımı: her adım, adımdaki düğmeler ve "sen dene" seçenekleri
    const has=await p.evaluate(id=>typeof LESSONS!=='undefined'&&!!LESSONS[id],id);
    if(has){
      await p.evaluate(id=>openLesson(id,{}),id);
      for(let s=0;s<20;s++){
        await p.evaluate(()=>{const b=document.querySelector('#lbody');
          for(let k=0;k<12;k++)b.querySelectorAll('.lb,.wcard').forEach(x=>x.click());
          b.querySelectorAll('.lopt').forEach(x=>x.click())});
        const more=await p.evaluate(()=>{if(!LS)return false;const last=LS.i===LS.L.steps.length-1;if(last){closeLesson();return false}lessonNav(1);return true});
        if(!more)break;
      }
    }
  }
  // 3) bitiş ekranı metinleri
  await p.evaluate(()=>{for(let L=1;L<=12;L++){speak(`Seviye ${L} tamamlandı.`,true);speak(`Seviye ${L} tamamlandı. Daha az hamleyle 3 yıldız alabilirsin.`,true)}
    ['Harika!','Süpersin!','Muhteşem!','Bravo!','Aferin sana!','Çok güzel!','Az kaldı!'].forEach(t=>speak(t,true));
    speak('Bir daha denersen 2 yıldızla sonraki seviye açılır. Sen yaparsın!',true);speak('Bu konunun son seviyesini bitirdin! İstersen tekrar oynayabilirsin.',true);speak('Sesli okuma açık.',true)});
  // 4) zeka oyunlarının kaybetme mesajları: oyunları oynamadan kaynaktan alınamaz; api.lose metinlerini kaynakta bul
  const src=fs.readFileSync('/home/user/ders-bahcesi/index.html','utf8');
  const lose=[...src.matchAll(/api\.lose\('([^'$`]+)'\)/g)].map(m=>m[1]);
  await p.evaluate(l=>l.forEach(t=>speak([['Az kaldı!','tr'],[t,'tr']],true)),lose);
  const keys=await p.evaluate(()=>[...SES.log.entries()]);
  fs.writeFileSync(OUT,JSON.stringify(keys));
  console.log('keys',keys.length,'chars',keys.reduce((a,[k])=>a+k.length-3,0),'errors',errs.slice(0,5));
  await b.close();
})();
