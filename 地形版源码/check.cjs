// Run after bundling. No browser, build cache or network required.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const assert=require('node:assert/strict')
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8')
const html=read('../四渡赤水·实景地形沙盘.html')
assert(!/<(?:script|img|link)\b[^>]*\b(?:src|href)=/i.test(html))
assert(html.includes("connect-src 'none'"))
const jpg=Buffer.from(html.match(/const bankImage='data:image\/jpeg;base64,([^']+)'/)[1],'base64')
assert.equal(require('node:crypto').createHash('sha256').update(jpg).digest('hex'),'0603d47e8dfb1caf1b5412e11b98f6ba32fa2099f188ab5b29ff77928ec59fc9')
assert(html.includes(read('lantern.svg').trim()))
assert(html.match(/<blockquote>(.*?)<\/blockquote>/)[1].replace(/<[^>]+>/g,'')==='我野战军决秘密、迅速、坚决出敌不备折而东向')
assert(html.includes('<strong>折而东向</strong>'))
assert(!html.includes('@@'))
const data=JSON.parse(html.match(/^const data=(.+);$/m)[1])
assert.equal(Buffer.from(data.dem,'base64').length,800*800*2)
const [x0,y0,span,encoded]=data.local
assert.deepEqual([x0,y0,span],[413,352,120])
assert.equal(Buffer.from(encoded,'base64').length,(span*6+1)**2*2)
assert(html.includes('id="opening"')&&html.includes('id="skip"'))
const source=read('scenes.js').trim()
assert(html.includes(source)&&html.includes(read('app.js').trim()))
const {P,tracks,scenes}=vm.runInNewContext(source+'\n;({P,tracks,scenes})',{data})
assert.equal(scenes.length,13)
assert.equal(scenes[7].cam,scenes[8].cam)
assert.equal(scenes[8].cam,scenes[9].cam)
assert.equal(scenes[8].live.join(','),'feint')
assert(scenes[9].history.includes('feint')&&scenes[9].live.includes('fourth'))
for(const [key,[x,y]] of Object.entries(data.sites)){
  const r=data.rivers[key==='乌江'?2:0]
  assert(r.some(([a,b])=>x===a&&y===b),key)
}
const side=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
const expected={north:'土城',first:'土城',east:'太平渡',east2:'二郎滩',third:'茅台',fourth:'太平渡',fourth2:'二郎滩',south:'乌江'}
for(const [key,list] of Object.entries(tracks)){
 const ll=list.map(q=>typeof q==='string'?P[q]:q)
 const hits=new Set()
 for(const r of data.rivers)for(let i=1;i<r.length;i++)for(let j=1;j<ll.length;j++){
   const a=r[i-1],b=r[i],c=ll[j-1],d=ll[j]
   if([0,1].some(k=>Math.max(a[k],b[k])<Math.min(c[k],d[k])||Math.min(a[k],b[k])>Math.max(c[k],d[k])))continue
   if(side(a,b,c)*side(a,b,d)>0||side(c,d,a)*side(c,d,b)>0)continue
   const q=[a,b].find(p=>[c,d].some(t=>p[0]===t[0]&&p[1]===t[1]))
   assert(q,key+' unexpected crossing at '+a)
   hits.add(q.join(','))
 }
 const target=expected[key]
 assert.equal([...hits].join('|'),target?P[target].join(','):'',key)
}
const field=read('deployment.js')
assert(html.includes(field.trim()))
const ops=vm.runInNewContext(field+'\noperations',{tracks})
assert.equal(ops.length,11)
assert(ops.slice(6,10).every(s=>s[4]===ops[6][4]))
assert.deepEqual(Array.from(ops,o=>o[0]),[2,2,3,4,5,7,8,8,8,9,9])
assert(ops[1][6].some(a=>a[1]==='红一、红九军团'&&a[4].some(p=>Array.isArray(p)&&p.join(',')==='105.95917,28.34333')))
assert(ops[3][6].some(a=>a[1]==='红三军团 · 二郎滩'))
const thirdAxes=ops[5][6].filter(a=>a[0]==='red')
assert(thirdAxes.every(a=>a[4].includes('茅台')&&a[4].at(-1)[0]<P.茅台[0]))
assert(thirdAxes[0][4].at(-1)[1]>P.茅台[1]&&thirdAxes[2][4].at(-1)[1]<P.茅台[1])
assert.match(ops[5][3],/干部团先掩护渡河，红五军团随后接替/)
assert(html.includes('后续史料 · 3 月苟坝夜议'))
const firstMain=i=>ops[i][6].find(a=>a[1].startsWith('红一军团主力'))
const initialTurn=firstMain(7)[4],extendedTurn=firstMain(8)[4]
assert.equal(firstMain(8)[7],initialTurn)
assert.deepEqual(extendedTurn.slice(0,initialTurn.length),initialTurn)
assert(initialTurn.at(-1)[0]>initialTurn[0][0]&&extendedTurn.every(q=>Array.isArray(q)&&q[1]<P.太平渡[1]))
assert(ops[8][6].some(a=>a[1]==='红一军团一个团'&&a[0]==='oldgold'))
assert.match(ops[8][1],/20 日 17 时/)
assert.match(ops[8][3],/红五军团.*21 日晚/)
assert.match(ops[9][3],/20 日电令/)
assert.match(ops[10][3],/留桥给红五军团/)
assert.deepEqual(Array.from(ops[10][6],a=>a[0]),['blue','cover','red'])
for(const [i,o] of ops.entries()){
 const flags=o[6].map(a=>a[1])
 if(i===7)assert(flags.includes('红一军团一个团')&&flags.includes('红一军团主力'))
 if(i===9)assert.deepEqual(Array.from(flags.slice(-3)),['红三军团 · 太平渡','军委纵队 · 九溪口','红九军团 · 二郎滩'])
 for(const [kind,name,start,seconds,list] of o[6]){
  assert(start+seconds<=5)
  assert(list.length>0&&list.every(p=>typeof p==='string'?P[p]:p[0]>104&&p[0]<108&&p[1]>26&&p[1]<30))
  const ll=list.map(p=>typeof p==='string'?P[p]:p)
  if(/ · (太平渡|九溪口|二郎滩)$/.test(name))assert(list.includes(name.split(' · ')[1]))
  for(const r of data.rivers)for(let j=1;j<r.length;j++)for(let k=1;k<ll.length;k++){
   const a=r[j-1],b=r[j],c=ll[k-1],d=ll[k]
   if([0,1].some(n=>Math.max(a[n],b[n])<Math.min(c[n],d[n])||Math.min(a[n],b[n])>Math.max(c[n],d[n])))continue
   if(side(a,b,c)*side(a,b,d)>0||side(c,d,a)*side(c,d,b)>0)continue
   const hit=[a,b].find(p=>[c,d].some(q=>p[0]===q[0]&&p[1]===q[1]))
   assert(hit,'unexpected river crossing '+i+' '+name)
   if(/ · (太平渡|九溪口|二郎滩)$/.test(name))assert.equal(hit.join(','),P[name.split(' · ')[1]].join(','))
  }
 }
}
for(const file of ['review.js','search.js'])assert(html.includes(read(file).trim()))
const compute=vm.runInNewContext(read('search.js')+'\ncomputeLesson')
const heights=new Uint16Array(Uint8Array.from(Buffer.from(data.dem,'base64')).buffer)
const result=compute(heights,data.rivers),zero=compute(heights,data.rivers,true)
assert.throws(()=>compute(heights,[[[105,28],[105.1,28]]]),/河道/)
for(const key of ['distance','terrain']){
 const {ids,points,length,relief,cost}=result[key]
 assert.equal(ids[0],348*800+386)
 assert.equal(ids.at(-1),430*800+194)
 assert.deepEqual(Array.from(points[0]),Array.from(tracks.first[1]))
 assert.deepEqual(Array.from(points.at(-1)),[104.97,27.85])
 let mm=0,updown=0
 ids.forEach((id,j)=>{
  const x=id%800,y=Math.floor(id/800)
  assert(x>=160&&x<=390&&y>=334&&y<=440&&heights[id]>0&&heights[id]<5000)
  assert.deepEqual(Array.from(points[j]),[104+x/200,30-y/200])
  if(!j)return
  const last=ids[j-1],dx=x-last%800,dy=y-Math.floor(last/800)
  assert.equal(Math.max(Math.abs(dx),Math.abs(dy)),1)
  mm+=Math.round(Math.hypot(dx*491500,dy*556000))
  updown+=Math.abs(heights[id]-heights[last])
 })
 assert.equal(length,mm/1e6);assert.equal(relief,updown/1000)
 assert.equal(cost,(mm+(key==='terrain'?10000:0)*updown)/1e6)
 assert.equal(cost,zero[key].cost)
 console.log(key,ids.length,length,relief,cost)
}
assert(result.distance.length<=result.terrain.length)
assert(result.terrain.cost<=result.distance.length+10*result.distance.relief)
console.log('OK · 11 deployment steps · 13 scenes · 640000 global + 519841 local elevations · river intersections · CC0 photo and excerpt · offline bundle')

