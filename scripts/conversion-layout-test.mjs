import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
await mkdir('qa-conversion', { recursive: true });
const browser = await chromium.launch();
const rows = [];
const errors = [];
try {
  for (const [version, port] of [['before',4174],['after',4173]]) {
    for (const [width,height] of [[320,640],[390,844],[768,1024],[1440,900]]) {
      for (const lang of ['pt','en']) {
        const page = await browser.newPage({ viewport:{width,height}, deviceScaleFactor:1, isMobile:width<761, hasTouch:width<761, reducedMotion:'reduce' });
        await page.route('**/*', route => route.request().url().startsWith('http://127.0.0.1:') ? route.continue() : route.abort());
        await page.goto('http://127.0.0.1:'+port+'/'+(lang==='en'?'en/':''),{waitUntil:'domcontentloaded'});
        await page.locator('.hero-photo').evaluate(e => e.decode());
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(1400);
        const snapshot = () => page.evaluate(() => {
          const box = s => { const e=document.querySelector(s); if(!e)return null; const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom,visible:r.width>0&&r.height>0&&getComputedStyle(e).display!=='none',text:e.textContent.trim()} };
          const payments=document.querySelector('main > .shell[role="img"]');
          return { paymentMargin:payments?getComputedStyle(payments).marginTop:null,paymentIcons:payments?.querySelectorAll('svg').length, viewport:innerWidth, scrollWidth:document.documentElement.scrollWidth, logo:box('.wordmark span'),call:box('.top-call'),dock:box('.mobile-booking-sticky'),proof:box('.sticky-proof'),heroRating:box('.hero-rating'),primary:box('.mobile-booking-sticky>a:last-child'),wa:box('.instant-whatsapp-sticky'),gallery:box('.instant-gallery-sticky'),address:box('.hero-address'),scrollHint:box('.scroll-hint'),scrollY:scrollY };
        });
        const prefix='qa-conversion/'+version+'-'+lang+'-'+width;
        await page.screenshot({path:prefix+'-top.png'});
        const top=await snapshot();
        await page.evaluate(() => window.scrollTo(0,600)); await page.waitForTimeout(350);
        await page.evaluate(() => window.scrollTo(0,400)); await page.waitForTimeout(350);
        await page.screenshot({path:prefix+'-scroll.png'});
        const scroll=await snapshot();
        await page.evaluate(() => window.scrollTo(0,1000)); await page.waitForTimeout(500);
        await page.screenshot({path:prefix+'-header.png'});
        const header=await snapshot();
        rows.push({version,lang,width,top,scroll,header});
        if(version==='after') {
          try {
            assert(top.address?.visible,'address missing');
            assert.equal(top.paymentIcons,5,'payment icons missing');
            assert.equal(top.paymentMargin,width<761?'12px':'58px','unexpected payment strip spacing');
            assert(top.scrollWidth<=top.viewport+1,'horizontal overflow');
            if(width<761) {
              assert(top.proof?.visible&&scroll.proof?.visible,'proof not persistent');
              assert(top.proof.text.includes('65'),'review count missing');
              assert(top.proof.bottom<=top.primary.y+1,'proof overlaps CTA');
              assert(top.primary.w>top.wa.w&&top.primary.w>top.gallery.w,'CTA not dominant');
              assert(top.primary.h>=44&&top.wa.h>=44&&top.gallery.h>=44,'touch target under 44px');
              assert(header.logo.y>=0&&header.call.y>=0,'header not visible');
              assert(header.logo.right<=header.call.x+1,'header overlap');
              assert(top.scrollHint.right<=top.viewport,'scroll hint clipped');
              await page.locator('.mobile-booking-sticky>a:last-child').click();
              await page.waitForTimeout(500);
              assert(await page.evaluate(()=>location.hash==='#precos'||scrollY>600),'reservation did not navigate');
            } else {
              assert(top.heroRating?.visible,'desktop proof missing');
              assert(!top.dock.visible,'mobile bar visible on desktop');
            }
          } catch(e) {errors.push(version+' '+lang+' '+width+': '+e.message)}
        }
        await page.close();
      }
    }
  }
} finally {
  await browser.close();
  await writeFile('qa-conversion/results.json',JSON.stringify({rows,errors},null,2));
}
assert.deepEqual(errors,[]);
