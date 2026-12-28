// A single time base drives the map, the copy and the presenter controls.
// Keep these routes in campaign.js. Timing is for narration, not march speed.
const finalLength=48
const finalBeats=[
 [0, '1 月 19 — 28 日','北上遇阻','红军从遵义北上，准备渡过长江。土城激战，川军增援逼近。'],
 [4.5, '1 月 29 日','一渡 · 西撤','红军从土城、元厚一带西渡，经叙永向扎西集结。'],
 [10.5, '2 月 18 — 21 日','二渡 · 东返','川滇两军逼近扎西。红军乘虚东返，随后夺娄山关，再占遵义。'],
 [19, '3 月 16 — 17 日','三渡 · 西进','鲁班场受阻后，红军从茅台西渡。国民党军随之向川南调集。'],
 [25.5, '3 月 20 — 22 日','四渡 · 东返','一个团向古蔺佯进。红五军团掩护主力折返，21 至 22 日分路东渡。'],
 [33, '3 月下旬','南渡乌江','红九军团佯攻枫香坝。主力穿过鸭溪和白腊坎之间的空隙，南渡乌江。'],
 [38, '4 月至 5 月初','转向云南','红军逼近贵阳，滇军东援。主力乘隙西进云南，5 月初渡过金沙江。'],
 [43, '两次西渡，两次东渡','从被动到主动','']
]
const finalMoves=[
 ['depart',.4,3.88],
 ['withdraw',4.72,6.88],['toWest',6.88,10.14],
 ['returnEast',10.72,13.54],['cross2',13.54,15.37],
 ['tong',15.37,16.75],['pass',16.75,17.45],['capture',17.45,18.73],
 ['moveWest',19.25,20.67],['luban',20.67,21.48],['maotai',21.48,24.87],
 ['shift',27.8,28.86],['across',28.86,32.35],
 ['breakOut',33.15,35.89],['wu',35.89,37.82],
 ['southBank',38.05,39.86],['westward',39.86,42.70]
]
const finalBranches=[
 ['otherBank',4.93,6.61],['cross2b',13.54,15.37],['screen',25.7,27.62,'gold'],
 ['blockEast',27.42,28.94,'guard'],['acrossB',28.86,32.35],
 ['feignSouth',33.15+(35.89-33.15)*splitAt/roadTiming.breakOut[1],35.84,'gold']
]
const finalFronts=[
 ['north',.3,2.85,5.3],['tail',1.9,4.15,6.8],['river',.3,3.95,8.9],
 ['toZaxi',6.4,10,12.55],['yunNorth',7.1,10.8,13.1],['chaseWest',5.7,9.8,12.45],
 ['delayed',12.3,15.9,18.8],['passGuard',14.85,16.68,17.6],['wuAid',16.8,18.85,20.2],
 ['zhou',19.12,21.24,23.6],['ringWest',21.4,24.62,31.85],['ringSouth',22.1,25.56,31.75],
 ['ringEast',22.96,25.55,30],['guoWest',23.92,28.95,34.8],['regroup',30.5,33.01,36.2],
 ['stopLine',32,34.85,37.5],['stopEast',32.7,34.8,37.5],['pursuit',34.7,37.24,39.35],
 ['aid',38.32,40.44,41.44],['eastOfGui',40.1,41.38,42.83],['followYun',40.78,42.8,43.2]
]
let finalShow=null
function setupFinal(){
 const act=(name,fn)=>$(name).onclick=e=>{if(e.detail)e.currentTarget.blur();fn()}
 act('exitFinal',endFinal);act('toggleFinal',pauseFinal);act('finishFinal',()=>seekFinal(finalLength,true))
}
function startFinal(){
 if(!ready||reading||stopped||film||finalShow)return
 if($('menu').open)dismissMenu()
 finalShow={t:0,hold:false,beat:-1,stamp:-1,saved:{cam,clock,W,H,origin,goal},focus:document.activeElement}
 if(document.activeElement instanceof HTMLElement)document.activeElement.blur()
 body.classList.add('closing')
 $('finale').hidden=false
 labels.style.opacity='1'
 last=0;dirty=true;finalStatus()
}
function endFinal(){
 if(!finalShow)return
 const {saved,focus}=finalShow
 const ratio=Math.max(1,1.52*H/W)/Math.max(1,1.52*saved.H/saved.W)
 ;({cam,clock,origin,goal}=saved)
 for(const pose of new Set([cam,origin,goal]))pose[2]*=ratio
 finalShow=null
 camera.clearViewOffset()
 body.classList.remove('closing')
 $('finale').hidden=true
 last=0;dirty=true
 if(focus&&focus!==body&&focus.offsetWidth&&focus.matches('button'))focus.focus({preventScroll:true})
}
function seekFinal(t,hold=false){
 finalShow.t=clamp(t,0,finalLength)
 finalShow.hold=hold||t>=finalLength
 last=0;dirty=true;finalStatus()
}
function pauseFinal(){
 if(finalShow.t===finalLength)seekFinal(0)
 else seekFinal(finalShow.t,!finalShow.hold)
}
function finalStatus(){
 const {hold,t}=finalShow,done=t===finalLength
 $('finale').classList.toggle('ended',done)
 $('finishFinal').hidden=done
 $('toggleFinal').innerHTML=icon(done?'replay':hold?'play':'pause')+(done?'重播总结':hold?'继续':'暂停')
 $('toggleFinal').title=done?'从头重播 B':'暂停或继续 空格'
 $('exitFinal').lastChild.nodeValue=mode?'返回原处':'返回课堂'
}
function finalKey(k,e){
 switch(k){
 case 'escape':endFinal();break
 case ' ':pauseFinal();break
 case 'b':case 'home':seekFinal(0);break
 case 'end':case 'arrowright':seekFinal(finalLength,true);break
 case 'arrowleft':{
  const beat=finalBeats.findLastIndex(b=>b[0]<=finalShow.t)
  // When paused, show the completed previous move, clear of the text fade.
  const t=!beat?0:finalShow.hold?finalBeats[beat][0]-.5:finalBeats[beat-1][0]
  seekFinal(t,finalShow.hold);break
 }
 case 'f':$('full').click();break
 case 'g':toggleEco();break
 default:return
 }
 e.preventDefault()
}
function drawFinal(now){
 const clip=finalShow
 if(!dirty&&(clip.hold||now-last<15))return
 if(last&&!clip.hold&&!document.hidden){
  clip.t=Math.min(finalLength,clip.t+Math.min(1,(now-last)/1000))
  if(clip.t===finalLength){clip.hold=true;finalStatus()}
 }
 last=now
 renderFinal(clip.t)
 dirty=false
}
function finalTextAt(t){
 const idx=finalBeats.findLastIndex(b=>b[0]<=t)
 const [start,date,title,caption]=finalBeats[idx]
 if(finalShow.beat!==idx){
  finalShow.beat=idx
  $('finalKicker').textContent='1935　 四渡赤水'
  $('finalDate').textContent=date
  $('finalTitle').textContent=title
  $('finalCaption').textContent=caption
  $('finale').dataset.beat=idx
  $('finalCaption').hidden=!caption
  $('crossingList').hidden=!!caption
 }
 if(!caption){
  Array.from($('crossingList').children).forEach((li,i)=>{
   li.style.opacity=motion.matches?1:smooth(prog((t-start-.32-i*.44)/.45))
  })
 }
 const end=finalBeats[idx+1]?.[0]??Infinity
 const ink=motion.matches?1:smooth(prog(Math.min(idx?t-start+.04:1,end-t)/.36))
 $('finalText').style.opacity=ink
 $('finalText').style.transform='translateY('+(motion.matches?0:9*(1-smooth(prog((t-start)/.5))))+'px)'
 $('finalProgress').firstChild.style.transform='scaleX('+t/finalLength+')'
 const n=Math.floor(t)
 if(finalShow.stamp!==n){
  finalShow.stamp=n
  $('finalClock').textContent='0:'+String(n).padStart(2,'0')+' / 0:'+finalLength
  $('finalProgress').setAttribute('aria-valuenow',Math.round(t/finalLength*100))
 }
}
// Camera keys: seconds, longitude, latitude, visible width/height in km, elevation angle.
// North stays up. Off-axis projection reserves the left (or upper) strip for the narration.
const finalViews=[
 [0,106.19,28.21,197,168,55],[4.2,106.14,28.16,168,144,64],
 [9.6,105.93,28.10,236,132,69],[11.6,105.93,28.10,236,132,69],
 [16.4,106.36,28.05,165,114,66],[20,106.43,27.94,152,97,59],
 [24,106.12,27.95,175,114,61],[26.4,106.12,27.95,175,114,61],
 [30.6,106.128,28.074,107,80,66],[32.25,106.128,28.074,107,80,66],
 [36.8,106.484,27.702,156,147,69],[38.05,106.48,27.59,162,150,69],
 [41.6,105.738,27.027,303,219,75],[42.95,105.738,27.027,303,219,75],
 [45.55,105.958,27.895,239,170,70],[48,105.958,27.895,239,170,70]
]
function finalPose(t){
 const i=Math.max(1,finalViews.findIndex(p=>p[0]>=t))
 const a=finalViews[i-1],b=finalViews[i],v=smooth(prog((t-a[0])/(b[0]-a[0])))
 return a.map((x,k)=>x+(b[k]-x)*v)
}
function finalViewport(t){
 const portrait=matchMedia('(max-aspect-ratio:6/5), (max-width:610px) and (min-height:510px)').matches
 const [,lon,lat,w,h,el]=motion.matches
  ?[0,105.82,27.615,288,309,78]
  :finalPose(t)
 const left=W*(portrait?.055:.347),right=W*(portrait?.945:.948)
 const top=H*(portrait?.293:.082),bottom=H*(portrait?.795:.805)
 const x=(left+right)/2,y=(top+bottom)/2
 const u=Math.max(w/(right-left),h/(bottom-top))
 const d=u*H/(2*Math.tan(19*Math.PI/180))
 cam=[(lon-106)*98.3,(28-lat)*111.2,d,0,el]
 camera.setViewOffset(W,H,W*.5-x,H*.5-y,W,H)
 cameraPosition()
 const size=clamp(Math.min(W/(portrait?27:72),H/38),portrait?13:12,36)
 const bounds={left:W*(portrait?.018:.318),right:W*.988,top:H*(portrait?.252:.018),bottom:H*(portrait?.82:.849)}
 return {size,portrait,bounds}
}
function finalAlpha(t,a,b,fade=.55){
 return smooth(prog((t-a)/fade))*smooth(prog((b-t)/fade))
}
function finalLine(id,amount,kind,opacity,unit,movingTip){
 if(amount<=0||opacity<=0)return
 const pts=lines[id],blue=kind==='blue'||kind==='bar',gold=kind==='gold',cover=kind==='guard'
 const color=blue?'#71b3ff':gold?'#ffda7b':cover?'#f3967d':'#ff5d3e'
 const rim=blue?'#204877':gold?'#58432b':'#712416'
 const s=unit
 ctx.save();ctx.globalAlpha=opacity
 const dash=gold?[9*s,6*s]:kind==='bar'?[5*s,5*s]:[]
 line(pts,amount)
 if(blue)paint('#388df543',20*s)
 if(movingTip&&!blue)paint('#ff5d3e32',13*s)
 paint(rim,(blue?8:gold?5:6.6)*s,dash)
 paint(blue?'#87c3ff':gold?color:'#ffb584',(blue?5:gold?3.2:5)*s,dash)
 if(!gold)paint(blue?'#427dc7':color,(blue?2:3.65)*s,dash)
 if(kind!=='bar'&&!cover&&movingTip)arrow(pts,amount,(blue?14:gold?11:12)*s,color,blue?'#deedff':'#ffebc1')
 ctx.restore()
}
function finalDot(points,k,t,u){
 const f=prog(k)*(points.length-1),i=Math.floor(f)
 const [x,y]=points[i].map((v,j)=>v+(points[Math.ceil(f)][j]-v)*(f-i))
 ctx.save();ctx.translate(x,y)
 const r=27*u,g=ctx.createRadialGradient(0,0,2,0,0,r)
 g.addColorStop(0,'#ffba5ecc');g.addColorStop(1,'#ff522300')
 ctx.fillStyle=g;ctx.fillRect(-r,-r,2*r,2*r)
 const beat=(t%1.54)/1.54
 ctx.globalAlpha=(1-beat)*.96
 ctx.beginPath();ctx.arc(0,0,(8+10*beat)*u,0,Math.PI*2);paint('#ffdf9f',1.45*u)
 ctx.globalAlpha=1;ctx.beginPath();ctx.arc(0,0,6.15*u,0,2*Math.PI)
 ctx.fillStyle='#ef3923';ctx.fill();paint('#fff2b9',2*u)
 ctx.restore()
}
function finalRoads(t,u){
 for(const [name,start,end,until] of finalFronts){
  if(start>=t||t>until+.75)continue
  const amount=prog((t-start)/(end-start)),bar=sectors[name][2]
  finalLine('front_'+name,amount,bar?'bar':'blue',.91*finalAlpha(t,start,until+.75,.65),u,true)
 }
 const all=finalMoves.concat(finalBranches),settle=smooth(prog((t-43)/2.55))
 for(const [id,a,b,style='red'] of all){
  if(t<=a)continue
  const k=prog((t-a)/(b-a))
  let alpha=.99-.81*smooth(prog((t-b)/2.1))
  if(style==='gold'||style==='guard')alpha=finalAlpha(t,a,id==='feignSouth'?38.6:33.5,.75)
  else alpha=alpha*(1-settle)+settle*(['westward','southBank','otherBank'].includes(id)?0:.96)
  const tip=t<b||style==='gold'
  finalLine(id,k,style,alpha,u,tip)
 }
 // At the finish keep a few directional arrowheads, away from the shared ferries.
 if(settle){
  ctx.save();ctx.globalAlpha=settle
  for(const [id,k] of [['withdraw',.7],['returnEast',.44],['depart',.33],['capture',.38],['maotai',.79],['breakOut',.45],['wu',.74]]){
   arrow(lines[id],k,12.5*u,'#ff754c','#ffdfae')
  }
  ctx.restore()
 }
 const [name,a,b]=finalMoves.findLast(m=>t>=m[1])||finalMoves[0]
 if(t<43.05){
  ctx.save();ctx.globalAlpha=1-settle
  finalDot(lines[name],(t-a)/(b-a),t,u);ctx.restore()
 }
}

