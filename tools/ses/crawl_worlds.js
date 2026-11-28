// Macera dünyalarında ve Orman/Blok'ta sesli okunan cümleleri rastgele oynayarak toplar.
const {chromium}=require('playwright');const fs=require('fs');
const OUT=process.argv[2];const ROUNDS=+(process.argv[3]||4);
const INIT=()=>{const stub={speak(u){setTimeout(()=>{u.onstart&&u.onstart();u.onend&&u.onend()},0)},cancel(){},getVoices(){return []},addEventListener(){}};
  Object.defineProperty(window,'speechSynthesis',{value:stub,configurable:true});window.SpeechSynthesisUtterance=function(t){this.text=t};
  const o=window.setTimeout;window.setTimeout=(f,ms,...a)=>o(f,Math.min(ms||0,8),...a);
  try{localStorage.clear()}catch(e){}};
/* her dünya için: global nesne, bölüm sayısı, rastgele hamle */
const STEP=()=>{
  const R=a=>a[Math.floor(Math.random()*a.length)],q=s=>[...document.querySelectorAll(s)];
  const pe=(el,type)=>{const r=el.getBoundingClientRect();el.dispatchEvent(new PointerEvent(type,{bubbles:true,pointerId:1,clientX:r.left+r.width/2,clientY:r.top+r.height/2}))};
  if(document.querySelector('.story:not(.mini)'))return q('#view .go')[0].click();
  if(document.querySelector('.cards')&&q('#view .go').length){q('.cards button').forEach(b=>b.click());return q('#view .go')[0].click()}
  const o=q('.opts:not([data-done]) .opt:not(.no):not(.ok)');if(o.length){const x=R(o);const s=x.querySelector('.os');if(s)s.click();return x.click()}
  const pu=q('.puncs:not([data-done]) .opt:not(.no)');if(pu.length)return R(pu).click();
  const keys=q('.key');if(keys.length){const d=keys.filter(k=>/^\d$/.test(k.textContent));R(d).click();return q('.key.ok')[0].click()}
  const ti=q('.titem:not(.used)');if(ti.length){const t=R(ti);pe(t,'pointerdown');pe(t,'pointerup');const z=q('.scene .zone');if(z.length)pe(R(z),'pointerup');return}
  const it=q('.itm');if(it.length){R(it).click();return R(q('.bin')).click()}
  const mt=q('.match .chip:not(.done)');if(mt.length)return R(mt).click();
  const pl=q('.pool .chip');if(pl.length)return R(pl).click();
  const si=q('.sit:not(.fixed)');if(si.length)return R(si).click();
  const cd=q('.cd:not(.no)');if(cd.length)return R(cd).click();
  const bs=q('.bsk');if(bs.length){if(Math.random()<.85)return R(bs).click();const c=q('.opt.txt').find(x=>x.textContent.includes('Bitti'));if(c)return c.click()}
  const fr=q('.fr');if(fr.length)return R(fr).click();
  const pz=q('.pz path');if(pz.length){if(Math.random()<.7)return pz[0].dispatchEvent(new MouseEvent('click',{bubbles:true}));const g=q('#view .go')[0];if(g)return g.click()}
  const mb=q('.mbtn');if(mb.length)return R(mb).click();
  const cb=q('.cbtn');if(cb.length){if(Math.random()<.75)return R(cb).click();const g=q('#view .go')[0];if(g)return g.click()}
  const tr=q('.tapr');if(tr.length)return R(tr).click();
  const w=q('.sent .w');if(w.length){if(Math.random()<.6)return R(w).click();const g=q('#view .go')[0];if(g)return g.click()}
  const mc=q('.mc');if(mc.length&&mc[0].onclick)return R(mc).click();
  const rm=q('.room');if(rm.length)return R(rm).click();
  const cr=q('.crate');if(cr.length)return R(cr).click();
  const pc=q('.pc');if(pc.length){R(pc).click();return R(q('.hs')).click()}
  const tap=q('.it.tap');if(tap.length)return R(tap).click();
};
const WORLDS=[['ingilizce','__pip',8],['matematik','__kas',10],['turkce','__kit',8],['hayat','__kes',10]];
(async()=>{
  const b=await chromium.launch();const all=new Map();const errs=[];
  for(const [dir,G,n] of WORLDS){
    const p=await b.newPage({viewport:{width:820,height:1180}});p.on('pageerror',e=>errs.push(dir+': '+e.message));
    await p.addInitScript(INIT);await p.goto(`file:///home/user/ders-bahcesi/${dir}/index.html`);
    await p.click('#playBtn');
    // açılıştaki konuşmalar ve haritalar
    await p.evaluate(G=>{window[G].showMap()},G);
    for(let i=0;i<n;i++){
      for(let r=0;r<ROUNDS;r++){
        await p.evaluate(([G,i])=>{const S=window[G].S;window[G].startCh(i)},[G,i]);
        for(let s=0;s<400;s++){
          if(!(await p.$eval('#modal',m=>m.hidden))){if(r===ROUNDS-1)await p.evaluate(()=>{const b=document.querySelector('#albumBtn');b&&b.click()});break}
          await p.evaluate(STEP);await p.waitForTimeout(12);
        }
      }
      // kilitli bölüme dokunma mesajı ve harita konuşmaları
      await p.evaluate(G=>{window[G].showMap();const l=document.querySelector('.lock');l&&l.click()},G);
    }
    // ses düğmeleri (🔊) ve albüm
    const keys=await p.evaluate(()=>[...SES.log.entries()]);keys.forEach(([k,c])=>all.set(k,(all.get(k)||0)+c));
    console.log(dir,keys.length);await p.close();
  }
  // Orman ve Blok: görünen düğmelere rastgele dokun
  for(const dir of ['orman','blok']){
    const p=await b.newPage({viewport:{width:820,height:1180}});p.on('pageerror',e=>errs.push(dir+': '+e.message));
    await p.addInitScript(INIT);await p.goto(`file:///home/user/ders-bahcesi/${dir}/index.html`);
    const harvest=async()=>{try{const keys=await p.evaluate(()=>{const e=[...SES.log.entries()];SES.log.clear();return e});keys.forEach(([k,c])=>all.set(k,(all.get(k)||0)+c))}catch(e){}};
    for(let s=0;s<ROUNDS*500;s++){
      try{await p.evaluate(()=>{const bs=[...document.querySelectorAll('button')].filter(b=>{const r=b.getBoundingClientRect();return r.width>0&&r.height>0&&!b.disabled&&!/home|Home/.test(b.id)});
        if(!bs.length)return;const b=bs[Math.floor(Math.random()*bs.length)];b.click()});}
      catch(e){await p.goto(`file:///home/user/ders-bahcesi/${dir}/index.html`).catch(()=>{});continue}
      if(!p.url().includes('/'+dir+'/')){await p.goto(`file:///home/user/ders-bahcesi/${dir}/index.html`);continue}
      if(s%50===0)await harvest();
      await p.waitForTimeout(6);
    }
    await harvest();console.log(dir,'done');await p.close();
  }
  fs.writeFileSync(OUT,JSON.stringify([...all.entries()]));
  console.log('total keys',all.size,'chars',[...all.keys()].reduce((a,k)=>a+k.length-3,0),'errors',errs.slice(0,6));
  await b.close();
})();