// 主课堂、部署串联、战斗范围和连续路线。
for(const file of ['campaign.js','battles.js'])assert(html.includes(read(file).trim()))
const full=vm.runInNewContext([source,field,read('campaign.js'),read('battles.js'),';({P,journey,lectureOrder,fieldOrder,roads,fronts,battles,battleSources,sectors,roadTiming,segmentCount})'].join('\n'),{data})
const {journey,lectureOrder,fieldOrder,roads,fronts,battles,battleSources,sectors}=full
assert.equal(journey.length,22)
assert.equal(new Set(lectureOrder).size,22)
assert.equal(fieldOrder.length,19)
assert.equal(fieldOrder.filter(Number.isInteger).join(),ops.map((_,i)=>i).join())
assert.equal(lectureOrder.map(i=>journey[i].event).filter(Boolean).join(),'tu,xu,er,lou,zun,lu')
assert.equal(journey[13].cam,journey[21].cam)
assert.equal(journey[14].cam,journey[16].cam)
assert.equal(fronts[13].length,5)
for(const s of journey){
 assert(s.sites.every(p=>full.P[p]))
 assert(s.live.concat(s.history).every(id=>roads[id]))
 assert(fronts[s.step].every(id=>sectors[id]))
}
const geo=p=>typeof p==='string'?full.P[p]:p
function consecutive(str){
 const keys=str.split(' ')
 for(let i=1;i<keys.length;i++)assert.equal(geo(roads[keys[i-1]].at(-1)).join(),geo(roads[keys[i]][0]).join(),keys[i])
}
consecutive('depart withdraw toWest returnEast cross2 tong pass capture moveWest luban maotai shift across breakOut wu southBank westward')
consecutive('returnEast cross2b tong')
consecutive('maotai screen')
consecutive('shift acrossB breakOut')
assert(roads.breakOut.includes('东岸')&&roads.breakOut.some(p=>geo(p).join()===geo(roads.feignSouth[0]).join()))
const {roadTiming,segmentCount}=full
assert.equal(roadTiming.feignSouth[0],roadTiming.breakOut[1]*segmentCount(roads.breakOut.slice(0,4))/segmentCount(roads.breakOut))
assert.equal(roadTiming.capture[1],roadTiming.counter[0])
for(const [start,span] of Object.values(roadTiming))assert(span>0&&start+span<=5.65)
for(const [n,ref] of [[5,'0915935976373284'],[6,'b79f815fcc528396'],[7,'40319dac3490e4db'],[8,'24692316'],[9,'b897dbbbfc885414']])assert(battleSources[n][1].includes(ref))
const gates={depart:'土城',withdraw:'土城',otherBank:'猿猴',cross2:'太平渡',cross2b:'二郎滩',maotai:'茅台',across:'太平渡',acrossB:'二郎滩',wu:'乌江',southBank:'乌江'}
for(const [id,list] of Object.entries(roads)){
 const ll=list.map(geo),hit=new Set()
 for(const r of data.rivers)for(let j=1;j<r.length;j++)for(let k=1;k<ll.length;k++){
  const a=r[j-1],b=r[j],c=ll[k-1],d=ll[k]
  if([0,1].some(n=>Math.max(a[n],b[n])<Math.min(c[n],d[n])||Math.min(a[n],b[n])>Math.max(c[n],d[n])))continue
  if(side(a,b,c)*side(a,b,d)>0||side(c,d,a)*side(c,d,b)>0)continue
  const q=[a,b].find(p=>[c,d].some(v=>p.join()===v.join()))
  assert(q,id+' 非渡点交河 '+a)
  hit.add(q.join())
 }
 assert.equal([...hit].join('|'),gates[id]?full.P[gates[id]].join():'',id)
}
for(const b of Object.values(battles))for(const [n] of b.rows)assert(battleSources[n][1].startsWith('http'))
assert(battles.tu.rows[0][2].includes('其中牺牲'))
assert(battles.xu.rows[0][3].includes('攻碉'))
assert(battles.er.rows[0][3].includes('500 余人被俘'))
assert(battles.lou.summary.includes('已包含')&&battles.zun.rows[0][3].includes('毙伤 2,400 余人，另有 3,000 余人被俘'))
assert.equal(battles.lu.rows.length,3)
assert(battles.lu.rows.some(r=>r[2].includes('489')&&r[3].includes('打死打伤')))
console.log('OK · 22 lecture scenes · 19 deployment steps · continuous endpoints · named crossings · 6 battle reports')

