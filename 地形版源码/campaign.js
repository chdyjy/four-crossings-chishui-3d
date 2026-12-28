// 连续讲解由代表路线连接。节点为区域参照，不把部队画成逐日定位。
Object.assign(P,{青杠坡:[106.019,28.302],鸭溪:[106.66528,27.58111],白腊坎:[106.603,27.5805],枫香坝:[106.52917,27.61333],苟坝:[106.49,27.62],忠庄铺:[106.8825,27.64944],大村:village,丹桂:[106.23552,27.9382],猿猴:yuanhou,贵阳以东:[106.94,26.588],毕节:[105.286,27.302]})
const fork=[105.94,28.06],meeting=[106.37,28.31],passage=[106.633,27.577],assembly=[106.091,27.992]
const roads={
 depart:['遵义','娄山关','桐梓',[106.608,28.258],[106.3,28.325],[106.105,28.32],'土城'],
 // The battle is local. Keep the column at 土城 while the engagement is shown to the northeast.
 withdraw:['土城',[105.937,28.252],[105.877,28.206],...tracks.first.slice(3)],otherBank:[[106.04,28.37],[105.99,28.358],'猿猴',[105.897,28.328],[105.83,28.301]],
 toWest:[tracks.reorganize[0],'叙永',...tracks.reorganize.slice(1)],returnEast:tracks.east.slice(0,5),
 cross2:tracks.east.slice(4),cross2b:tracks.east2,
 tong:[meeting,[106.615,28.27],'桐梓'],pass:['桐梓','娄山关'],
 capture:['娄山关',[106.887,27.865],'遵义'],counter:['遵义','忠庄铺'],
 moveWest:['遵义',[106.77,27.65],'鸭溪','白腊坎','枫香坝','苟坝'],
 luban:['苟坝',[106.423,27.68],'鲁班场'],
 maotai:['鲁班场',[106.415,27.776],[106.418,27.843],'茅台','丹桂',assembly],
 screen:[assembly,[105.984,28.007],[105.911,28.0631],westEnd],
 blockEast:delayEast[4],
 shift:[assembly,[106.059,28.009],[106.026,28.044]],
 across:[[106.026,28.044],[106.012,28.121],...taiping.slice(3),[106.212,28.237],'东岸'],
 acrossB:[[106.026,28.044],[106.108,28.063],...erlang.slice(2,-1),'东岸'],
 breakOut:['东岸',[106.51,28.124],[106.626,27.96],[106.697,27.756],[106.684,27.648],passage],
 feignSouth:[[106.697,27.756],[106.58,27.724],[106.534,27.643]],
 wu:[passage,[106.591,27.41],[106.522,27.327],'乌江'],
 southBank:['乌江',[106.606,27.138],[106.775,26.976],'贵阳以东'],
 westward:['贵阳以东',[106.806,26.433],[106.545,26.313],[105.984,26.27],[105.55,26.32],[104.98,26.398],'西进']
}
// 防堵带 / 行动箭头均按战区概括。代号只给绘图使用。
const sectors={
 river:['川军 · 沿江防堵',[[104.86,28.775],[105.154,28.73],[105.426,28.89],[105.656,28.837],[105.949,28.906],[106.122,28.952]],1],
 north:['川军 · 截击',[[105.735,28.624],[105.867,28.499],[105.949,28.381]]],
 tail:['川军郭勋祺部',[[106.27,28.355],[106.144,28.333],[106.055,28.313],[106.029,28.304]]],
 central:['中央军 · 北追',[[106.61,27.287],[106.555,27.453],[106.485,27.673],[106.463,27.829]]],
 qian:['黔军 · 遵义',[[107.30,27.414],[107.224,27.577],[107.104,27.655],[106.959,27.677]]],
 yunnan:['滇军 · 毕节方向',[[104.79,27.438],[105.02,27.508],[105.205,27.47],[105.42,27.43]],1],
 chaseWest:['中央军、黔军西追',[[106.445,27.797],[106.218,27.916],[105.94,28.024],[105.69,28.08]]],
 toZaxi:['川军 · 南逼',[[105.592,28.523],[105.451,28.226],[105.296,28.099],[105.098,27.975]]],
 yunNorth:['滇军 · 北逼',[[105.356,27.379],[105.156,27.472],[104.976,27.585],[104.963,27.723]]],
 delayed:['川军 · 转向东追',[[105.034,27.998],[105.24,28.047],[105.422,28.074],[105.703,28.116]]],
 shore:['东岸守军',[[106.204,28.174],[106.248,28.153],[106.27,28.122]],1],
 passGuard:['黔军 · 守关',[[106.763,28.006],[106.842,28.029],[106.934,28.016]],1],
 wuAid:['中央军吴奇伟部',[[106.728,27.408],[106.78,27.531],[106.854,27.633]]],
 advance:['川军 · 桐梓方向',[[106.824,28.142],[106.978,28.032],[107.064,27.875],[107.044,27.734]]],
 zhou:['中央军周浑元部',[[106.257,27.585],[106.311,27.64],[106.32,27.696]]],
 qianGuard:['黔军 · 打鼓新场',[[106.101,27.442],[106.196,27.469],[106.296,27.473]],1],
 ringWest:['川军 · 西侧设防',[[105.345,28.2],[105.52,28.186],[105.68,28.164],[105.796,28.095]],1],
 ringSouth:['滇军 · 毕节向赤水镇',[[105.286,27.302],[105.389,27.439],[105.472,27.623],[105.578,27.727]]],
 ringEast:['周、吴、侯部 · 沿河堵截',[[106.474,28.04],[106.464,27.857],[106.325,27.735],[106.168,27.677],[105.944,27.652]],1],
 relief:['黔军 · 奉命接防',[[106.95,27.619],[106.718,27.595],[106.562,27.642],[106.4,27.738]]],
 regroup:['周、吴部 · 奉命集结',[[106.851,27.578],[106.69,27.667],[106.579,27.768],[106.441,27.829]]],
 hold:['遵义 · 奉命固守',[[106.814,27.707],[106.922,27.645],[107.038,27.696]],1],
 westTrace:['郭部 · 西岸追击方向',guo[4]],
 blockade:['川军 · 叙永、古蔺',[[105.344,28.206],[105.44,28.177],[105.639,28.148],[105.791,28.077]],1],
 guoWest:['川军郭勋祺部',guo[4]],
 yunBlock:['滇军 · 毕节方向',[[105.143,27.307],[105.368,27.404],[105.555,27.548],[105.636,27.732]]],
 stopLine:['中央军 · 遵仁封锁线',[[106.419,27.72],[106.514,27.652],[106.572,27.597]],1],
 stopEast:['遵义方向堵截',[[106.945,27.704],[106.813,27.685],[106.722,27.603]],1],
 pursuit:['中央军 · 西追',[[106.727,27.593],[106.524,27.555],[106.342,27.535]]],
 aid:['滇军 · 东援贵阳',[[105.257,26.784],[105.654,26.699],[106.147,26.632],[106.598,26.607]]],
 eastOfGui:['滇军 · 东调',[[106.65,26.612],[106.905,26.68],[107.163,26.617]]],
 followYun:['中央军 · 西追',[[106.88,26.77],[106.479,26.714],[106.122,26.58],[105.674,26.515]]]
}
const fronts=[
 ['river','central','qian','yunnan','north'],['north','central','qian'],['tail','north'],['tail','north'],['toZaxi','yunNorth','chaseWest','river'],
 ['delayed','yunNorth','qian'],['delayed','shore'],['delayed','passGuard'],['passGuard','wuAid'],['passGuard','wuAid'],
 ['advance','zhou','qianGuard'],['zhou','qianGuard'],['zhou'],['ringWest','ringSouth','ringEast','relief','guoWest'],
 ['blockade','guoWest'],['blockade','guoWest'],['blockade','guoWest'],['stopLine','stopEast','guoWest'],['pursuit','stopLine'],
 ['aid','pursuit'],['eastOfGui','followYun'],['westTrace','regroup','hold']
]
const netCam=[106.07,27.84,202,0,59]
const wide=[105.77,27.926,278,0,46],bankCam=[106.07,27.94,139,0,58]
const passageCam=[106.745,27.796,133,0,61]
// 原数字章节和史料索引保持稳定。多段讲解共享原镜号。
const journey=[
 [0,'1935 年 1 月下旬','四渡赤水','红军从遵义北上，川军沿江设防，国民党军各路逼近。',wide,[],[],['遵义','土城','扎西','茅台','古蔺']],
 [1,'1 月 19 — 27 日','从遵义北上','红军向土城、赤水推进，准备从泸州上游渡过长江。',[106.31,27.995,199,0,60],['depart'],[],['遵义','桐梓','土城']],
 [1,'1 月 28 日','土城，青杠坡激战','红三、红五军团迎击川军。增援逼近，红军决定撤出战斗。',firstCam,[],['depart'],['土城','青杠坡','猿猴'],'tu'],
 [2,'1 月 29 日','一渡，分路西撤','从土城、元厚一带渡河。红线分别标出两路的西渡方向。',[105.861,28.229,121,0,60],['withdraw','otherBank'],['depart'],['土城','猿猴','古蔺','叙永']],
 [3,'1 月底 — 2 月 11 日','川滇夹击，扎西转向','2 月 2 日攻叙永未克。川滇两路夹击，红军向扎西集结，转向黔北。',wide,['toWest'],['withdraw','otherBank'],['扎西','叙永','古蔺','土城'],'xu'],
 [4,'2 月 11 — 18 日','回师川南，抢先东进','敌军向西集中。红军从扎西折回，向赤水河西岸推进。',wide,['returnEast'],['toWest'],['扎西','古蔺','太平渡','遵义']],
 [4,'2 月 18 — 21 日','二渡，抢渡二郎滩','红三军团先遣部队在二郎滩突击渡河。各路东渡，转向桐梓。',[106.112,28.136,106,0,60],['cross2b','cross2'],['returnEast'],['太平渡','二郎滩','古蔺'],'er'],
 [5,'2 月 21 — 24 日','东渡后，直插桐梓','红军向黔北急进，夺取桐梓。黔军向南面的娄山关布防。',[106.57,28.176,126,0,60],['tong'],['cross2','cross2b'],['二郎滩','桐梓','娄山关']],
 [5,'2 月 25 — 26 日','抢占娄山关','红三军团夺取关口制高点，打开南下遵义的通道。',[106.83,28.05,72,0,56],['pass'],['tong'],['桐梓','娄山关'],'lou'],
 [5,'2 月 27 — 28 日','再占遵义，迎击援军','红一、红三军团再取遵义，继而向忠庄铺方向迎击吴奇伟部。',passageCam,['capture','counter'],['pass'],['娄山关','遵义','忠庄铺'],'zun'],
 [6,'3 月 2 — 11 日','遵义西侧，转向苟坝','敌军谋划会攻遵义。红军向鸭溪、枫香一带机动，苟坝会议撤销进攻打鼓新场的决定。',[106.605,27.676,154,0,60],['moveWest'],['capture','counter'],['遵义','鸭溪','苟坝','打鼓新场']],
 [6,'3 月 15 日','鲁班场受阻','红军进攻周浑元部未克，撤出战斗，向茅台转移。',[106.477,27.696,103,0,60],['luban'],['moveWest'],['苟坝','鲁班场','茅台'],'lu'],
 [7,'3 月 16 — 17 日','三渡，茅台西渡','红军从鲁班场转至茅台，渡河进入川南，向丹桂、大村一带集结。',bankCam,['maotai'],['luban'],['鲁班场','茅台','丹桂','大村']],
 [8,'3 月 20 日 · 双方电令','西进受阻，各路逼近','川军堵西，滇军北上，郭部从茅台追来。各路尚在调动。',netCam,[],['maotai'],['古蔺','茅台','叙永']],
 [8,'3 月 20 日','一个团向古蔺佯进','红一军团一个团继续向西，吸引追兵。主力仍在川南。',bankCam,['screen'],['maotai'],['古蔺','大村','茅台','太平渡','二郎滩']],
 [8,'3 月 20 日 17 时 · 部署','大村以东，迟滞追兵','红五军团奉命阻击至次日晚，掩护主力转向渡口。',bankCam,['blockEast','shift'],['screen','maotai'],['大村','古蔺','太平渡','二郎滩']],
 [9,'3 月 21 — 22 日','四渡，折而东向','主力从太平渡、二郎滩等处分渡，军委纵队经九溪口。红五军团随后渡河。',bankCam,['across','acrossB'],['maotai','screen','shift'],['古蔺','太平渡','九溪口','二郎滩','大村','茅台']],
 [10,'3 月 22 — 28 日','南下，穿过遵仁封锁线','红九军团向枫香坝一带佯攻。主力改从鸭溪、白腊坎之间穿过。',[106.536,27.817,182,0,61],['breakOut','feignSouth'],['across','acrossB'],['太平渡','遵义','鸭溪','白腊坎','枫香坝']],
 [11,'3 月 30 — 31 日','南渡乌江','主力抢渡乌江。红九军团留在江北，继续牵制敌军。',[106.55,27.416,119,0,60],['wu'],['breakOut','feignSouth'],['鸭溪','白腊坎','乌江']],
 [11,'4 月初','逼近贵阳，滇军东援','红军向贵阳方向推进，滇军从云南向东回援，云南方向出现空隙。',[106.335,26.865,192,0,61],['southBank'],['wu'],['乌江','贵阳']],
 [12,'4 月 — 5 月初','西进云南，巧渡金沙江','主力从贵阳以东折向西南，进入云南。5 月初渡过金沙江，实际渡点在图外。',[105.745,26.565,252,0,58],['westward'],['southBank'],['贵阳','贵阳以东']],
 [9,'3 月 22 日 · 渡毕','主力已在东岸','郭部奉命续追，周、吴部向仁怀、茅台集结。主力准备南下。',netCam,[],['across','acrossB','shift','screen'],['古蔺','茅台','太平渡','二郎滩']]
].map(([base,date,title,caption,cam,live,history,sites,event],i)=>({base,date,title,caption,cam,live,history,sites,event,step:i,chapter:scenes[base].chapter,enemy:fronts[i].map(k=>'front_'+k)}))

