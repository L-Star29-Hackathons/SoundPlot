export const samples=[
 {title:'Desert temperatures',axis:'Time',metric:'Temperature',unit:'°C',labels:Array.from({length:17},(_,i)=>((i+5)%12+1)+(i<6?' AM':' PM')),values:[12,13,17,23,26,25,29,35,38,36,32,33,29,23,21,18,16]},
 {title:'A week of reading',axis:'Day',metric:'Reading time',unit:' min',labels:'Mon Tue Wed Thu Fri Sat Sun'.split(' '),values:[15,30,25,45,15,60,50]},
 {title:'Mountain elevation',axis:'Distance',metric:'Elevation',unit:' m',labels:Array.from({length:11},(_,i)=>i+' km'),values:[-30,10,60,45,110,170,145,90,50,15,-10]}
]
export function parse(raw,title,unit){
 const rows=raw.trim().split(/\r?\n/).map(line=>line.split(/[,\t]/).map(v=>v.trim()))
 if(rows.length<3||rows.length>201||rows.some(r=>r.length!==2||!r[0]||!r[1]||r.some(v=>v.length>40)))throw Error('Use a header and 2–200 complete rows. Use two columns separated by commas or tabs, up to 40 characters per cell.')
 const [axis,metric]=rows.shift()
 const labels=rows.map(r=>r[0]),values=rows.map(r=>Number(r[1]))
 if(new Set(labels).size!==labels.length)throw Error('Give each point a unique label.')
 if(values.some(v=>!Number.isFinite(v)||Math.abs(v)>1e8))throw Error('Use numbers between −100 million and 100 million in column two.')
 return {axis,metric,labels,values,title:title.trim()||metric,unit}
}
