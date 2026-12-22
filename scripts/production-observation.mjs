import assert from "node:assert/strict";
import { chromium, firefox } from "playwright";
import AxeBuilder from "@axe-core/playwright";

const origin="https://pentehouse.pt";
const results=[];
const failed=[];
function log(x){results.push(x);console.log(JSON.stringify(x));}
async function check(name,fn){try{const result=await fn();log({name,status:"pass",result});}catch(e){const error=String(e.message).slice(0,1200);failed.push(name);log({name,status:"fail",error});}}
function nextDay(min, weekday){const d=new Date(min+"T12:00:00Z");while(d.getUTCDay()!==weekday)d.setUTCDate(d.getUTCDate()+1);return d.toISOString().slice(0,10);}
async function checkHTTP(){
  for(const path of ["/","/en/","/perguntas/","/galeria/","/privacidade/","/termos/","/robots.txt","/sitemap.xml"]){
    await check("HTTP "+path,async()=>{const r=await fetch(origin+path,{redirect:"manual"});assert.equal(r.status,200);const txt=await r.text();assert.ok(txt.length>0);return {status:r.status,headers:Object.fromEntries(["strict-transport-security","content-security-policy","x-content-type-options","referrer-policy","x-frame-options","permissions-policy","cache-control"].map(k=>[k,r.headers.get(k)])),bytes:Buffer.byteLength(txt)};});
  }
  for(const url of ["http://pentehouse.pt/","https://www.pentehouse.pt/","https://www.pentehouse.pt/perguntas/"]){
    try{const r=await fetch(url,{redirect:"manual"});log({name:"redirect "+url,status:"observed",http:r.status,location:r.headers.get("location")});}catch(e){log({name:"redirect "+url,status:"unknown",error:String(e.message)});}
  }
}
async function browserRun(engine,width,height){
  const name=engine.name()+" "+width+"x"+height;
  const browser=await engine.launch({headless:true});
  try{
    const context=await browser.newContext({viewport:{width,height},locale:"pt-PT",timezoneId:"Europe/Lisbon",reducedMotion:"reduce"});
    const sent=[];
    await context.route(/^https?:\/\/(?:[^/]+\.)?(?:wa\.me|whatsapp\.com)(?:\/|$)/i,async route=>{sent.push(route.request().url());await route.abort();});
    const page=await context.newPage();
    const errors=[];
    page.on("pageerror",e=>errors.push(String(e.message)));
    await check(name+" page and viewport",async()=>{
      await page.goto(origin+"/",{waitUntil:"domcontentloaded",timeout:45000});
      await page.locator('[data-service-id="cabelo-e-barba"]').waitFor({state:"visible",timeout:20000});
      await page.waitForFunction(()=>!document.documentElement.classList.contains("lock"),{},{timeout:20000});
      const size=await page.evaluate(()=>({viewport:innerWidth,scrollWidth:document.documentElement.scrollWidth}));
      assert.ok(size.scrollWidth<=size.viewport+2,"Horizontal page overflow "+JSON.stringify(size));
      return {title:await page.title(),size};
    });
    if(!page.url().startsWith(origin))return;
    await check(name+" service and booking",async()=>{
      const service=page.locator('[data-service-id="cabelo-e-barba"]');
      await service.click();assert.equal(await service.getAttribute("aria-pressed"),"true");
      await page.locator('.book[data-barber="Qualquer barbeiro"]').click();
      await page.locator('#bookingDialog.open').waitFor({state:"visible"});
      assert.match(await page.locator("#bookingService").inputValue(),/16\s*€/);
      assert.equal(await page.locator("#bookingBarber").inputValue(),"Qualquer barbeiro");
      const date=page.locator("#bookingDate"),time=page.locator("#bookingTime");
      const min=await date.getAttribute("min");assert.ok(min);
      await date.fill(nextDay(min,0));await date.dispatchEvent("change");
      assert.equal(await time.locator("option").count(),1,"Sunday must have no times");
      await page.locator("#bookingBarber").selectOption("Grenha");
      await date.fill(nextDay(min,2));await date.dispatchEvent("change");
      assert.equal(await time.locator("option").count(),1,"Grenha Tuesday must have no times");
      await page.locator("#bookingBarber").selectOption("Qualquer barbeiro");
      await date.fill(nextDay(min,1));await date.dispatchEvent("change");
      assert.ok(await time.locator('option[value="10:00"]').count());
      await time.selectOption("10:00");
      await page.locator("#bookingSubmit").click();
      assert.equal(await page.locator("#bookingName").evaluate(e=>e.classList.contains("field-error")),true,"Empty name must be rejected");
      assert.equal(sent.length,0);
      await page.locator("#bookingName").fill("Teste QA");
      await page.locator("#bookingPhone").fill("910000000");
      await page.locator("#bookingTerms").check();
      await page.keyboard.press("Escape");
      assert.equal(await page.locator("#bookingDialog").getAttribute("aria-hidden"),"true");
      return {service:"Cabelo + Barba 16 €",sundayBlocked:true,grenhaTuesdayBlocked:true,weekdayTimeAvailable:true,emptyNameRejected:true,escapeCloses:true,externalRequests:sent.length};
    });
    if(width===390||width===1440){
      await check(name+" axe scan",async()=>{
        const a=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]).analyze();
        return {violations:a.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.length,examples:v.nodes.slice(0,2).map(n=>n.target)})),passes:a.passes.length,manualReview:a.incomplete.length};
      });
    }
    log({name:name+" JS runtime errors",status:errors.length?"observed_errors":"observed_no_errors",errors});
    await context.close();
  }finally{await browser.close();}
}
await checkHTTP();
for(const [w,h] of [[320,740],[390,844],[768,1024],[1440,900]]) await browserRun(chromium,w,h);
await browserRun(firefox,390,844);
console.log("QA_SUMMARY "+JSON.stringify({failed,results}));
if(failed.length)process.exitCode=1;
