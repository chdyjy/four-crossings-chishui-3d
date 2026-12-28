// The lecture owns a single bookmark, even when switching directly between modes.
let mode='',bookmark,lesson,layer=3,lectureNav
const recap=[2,4,7,8,9],recapNames=['一渡西行','二渡东返','三渡西进','向西佯进','四渡东返']
const layers=['史实示意','只计距离','计入起伏','同图对照']
const example={...scenes[3],cam:[105.45,28.01,157,0,66],sites:['土城西岸附近','扎西附近'],history:[],live:['record','distance','terrain'],enemy:[]}
function currentScene(){return visibleScene()}
function initModel(){
 if(lesson)return
 lesson=computeLesson(grid,data.rivers)
 const a=lesson.distance.points[0],b=lesson.distance.points.at(-1)
 pins.土城西岸附近=world(a);pins.扎西附近=world(b)
 paths.record=pathPositions([a,...tracks.first.slice(2),...tracks.reorganize.slice(1,-1),b])
 for(const key of ['distance','terrain'])paths[key]=pathPositions(lesson[key].points)
}
function switchMode(next){
 if(!ready||film||reading)return
 if(phase>=0)toggleField()
 if(mode===next)next=''
 if(!mode&&!next)return
 const nav=$('chapters')
 if(!mode){
  bookmark={index,leg,cam:cam.slice(),origin:origin.slice(),goal:goal.slice(),tween,elapsed,lead,clock,speed,paused,clean,W,H}
  lectureNav=Array.from(nav.children)
 }
 mode=next
 body.dataset.mode=mode
 if(clean)$('resume').click()
 for(const id of ['review','model']){
  $(id).textContent=mode===id?(id==='review'?'退出复盘':'退出模型'):id==='review'?'逐步复盘':'模型对照'
  $(id).setAttribute('aria-pressed',mode===id)
  $(id).title=mode===id?'返回课堂 Esc':id==='review'?'四渡复盘 V':'A* 模型对照 A'
 }
 if(!mode){
  nav.replaceChildren(...lectureNav);nav.style.gridTemplateColumns=''
  nav.setAttribute('aria-label','战役章节')
  enter(bookmark.index,true,bookmark.leg)
  ;({cam,origin,goal,tween,elapsed,lead,clock,speed,paused}=bookmark)
  if(W!==bookmark.W||H!==bookmark.H){
   const k=Math.max(1,1.52*H/W)/Math.max(1,1.52*bookmark.H/bookmark.W)
   for(const view of [cam,origin,goal])view[2]*=k
  }
  if(bookmark.clean)$('resume').click()
  bookmark=null;dirty=true;last=0;status();return
 }
 const model=mode==='model',names=model?layers:recapNames
 nav.setAttribute('aria-label',model?'模型图层':'复盘节点')
 nav.style.gridTemplateColumns='repeat('+names.length+',1fr)'
 nav.replaceChildren(...names.map((name,i)=>{
  const b=document.createElement('button');b.textContent=name
  b.onclick=e=>{if(e.detail)b.blur();jump(i)}
  return b
 }))
 if(model){initModel();layer=3}
 enter(model?3:recap[0],true)
}
function jump(i){
 if(mode==='model'){layer=i;enter(3)}
 else enter(recap[i])
}
function advance(dir){
 if(advanceRoute(dir))return

 const model=mode==='model',count=model?layers.length:recap.length
 jump(((model?layer:recap.indexOf(index))+dir+count)%count)
}
function lessonUI(){
 if(phase>=0){fieldUI();return}
 if(!mode)return
 const model=mode==='model',i=model?layer:recap.indexOf(index),n=model?layers.length:recap.length
 $('count').textContent='0'+(i+1)+' / 0'+n
 $('prev').disabled=false
 $('next').firstChild.nodeValue=i===n-1?'回开头 ':model?'下一层 ':'下一镜 '
 Array.from($('chapters').children).forEach((b,j)=>b.setAttribute('aria-current',i===j))
 if(!model){$('date').textContent='复盘 · '+$('date').textContent.replace('1935 年 ','');return}
 const {distance:d,terrain:t,weight}=lesson
 $('date').textContent='经典搜索  ·  A*'
 $('title').textContent=['一渡之后，向扎西转移','只找最短的路','给上坡和下坡加代价','绕一点，少些起伏'][layer]
 const diff='计入起伏后，多走 '+(t.length-d.length).toFixed(1)+' 公里，累计升降少 '+(d.relief-t.relief).toFixed(1)+' 公里'
 $('caption').textContent=['朱红线概括历史走向，未测算实际行程。','同一对端点，在八邻域栅格上只比较平面路程。','代价 = 路程 + '+weight+' × 累计升降（上坡与下坡均计入）',diff][layer]
 const row=(key,title,p)=>'<span><i class="'+key+'"></i>'+title+(p?'　'+p.length.toFixed(1)+' km · 累计升降 '+p.relief.toFixed(1)+' km':'')+'</span>'
 $('legend').innerHTML=[row('record','史实走向示意'),row('distance','只计距离',d),row('terrain','距离 + 10 × 升降',t)].filter((_,j)=>layer===3||layer===j).join('')+
  '<small>现代地形模型 · 假设各处都可通行，未计当时路况、敌情、时限与人的判断。</small>'
}
function drawModel(){
 const k=prog((elapsed-lead)/3.5)
 if(!k)return
 const styles=[['#ff6549',4,[]],['#87fff0',4,[17,10]],['#ffda72',4.7,[2,7]]]
 example.live.forEach((id,i)=>{
  if(layer!==3&&layer!==i)return
  const [color,w,dash]=styles[i]
  line(lines[id],k)
  paint('#071715df',(w+3)*scalePx,dash.map(v=>v*scalePx))
  paint(color,w*scalePx,dash.map(v=>v*scalePx))
 })
}
