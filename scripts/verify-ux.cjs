// After building, run with Playwright installed: node scripts/verify-ux.cjs [html] [chromium|webkit|firefox] [1360,390] [ja-JP]
'use strict'
const fs = require('node:fs'), path=require('node:path'), {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const { chromium, webkit, firefox }=require('playwright')
async function run(check, options) {
  const [,,html='dist/index.html',engine='chromium',sizes='1360,390',locale='ja-JP']=process.argv
  const browser=await ({chromium,webkit,firefox})[engine].launch()
  let bad=0
  for(const width of sizes.split(',').map(Number)){
    const mobile=width<=480
    const ctx=await browser.newContext({locale,viewport:{width,height:mobile?844:900},hasTouch:mobile,isMobile:mobile&&engine!=='firefox',acceptDownloads:true, ...options})
    const p=await ctx.newPage()
    p.setDefaultTimeout(6000)
    const $=s=>typeof s==='string'?p.locator(s):s
    const tap=async s=>mobile?await $(s).tap():await $(s).click()
    const errors=[]
    p.on('pageerror',err=>errors.push(err.message))
    const pause=(ms=310)=>p.waitForTimeout(ms)
    const pointer=async(x,y)=>mobile?await p.touchscreen.tap(x,y):await p.mouse.click(x,y)
    const checkHit=async(s,x=0.5,y=0.5)=> {
      const hit=await $(s).evaluate((el,[x,y])=>{
        const r=el.getBoundingClientRect(),px=r.left+x*r.width,py=r.top+y*r.height
        const at=document.elementFromPoint(px,py)
        return {ok:el.contains(at),name:el.getAttribute('aria-label')||el.id,hit:(at?.closest('button,.node-card')||at)?.getAttribute('aria-label')||at?.id||at?.tagName,x:px,y:py}
      },[x,y])
      assert(hit.ok,JSON.stringify(hit))
      return hit
    }
    try{
      await p.goto(pathToFileURL(path.resolve(html)).href,{timeout:30000})
      await pause(560)
      await check({$,p,width,mobile,tap,pointer,pause,checkHit,locale,assert,fs,path,pathToFileURL,ctx})
      assert.deepEqual(errors,[])
      console.log('PASS',engine,width,locale)
    }catch(e){
      console.error('FAIL',engine,width,locale,e.stack?.slice(0,830),...errors.slice(-2))
      bad++
    }finally{await ctx.close()}
  }
  await browser.close()
  if(bad) process.exitCode=1
}

run(async({p,$,tap,checkHit,pointer,pause,mobile,assert,locale})=>{
  if(mobile) {await tap('#mobileMoreButton');await tap('#mobileSampleButton')}
  else await tap('#mergePresetButton')
  await tap('#confirmAcceptButton');await pause(650)
  await p.evaluate(()=>document.addEventListener('pointerdown',e=>{
    window.lastPort=e.target.closest('.nec-port')?.dataset.portId
  },true))
  const port=id=>$('.nec-port[data-port-id="'+id+'"]')
  const check=async()=>{
    for(const key of ['a','b','c']){
      const el=port(key)
      const pts=[]
      for(const y of [.5,.31,.69])pts.push(await checkHit(el,.5,y))
      for(const hit of pts){
        await pointer(hit.x,hit.y)
        await pause(105)
        assert.equal(await p.evaluate(()=>window.lastPort),key,'Wrong port received the pointer')
        // Desktop drag ends on pointerup. A touch tap leaves the port armed.
        if(mobile){
          assert.equal(await el.getAttribute('aria-pressed'),'true',key+' not activated at '+hit.y+' '+await $('.nec-sr-only[role=status]').textContent())
          await el.focus()
        }
        await p.keyboard.press('Escape')
        await pause(85)
        assert.equal(await el.getAttribute('aria-pressed'),'false','Escape should cancel')
      }
    }
    await port('a').press('Enter')
    await pause()
    const msg=await $('.nec-sr-only[aria-live],.nec-sr-only[role=status]').allTextContents()
    assert.match(msg.join(' '),locale.startsWith('ja')?/結合.*A.*接続|接続.*結合.*A/:/Connection started.*A/i)
    await p.keyboard.press('Escape')
    await pause()
    assert.equal(await port('a').getAttribute('aria-pressed'),'false')
    assert.equal(await $('.nec-edge-hit[aria-selected][role=button]').count(),0)
  }
  await check()
  if(!mobile) {
    await tap('#zoomResetButton');await pause()
    await check()
  }
})
