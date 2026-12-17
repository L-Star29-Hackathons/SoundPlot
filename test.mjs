import {chromium} from 'playwright'
import {AxeBuilder} from '@axe-core/playwright'
import {preview} from 'vite'
import assert from 'node:assert/strict'
const server=await preview({preview:{host:'127.0.0.1'}})
const browser=await chromium.launch({channel:'chrome'})
try{
const context=await browser.newContext({viewport:{width:1360,height:960}})
const p=await context.newPage()
p.setDefaultTimeout(3500)
p.on('pageerror',e=>console.log(e.message))
await p.goto(new URL('./SoundPlot.html',import.meta.url).href)
await p.waitForTimeout(650)
for(const colorScheme of ['dark','light']){
  await p.emulateMedia({colorScheme})
  for(const menu of await p.locator('select').all()){
    const styles=await menu.evaluate(el=>[el,...el.options].map(item=>{
      const s=getComputedStyle(item)
      return [s.colorScheme,s.color,s.backgroundColor]
    }))
    for(const [scheme,ink,paper] of styles){
      assert.match(scheme,/light/)
      assert.equal(ink,'rgb(20, 47, 48)')
      assert.equal(paper,'rgb(254, 255, 254)')
    }
  }
}
await p.screenshot({path:'desktop.png'})
console.log((await new AxeBuilder({page:p}).analyze()).violations.map(v=>[v.id,v.nodes[0].html.slice(0,120)]))
const click=name=>p.getByRole('button',{name,exact:true}).click()
await p.keyboard.press('ArrowRight')
await p.keyboard.press('ArrowRight')
await click('Check point')
assert.match(await p.locator('[role=status]').innerText(),/Correct/)
await click('Table')
await click('6 AM')
await click('Graph')
await click('Play graph')
await p.waitForTimeout(850)
await click('Pause')
assert.equal(await p.locator('.seek').inputValue(),'1')
await p.setViewportSize({width:390,height:844})
await p.reload()
await p.waitForTimeout(500)
await p.screenshot({path:'mobile.png',fullPage:true})
await click('Import data')
await p.locator('textarea').fill('Year,Score\nJan,-2\nFeb,7')
await click('Open graph')
assert.equal(await p.locator('.number').innerText(),'-2')
console.log('passed')
}finally{await browser.close();await server.close()}