// 同一组时间节点也驱动部署页的行军衔接和全局图。
let leg=0,linking=false
const lectureOrder=[...Array(17).keys(),21,17,18,19,20]
const defaults=[0,1,3,4,5,7,10,12,13,16,17,18,20]
const reviewSteps=[0,1,3,4,6,9,11,12,14,16,17,18,20]
const fieldFocus=[2,3,5,6,9,12,13,14,15,16,17]
const fieldOrder=['j1',0,1,'j4',2,3,'j7','j8',4,'j10','j11',5,'j13',6,7,8,9,10,'j21']
function fieldPos(){return fieldOrder.indexOf(linking?'j'+leg:phase)}
function bridge(n){
 const dest=fieldOrder[n]
 if(dest===undefined){toggleField();return}
 if(typeof dest==='number'){fieldStep(dest);return}
 linking=true
 phase=fieldOrder.slice(n+1).find(Number.isInteger)??10
 const id=Number(dest.slice(1))
 enter(journey[id].base,true,id)
}
function visibleScene(){return mode==='model'?example:phase>=0&&!linking?operations[phase]:journey[leg]}
function advanceRoute(dir){
 if(phase>=0){bridge(fieldPos()+dir);return true}
 if(mode)return false
 const n=lectureOrder[(lectureOrder.indexOf(leg)+dir+journey.length)%journey.length]
 enter(journey[n].base,false,n);return true
}
function storyKey(){
 if(mode==='model')return -1
 if(phase>=0&&!linking)return index
 return ({9:5,10:5,12:7,14:8,15:8})[leg]??-1
}
const atEvent=()=>mode==='model'?null:battles[phase>=0&&!linking?({0:'tu',3:'er',4:'zun'})[phase]:journey[leg].event]
// 路线绘制与分兵共用同一个采样步长。
function segmentCount(pts){
 const ll=pts.map(p=>typeof p==='string'?P[p]:p)
 return ll.slice(1).reduce((sum,p,i)=>sum+Math.ceil(Math.hypot(p[0]-ll[i][0],p[1]-ll[i][1])*240),0)
}
const splitAt=5.15*segmentCount(roads.breakOut.slice(0,4))/segmentCount(roads.breakOut)
const roadTiming={
 otherBank:[1,3.8],cross2:[1,4.1],counter:[3.45,1.65],capture:[0,3.45],acrossB:[1,4.35],
 breakOut:[0,5.15],feignSouth:[splitAt,5.46-splitAt],blockEast:[0,1.8],shift:[1.55,3.2]
}
function growth(id){
 const [delay,span]=roadTiming[id]||[0,4.9]
 return prog((elapsed-lead-delay)/span)
}
function frontTime(id){
 if(phase>=0&&!linking)return 1
 if(id.endsWith('Camp'))return 1
 const step=journey[leg],n=step.enemy.indexOf(id)
 if([14,15,16].includes(leg)||id==='front_westTrace')return 1
 return prog((elapsed-lead-n*.39)/2.8)
}
function prepareCampaign(){
 for(const [name,pts] of Object.entries(roads)){
  paths[name]=pathPositions(pts)
  miniRoads[name]=paths[name].map(p=>[106+p.x/98.3,28-p.z/111.2])
 }
 for(const [key,[title,ll,bar]] of Object.entries(sectors)){
  const id='front_'+key,points=paths[id]=pathPositions(ll)
  pins[id]=points[bar?Math.floor(points.length*.64):points.length-1]
  fieldFlags[id]={label:title,kind:'blue',front:true,old:true,anchor:true}
 }
 for(const [id,label,point] of [['westCamp','红军主力',assembly],['eastCamp','东岸主力','东岸']]){
  pins[id]=world(point);fieldFlags[id]={label,kind:'red',front:true,old:true,anchor:true}
 }
 // 地图预览只用内嵌晕渲图和河网，北朝上。
 const map=document.createElement('canvas');map.width=540;map.height=360
 const c=map.getContext('2d')
 c.drawImage(texture.image,90,510,2100,1590,0,0,540,360)
 c.fillStyle='#03171977';c.fillRect(0,0,540,360)
 for(const r of data.rivers){
  c.beginPath();for(const p of r)c.lineTo(...miniPoint(p));c.strokeStyle='#72dbf1';c.lineWidth=2;c.stroke()
 }
 overviewImage=map
}
const miniPoint=p=>{const [x,y]=typeof p==='string'?P[p]:p;return [(x-104.15)*540/3.5,(29.15-y)*360/2.65]}
let overviewImage
const miniRoads={}
function contextLeg(){return phase>=0&&!linking?fieldFocus[phase]:leg}
function drawLocator(){
 const el=$('locator')
 if(el.hidden||clean||film||reading)return
 const c=el.getContext('2d')
 c.textAlign='left';c.drawImage(overviewImage,0,0)
 const st=contextLeg()
 function trace(ll,k,color,w,dash=[],tip=false){
  if(!k)return
  const p=ll.map(miniPoint),r=k*(p.length-1),j=Math.floor(r)
  c.beginPath();for(let i=0;i<=j;i++)c.lineTo(...p[i])
  const [x,y]=p[j].map((v,i)=>j===p.length-1?v:v+(p[j+1][i]-v)*(r-j))
  c.lineTo(x,y);c.setLineDash(dash);c.strokeStyle=color;c.lineWidth=w;c.stroke();c.setLineDash([])
  if(tip){
   const [a,b]=p[Math.max(0,Math.ceil(r)-1)]
   c.save();c.translate(x,y);c.rotate(Math.atan2(y-b,x-a));c.beginPath();c.moveTo(9,0);c.lineTo(-14,11);c.lineTo(-14,-11);c.closePath();c.fillStyle=color;c.fill();c.restore()
  }
  return [x,y]
 }
 c.lineJoin='round';c.lineCap='round'
 for(const name of fronts[st]){
  const [,ll,bar]=sectors[name],t=frontTime('front_'+name)
  trace(ll,t,'#3381f581',25);trace(ll,t,'#97ceff',6,bar?[9,7]:[],!bar)
 }
 let point=miniPoint('遵义')
 for(const i of lectureOrder.slice(1,lectureOrder.indexOf(st)+1)){
  const s=journey[i]
  for(const id of s.live){
   const ghost=i!==st,mask=['screen','feignSouth'].includes(id)
   if(id==='blockEast'||(ghost&&mask))continue
   const k=ghost?1:phase>=0&&!linking?prog((elapsed-lead)/4.65):growth(id)
   const current=trace(miniRoads[id],k,ghost?'#ff8a6c99':mask?'#f5c359':'#ff5437',ghost?4:7,mask?[8,7]:[])
   if(current&&!mask&&!['otherBank','cross2','acrossB','counter'].includes(id))point=current
  }
 }
 c.strokeStyle='#fffbde';c.lineWidth=3;c.beginPath();c.arc(...point,11,0,Math.PI*2);c.fillStyle='#e64427';c.fill();c.stroke()
 c.fillStyle='#07171ecf';c.fillRect(0,0,540,55);c.fillStyle='#f9eac8';c.font='bold 34px system-ui';c.fillText('全局　北 ↑',18,40)
 c.textAlign='right';c.fillText(['北上','土城','西撤','扎西','东返','二渡','黔北','娄山关','遵义','苟坝','鲁班场','三渡','川南','佯进','掩护','四渡','南下','乌江','贵阳','西进'][Math.max(0,st-1)],520,40);c.textAlign='left'
}
function drawArcs(s){
 for(const id of s.enemy){
  const a=lines[id],k=frontTime(id),bar=sectors[id.slice(6)][2],u=scalePx
  if(!k)continue
  ctx.save();ctx.lineJoin='round';ctx.lineCap='round'
  line(a,k)
  if(s.cam===netCam){paint('#0365fa22',78*u);paint('#488aff35',56*u)}
  for(const [width,color] of [[42,'#1663cc27'],[31,'#2675de47'],[21,'#3181e955'],[12,'#153969b0'],[8,'#73b4fd']])paint(color,width*u)
  if(bar){
   paint('#153867',5*u,[8*u,5*u])
   for(let j=0;j<a.length*k;j+=Math.max(1,Math.floor(a.length/7))){
    const [x,y]=a[j];ctx.save();ctx.translate(x,y);ctx.rotate(Math.PI/4)
    ctx.fillStyle='#a8d4ff';ctx.strokeStyle='#143d73';ctx.lineWidth=2*u;ctx.fillRect(-4*u,-4*u,8*u,8*u);ctx.strokeRect(-4*u,-4*u,8*u,8*u);ctx.restore()
   }
  }else{
   paint('#224784',5*u);paint('#9bcfff',2*u,[9*u,8*u],-clock*10)
   arrow(a,k,22*u,'#548fd9','#d7edff')
  }
  ctx.restore()
 }
}
const milestones={
 1:['遵义北上','经桐梓','趋向土城'],4:['2 月 2 日 · 叙永','掩护西进','扎西集结'],
 5:['从扎西东返','穿行川南','接近西岸'],9:['由娄山关南下','再取遵义','28 日 · 迎击援军'],
 10:['遵义以西','向鸭溪机动','3 月 10 日 · 苟坝'],12:['鲁班场撤出','茅台西渡','向川南集结'],
 13:['西侧防堵','沿河接防','郭部追来'],15:['五军团阻击','主力转向','接近渡口'],
 16:['向渡口集结','分路东渡','主力在东岸'],17:['由东岸南下','靠近封锁线','通过鸭溪以西'],
 19:['过乌江','逼近贵阳','滇军东援'],20:['贵阳以东','折向西南','向云南进军']
}
function drawMarch(s){
 const cue=milestones[s.step]
 if(cue&&!atEnd()&&W>=1200&&!paused&&elapsed<duration()){
  const str=cue[Math.min(2,Math.floor(prog((elapsed-lead)/5.15)*3))]
  if($('state').textContent!==str)$('state').textContent=str
 }
 drawArcs(s)
 for(const id of s.history)drawTrack(id,1,true)
 for(const id of s.live){
  const k=growth(id)
  if(!k)continue
  const pts=lines[id],u=scalePx
  if(id==='blockEast'){
   line(pts,k);paint('#722416',10*u);paint('#ffcc9c',6*u)
   for(let n=1;n<pts.length*k;n+=4){
    const [x,y]=pts[n];ctx.beginPath();ctx.moveTo(x+u*7,y-u*4);ctx.lineTo(x,y);ctx.lineTo(x+u*7,y+u*4);paint('#c83621',3*u)
   }
   continue
  }
  drawTrack(id,k)
  if(k<1){
   const [x,y]=pts[Math.floor(k*(pts.length-1))]
   ctx.beginPath();ctx.arc(x,y,12*u,0,Math.PI*2);paint('#fff7cc',1.6*u)
   if(!['screen','feignSouth'].includes(id)){
    ctx.save();ctx.translate(x,y-11*u);ctx.scale(u,u);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-25);ctx.lineTo(-20,-19);ctx.lineTo(0,-12);ctx.fillStyle='#e53923';ctx.fill();paint('#fff3d7',1.7);ctx.restore()
   }
  }
 }
 if(s.cam===netCam){
  const [x,y]=projected[s.step===13?'westCamp':'eastCamp'],r=36*scalePx
  const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#ff4017dd');g.addColorStop(1,'#ff401700');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
 }
 if(s.step===0||s.step===13||s.step===21||s.step===14||s.step===2){
  const [x,y]=s.step===21?projected.eastCamp:s.step===0?projected.遵义:s.step===2?projected.土城:lines.maotai.at(-1),u=scalePx
  ctx.save();ctx.translate(x,y);ctx.scale(u,u);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-28);ctx.lineTo(-24,-22);ctx.lineTo(0,-14);ctx.fillStyle='#ff4027';ctx.fill();paint('#ffdfad',1.8);ctx.restore()
 }
 const last=s.live[0]||s.history[0]
 if(s.cam!==netCam&&last&&!['screen','blockEast'].includes(last)){
  const q=lines[last],pt=s.live.length?q[0]:q.at(-1)
  ctx.beginPath();ctx.arc(pt[0],pt[1],8*scalePx,0,Math.PI*2);ctx.fillStyle='#bb3326';ctx.fill();paint('#ffd8aa',2)
 }
}
function drawClash(){
 const b=atEvent()
 if(!b||!projected[b.site])return
 const [x,y,z]=projected[b.site],k=prog(((elapsed-lead)/Math.max(1,duration()-lead)-(b===battles.xu?.13:.48))*5)
 if(!k||z>1||x<0||x>W||y<0||y>H)return
 ctx.save();ctx.translate(x,y);ctx.scale(scalePx,scalePx);ctx.globalAlpha=k
 const g=ctx.createRadialGradient(0,0,3,0,0,37);g.addColorStop(0,'#ffd978');g.addColorStop(1,'#df481500');ctx.fillStyle=g;ctx.fillRect(-37,-37,74,74)
 ctx.beginPath();ctx.arc(0,0,14,0,Math.PI*2);ctx.fillStyle='#81261d';ctx.fill();paint('#ffdf8c',2)
 ctx.beginPath();for(const m of [-1,1]){ctx.moveTo(7*m,-7);ctx.lineTo(-7*m,7);ctx.moveTo(-7*m,2);ctx.lineTo(-2*m,7)}paint('#fff1ba',2.6)
 ctx.restore()
}

