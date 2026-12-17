import React,{useState,useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import '@astryxdesign/core/reset.css'
import '@astryxdesign/core/astryx.css'
import {Theme} from '@astryxdesign/core/theme'
import {themes} from '../astryx-themes'
import {AppShell} from '@astryxdesign/core/AppShell'
import '@fontsource-variable/manrope'
import {AudioLines,Keyboard,Settings2,Upload,ChevronDown,ChartLine,Table2,Play,Pause,SkipBack,SkipForward,Volume2,VolumeX,ScanLine,Speech,X,BookOpen,TrendingUp,TrendingDown,Minus,Check,Headphones,RotateCcw} from 'lucide'
import {samples,parse} from '../data'
import '../studio.css'

function I({icon,size=19}){
 return <svg width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden="true">{icon.map(([tag,props],i)=>React.createElement(tag,{...props,key:i}))}</svg>
}
let audio
function tone(f,duration,volume){
 if(!volume||!window.AudioContext)return
 audio??=new AudioContext()
 if(audio.state==='suspended')audio.resume()
 const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime
 osc.frequency.value=f
 gain.gain.setValueAtTime(0,t)
 gain.gain.linearRampToValueAtTime(.12*volume,t+.018)
 gain.gain.linearRampToValueAtTime(0,t+duration)
 osc.connect(gain).connect(audio.destination)
 osc.start(t);osc.stop(t+duration)
}
function Graph({data,a,b,index,move}){
 const frame=useRef(null)
 const [width,setWidth]=useState(700)
 useEffect(()=>{
 const observer=new ResizeObserver(([e])=>setWidth(e.contentRect.width))
 observer.observe(frame.current)
 return ()=>observer.disconnect()
 },[])
 const {values,labels}=data,n=values.length
 const left=width<450?43:54,right=width-28,x=i=>left+i*(right-left)/(n-1),y=v=>258-222*(v-a)/(b-a)
 const points=values.map((v,i)=>[x(i),y(v)])
 const line='M'+points.join(' L')
 const step=Math.max(1,Math.ceil((n-1)*68/(right-left||1)))
 return <figure ref={frame} aria-hidden="true">
 <svg width="100%" height="304" onPointerDown={e=>{
 const p=e.currentTarget.getBoundingClientRect()
 move(Math.round((e.clientX-p.left-left)/(right-left)*(n-1)))
 }}>
 <defs><linearGradient id="wash" x2="0" y2="1"><stop stopColor="var(--fill)" stopOpacity=".52"/><stop offset="1" stopColor="var(--fill)" stopOpacity=".04"/></linearGradient></defs>
 {Array.from({length:6},(_,j)=>{
 const v=a+(b-a)*j/5
 return <g key={j}><path d={'M'+left+' '+y(v)+'H'+right} stroke="var(--grid)" strokeDasharray={j?'4 4':''}/><text x={left-14} y={y(v)+5} textAnchor="end">{Number(v.toPrecision(4))}</text></g>})}
 <path d={line+' V258 H'+left+' Z'} fill="url(#wash)"/>
 <path d={line} fill="none" stroke="var(--teal)" strokeLinejoin="round" strokeWidth="3.5"/>
 {points.map(([cx,cy],j)=><g key={j}>{n<=40&&<circle cx={cx} cy={cy} r="4.5" fill="var(--paper)" stroke="var(--teal)" strokeWidth="2.5"/>}
 {j%step===0&&<text textAnchor="middle" x={cx} y="287">{labels[j].length>8?labels[j].slice(0,6)+'…':labels[j]}</text>}</g>)}
 <path stroke="var(--orange)" strokeDasharray="5 4" strokeWidth="2" d={'M'+x(index)+' 16 V258'}/>
 <circle cx={x(index)} cy={y(values[index])} r="16" fill="var(--orange)" opacity=".2"/>
 <circle cx={x(index)} cy={y(values[index])} r="9" fill="var(--orange)" stroke="var(--paper)" strokeWidth="3"/>
 </svg></figure>
}

function Studio(){
 const [data,setData]=useState(samples[0]),[custom,save]=useState(null),[index,set]=useState(6),[playing,play]=useState(false),[table,view]=useState(false)
 const [modal,open]=useState(''),[speed,rate]=useState(1),[volume,adjust]=useState(.65),[error,warn]=useState(''),[q,ask]=useState(0),[feedback,tell]=useState(''),[contrast,boost]=useState(false),[large,zoom]=useState(false)
 const dialog=useRef(null)
 const {labels,values,metric,unit}=data,n=values.length,low=Math.min(...values),high=Math.max(...values)
 const tick=Math.pow(10,Math.floor(Math.log10((high-low||5)/4)))
 const interval=[1,1.5,2,2.5,3,4,5,6,8,10].map(v=>v*tick).find(v=>Math.floor(low/v)+5>=high/v)??10*tick
 const a=low===high?low-2*interval:Math.floor(low/interval)*interval,b=a+5*interval
 const value=values[index],delta=Number((value-values[index-1]).toPrecision(10))
 const describe=i=>labels[i]+', '+metric+' '+values[i]+unit+', point '+(i+1)+' of '+n
 function go(i,auto=false){
  i=Math.min(n-1,Math.max(0,i))
  set(i)
  if(!auto)play(false)
  tone(200+650*(values[i]-a)/(b-a),Math.min(.42,.48/speed),volume)
 }
 function toggle(){
  if(playing)play(false)
  else{go(index===n-1?0:index,true);play(true)}
 }
 useEffect(()=>{
  if(!playing)return
  const id=setTimeout(()=>index===n-1?play(false):go(index+1,true),680/speed)
  return ()=>clearTimeout(id)
 },[playing,index,speed,volume])
 useEffect(()=>{
  function key(e){
   if(modal||e.ctrlKey||e.altKey||e.metaKey||e.target.closest('input,textarea,select'))return
   const next={ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:n-1}
   if(Object.hasOwn(next,e.key)){e.preventDefault();go(next[e.key])}
   if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();toggle()}
  }
  window.addEventListener('keydown',key)
  return ()=>window.removeEventListener('keydown',key)
 })
 function show(name){play(false);warn('');open(name);dialog.current.showModal()}
 function load(d){play(false);setData(d);set(0);ask(0);tell('');view(false);window.speechSynthesis?.cancel()}
 const sets=custom?[...samples,custom]:samples
 const target=q===0?high:low
 const heading=<header><nav><strong><I icon={AudioLines} size={34}/>SoundPlot</strong>
 <button aria-label="Keyboard shortcuts" onClick={()=>show('Keyboard shortcuts')}><I icon={Keyboard}/><b>Shortcuts</b></button>
 <button aria-label="Accessibility settings" onClick={()=>show('Accessibility')}><I icon={Settings2}/><b>Accessibility</b></button>
 <button className="dark" onClick={()=>show('Import data')}><I icon={Upload}/>Import data</button></nav></header>
 return <article className={(contrast?'contrast ':'')+(large?'large':'')}>
 <AppShell topNav={heading}>
 <section className="studio">
 <section className="intro"><section><h1>Graph studio</h1><p>Explore data with sound, speech, and arrow keys.</p></section>
 <label className="picker"><I icon={ChartLine}/>{data.title}<I icon={ChevronDown}/><select aria-label="Choose dataset" value={sets.indexOf(data)} onChange={e=>load(sets[+e.target.value])}>{sets.map((d,i)=><option key={i} value={i}>{d.title}</option>)}</select></label></section>
 <section className="desk">
 <section className="plot">
 <section className="row"><h2>{metric}{unit&&' ('+unit.trim()+')'}</h2><section className="tabs">{[false,true].map(t=><button key={String(t)} aria-pressed={table===t} onClick={()=>view(t)}><I icon={t?Table2:ChartLine} size={17}/>{t?'Table':'Graph'}</button>)}</section></section>
 {table?<section className="scroll"><table><thead><tr><th>{data.axis}</th><th>{metric}</th></tr></thead><tbody>{values.map((v,i)=><tr key={i} aria-current={i===index}><td><button onClick={()=>go(i)}>{labels[i]}</button></td><td>{v}{unit}</td></tr>)}</tbody></table></section>:<Graph {...{data,index,a,b,move:go}}/>}
 <section className="transport">
 <button className="play" onClick={toggle}><I icon={playing?Pause:Play}/>{playing?'Pause':'Play graph'}</button>
 <button title="Previous point" aria-label="Previous point" disabled={!index} onClick={()=>go(index-1)}><I icon={SkipBack}/></button>
 <button title="Next point" aria-label="Next point" disabled={index===n-1} onClick={()=>go(index+1)}><I icon={SkipForward}/></button>
 <input className="seek" type="range" aria-label="Graph position" aria-valuetext={describe(index)} min="0" max={n-1} value={index} onChange={e=>go(+e.target.value)}/>
 <label className="speed">{speed}×<I icon={ChevronDown} size={15}/><select aria-label="Playback speed" value={speed} onChange={e=>rate(+e.target.value)}>{[.5,1,1.5,2].map(v=><option value={v} key={v}>{v}×</option>)}</select></label>
 <button aria-label={volume?'Mute tones':'Unmute tones'} onClick={()=>adjust(volume?0:.65)}><I icon={volume?Volume2:VolumeX}/></button>
 </section></section>
 <aside><h2><I icon={ScanLine}/>Point inspector</h2>
 <section aria-live={playing?'off':'polite'} aria-atomic="true"><p>{labels[index]}</p>
 <strong className="number">{value}<small>{unit}</small></strong>
 <p className="change"><I icon={!index||!delta?Minus:delta>0?TrendingUp:TrendingDown}/>{index?(delta>0?'+':'')+delta+unit+' from previous':'Starting point'}</p></section>
 <section className="meter" aria-hidden="true">{values.map((v,i)=><i key={i} className={index===i?'selected':''} style={{height:(10+90*(v-a)/(b-a))+'%'}}/>)}</section>
 <p className="count">Point {index+1} of {n}</p>
 <button className="read" onClick={()=>{
 play(false)
 if(!window.speechSynthesis){show('Speech unavailable');return}
 speechSynthesis.cancel()
 const msg=new SpeechSynthesisUtterance(describe(index))
 msg.lang='en-US';msg.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))show('Speech unavailable')}
 speechSynthesis.speak(msg)
 }}><I icon={Speech}/>Read point aloud</button>
 </aside></section>
 <section className="task"><section className="book"><I icon={BookOpen} size={25}/></section><section><h2>Practice</h2><p>Find the {q?'lowest':'highest'} value on the graph.</p><p role="status">{feedback}</p></section>
 {feedback.startsWith('Correct')?<button onClick={()=>{ask(1-q);tell('')}}>Next question</button>:<button onClick={()=>{play(false);tell(value===target?'Correct! '+labels[index]+' reaches '+value+unit+'.':labels[index]+' is '+value+unit+'. Try a '+(q?'lower':'higher')+' point.')}}><I icon={Check}/>Check point</button>}</section>
 <footer><I icon={Headphones} size={17}/>Higher values sound higher. <button onClick={()=>go(0)}><I icon={RotateCcw} size={16}/>Back to start</button></footer>
 </section></AppShell>
 <dialog ref={dialog} aria-labelledby="title" onClose={()=>open('')}><section className="row"><h2 id="title">{modal}</h2><button aria-label="Close" onClick={()=>dialog.current.close()}><I icon={X}/></button></section>
 {modal==='Keyboard shortcuts'&&<><p>Left and right arrows move one point. Home and End jump to the first and last points.</p><p>Space plays or pauses outside controls. On a button, press Space to activate it.</p><p>Use Tab to reach the position slider. Screen readers announce its label and value. Escape closes this window.</p></>}
 {modal==='Speech unavailable'&&<p>Check your device’s speech voices or use the data table with a screen reader.</p>}
 {modal==='Accessibility'&&<><label><input type="checkbox" checked={contrast} onChange={()=>boost(!contrast)}/> High contrast</label><label><input type="checkbox" checked={large} onChange={()=>zoom(!large)}/> Larger text</label><label>Tone volume <input type="range" min="0" max="1" step=".05" value={volume} onChange={e=>adjust(+e.target.value)}/></label><p>Speech uses your device’s voice and volume settings.</p></>}
 {modal==='Import data'&&<form onSubmit={e=>{
 e.preventDefault()
 const f=new FormData(e.currentTarget)
 try{const d=parse(f.get('rows'),f.get('name'),f.get('unit'));save(d);load(d);dialog.current.close()}catch(err){warn(err.message)}
 }}>
 <p>Paste two columns from a spreadsheet or open a simple CSV. Include headers and 2–200 points. Imports clear on refresh. Speech may use an online voice.</p>
 <label>Graph name<input name="name" maxLength={48} placeholder="Plant growth"/></label>
 <label>Unit<input name="unit" maxLength={10} placeholder="cm"/></label>
 <label>CSV file<input type="file" accept=".csv,.tsv,.txt" onChange={async e=>{const el=e.target,file=el.files[0];if(!file)return;if(file.size>100000)return warn('Choose a file under 100 KB.');el.form.elements.namedItem('rows').value=await file.text();warn('')}}/></label>
 <label>Data<textarea required name="rows" rows={5} placeholder={'Day,Height\nMonday,3\nTuesday,6'}/></label>
 <p role="alert">{error}</p><button className="dark">Open graph</button></form>}
 </dialog></article>
}
createRoot(document.getElementById('root')).render(<Theme theme={themes.neutral}><Studio/></Theme>)

