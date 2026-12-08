/* Site check: every page route at 375 / 768 / 1280 / 1600 px, light and dark.
   Flags horizontal overflow, broken images, images without alt text, and console / page / request errors.

   Run (playwright-core must be installed somewhere, e.g. a scratch folder):
     cd /some/scratch && npm i playwright-core
     NODE_PATH=/some/scratch/node_modules node tools/check_site.js "$PWD/index.html" /tmp/shots
   Uses the Chromium that Playwright cached in ~/Library/Caches/ms-playwright (override with CHROME=path).
   Screenshots (light at every width, dark at 375) go to the second argument. */
const {chromium}=require('playwright-core');
const path=require('path'),fs=require('fs');
const exe=process.env.CHROME||process.env.HOME+'/Library/Caches/ms-playwright/chromium-1255/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing';
const file=process.argv[2]||process.env.HOME+'/Desktop/portfolio-site-draft/index.html';
const shots=process.argv[3]||'shots';fs.mkdirSync(shots,{recursive:true});
const routes=['home','about-me','go-kart','poker-chip-sorter','robotic-arm','fpv-drone','design-build-fly','tap-holder','rubiks-cube','additional','co2-car'];
const widths=[[375,812],[768,1024],[1280,800],[1600,1000]];
(async()=>{
 const b=await chromium.launch({executablePath:exe,headless:true});
 const out=[];
 for(const scheme of ['light','dark'])for(const [w,h] of widths){
  const ctx=await b.newContext({viewport:{width:w,height:h},colorScheme:scheme,deviceScaleFactor:1});
  const pg=await ctx.newPage();const errs=[];
  pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});pg.on('pageerror',e=>errs.push('PAGEERR '+e.message));
  pg.on('requestfailed',r=>{if(!r.url().includes('fonts.g'))errs.push('REQFAIL '+r.url())});
  for(const r of routes){
   errs.length=0;
   await pg.goto('file://'+file+'#'+r);await pg.waitForTimeout(150);
   await pg.evaluate(()=>{document.querySelectorAll('img').forEach(i=>i.loading='eager')});
   await pg.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=600){scrollTo(0,y);await new Promise(r=>setTimeout(r,20))}scrollTo(0,0)});
   await pg.waitForTimeout(250);
   const res=await pg.evaluate(()=>{
    const W=document.documentElement.clientWidth;
    const over=[...document.querySelectorAll('body *')].filter(e=>{const c=e.getBoundingClientRect();if(!c.width||getComputedStyle(e).position==='fixed')return false;
      let p=e.parentElement;while(p){const o=getComputedStyle(p).overflowX;if(o==='hidden'||o==='clip'||o==='auto'||o==='scroll'){if(p!==document.body&&p!==document.documentElement)return false}p=p.parentElement}
      return c.right>W+1||c.left<-1}).slice(0,5).map(e=>e.tagName+'.'+e.className+' '+Math.round(e.getBoundingClientRect().right));
    const bad=[...document.querySelectorAll('img,video')].filter(i=>i.tagName==='IMG'?(i.complete&&i.naturalWidth===0):false).map(i=>i.getAttribute('src'));
    const noalt=[...document.querySelectorAll('img')].filter(i=>!i.alt).map(i=>i.getAttribute('src'));
    const vids=[...document.querySelectorAll('video source,video[src]')].map(v=>v.getAttribute('src'));
    return {sw:document.documentElement.scrollWidth,W,over,bad,noalt,vids,title:[...document.querySelectorAll('h1')].filter(h=>h.offsetParent).map(h=>h.textContent).join('+')};
   });
   const issue=res.sw>res.W+1||res.over.length||res.bad.length||res.noalt.length||errs.length;
   out.push({scheme,w,r,...res,errs:[...errs],issue:!!issue});
   if(scheme==='light'||w===375)await pg.screenshot({path:`${shots}/${r}-${w}-${scheme}.png`,fullPage:true});
  }
  await ctx.close();
 }
 await b.close();
 const iss=out.filter(o=>o.issue);
 console.log('checked',out.length,'issues',iss.length);
 for(const o of iss)console.log(JSON.stringify({s:o.scheme,w:o.w,r:o.r,sw:o.sw,W:o.W,over:o.over,bad:o.bad,noalt:o.noalt,errs:o.errs}));
 console.log('titles',[...new Set(out.map(o=>o.r+':'+(o.title||'').trim()))].join(' | '));
})();