function campaignUI(s){
 const b=atEvent()
 $('engage').hidden=!b
 $('engage').textContent=b?b.brief+'   ·   战报 K':''
 $('engage').title=b?'查看'+b.name+'双方战况及出处 K':''
 $('locator').hidden=mode==='model'||s.cam===wide||s.cam===netCam||s.step===20
 if(s.step===undefined)return
 if(!mode){
  $('count').textContent=String(lectureOrder.indexOf(leg)+1).padStart(2,'0')+' / '+journey.length
  $('prev').disabled=leg===0
  $('next').firstChild.nodeValue='下一镜 '
 }
 $('legend').innerHTML=(leg?'<span><i></i>红军</span>':'')+([14,15,16,17,18,21].includes(leg)?'<span><i class="gold"></i>佯动</span>':'')+'<span><i class="blue"></i>国民党军</span><span>'+(s.cam===netCam?'部署示意 · C 对照':'方向示意')+'</span>'
}
function report(){
 const b=atEvent()
 if(!b||reading||film||clean)return
 const d=$('report')
 if(d.open){d.close();return}
 $('reportDate').textContent='1935 年 '+b.date
 $('reportName').textContent=b.name
 $('report').querySelector('details').open=false
 battleReport(b)

 $('result').textContent=b.summary
 d.showModal();d.scrollTop=0;last=0
}
function campaignControls(){
 $('engage').onclick=e=>{if(e.detail)$('engage').blur();report()}
 $('reportBack').onclick=()=>$('report').close()
 $('report').onclose=()=>{last=0;$('engage').blur()}
}