// 讲台入口与片尾共用课堂的相机、地名、行军线和离线资源。
for(const file of ['lecture.js','lecture.css','finale.js'])assert(html.includes(read(file).trim()),file)
for(const s of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(s[1])
const ids=Array.from(html.split('<script>')[0].matchAll(/\bid="([^"]+)"/g),m=>m[1])
assert.equal(new Set(ids).size,ids.length,'duplicate HTML id')
for(const id of ['lectureRail','more','next','prev','play','menu','conclude','exitFinal','toggleFinal','finishFinal'])assert(ids.includes(id))
const drawer=html.match(/<dialog id="menu"[\s\S]+?<\/dialog>/)[0]
for(const id of ['chapters','deploy','review','model','help','opening','conclude','clean','large','full','reset','rate','eco'])assert(drawer.includes('id="'+id+'"'),id)
assert.equal(html.match(/<footer>[\s\S]*?<\/footer>/)[0].match(/<button /g).length,3)
assert.equal(html.match(/<ol id="crossingList"[\s\S]*?<\/ol>/)[0].match(/<li>/g).length,4)
const story=vm.runInNewContext([source,field,read('campaign.js'),read('finale.js'),
 'const prog=x=>Math.max(0,Math.min(1,x)),smooth=x=>x*x*(3-2*x)',
 ';({finalLength,finalBeats,finalMoves,finalBranches,finalFronts,finalViews,finalPose,finalLines})'].join('\n'),{data})
const {finalLength,finalBeats,finalMoves,finalBranches,finalFronts,finalViews,finalPose,finalLines}=story
assert.equal(finalLength,48)
assert.equal(finalViews[0][0],0)
assert.equal(finalViews.at(-1)[0],finalLength)
assert.equal(finalBeats[0][0],0)
assert.equal(finalBeats.length,8)
assert.equal(finalBeats.slice(1,5).map(b=>b[2][0]).join(''),'一二三四')
for(const list of [finalViews,finalBeats])for(let i=1;i<list.length;i++)assert(list[i][0]>list[i-1][0])
for(let k=0;k<=finalLength*30;k++){
 const [time,lon,lat,w,h,angle]=finalPose(k/30)
 assert([time,lon,lat,w,h,angle].every(Number.isFinite))
 assert(lon>=104&&lon<=108&&lat>=26&&lat<=30&&w>0&&h>0&&angle>0&&angle<90)
}
assert.equal(finalMoves[0][0],'depart')
assert.equal(finalMoves.at(-1)[0],'westward')
consecutive(finalMoves.map(m=>m[0]).join(' '))
for(let i=1;i<finalMoves.length;i++)assert(finalMoves[i][1]>=finalMoves[i-1][2])
for(const [id,a,b] of finalMoves.concat(finalBranches))assert(roads[id]&&finalLines.includes(id)&&a>=0&&b>a&&b<=finalBeats.at(-1)[0],id)
for(const [id,a,b,c] of finalFronts)assert(sectors[id]&&finalLines.includes('front_'+id)&&a>=0&&b>a&&c>=b&&c<=finalLength,id)
const timing=id=>finalMoves.concat(finalBranches).find(m=>m[0]===id)
assert(timing('screen')[1]>=timing('maotai')[2]&&timing('screen')[2]<=timing('shift')[1])
for(const [a,b] of [['cross2','cross2b'],['across','acrossB']])assert.deepEqual(timing(a).slice(1),timing(b).slice(1))
const [,start,end]=timing('breakOut')
assert.equal(timing('feignSouth')[1],start+(end-start)*roadTiming.feignSouth[0]/roadTiming.breakOut[1])
console.log('OK · compact controls · 48 s recap · 8 beats · 17 connected legs · 6 branches · 21 opposing movements · 1441 camera samples')
