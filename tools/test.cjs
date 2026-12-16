const { chromium } = require('playwright-core')
const { pathToFileURL } = require('node:url')
const assert = require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',args:['--force-high-performance-gpu','--enable-unsafe-swiftshader']})
 try{
  for(const file of ['index.html','English.html']){
   const page=await browser.newPage({viewport:{width:1280,height:720}})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(0,300));errors.push(m.text().slice(0,100))}})
   await page.goto(pathToFileURL(file).href+'#qa')
   await page.waitForFunction(()=>window.gzic?.state.frame>1,null,{timeout:45000})
   console.log(file,await page.title())
   if(process.env.SNAP && file==='index.html'){
    await page.evaluate(()=>{gzic.ui.setTime(17.8);gzic.ui.showHud(false)})
    await page.waitForTimeout(1000)
    await page.screenshot({path:'.work/play.jpg',quality:90})
    await page.evaluate(()=>gzic.ui.showHud(true))
   }
   for(const [i,m] of ['walk','run','bike','car','fly','pack','jet','swim','boat'].entries()){
    await page.keyboard.press('Digit'+(i+1))
    assert.equal(await page.evaluate(()=>gzic.motion.p.mode),m)
   }
   for(const id of await page.locator('#garage option').evaluateAll(ns=>ns.map(n=>n.value).filter(Boolean))){
    await page.keyboard.press('Slash')
    await page.selectOption('#garage',id,{timeout:4000})
    assert.equal(await page.evaluate(()=>{gzic.draw(.016,true);return gzic.motion.p.ride.id}),id)
    if(id==='tesla'){
     await page.keyboard.press('l')
     assert.equal(await page.evaluate(()=>gzic.motion.airCar),true)
    }
   }
   await page.keyboard.press('n')
   assert.equal(await page.evaluate(()=>gzic.rooms.site.code),'E3')
   await page.keyboard.press('PageUp')
   assert.equal(await page.evaluate(()=>gzic.rooms.active.id),'3F')
   assert.deepEqual(errors,[])
   console.log('Modes, garage and library OK')
   await page.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
