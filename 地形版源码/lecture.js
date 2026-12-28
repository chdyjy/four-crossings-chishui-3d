// One forward action throughout the ordinary lecture. The menu never advances the clock.
const chapterNames=['全景','一渡','扎西','二渡','三渡','四渡']
const atStart=()=>!mode&&leg===lectureOrder[0]
const atEnd=()=>!mode&&leg===lectureOrder.at(-1)
function primaryText(str){
 $('next').firstChild.nodeValue=str+' '
 $('next').title=str+' →'
}
function lectureControls(){
 $('opening').hidden=!atStart()
 $('prev').hidden=atStart()
 $('leave').hidden=!mode
 $('leave').lastChild.nodeValue=mode==='field'&&returnTo?.mode==='review'?'返回复盘':'返回课堂'
 $('chapter').textContent=mode?({field:'军团部署',model:'模型对照',review:'逐步复盘'})[mode]:chapterNames[currentScene().chapter]
 if(atStart())primaryText('开始讲解')
 else if(atEnd())primaryText('播放总结')
 else $('next').title=$('next').firstChild.nodeValue.trim()+' →'
 const prevName=mode==='field'?'上一幕':mode==='model'?'上一层':'上一镜'
 $('prev').querySelector('.word').textContent=prevName
 $('prev').title=prevName+' ←'
 $('prev').setAttribute('aria-label',prevName)
}
function lectureProgress(){
 const current=mode==='field'?fieldPos():mode==='model'?layer:mode==='review'?recap.indexOf(index):lectureOrder.indexOf(leg)
 const count=mode==='field'?fieldOrder.length:mode==='model'?layers.length:mode==='review'?recap.length:lectureOrder.length
 return (current+prog(elapsed/duration()))/count
}
function transport(){
 const done=elapsed>=duration()
 const label=done?'重播':paused?'继续':'暂停'
 const contrast=currentScene().cam===netCam||synchronized()||[8,9].includes(index)
 $('state').textContent=atStart()?'按 → 逐镜讲解':atEnd()?'全程回看 · '+finalLength+' 秒':
  done?(contrast?'C 同机位对照':''):paused?'已暂停':'空格暂停'
 $('play').hidden=atStart()
 $('play').innerHTML=icon(done?'replay':paused?'play':'pause')+'<span class="word">'+label+'</span>'
 $('play').setAttribute('aria-label',label)
 $('play').title=done?'重播本镜 B':'暂停或继续 空格'
 $('rate').textContent='速度 '+speed+'×'
}
function forward(){
 if(atEnd())startFinal()
 else advance(1)
}
let menuByPointer=false
function dismissMenu(){
 if($('menu').open)$('menu').close()
 if(menuByPointer)$('more').blur()
 $('more').setAttribute('aria-expanded','false')
 last=0
}
function openMenu(e){
 if(!ready||stopped||film||finalShow||reading||clean||$('report').open||$('info').open)return
 menuByPointer=!!e?.detail
 $('jumpLabel').textContent=mode==='field'?'跳至部署':mode==='model'?'切换图层':mode==='review'?'跳至复盘节点':'跳转章节'
 $('more').setAttribute('aria-expanded','true')
 $('menu').showModal()
 $('menu').scrollTop=0
}
function setupConsole(){
 const menu=$('menu')
 $('runTime').textContent=finalLength+' 秒'
 $('more').onclick=openMenu
 $('leave').onclick=()=>phase>=0?toggleField():switchMode('')
 $('conclude').onclick=startFinal
 $('menuClose').onclick=dismissMenu
 menu.addEventListener('close',()=>{if(!menu.open)dismissMenu()})
 // Dismiss before the target handler runs. Focus and slide position are restored by the dialog.
 menu.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(b&&!['rate','eco'].includes(b.id))dismissMenu()
  else if(e.target===menu){
   const r=menu.getBoundingClientRect()
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismissMenu()
  }
 },true)
 $('menu').addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();dismissMenu()}
 })
 document.addEventListener('fullscreenchange',()=>{
  $('full').querySelector('span').textContent=document.fullscreenElement?'退出':'全屏'
  $('full').setAttribute('aria-pressed',!!document.fullscreenElement)
  $('fsNotice').hidden=true
 })
 setupFinal()
}
