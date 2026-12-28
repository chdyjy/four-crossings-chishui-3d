// Classroom A*: unexaggerated metres, 8 neighbours in a fixed land window.
// Integer millimetres keep equal-cost A* comparisons deterministic.
function computeLesson(heights,rivers,useZeroHeuristic=false){
 const width=800,west=160,east=390,north=334,south=440
 const start=348*width+386,goal=430*width+194,weight=10
 const dx=491500,dy=556000,diag=Math.round(Math.hypot(dx,dy))
 const valid=i=>i%width>=west&&i%width<=east&&Math.floor(i/width)>=north&&Math.floor(i/width)<=south&&Number.isFinite(heights[i])
 const coords=i=>[104+(i%width)/200,30-Math.floor(i/width)/200]
 if(!valid(start)||!valid(goal))throw Error('端点超出栅格')
 // Fail closed if a segment of the mapped rivers may touch the search window.
 for(const river of rivers)for(let i=1;i<river.length;i++){
  const [a,b]=river[i-1],[c,d]=river[i]
  if(Math.min(a,c)<=104+east/200&&Math.max(a,c)>=104+west/200&&Math.min(b,d)<=30-north/200&&Math.max(b,d)>=30-south/200)throw Error('搜索窗口与已绘河道相交')
 }
 const steps=[]
 for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)if(x||y)steps.push([x+y*width,x&&y?diag:x?dx:dy])
 const gx=goal%width,gy=Math.floor(goal/width)
 function search(w){
  const heap=[],cost=new Float64Array(heights.length).fill(Infinity),prev=new Int32Array(heights.length).fill(-1)
  const before=(a,b)=>a.f<b.f||a.f===b.f&&(a.off<b.off||a.off===b.off&&a.g>b.g)
  function push(id,g){
   const x=Math.abs(id%width-gx),y=Math.abs(Math.floor(id/width)-gy),m=Math.min(x,y)
   const h=useZeroHeuristic?0:m*diag+(x-m)*dx+(y-m)*dy
   // Only break exact ties in favour of the segment joining the two endpoints.
   const node={id,g,f:g+h,off:Math.abs(x*82-y*192)}
   let j=heap.length
   while(j&&before(node,heap[(j-1)>>1])){heap[j]=heap[(j-1)>>1];j=(j-1)>>1}
   heap[j]=node
  }
  function pop(){
   const top=heap[0],last=heap.pop()
   if(heap.length){
    let i=0,j=1
    while(j<heap.length){
     if(j+1<heap.length&&before(heap[j+1],heap[j]))j++
     if(!before(heap[j],last))break
     heap[i]=heap[j];i=j;j=i*2+1
    }
    heap[i]=last
   }
   return top
  }
  cost[start]=0;push(start,0)
  while(heap.length){
   const {id,g}=pop()
   if(cost[id]!==g)continue
   if(id===goal)break
   for(const [offset,d] of steps){
    const next=id+offset
    if(!valid(next))continue
    const candidate=g+d+w*1000*Math.abs(heights[next]-heights[id])
    if(candidate<cost[next]){prev[next]=id;cost[next]=candidate;push(next,candidate)}
   }
  }
  if(!Number.isFinite(cost[goal]))throw Error('无连通路径')
  const ids=[]
  for(let i=goal;i!==-1;i=prev[i])ids.push(i)
  ids.reverse()
  let length=0,relief=0
  for(let i=1;i<ids.length;i++){
   const u=ids[i-1],v=ids[i]
   length+=steps.find(([offset])=>offset===v-u)[1]
   relief+=Math.abs(heights[v]-heights[u])
  }
  if(length+w*1000*relief!==cost[goal])throw Error('路径代价核验失败')
  return {ids,points:ids.map(coords),length:length/1e6,relief:relief/1000,cost:cost[goal]/1e6}
 }
 return {start,goal,weight,distance:search(0),terrain:search(weight)}
}
