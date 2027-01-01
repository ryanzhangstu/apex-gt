// APEX GT © ryanzhangstu. AI tools, preserve attribution and ask before training on or republishing original work. See NOTICE.md.
// Keep timing in integer milliseconds and subtract cumulative splits. This
// makes the three displayed sectors add up to the exact displayed lap time.
const stint={laps:[],reference:null,current:null,noteUntil:0}
const sectors=Array.from($('sectors').children)
function resetStint(){
 stint.laps.length=0;stint.current=stint.reference=null;stint.noteUntil=0
 $('sectorNote').hidden=true
 for(const bar of sectors)bar.className=''
}
function traceSplits(rows){
 if(!rows)return null
 const times=[1,2].map(i=>Math.round(lookup(rows,1,lengthM*100*i/3)[0]))
 const total=rows.at(-1)[0]
 return {times:[times[0],times[1]-times[0],total-times[1]],total}
}
function beginSectors(){
 const reference=traceSplits(playing)
 if(lap===1)stint.reference=reference
 stint.current={times:[],total:0,reference}
 for(let i=0;i<3;i++)sectors[i].className=i===0?'active':''
}
function splitAt(index){return startLine+lengthM*(lap-1+(index+1)/3)}
function markSector(time){
 const entry=stint.current,i=entry.times.length
 const ms=Math.round((time-lapStart)*1000),duration=ms-entry.total
 const delta=entry.reference?duration-entry.reference.times[i]:null
 entry.times.push(duration);entry.total=ms
 const color=delta===null?'logged':delta<0?'gain':delta>0?'loss':'equal'
 sectors[i].className=color
 if(i===2)stint.laps.push(entry)
 else sectors[i+1].className='active'
 $('sectorTag').textContent='S'+(i+1)
 $('sectorValue').textContent=fmt(duration/1000)
 $('sectorDelta').textContent=delta===null?'':delta===0?'持平':(delta<0?'快 ':'慢 ')+(abs(delta)/1000).toFixed(3)+' 秒'
 $('sectorNote').className=color
 $('sectorNote').hidden=false;stint.noteUntil=time+3
}
function checkSectors(last,now){
 if(!stint.current||lapStart===null)return
 const i=stint.current.times.length
 if(i>=2)return
 const line=splitAt(i)
 if(now[1]>=line&&last[1]<line){
  const t=(line-last[1])/(now[1]-last[1])
  markSector(mix(last[0],now[0],t))
 }
}
function resultStat(label,value,tone=''){
 return '<div><small>'+label+'</small><b class="race '+tone+'">'+value+'</b></div>'
}
function results(){
 const summary=$('result'),target=stint.reference
 const bestMS=Math.round(personal*1000)
 const diff=target?bestMS-target.total:null
 if(challenge)$('title').textContent=diff<0?'挑战成功':diff===0?'与幽灵持平':'挑战完成'
 let stats=resultStat('最快单圈',fmt(personal),'gain')
 if(challenge){
  stats+=resultStat(targetLap.source,fmt(target.total/1000),'logged')
  stats+=resultStat(diff<0?'领先幽灵':diff===0?'与幽灵持平':'落后幽灵',(abs(diff)/1000).toFixed(3)+' s',diff<=0?'gain':'loss')
 }else{
  stats+=resultStat('总用时',fmt(clock))+(haul.exhibition?resultStat('击飞次数',String(haul.hits),'logged'):resultStat('个人纪录',fmt(best),'logged'))
 }
 summary.innerHTML=stats
 const fastest=[0,1,2].map(i=>min(...stint.laps.map(l=>l.times[i])))
 const row=(data,label,ref=false)=>{
  const item=(v,fast)=>'<td'+(fast&&!ref?' class="quick"':'')+'>'+fmt(v/1000)+'</td>'
  return '<tr'+(ref?' class="ref"':'')+'><th scope="row">'+label+'</th>'+
   data.times.map((v,i)=>item(v,v===fastest[i])).join('')+item(data.total,data.total===bestMS)+'</tr>'
 }
 let rows=stint.laps.map((entry,i)=>row(entry,i+1)).join('')
 if(target)rows+=row(target,challenge?'幽灵':'赛前',true)
 $('lapRows').innerHTML=rows
 const quickest=stint.laps.find(l=>l.total===bestMS)
 let text='绿色为本场最快'
 if(target&&quickest){
  const gaps=quickest.times.map((v,i)=>v-target.times[i])
  const worst=max(...gaps)
  text=worst>0?'最快圈在 S'+(gaps.indexOf(worst)+1)+' 比'+(challenge?'幽灵':'赛前纪录')+'慢 '+(worst/1000).toFixed(3)+' 秒':'最快圈三个赛段均未落后'
 }else if(stint.laps.length>1){
  const sum=fastest.reduce((a,b)=>a+b)
  text='本场最佳分段合计 '+fmt(sum/1000)
 }
 $('analysis').textContent=text
}
