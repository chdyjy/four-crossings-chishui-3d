// 地图上的行动轴和色带只概括方向与作用，不代表实测路线或控制边界。
// 一条轴线 = [类型, 标注, 开始秒, 时长, 地理控制点, 标注锚点(缺省为终点), 区域半径km]
const battleCam=[106.068,28.014,107,0,62]
const village=[106.14747,28.02031],westEnd=[105.862,28.043]
const mobilize=['red','主力集结',0,2.5,['茅台',[106.26,27.916],[106.165,27.937],[106.093,27.991]],null,10]
const guo=['blue','川军郭勋祺部',1.8,2.3,[[106.416,27.839],'茅台',[106.3,27.919],[106.254,27.979],[106.229,28.008]],null,7]
const turnWest=['gold','红一军团一个团',0,2.5,[[106.06,27.99],[105.985,28.007],[105.911,28.0631],westEnd]]
const delayEast=['guard','红五军团 · 阻击',.6,1.6,[[106.17,28.063],[106.187,28.029],[106.175,27.991]],[106.187,28.029],4]
const taiping=[[105.969,28.012],[105.984,28.071],[106.012,28.121],'太平渡',[106.055,28.148],[106.061,28.154],[106.077,28.208]]
const jiuxi=[[106.056,28.013],[106.067,28.068],[106.055,28.118],'九溪口',[106.086,28.177],[106.124,28.193],[106.17,28.222]]
const erlang=[[106.097,27.999],[106.11,28.056],[106.148,28.102],'二郎滩',[106.22,28.204],[106.287,28.214]]
const faded=(a,label='')=>['old'+a[0],label,0,0,a[4],a[5]]
// 仅显示折向东的部署方向，止于西岸内陆，不推定红一军团的实际渡点。
const firstTurn=[[105.998,27.952],[106.032,27.956],[106.068,27.973]]
const core=[
 [8,'3 月 18 — 20 日','西进受阻，追兵逼近','主力在川南集结。川军在古蔺方向设防，郭勋祺部从茅台追来。',battleCam,['古蔺','茅台','大村'],[
 mobilize,['blue','川军 · 堵截',1,1.4,[[105.807,28.084]],null,8],guo]],
 [8,'3 月 20 日','一个团继续向西','红一军团一个团向古蔺佯进。军团主力奉命折向东，向淋滩转移。',battleCam,['古蔺','大村','茅台'],[
 turnWest,['red','红一军团主力',1.6,1.6,firstTurn,firstTurn[0],6],guo]],
 [8,'3 月 20 日 17 时 · 部署','在大村以东争取时间','红一军团主力奉令转向淋滩。红五军团阻击至 21 日晚，再向太平渡转移。',battleCam,['大村','古蔺'],[
 faded(turnWest,'红一军团一个团'),guo,delayEast,['red','红一军团主力 · 奉令向淋滩',0,2.1,[...firstTurn,[106.093,28.009],[106.098,28.05]],null,0,firstTurn]]],
 [9,'3 月 21 — 22 日 · 行动','折而东向，分渡赤水','军委纵队经九溪口东渡。图示为 20 日电令中的部分分渡部队。',battleCam,['太平渡','九溪口','二郎滩'],[
 faded(turnWest,'佯进方向'),faded(guo,'川军追击方向'),faded(delayEast,'红五军团掩护'),
 ['red','红三军团 · 太平渡',0,2.7,taiping],['red','军委纵队 · 九溪口',.9,2.8,jiuxi],['red','红九军团 · 二郎滩',1.8,2.8,erlang]]],
 [9,'3 月 22 日','留桥接应，随后南移','按电令，太平渡留桥给红五军团。22 日红军渡毕，主力转向南方。',[106.285,28.016,166,0,58],['太平渡','二郎滩','茅台'],[
 ['blue','川军 · 西岸追击方向',0,1.25,[[106.325,27.9],[106.27,27.94],[106.229,28.008]],[106.172,27.963],10],
 ['cover','红五军团 · 后续',.65,2.25,[[106.187,28.029],[106.127,28.048],[106.061,28.078],[106.012,28.121],...taiping.slice(3)]],
 ['red','东岸主力南移',2.35,2.1,['东岸',[106.456,28.155],[106.527,28.023],[106.593,27.879]],null,7]]]
]
// 元厚取原地名附近河网采样点，保持原版地点数据不变。
const yuanhou=[105.95917,28.34333]
const firstCam=[105.995,28.289,71,0,60]
const attack=['blue','川军郭勋祺部',.15,2.5,[[106.213,28.375],[106.116,28.343],[106.05,28.315]],null,5]
const enemyNorth=['blue','川军 · 进逼',0,2.3,[[105.49,28.267],'叙永',[105.304,28.082],[105.158,27.999]],null,12]
const enemySouth=['blue','滇军 · 北上',.85,2.1,[[104.85,27.536],[104.939,27.627],[104.976,27.728]],null,11]
const previous=[
 [2,'1 月 27 — 28 日','土城受阻，增援逼近','红一军团牵制赤水方向的川军。红三、红五军团在土城以东迎击追兵。',firstCam,['土城','猿猴'],[
 attack,['red','红三、红五军团',1.4,1.8,[[106.003,28.277],[106.019,28.294],[106.033,28.304]],null,4],
 ['blue','川军增援',2.3,1.9,[[106.196,28.263],[106.119,28.265],[106.068,28.283]],null,4]]],
 [2,'1 月 29 日 · 部署','一渡，分路西撤','右纵队由元厚西渡，左纵队由土城上游西渡。军委部分梯队实际渡点有变。',firstCam,['土城','猿猴'],[
 faded(attack,'川军追击方向'),['red','红一、红九军团',0,2.8,[[106.04,28.37],[105.99,28.358],yuanhou,[105.897,28.328],[105.83,28.301]]],
 ['red','红五军团等',1.4,2.9,[[106.05,28.299],[106.015,28.287],'土城',[105.937,28.252],[105.877,28.206]]]]],
 [3,'2 月 11 — 18 日','扎西集结，转兵东进','川军从北、滇军从南逼近。趁敌军向西集中，红军转向赤水河。',[105.258,27.89,177,0,59],['叙永','扎西','古蔺'],[
 enemyNorth,enemySouth,['red','主力东进',2.15,2.55,tracks.east.slice(0,5),null,9]]],
 [4,'2 月 18 — 21 日','二渡，重返黔北','军委纵队经九溪口。红军从太平渡、二郎滩等处分渡，向桐梓方向急进。',[106.023,28.147,117,0,59],['古蔺','太平渡','九溪口','二郎滩'],[
 ['blue','川军 · 追击',1.7,2.4,[[105.56,28.024],[105.634,28.05],[105.719,28.071]],null,8],
 ['red','主力 · 太平渡',.05,2.7,tracks.east.slice(4,-1)],
 ['red','军委纵队 · 九溪口',.9,2.7,jiuxi],['red','红三军团 · 二郎滩',1.8,2.8,erlang]]],
 [5,'2 月 27 — 28 日','再取遵义，击退援军','红一、红三军团从娄山关南下，再取遵义，迎击北援的中央军。',[106.748,27.813,159,0,59],['桐梓','娄山关','遵义'],[
 ['blue','黔军 · 守关',0,1,['娄山关'],null,7],['oldred','红三军团',0,0,['桐梓',[106.845,28.071],'娄山关'],[106.838,28.083]],
 ['red','红一、红三军团',.5,2.3,['娄山关',[106.887,27.865],'遵义'],[106.89,27.812]],
 ['blue','中央军吴奇伟部',1.65,2.3,[[106.795,27.508],[106.837,27.575],[106.907,27.638]],null,6]]],
 [7,'3 月 16 日 · 部署','三渡，茅台西渡','鲁班场进攻受阻。干部团先掩护渡河，红五军团随后接替。',[106.313,27.84,92,0,55],['茅台','鲁班场'],[
 ['blue','中央军周浑元部',0,.9,['鲁班场'],null,6],
 ['red','红一军团',.05,3.15,['鲁班场',[106.415,27.776],[106.418,27.843],'茅台',[106.29,27.91],[106.194,27.967]]],
 ['red','军委纵队',1.25,2.45,['茅台',[106.261,27.862],[106.176,27.857]]],
 ['red','红三军团',1.95,2.65,['茅台',[106.287,27.84],[106.18,27.777]]],
 ['guard','红五军团接替掩护',1.8,1.8,[[106.423,27.821],[106.398,27.81],[106.378,27.796]],null,4]]]
]
const operations=[...previous,...core]
const groups=[['一渡 · 西撤',0],['二渡 · 东进',2],['三渡 · 西进',5],['四渡 · 东返',6]]
let phase=-1,returnTo,fieldFlags={}
const palette={red:['#ed4125','#ffb596','#641e14'],blue:['#3976c2','#b4deff','#102e53'],gold:['#ecad31','#ffe39a','#584116'],guard:['#cb3626','#ffd6b0','#63201e'],cover:['#df422c','#ffdeae','#591e13']}
function prepareField(){
 pins.大村=world(village);pins.猿猴=world(yuanhou)
 operations.forEach(([base,date,title,caption,cam,sites,axes],i)=>{
  const live=axes.map(([kind,label,start,time,ll,anchor,,prefix],j)=>{
   const id='op'+i+'_'+j
   paths[id]=pathPositions(ll)
   pins[id]=world(anchor||ll.at(-1))
   const initial=prefix?(pathPositions(prefix).length-1)/(paths[id].length-1):0
   fieldFlags[id]={label,start,time,initial,anchor,kind:kind.replace(/^old/,''),old:kind.startsWith('old')}
   return id
  })
  operations[i]={base,date,title,caption,cam,sites,axes,live,history:[['depart'],['depart'],['toWest'],['returnEast'],['tong'],['luban'],['maotai'],[],[],[],['across','acrossB']][i],enemy:[]}
 })
}
function toggleField(){
 if(!ready||reading||film||mode==='model')return
 const nav=$('chapters')
 if(phase>=0){
  phase=-1;linking=false
  mode=returnTo.mode;body.dataset.mode=mode
  nav.replaceChildren(...returnTo.buttons);nav.style.gridTemplateColumns=returnTo.style
  nav.setAttribute('aria-label',returnTo.name)
  $('deploy').textContent='军团部署';$('deploy').title='部署与动向 D'
  enter(returnTo.index,true,returnTo.leg)
  ;({cam,origin,goal,tween,elapsed,lead,clock,speed,paused}=returnTo)
  const factor=Math.max(1,1.52*H/W)/Math.max(1,1.52*returnTo.H/returnTo.W)
  for(const c of [cam,origin,goal])c[2]*=factor
  if(clean!==returnTo.clean)$('resume').click()
  returnTo=null;dirty=true;last=0;status()
  return
 }
 returnTo={index,leg,mode,cam:cam.slice(),origin:origin.slice(),goal:goal.slice(),tween,elapsed,lead,clock,speed,paused,clean,W,H,buttons:Array.from(nav.children),style:nav.style.gridTemplateColumns,name:nav.getAttribute('aria-label')}
 if(clean)$('resume').click()
 mode='field';body.dataset.mode=mode
 $('deploy').textContent='退出部署';$('deploy').title='返回原镜头 D / Esc'
 nav.setAttribute('aria-label','部署与动向')
 nav.style.gridTemplateColumns='repeat('+groups.length+',1fr)'
 nav.replaceChildren(...groups.map(([label,n])=>{
  const b=document.createElement('button');b.textContent=label;b.onclick=e=>{if(e.detail)b.blur();fieldStep(n)}
  return b
 }))
 if(index===0)bridge(0)
 else if(leg===13)fieldStep(6)
 else if(fieldOrder.includes('j'+leg))bridge(fieldOrder.indexOf('j'+leg))
 else fieldStep([0,0,0,1,2,2,3,4,4,4,5,5,5,6,7,8,9,10,10,10,10][leg])
}
function fieldStep(n,still=false){
 if(n<0||n>=operations.length){toggleField();return}
 const same=!linking&&operations[n].cam===operations[phase]?.cam
 linking=false
 phase=n
 enter(operations[n].base,!same,fieldFocus[n])
 if(still){if(tween<1)fly(true);elapsed=duration();status()}
}
function synchronized(){return phase>=operations.length-5&&phase<operations.length-1}
function fieldUI(){
 const s=currentScene(),i=groups.findLastIndex(g=>phase>=g[1])
 Array.from($('chapters').children).forEach((b,j)=>b.setAttribute('aria-current',j===i))
 $('date').textContent=(linking&&leg===21?'态势回看 · ':!linking&&phase===6?'局部回看 · ':'')+s.date
 $('count').textContent=String(fieldPos()+1).padStart(2,'0')+' / '+fieldOrder.length
 $('prev').disabled=false
 $('next').firstChild.nodeValue=fieldPos()===fieldOrder.length-1?(returnTo.mode==='review'?'返回复盘 ':'返回课堂 '):'下一幕 '
 if(linking)return
 $('legend').innerHTML='<span><i></i>红军</span>'+(s.axes.some(a=>a[0].endsWith('blue'))?'<span><i class="blue"></i>敌军</span>':'')+(s.axes.some(a=>a[0].endsWith('gold'))?'<span><i class="gold"></i>佯进</span>':'')+'<span>'+(phase===9?'分渡示意 · 据3月20日电令':'部署与动向示意')+'</span>'
}
function fieldTime(id){
 if(fieldFlags[id].front)return frontTime(id)
 const {start,time,initial}=fieldFlags[id]
 return time?initial+(1-initial)*prog((elapsed-lead-start)/time):1
}
function drawField(s){
 // Directional pressure washes with soft open edges, never closed fronts.
 for(const [j,id] of s.live.entries()){
  const k=fieldTime(id),r=s.axes[j][6]
  if(!r||!k)continue
  const [x,y]=projected[id],col=palette[fieldFlags[id].kind][0]
  const radius=Math.abs(project(pins[id].clone().add(v3(r,0,0)))[0]-x)
  const rz=Math.abs(project(pins[id].clone().add(v3(0,0,r)))[0]-x)
  const size=clamp(Math.hypot(radius,rz),10,W*.32)
  ctx.save();ctx.translate(x,y);ctx.scale(size,size*.72);ctx.globalAlpha=Math.min(1,k*1.7)
  const g=ctx.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,col+'a0');g.addColorStop(.55,col+'52');g.addColorStop(1,col+'00')
  ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()
 }
 for(const id of s.live){
  const t=fieldTime(id)
  if(!t)continue
  const {kind,old}=fieldFlags[id],pts=lines[id],u=scalePx,[fill,edge,base]=palette[kind]
  if(pts.length<2)continue
  const dash=kind==='gold'?[10*u,7*u]:[]
  ctx.save();ctx.globalAlpha=old?.54:1
  line(pts,t);paint('#08131ec4',12*u,dash);paint(edge,9*u,dash);paint(base,7*u,dash);paint(fill,5*u,dash)
  if(kind==='guard'){

   const step=Math.max(1,Math.floor(pts.length/5))
   for(let i=step;i<pts.length*t;i+=step){
    const [x,y]=pts[i],[a,b]=pts[i-1]
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(y-b,x-a))
    ctx.beginPath();ctx.moveTo(-5*u,8*u);ctx.lineTo(0,-2*u);ctx.lineTo(5*u,8*u);paint(base,5*u);paint(edge,2.6*u);ctx.restore()
   }
  }else if(t>.06){
   const j=Math.floor(t*(pts.length-1)),[x,y]=pts[j]
   arrow(pts,t,20*u,fill,edge)
   if(j>0){
    let a=j-1
    while(a>0&&Math.hypot(x-pts[a][0],y-pts[a][1])<26*u)a--
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(y-pts[a][1],x-pts[a][0]))
    ctx.beginPath();ctx.moveTo(7*u,0);ctx.lineTo(-18*u,-10*u);ctx.lineTo(-13*u,0);ctx.fillStyle='#fff2c555';ctx.fill()
    ctx.restore()
   }
   if(!old&&t<1){
    ctx.beginPath();ctx.arc(x,y,13*u,0,Math.PI*2);paint(edge,1.3*u)
    const m=pts[Math.floor(j*.84)]
    ctx.save();ctx.translate(m[0],m[1]-3*u);ctx.scale(u,u)
    ctx.beginPath()
    if(kind==='blue'){ctx.moveTo(-7,-10);ctx.lineTo(0,-17);ctx.lineTo(7,-10);ctx.lineTo(0,-3)}
    else if(kind==='cover'){ctx.moveTo(-7,-16);ctx.lineTo(7,-16);ctx.lineTo(6,-7);ctx.lineTo(0,-2);ctx.lineTo(-6,-7)}
    else{ctx.moveTo(0,2);ctx.lineTo(0,-19);ctx.lineTo(15,-14);ctx.lineTo(0,-8)}
    ctx.closePath();ctx.fillStyle=fill;ctx.fill();paint(edge,1.5);ctx.restore()
   }
  }
  ctx.restore()
 }
}
function drawFlag(p){
 const {box:b,font,name,site}=p,k=fieldTime(site)
 if(!b||!k)return
 const {kind}=fieldFlags[site],[fill,edge,base]=palette[kind]
 const pts=lines[site]
 // Track the drawn front, including explicitly anchored labels; avoid leaders across untraversed ground.
 const [x,y]=site.endsWith('Camp')||k===1&&fieldFlags[site].anchor?[p.x,p.y]:pts[Math.floor(k*(pts.length-1))]
 const reveal=fieldFlags[site].front?prog((k-.52)*4):pts.length>1&&!fieldFlags[site].old&&!fieldFlags[site].initial?prog((k-.35)*4):prog(k*4)
 if(!reveal)return
 ctx.save();ctx.globalAlpha=reveal
 const tx=clamp(x,b.x+4,b.x+b.w-4),ty=clamp(y,b.y+4,b.y+b.h-4)
 ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(tx,ty);paint('#091112',3);paint(edge,1.4)
 ctx.beginPath();ctx.roundRect(b.x,b.y,b.w,b.h,4);ctx.fillStyle=base+'f5';ctx.fill();paint(edge,1.1)
 const h=b.h*.23,m=b.x+h*1.55,n=b.y+b.h/2
 ctx.beginPath()
 if(kind==='blue'){ctx.moveTo(m-h,n);ctx.lineTo(m,n-h);ctx.lineTo(m+h,n);ctx.lineTo(m,n+h)}
 else if(kind==='guard'||kind==='cover'){ctx.moveTo(m-h,n-h);ctx.lineTo(m+h,n-h);ctx.lineTo(m+h*.85,n+.28*h);ctx.lineTo(m,n+h);ctx.lineTo(m-h*.85,n+.28*h)}
 else{ctx.moveTo(m-h,n+h);ctx.lineTo(m-h,n-h);ctx.lineTo(m+h,n-h*.3);ctx.lineTo(m-h,n+h*.24)}
 ctx.closePath();ctx.fillStyle=fill;ctx.fill();paint(edge,1.25)
 ctx.textAlign='left';ctx.textBaseline='middle';ctx.font=font;ctx.fillStyle='#fff9e9'
 ctx.fillText(name,m+h*1.65,n);ctx.restore()
}
