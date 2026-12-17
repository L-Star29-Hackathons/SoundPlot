import {readFileSync as read,writeFileSync} from 'node:fs'
const html=read('dist/index.html','utf8')
.replace(/<script [^>]+src="([^"]+)"><\/script>/,(_,path)=>'<script type="module">'+read('dist/'+path,'utf8').replaceAll('</script','<\\/script')+'</script>')
.replace(/<link rel="stylesheet" [^>]+href="([^"]+)">/,(_,path)=>'<style>'+read('dist/'+path,'utf8')+'</style>')
writeFileSync('SoundPlot.html',html)