// Offsets are in label ems. Shared crossings use one leader pair, not separate
// imaginary landing sites for the two eastward moves.
function finalPlaces(t,view){
 const {size,portrait,bounds}=view
 const used=[],font=' system-ui,"PingFang SC","Microsoft YaHei",sans-serif'
 const pin=name=>project(pins[name])
 function tag(place,text,dx,dy,from,to,style='plain'){
  if(t<from||t>to)return
  const points=(Array.isArray(place)?place:[place]).map(pin)
  const x=points.reduce((v,p)=>v+p[0],0)/points.length
  const y=points.reduce((v,p)=>v+p[1],0)/points.length
  const edge=Math.min(x-bounds.left,bounds.right-x,y-bounds.top,bounds.bottom-y)
  if(edge<=0)return
  const opacity=finalAlpha(t,from,to,.5)*smooth(prog(edge/(size*.82)))
  const badge=style==='cross',river=style==='river',divert=style==='gold',enemy=style==='blue'
  const fs=size*(badge?1.03:river?.86:(divert||enemy)?.9:1)
  ctx.save()
  ctx.font=(badge?'710 ':'620 ')+fs+'px'+font
  const w=ctx.measureText(text).width+fs*(badge?1.05:.48),h=fs*(badge?1.63:1.33)
  const cx=x+dx*fs
  // Raise the shared badge clear of the northbound and eastbound tracks.
  const cy=points.length>1?Math.min(y+dy*fs,northEdge-1.42*fs):y+dy*fs
  const baseX=clamp(cx-w/2,bounds.left,bounds.right-w),baseY=clamp(cy-h/2,bounds.top,bounds.bottom-h)
  const b={x:baseX,y:baseY,w,h}
  if(used.some(r=>overlap(r,b,fs*.17))){ctx.restore();return}
  used.push(b)
  const mx=b.x+w/2,my=b.y+h/2
  ctx.globalAlpha=opacity
  if(!river&&!enemy){
   for(const [px,py] of points){
    const tx=clamp(px,b.x+2,b.x+w-2),ty=clamp(py,b.y+1,b.y+h-1)
    ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(tx,ty)
    paint('#071b21bd',Math.max(2,fs*.16));paint(badge||divert?'#ffda99':'#fffae7',Math.max(1,fs*.065))
    ctx.beginPath();ctx.arc(px,py,fs*(badge?.31:.2),0,2*Math.PI)
    ctx.fillStyle=badge?'#fff0a9':'#fffae8';ctx.fill();paint('#142421',fs*.108)
    if(badge){
     ctx.beginPath();ctx.arc(px,py,fs*.53,0,2*Math.PI);paint('#ffe1a1',fs*.065)
    }
   }
  }
  ctx.textAlign='center';ctx.textBaseline='middle'
  if(badge||divert||enemy){
   ctx.beginPath();ctx.roundRect(b.x,b.y,w,h,fs*.24)
   ctx.fillStyle=badge?'#571c15f2':enemy?'#102f4cde':'#302816e8';ctx.fill();paint(badge?'#ffbc80':enemy?'#8cbcf5':'#f6d173',Math.max(1,fs*.05))
  }else{
   ctx.lineWidth=fs*.24;ctx.strokeStyle='#081d21e8'
   ctx.strokeText(text,mx,my)
  }
  ctx.fillStyle=badge?'#ffe7b2':divert?'#ffda85':enemy?'#d7efff':river?'#a3edfa':'#fff9e4'
  ctx.fillText(text,mx,my)
  ctx.restore()
 }
 const both=['太平渡','二郎滩']
 const northEdge=Math.min(...['depart','tong','across','acrossB'].map(id=>lines[id].reduce((y,p)=>Math.min(y,p[1]),H)))
 tag('土城',t<4.5?'土城':'一渡 · 土城',-3.23,-2.78,-1,9.65,t<4.5?'plain':'cross')
 tag('土城','一渡 · 土城',-3.23,-2.78,43.5,51,'cross')
 tag(both,'二渡 · 东返',3.45,-2.57,13.58,18.7,'cross')
 tag('茅台','三渡 · 茅台',-3.33,2.05,22.35,32.64,'cross')
 tag(both,'四渡 · 东返',3.45,-2.57,29.13,33.8,'cross')
 tag(both,'二渡、四渡',3.35,-2.43,43.78,51,'cross')
 tag('茅台','三渡 · 茅台',-3.1,2.68,44.15,51,'cross')
 tag('遵义','遵义',1.65,1.05,-1,22.5)
 tag('遵义','遵义',1.65,.94,32.9,37.95)
 tag('遵义','遵义',1.65,.94,43.6,51)
 tag('扎西','扎西',.05,1.65,7.15,14.1)
 tag('扎西','扎西',0,1.65,43.71,51)
 tag('鲁班场','鲁班场',-2.45,1.36,19.46,23.1)
 tag('古蔺','佯进古蔺',-2.2,-1.2,25.62,32.82,'gold')
 if(!portrait&&!motion.matches)tag('东岸','主力东返',2.86,1.7,31.7,34.25)
 tag('叙永','叙永',.23,-1.64,5.83,10.9)
 tag('太平渡','太平渡',-2.28,.77,12.72,17.35)
 tag('二郎滩','二郎滩',2.23,1.14,13.69,17.52)
 tag('太平渡','太平渡',-2.29,-.35,28.03,33.18)
 tag('二郎滩','二郎滩',2.23,1.15,28.66,33.35)
 tag('娄山关','娄山关',2.32,.01,15.47,19.5)
 tag('枫香坝','佯攻枫香坝',-3.25,.77,34.52,37.59,'gold')
 tag('乌江','乌江',1.75,1.51,35.2,42.8)
 tag('乌江','乌江',2.08,-1.48,44,51)
 tag('贵阳','贵阳',-1.86,1.06,38.11,43.06)
 tag('西进',portrait?'往云南':'往云南 · 金沙江在图外',2.95,-1.89,41.08,43.16)
 if(!portrait&&!motion.matches){
  tag('front_toZaxi','川军南逼',.38,-4.68,7.16,11.5,'blue')
  tag('front_yunNorth','滇军北上',1.9,1.36,7.78,11.84,'blue')
  tag('front_guoWest','川军西追',3.79,.29,24.7,31.42,'blue')
  tag('front_aid','滇军东援',-4.4,-1.52,39.4,41.72,'blue')
 }
 tag('泸州','长 江',.08,-.36,-1,6.8,'river')
 tag('太平渡','赤 水 河',.48,3.81,-1,5.92,'river')
 tag('土城','赤 水 河',-1.35,-1.26,17.36,25.8,'river')
 tag('太平渡','赤 水 河',-3.99,.22,43.84,51,'river')
 return used
}
const finalLines=[...new Set([...finalMoves,...finalBranches].map(a=>a[0]).concat(finalFronts.map(a=>'front_'+a[0]),['river0','river1','river2']))]
function renderFinal(t){
 const v=finalViewport(t),u=v.size/19
 finalTextAt(t)
 for(const name of finalLines)lines[name]=paths[name].map(project)
 ctx.clearRect(0,0,W,H)
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round'
 for(let i=0;i<3;i++){
  const r=lines['river'+i]
  line(r);const a=u*(i?.76:1)
  paint('#103849ce',5.2*a);paint('#5bcadd',3.15*a);paint('#bffaff',1.08*a,[10,17],motion.matches?0:-Math.min(t,45.6)*9)
 }
 finalRoads(t,u)
 finalPlaces(t,v)
 ctx.restore()
}
