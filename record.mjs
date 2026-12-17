import {chromium} from 'playwright'
import {writeFileSync} from 'node:fs'
const browser=await chromium.launch({channel:'chrome'})
try{
const p=await browser.newPage({viewport:{width:1360,height:960}})
await p.goto(new URL('./SoundPlot.html',import.meta.url).href)
await p.waitForTimeout(600)
await p.evaluate(()=>{
 const c=document.createElement('canvas')
 c.width=1360;c.height=1080
 const ctx=c.getContext('2d')
 const stream=c.captureStream(15)
 const ac=new AudioContext(),out=ac.createMediaStreamDestination()
 window.AudioContext=class {constructor(){return ac}}
 const connect=GainNode.prototype.connect
 GainNode.prototype.connect=function(dest){if(dest===ac.destination)connect.call(this,out);return connect.call(this,dest)}
 stream.addTrack(out.stream.getAudioTracks()[0])
 const rec=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8,opus',videoBitsPerSecond:3200000})
 const blobs=[]
 rec.ondataavailable=e=>blobs.push(e.data)
 window.finish=()=>new Promise(resolve=>{
 rec.onstop=()=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.readAsDataURL(new Blob(blobs))}
 rec.stop()
 })
 window.draw=async(src,text)=>{
 const img=new Image();img.src='data:image/jpeg;base64,'+src;await img.decode()
 ctx.drawImage(img,0,0)
 ctx.fillStyle='#142f30';ctx.fillRect(0,960,1360,120)
 ctx.fillStyle='white';ctx.font='bold 30px Arial';ctx.textAlign='center';ctx.fillText(text,680,1030)
 }
 rec.start()
})
async function scene(seconds,text){
 const end=Date.now()+seconds*1000
 do{
 const pic=await p.screenshot({type:'jpeg',quality:92})
 await p.evaluate(([src,txt])=>window.draw(src,txt),[pic.toString('base64'),text])
 await p.waitForTimeout(55)
 }while(Date.now()<end)
}
const click=name=>p.getByRole('button',{name,exact:true}).click()
await scene(4,'How can a student find the hottest hour without seeing this graph?')
await p.keyboard.press('Home')
await scene(2,'SoundPlot turns each measurement into a sound.')
await click('Play graph')
await scene(6.2,'Listen for the highest pitch. The temperature rises through the morning.')
await scene(5.8,'After a peak, it dips, rises slightly, then falls into the evening.')
await scene(2,'Use the arrow keys to retrace the afternoon.')
for(let i=0;i<8;i++){await p.keyboard.press('ArrowLeft');await scene(.48,'Use the arrow keys to retrace the afternoon.')}
await click('Check point')
await scene(4,'2 PM was hottest at 38 degrees. Practice gives immediate feedback.')
await click('Table')
await scene(3,'The same points are available in a screen reader accessible table.')
await click('Graph')
await click('Import data')
await p.locator('input[name=name]').fill('Seedling experiment')
await p.locator('input[name=unit]').fill(' cm')
await p.locator('textarea').fill('Week,Height\n1,2\n2,4\n3,9\n4,10\n5,16')
await scene(4,'Paste a spreadsheet from class or choose a two-column CSV.')
await click('Open graph')
await click('Play graph')
await scene(4,'Now students can hear their own experiment, even offline.')
await click('Accessibility settings')
await p.getByText('High contrast').click()
await scene(3,'Adjust contrast, text size and tone volume independently.')
await p.keyboard.press('Escape')
await scene(3,'SoundPlot runs in one browser file. No account required.')
writeFileSync('SoundPlot-demo.webm',Buffer.from(await p.evaluate(()=>window.finish()),'base64'))
}finally{await browser.close()}
