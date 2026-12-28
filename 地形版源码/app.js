const $=id=>document.getElementById(id), body=document.body
const icons={reset:'M12 2v4M12 18v4M2 12h4M18 12h4 M20 12A8 8 0 1 1 4 12A8 8 0 1 1 20 12M14 12a2 2 0 1 1-4 0a2 2 0 1 1 4 0',large:'M2 19 8 5l6 14M4 14h8M15 19l3-8 3 8M16 16h4',clean:'M2 12Q12-3 22 12Q12 27 2 12M15.5 12a3.5 3.5 0 1 1-7 0a3.5 3.5 0 1 1 7 0',full:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',help:'M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0M9 9a3 3 0 1 1 4 3q-1 .5-1 2M12 17v.1',prev:'M20 12H4m6-6-6 6 6 6',pause:'M8 5v14M16 5v14',play:'M6 4 20 12 6 20Z',replay:'M4 10a8 8 0 1 1 1 7M4 4v6h6'}
function icon(key){return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[key]+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)))
function fail(message){if(reading)hideStory();if(finalShow)endFinal();if($('menu').open)dismissMenu();if($('report').open)$('report').close();if($('info').open)$('info').close();if(film){film=false;setFilmUI(false)}$('loading').hidden=true;$('reason').textContent=message;$('fallback').hidden=false;body.classList.remove('ready')}
const labels=$('labels'),ctx=labels.getContext('2d'),canvas=$('map')
let renderer,scene,camera,texture,W,H,dpr,small,large=false,clean=false,ground,detail,preview
let releaseTimer,moving=false,lead=0
function previewMotion(){
 moving=true;clearTimeout(releaseTimer);releaseTimer=setTimeout(()=>{moving=false;dirty=true},150)
}
let index=0,elapsed=0,clock=0,speed=1,paused=false,last=0,dirty=true,stopped=false,playingBeforeHelp=false
const rates=[.5,.75,1,1.5,2],motion=matchMedia('(prefers-reduced-motion: reduce)')
const grid=new Uint16Array(Uint8Array.from(atob(data.dem),ch=>ch.charCodeAt(0)).buffer)
const clamp=(x,l,h)=>Math.max(l,Math.min(x,h)), prog=x=>clamp(x,0,1), smooth=x=>x*x*(3-2*x)
const v3=(...a)=>new THREE.Vector3(...a)
function meters(x,z){
 const u=clamp((x/98.3+2)*200,0,798.9999),v=clamp((z/111.2+2)*200,0,798.9999)
 const i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,o=j*800+i
 return a+b<=1?grid[o]*(1-a-b)+grid[o+1]*a+grid[o+800]*b:grid[o+801]*(a+b-1)+grid[o+1]*(1-b)+grid[o+800]*(1-a)
}
function world(pos){
 const [lon,lat]=typeof pos==='string'?P[pos]:pos,x=(lon-106)*98.3,z=(28-lat)*111.2
 return v3(x,meters(x,z)*.0032,z)
}
// Surface shader uses the same DEM UV coordinates and depth test as the hills.
const filmLength=10
let film=false,filmTime=0,eco=false,waterAmount={value:0},waterScale={value:0},haze={value:0},waterMap
function riverMask(){
 const surface=document.createElement('canvas')
 surface.width=surface.height=2048
 const g=surface.getContext('2d')
 g.fillStyle='#000';g.fillRect(0,0,2048,2048);g.lineJoin='round';g.lineCap='round'
 g.globalCompositeOperation='lighter'
 for(const line of data.rivers){
  g.beginPath()
  for(const [x,y] of line)g.lineTo((x-104)*512,(30-y)*512)
  for(const [color,width] of [['#f00',1.45],['#0f0',3.8],['#00f',6.8]]){
   g.strokeStyle=color;g.lineWidth=width;g.stroke()
  }
 }
 return new THREE.CanvasTexture(surface)
}
function setFilmUI(on){
 body.classList.toggle('film',on)
 $('title').parentElement.style.opacity=''
 $('opening').hidden=on||index!==0
 $('filmPlay').textContent='暂停'
 canvas.style.pointerEvents=on?'none':''
}
function playIntro(){
 if(stopped||!ready)return
 if(index!==0)enter(0,true)
 if(clean)$('resume').click()
 body.classList.remove('arrived');film=true;filmTime=0;paused=false;last=0;tween=1;dirty=true
 setFilmUI(true)
}
function finishIntro(){
 if(!film)return
 film=false;setFilmUI(false);enter(0,true);fly(true);lead=0;elapsed=duration();status()
 if(filmTime>=filmLength&&!motion.matches)body.classList.add('arrived')
}
function toggleFilm(){
 paused=!paused;last=0;dirty=true
 $('filmPlay').textContent=paused?'继续':'暂停'
}
function composeIntro(time){
 const t=prog(time/9.7),lift=smooth(prog((t-.14)/.86)),glide=smooth(prog(t/.63)),end=preset()
 const mix=(a,b,r)=>a+(b-a)*r
 const x=(.359-.058*glide)*98.3,z=(.110-.146*glide)*111.2
 const d=19+glide*5
 const departure=.2+.19*prog((1.5-W/H)/1.1)
 const drift=smooth(prog((t-departure)/(1-departure)))
 cam=[mix(x,end[0],drift),mix(z,end[1],lift),
      d*Math.pow(end[2]/d,lift),mix(9+7*glide,end[3],lift),mix(22+glide*3,end[4],lift)]
}
function toggleEco(){
 eco=!eco;dirty=true
 $('eco').setAttribute('aria-pressed',String(eco))
 $('eco').title='轻量模式 G · '+(eco?'开':'关')
}
function drawIntro(now){
 if(!dirty&&paused)return
 if(!paused&&last&&!document.hidden)filmTime+=Math.min(1,(now-last)/1000)
 const fade=1-smooth(prog((filmTime-9.45)/.55))
 $('title').parentElement.style.opacity=fade
 last=now
 if(filmTime>=filmLength){finishIntro();frame();return}
 composeIntro(filmTime)
 cameraPosition()
 dirty=false
}
// Nested grid with a common boundary. Its morph target converges to the
// underlying global triangles before switching to the wide view.
let nested,border,localLight
const localWeight={value:0}
function closeup(source,mat,image){
 const [i0,j0,n,encoded]=data.local,N=n*6
 const z=new Uint16Array(Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)).buffer)
 const mesh=new THREE.PlaneGeometry(1,1,N,N)
 const pos=mesh.attributes.position,uv=mesh.attributes.uv,high=pos.clone()
 for(let j=0,k=0;j<=N;j++)for(let i=0;i<=N;i++,k++){
  const u=i0+i/6,v=j0+j/6,x=(u*.005-2)*98.3,y=(v*.005-2)*111.2
  const base=meters(x,y)*.0032
  const edge=smooth(prog(Math.min(i,j,N-i,N-j)/110))
  pos.setXYZ(k,x,base,y)
  high.setXYZ(k,x,base+(z[k]*.0032-base)*edge,y)
  uv.setXY(k,u/799,1-v/799)
 }
 // Weld the fine perimeter exactly to the coarse vertices. Intermediate
 // edge samples must not create T-junctions or even sub-pixel mismatches.
 const fineIndex=mesh.index.array
 for(let k=0;k<fineIndex.length;k++){
  const q=fineIndex[k],i=q%(N+1),j=Math.floor(q/(N+1))
  if(i!==0&&j!==0&&i!==N&&j!==N)continue
  const u=Math.round(i/6),v=Math.round(j/6)
  const dst=v*6*(N+1)+u*6,src=(j0+v)*800+i0+u
  fineIndex[k]=dst
  pos.copyAt(dst,source.attributes.position,src)
  high.copyAt(dst,source.attributes.position,src)
  uv.copyAt(dst,source.attributes.uv,src)
 }
 mesh.morphAttributes.position=[high];mesh.computeBoundingSphere()
 border=new THREE.BufferGeometry()
 border.setAttribute('position',source.attributes.position);border.setAttribute('uv',source.attributes.uv)
 const ix=source.index.array.slice()
 for(let j=j0;j<j0+n;j++)ix.fill(0,(j*799+i0)*6,(j*799+i0+n)*6)
 border.setIndex(new THREE.BufferAttribute(ix,1));border.boundingSphere=source.boundingSphere
 nested=new THREE.Mesh(mesh,mat)
 nested.visible=false;scene.add(nested)
 const c=document.createElement('canvas');c.width=c.height=1440
 const g=c.getContext('2d');g.drawImage(image,0,0,1440,1440)
 g.beginPath()
 for(const [x,y] of data.rivers[0])g.lineTo(((x-104)*200-i0)*12,((30-y)*200-j0)*12)
 g.strokeStyle='#00ffff';g.lineWidth=4.7;g.lineJoin='round';g.stroke()
 localLight=new THREE.CanvasTexture(c)
}
function relief(localImage){
 const geo=new THREE.PlaneGeometry(799*.005*98.3,799*.005*111.2,799,799)
 geo.rotateX(-Math.PI/2);geo.translate(-.0025*98.3,0,-.0025*111.2)
 const pos=geo.attributes.position
 for(let i=0;i<grid.length;i++)pos.setY(i,grid[i]*.0032)
 geo.computeBoundingSphere()
 texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy())
 texture.repeat.set(2397/2400,2397/2400);texture.offset.set(.5/2400,2.5/2400)
 const mat=new THREE.MeshBasicMaterial({map:texture})
 waterMap=riverMask();closeup(geo,mat,localImage)
 mat.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{waterMask:{value:waterMap},waterAmount,waterScale,haze,localLight:{value:localLight},localWeight})
  shader.fragmentShader='uniform sampler2D waterMask,localLight;uniform float waterAmount,waterScale,haze,localWeight;\n'+shader.fragmentShader
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   if(waterAmount>0.){
    vec3 bands=texture2D(waterMask, vMapUv+vec2(-.5,.5)/2400.).rgb;
    float a=mix(mix(bands.r,bands.g,min(1.,waterScale)),bands.b,max(0.,waterScale-1.));
    if(localWeight>0.){
     vec2 local=((vMapUv-vec2(.5,-.5)/2400.)*800.-vec2(413.,328.))/120.;
     vec2 edgeDist=min(local,1.-local);
     float w=smoothstep(0.,.155,min(edgeDist.x,edgeDist.y))*localWeight;
     vec3 detail=texture2D(localLight,local).rgb;
     float trace=clamp(detail.g-detail.r,0.,1.);
     diffuseColor.rgb*=1.+w*(detail.r-.5)*1.45;
     a=mix(a,trace,w);
    }
    vec3 riverTint=mix(vec3(.013,.154,.201),vec3(.092,.55,.65),a);
    diffuseColor.rgb=mix(diffuseColor.rgb,riverTint,waterAmount*smoothstep(.04,.74,a));
   }`)
  shader.fragmentShader=shader.fragmentShader.replace('#include <fog_fragment>',`#include <fog_fragment>
    vec2 edge=min(vMapUv,1.0-vMapUv);
    float fade=smoothstep(0.,0.065,min(edge.x,edge.y));
    gl_FragColor.rgb=mix(mix(vec3(.047,.112,.123),vec3(.47,.625,.644),haze),gl_FragColor.rgb,fade);`)
 }
 detail=geo
 preview=new THREE.PlaneGeometry(799*.005*98.3,799*.005*111.2,200,200)
 preview.rotateX(-Math.PI/2);preview.translate(-.0025*98.3,0,-.0025*111.2)
 const pp=preview.attributes.position
 for(let i=0;i<pp.count;i++)pp.setY(i,meters(pp.getX(i),pp.getZ(i))*.0032)
 preview.computeBoundingSphere()
 ground=new THREE.Mesh(detail,mat);scene.add(ground)
}
let cam,origin,goal,tween=1,paths={},pins={},lines={},projected={},layout=[],ready=false
function preset(){
 const [lon,lat,d,yaw,el]=mode==="model"&&H<=520&&W/H>1.3?[105.35,27.86,202,0,60]:currentScene().cam
 const scale=Math.max(1,1.52/(W/H))
 return [(lon-106)*98.3,(28-lat)*111.2,d*scale,yaw,el]
}
function fly(immediate=false){
 goal=preset();origin=cam?cam.slice():goal.slice();cam=origin.slice()
 tween=immediate||motion.matches?1:0
 if(tween===1)cam=goal.slice()
 dirty=true
}
function cameraPosition(){
 let [x,z,d,yaw,pitch]=cam,a=yaw*Math.PI/180,b=pitch*Math.PI/180
 // Narrow screens need more horizontal ground without exposing the far edge.
 const aspect=W/H
 const low=film?1-smooth(prog((filmTime-3)/6)):0
 const animating=finalShow?!finalShow.hold:(film||tween<1||moving)&&!paused
 const pixelRatio=animating?Math.min(dpr,Math.sqrt((eco?600000:2073600)/(W*H))):dpr
 if(renderer.getPixelRatio()!==pixelRatio)renderer.setPixelRatio(pixelRatio)
 const zoom=1+(Math.max(1,1.52/aspect)-1)*(1-low)
 waterAmount.value=finalShow?0:film?1:tween<1&&!paused?1-smooth(prog((tween-.76)/.24)):0
 waterScale.value=2*prog((d-18)/205)
 haze.value=low
 camera.fov=2*Math.atan(Math.tan(19*Math.PI/180)/zoom)*180/Math.PI
 d*=zoom
 camera.aspect=aspect;camera.far=Math.max(1400,d+700);camera.near=Math.max(1,d*.025)
 camera.position.set(x+d*Math.cos(b)*Math.sin(a),2.6+d*Math.sin(b),z+d*Math.cos(b)*Math.cos(a))
 camera.lookAt(x,2.6,z);camera.updateProjectionMatrix();camera.updateMatrixWorld()
 scene.background.setHex(0x0c1d1f).lerp(new THREE.Color(0x789fa4),low)
 const mist=new THREE.Color(0x547578).lerp(new THREE.Color(0x789fa4),low)
 scene.fog=new THREE.Fog(mist,d-(.115+.43*low)*cam[2],d+Math.max(90-56*low,cam[2]*.56))
 localWeight.value=film&&!eco?1-smooth(prog((filmTime-3)/3.5)):0
 nested.visible=localWeight.value>0
 nested.morphTargetInfluences[0]=localWeight.value
 ground.geometry=nested.visible?border:animating&&eco?preview:detail
 renderer.render(scene,camera)
 if(film||finalShow)return
 $('compass').style.transform='rotate('+yaw+'deg)'
 const unit=2*d*Math.tan(camera.fov*Math.PI/360)/H
 const step=[1,2,5,10,20,50,100,200,500].filter(v=>v/unit<W*.105).pop()||1
 $('length').textContent='约 '+step+' 公里';document.querySelector('#scale i').style.width=step/unit+'px'
}
function project(point){
 const p=point.clone().applyMatrix4(camera.matrixWorldInverse);p.z=Math.min(-camera.near,p.z);p.applyMatrix4(camera.projectionMatrix)
 return [(p.x+1)*W/2,(1-p.y)*H/2,p.z]
}
function pathPositions(list){
 const coords=list.map(q=>typeof q==='string'?P[q]:q)
 const pts=[]
 // Linear interpolation retains the exact control points, including ferry sites.
 for(let i=1;i<coords.length;i++){
  const [x,y]=coords[i-1],[u,v]=coords[i],n=Math.ceil(Math.hypot(u-x,v-y)*240)
  for(let k=0;k<n;k++)pts.push(world([x+(u-x)*k/n,y+(v-y)*k/n]))
 }
 pts.push(world(coords.at(-1)));return pts
}
function prepare(){
 prepareField();prepareCampaign()
 for(const [id,ll] of Object.entries(P))pins[id]=world(ll)
 for(const [id,list] of Object.entries(tracks))paths[id]=pathPositions(list)
 for(const [id,list] of Object.entries(pressure)){
  const c=new THREE.CatmullRomCurve3(list.map(world))
  paths[id]=c.getPoints(60)
 }
 data.rivers.forEach((r,i)=>paths['river'+i]=r.map(world))
}
function line(points,k=1){
 const m=(points.length-1)*prog(k),n=Math.floor(m)
 if(m<=0)return
 ctx.beginPath();ctx.moveTo(...points[0].slice(0,2))
 for(let i=1;i<=n;i++)ctx.lineTo(points[i][0],points[i][1])
 if(m>n){
  const a=points[n],b=points[n+1],r=m-n
  ctx.lineTo(a[0]+(b[0]-a[0])*r,a[1]+(b[1]-a[1])*r)
 }
}
function paint(color,width,dash=[],offset=0){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.lineDashOffset=offset;ctx.stroke();ctx.setLineDash([])}
function arrow(points,k,size,fill,edge){
 const j=Math.floor(prog(k)*(points.length-1))
 if(j<1)return
 const [x,y]=points[j]
 let i=j-1
 while(i>0&&Math.hypot(x-points[i][0],y-points[i][1])<size*1.3)i--
 const [u,v]=points[i]
 ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(y-v,x-u));ctx.beginPath()
 ctx.moveTo(size*.4,0);ctx.lineTo(-size*.98,size*.56);ctx.lineTo(-size*.67,0);ctx.lineTo(-size*.98,-size*.56);ctx.closePath()
 ctx.fillStyle=fill;ctx.fill();paint(edge,1.2);ctx.restore()
}
function drawRivers(){
 for(let i=0;i<3;i++){
  const pts=lines['river'+i],s=(i===0?1.16:.87)*scalePx
  line(pts);paint('#0c3444',6.4*s);paint('#44bacd',4.3*s);paint('#b5faff',1.45*s,[9,17],-clock*13)
 }
}
function drawTrack(id,t,history=false){
 if(t<=0)return
 const pts=lines[id],feint=['feint','diversion','screen','feignSouth'].includes(id),s=scalePx
 let color=feint?'#ffce53':'#ff462d',border=feint?'#fff2b0':'#ffcab0'
 ctx.save()
 ctx.globalAlpha=history&&!feint?.51:1
 line(pts,t)
 const dash=feint?[10*s,7*s]:[]
 paint('#250e0c9c',(feint?6:8.4)*s,dash)
 paint(border,(feint?4:6.1)*s,dash)
 paint(color,(feint?3:4.35)*s,dash)
 if(!history||feint)arrow(pts,t,(feint?12:15)*s,color,border)
 ctx.restore()
}
function drawEnemy(id,t){
 if(t<=0)return
 const pts=lines[id],s=scalePx
 ctx.save();ctx.globalAlpha=.91
 line(pts,t);paint('#0f243e99',14*s);paint('#75b6ff',10*s);paint('#285696',7*s);paint('#b0d7ff',5*s,[1,5],-clock*6)
 arrow(pts,t,18*s,'#508bd4','#d2ebff');ctx.restore()
}
let scalePx=1
function overlap(a,b,p=0){return a.x<b.x+b.w+p&&a.x+a.w+p>b.x&&a.y<b.y+b.h+p&&a.y+a.h+p>b.y}
function arrange(){
 const s=currentScene(),ratio=(large?1.23:1),font=Math.round(clamp(W*.0155,small?14:17,32)*ratio)
 layout=[]
 const reserved=clean?[]:['header','#tools','#legend','#scale','#storyBtn','#opening','#locator'].map(sel=>{
  const r=document.querySelector(sel).getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height}
 })
 const compass=$('compass').getBoundingClientRect()
 reserved.push({x:compass.left,y:compass.top,w:compass.width,h:compass.height})
 const limit=clean?H-10:document.querySelector('footer').getBoundingClientRect().top-7
 const obstacles=[]
 const isFixed=s.cam===fixed
 for(const id of isFixed?["third","feint","fourth","fourth2","toward","toward2"]:[...s.live,...s.history,...s.enemy]){
  const a=lines[id]
  for(let i=0;i<a.length;i+=3)obstacles.push({x:a[i][0]-4,y:a[i][1]-4,w:8,h:8})
 }
 const groupFerries=(isFixed||s.cam===bankCam)&&Math.abs(projected.太平渡[0]-projected.九溪口[0])<font*1.55
 if([0,2,13,14,21].includes(s.step)){
  const [x,y]=projected[({0:'遵义',2:'土城',13:'westCamp',14:'westCamp',21:'eastCamp'})[s.step]]
  reserved.push({x:x-28*scalePx,y:y-33*scalePx,w:33*scalePx,h:33*scalePx-5})
 }
 const all=(isFixed?scenes[9].sites:s.sites).map(name=>({name,p:projected[name],cross:!!data.sites[name]||name==='元厚'||name==='猿猴'}))
 if(s.cam===netCam){const name=s.step===13?'westCamp':'eastCamp';all.unshift({name,p:projected[name],flag:true})}
 if(s.step!==undefined)for(const id of s.enemy)all.push({name:id,p:projected[id],flag:true})
 if(phase>=0&&!linking)for(const id of s.live)if(fieldFlags[id].label)all.push({name:id,p:projected[id],flag:true})
 if(index===12)all.unshift({name:'往云南 · 金沙江方向',p:projected.西进,exit:true})
 const fonts=' system-ui,"PingFang SC","Microsoft YaHei",sans-serif'
 function place({name,p,cross,exit,water,flag}){
  const [x,y,z]=p
  if(z>1||z< -1||x<5||x>W-5||y<5||y>limit||reserved.some(b=>overlap({x,y,w:1,h:1},b,3)))return
  const size=flag?Math.round(font*(small?.89:.93)):water?Math.round(font*.9):font
  ctx.font=(water?'600 ':'650 ')+size+'px'+fonts
  const compact=flag&&phase===8&&W<520&&H>520
  const label=compact&&fieldFlags[name].label.startsWith('红一军团主力')?'红一军团主力':name==='猿猴'?'元厚':flag?fieldFlags[name].label:groupFerries&&name==='太平渡'?'太平渡 / 九溪口':name,w=ctx.measureText(label).width+size*(flag?1.66:.85),h=size*1.54
  const gap=water?7:((atEvent()?.site===name)?19:11)*scalePx
  const prefers={太平渡:groupFerries?2:0,二郎滩:1,九溪口:3,古蔺:2,茅台:1,鲁班场:3,扎西:3,土城:1,遵义:1,娄山关:1,元厚:0}
  if(flag){
   if(name==='westCamp')prefers[name]=3
   if(label.endsWith('太平渡'))prefers[name]=2
   if(label.endsWith('二郎滩'))prefers[name]=1
   if(label.endsWith('九溪口'))prefers[name]=0
   if(label==='东岸主力南移')prefers[name]=W<520?3:1
   if(label.includes('西岸追击'))prefers[name]=2
  }
  const candidates=[]
  if(small&&flag&&s.step!==undefined&&cam[3]===0){
   const box={x:clamp(x-w/2,7,W-w-7),y:y+gap,w,h,score:2}
   for(const d of [0,24,48,72,96])for(const sign of [1,-1]){
    box.y=y+sign*(gap+d)-(sign<0?h:0)
    if(box.y<5||box.y+h>limit||reserved.some(r=>overlap(box,r,4))||all.some(q=>overlap(box,{x:q.p[0],y:q.p[1],w:1,h:1},5)))continue
    candidates.push({...box,score:d*.54+obstacles.filter(r=>overlap(box,r,3)).length*12})
   }
  }
  if(!linking&&phase===8&&W<520&&H>520&&cam[3]===0){
   // Fan leaders out from the compact cluster around 大村.
   const point=projected.大村
   const fan={'红一军团主力':[-w-13,-h-40],'红一军团一个团':[-w-42,47],'红五军团 · 阻击':[9,-h-53],'川军郭勋祺部':[16,54],'大村':[-w/2,22]}
   if(fan[label]){
    const [dx,dy]=fan[label],box={x:clamp(point[0]+dx,7,W-w-7),y:point[1]+dy,w,h,score:-40}
    if(box.y>5&&box.y+h<limit&&!reserved.some(r=>overlap(box,r,4))&&!all.some(q=>overlap(box,{x:q.p[0],y:q.p[1],w:1,h:1},5)))candidates.push(box)
   }
  }
  if(flag&&(phase===3||phase===9)&&/ · (太平渡|九溪口|二郎滩)$/.test(label)){
   const mid=label.endsWith('九溪口'),west=label.endsWith('太平渡')
   const X=clamp(mid?x-w/2:west?x-w-gap:x+gap,7,W-w-7)
   const Y=y-h-(mid?h+gap*2:gap)
   const box={x:X,y:Y,w,h,score:-40}
   if(Y>=5&&Y+h<limit&&!reserved.some(r=>overlap(box,r,4))&&!all.some(q=>overlap(box,{x:q.p[0],y:q.p[1],w:1,h:1},4)))candidates.push(box)
  }
  for(const extend of [0,16,35,55,90,125]){
   const g=gap+extend
   const rel=[[-w/2,-h-g],[g,-h/2],[-w-g,-h/2],[-w/2,g],[g,-g-h],[-g-w,-g-h],[g,g],[-g-w,g]]
   rel.forEach(([a,b],dir)=>{
    const box={x:x+a,y:y+b,w,h}
    if(box.x<6||box.x+w>W-6||box.y<5||box.y+h>limit||reserved.some(r=>overlap(box,r,4)))return
    if(all.some(q=>overlap(box,{x:q.p[0],y:q.p[1],w:1,h:1},5)))return
    let score=extend*.53+(dir===prefers[name]?(flag?-15:-8):0)+(dir>3?3:0)
    for(const r of obstacles)if(overlap(box,r,3))score+=12
    if(small&&name==='front_qian'&&Math.abs(box.x+w/2-x)>w)score+=95
    if(name==='westCamp'&&box.y<y)score+=70
    if(flag&&label==='东岸主力南移'&&box.x+box.w/2<x-8)score+=100
    if(flag){
     const u=clamp(x,box.x,box.x+w),v=clamp(y,box.y,box.y+h)
     for(let t=.1;t<1;t+=.15)if(reserved.some(r=>overlap(r,{x:x+(u-x)*t,y:y+(v-y)*t,w:1,h:1},1)))score+=55
    }
    candidates.push({...box,score})
   })
   if(candidates.some(c=>c.score<=2))break
  }
  candidates.sort((a,b)=>a.score-b.score)
  const box=candidates[0]
  if(box){reserved.push(box);layout.push({site:name,name:label,box,x,y,cross,water,exit,font:ctx.font})}
  else if(!water)layout.push({name:label,x,y,cross})
 }
 all.forEach(q=>{
  if(!linking&&(phase===3||phase===9)&&q.cross){
   const [x,y,z]=q.p
   if(z<1&&z>-1&&x>4&&x<W-4&&y>5&&y<limit&&!reserved.some(r=>overlap({x,y,w:1,h:1},r,4)))layout.push({site:q.name,name:q.name,x,y,cross:true,marker:true})
   return
  }
  if(groupFerries&&q.name==='九溪口'){
   if(q.p[0]>4&&q.p[0]<W-4&&q.p[1]>5&&!reserved.some(r=>overlap({x:q.p[0],y:q.p[1],w:1,h:1},r,4))&&q.p[1]<limit)layout.push({name:q.name,x:q.p[0],y:q.p[1],cross:true})
  }else place(q)
 })

 const water=(i,name,lon,lat)=>{
  const points=data.rivers[i];let best=0,dmin=1e9
  for(let j=0;j<points.length;j++){
   const d=(points[j][0]-lon)**2+(points[j][1]-lat)**2
   if(d<dmin){dmin=d;best=j}
  }
  place({name,p:lines['river'+i][best],water:true})
 }
 if(phase>=0||s.cam===netCam||small&&s.step===0)return
 if(index<=10)water(0,'赤 水 河',index===2||index===3?105.94:106.29,index===2||index===3?28.41:28.055)
 if(mode!=='model'&&[0,1,3].includes(index))water(1,'长 江',105.75,28.87)
 if(index>=10)water(2,'乌 江',106.77,27.31)
}
function drawLabels(){
 for(const p of layout){
  if(fieldFlags[p.site]){drawFlag(p);continue}
  const {x,y,box,cross,water,name,exit}=p
  if(box){
   const tx=clamp(x,box.x+4,box.x+box.w-4),ty=clamp(y,box.y+4,box.y+box.h-4)
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(tx,ty);paint('#081619bd',3);paint(water?'#89e6fc':'#f9ebbf',1)
  }
  if(!water){
   const r=(cross?5:3.8)*scalePx
   ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=cross?'#ffd487':'#fff9dc';ctx.fill();paint('#162220',2)
   if(cross){ctx.beginPath();ctx.arc(x,y,r+3,0,Math.PI*2);paint('#fff2c9',1.25)}
  }
  if(!box)continue
  ctx.font=p.font;ctx.textAlign='center';ctx.textBaseline='middle'
  const bx=box.x+box.w/2,by=box.y+box.h/2
  if(cross||exit||name===atEvent()?.site){
   ctx.fillStyle=name===atEvent()?.site?'#631d15f7':'#162420e6';ctx.beginPath();ctx.roundRect(box.x,box.y,box.w,box.h,3);ctx.fill();paint('#efcd8499',1)
  }else{
   ctx.strokeStyle='#09191aec';ctx.lineWidth=4.5;ctx.strokeText(name,bx,by)
  }
  ctx.fillStyle=water?'#a4f5ff':cross||exit?'#ffdea0':'#fff8df'
  ctx.fillText(name,bx,by)
 }
}
let headerBox,baseLine,topRight,overlayBounds=[]
function fadeOverlays(){
 if(clean)return
 ctx.save()
 ctx.globalCompositeOperation='destination-out'
 for(const b of overlayBounds){

  if(!b.width)continue
  ctx.save();ctx.shadowColor='#000';ctx.shadowBlur=12*dpr;ctx.fillStyle='#000a';ctx.fillRect(b.left-4,b.top-3,b.width+8,b.height+6);ctx.restore()
 }
 function blend(y1,y2,x,w){
  const g=ctx.createLinearGradient(0,y1,0,y2)
  g.addColorStop(0,'#000');g.addColorStop(1,'transparent')
  ctx.fillStyle=g;ctx.fillRect(x,Math.min(y1,y2),w,Math.abs(y1-y2))
 }
 const edge=baseLine-6
 ctx.fillStyle='#000';ctx.fillRect(0,edge,W,H)
 blend(edge,edge-46,0,W)
 for(const box of [headerBox,topRight]){
  const b=box.bottom+5
  const x=box===headerBox?0:box.left-6,w=box===headerBox?box.right+6:W-x
  ctx.fillStyle='#000';ctx.fillRect(x,0,w,b)
  blend(b,b+30,x,w)
  const side=x===0?w:x
  const g=ctx.createLinearGradient(side,0,side+(x===0?44:-44),0)
  g.addColorStop(0,'#000');g.addColorStop(1,'transparent')
  ctx.fillStyle=g;ctx.fillRect(side,0,x===0?44:-44,b)
 }
 ctx.restore()
}
let layerHidden=false
function frame(){
 const s=currentScene()
 if(dirty){
  cameraPosition()
  if(tween<.76&&!paused&&mode==='model'){
   if(!layerHidden){labels.style.opacity='0';layerHidden=true}
   dirty=false
   return
  }
  layerHidden=false;labels.style.opacity=mode==='model'&&!paused?String(1-waterAmount.value):'1'
  for(const name of Object.keys(pins))projected[name]=project(pins[name])
  for(const id of new Set([...s.history,...s.live,...s.enemy,...(s.cam===fixed?['third','feint','fourth','fourth2','toward','toward2']:[]),'river0','river1','river2']))lines[id]=paths[id].map(project)
  if(tween>.76||paused)arrange();else layout=[]
  dirty=false
  headerBox=document.querySelector('header').getBoundingClientRect()
  baseLine=document.querySelector('footer').getBoundingClientRect().top
  topRight=$('tools').getBoundingClientRect()
  overlayBounds=[$('legend'),$('scale'),$('compass'),$('storyBtn'),$('opening'),$('locator')].map(b=>b.getBoundingClientRect())
 }
 ctx.clearRect(0,0,W,H);ctx.lineCap='round';ctx.lineJoin='round'
 drawRivers()
 if(s.step!==undefined)drawMarch(s)
 else if(phase>=0){for(const id of s.history)drawTrack(id,1,true);drawField(s)}
 else if(mode==='model')drawModel()
 else {
 for(const id of s.history)drawTrack(id,1,true)
 for(const id of s.enemy)drawEnemy(id,index===9?1:prog((elapsed-lead-(index===8?1.65:0))/2.3))
 for(const id of s.live){
  const delay=(id==='fourth2'||id==='east2')?1.45:id==='diversion'?3.4:0
  const time=delay?2.1:id==='feint'?2.5:4.25
  drawTrack(id,prog((elapsed-lead-delay)/time))
 }
 }
 drawClash();fadeOverlays();drawLabels();drawLocator()
 document.querySelector('#lectureRail i').style.transform='scaleX('+lectureProgress()+')'
}
function duration(){return lead+(mode==='model'?4.65:phase>=0&&!linking?5:index===0?4.35:5.65)}
function status(){transport()}
const archive={
 5:['night','03　二渡之后　·　苟坝会议','后续史料 · 3 月苟坝夜议'],
 7:['bank','04　三渡　·　茅台实景','实景 · 茅台河岸'],
 8:['dispatch','05　四渡　·　电文摘录','史料 · 3 月 20 日电文']
}
let reading=false,storyFocus=null
function storyEntry(){
 const item=archive[storyKey()]
 $('storyBtn').hidden=!item
 $('storyName').textContent=item?.[2]||''
}
function showStory(){
 if(!archive[storyKey()]||film||clean||stopped||reading||!ready)return
 reading=true;storyFocus=document.activeElement
 const [view,chapter]=archive[storyKey()]
 $('origin').textContent=chapter
 $('story').dataset.view=view
 for(const p of $('story').querySelectorAll('article'))p.hidden=p.id!==view
 if(view==='bank'&&!$('bankPhoto').src)$('bankPhoto').src=bankImage
 body.classList.add('reading')
 $('story').hidden=false
 $('story').scrollTop=0
 $('returnMap').focus({preventScroll:true})
}
function hideStory(){
 if(!reading)return
 reading=false;last=0
 body.classList.remove('reading')
 $('story').hidden=true
 if(storyFocus&&storyFocus!==body)storyFocus.focus({preventScroll:true})
 storyFocus=null
}
function atBank(x,y){
 if(storyKey()!==7||film||clean||reading||layerHidden||tween<1)return false
 const pin=layout.find(q=>q.site==='茅台'||q.name==='茅台')
 if(!pin)return false
 const b=pin.box
 return Math.hypot(x-pin.x,y-pin.y)<14*scalePx||!!(b&&x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)
}
function enter(n,force=false,target){
 if(reading)hideStory()
 if(film){film=false;setFilmUI(false)}
 body.classList.remove('arrived');$('opening').hidden=n!==0
 const prior=currentScene()
 leg=target??(phase>=0?leg:mode==='review'?reviewSteps[n]:n===index&&!force?leg:defaults[n])
 index=clamp(n,0,scenes.length-1);storyEntry()
 const s=currentScene()
 if(force||s.cam!==prior.cam)fly(!ready)
 else if(tween<1){cam=goal.slice();tween=1}
 elapsed=0;last=0;lead=tween<1?(s.step!==undefined?.62:1.28):0;paused=false;dirty=true
 $('date').textContent=(index?'1935 年 ':'')+s.date
 $('title').textContent=s.title;$('caption').textContent=s.caption
 $('count').textContent=String(index+1).padStart(2,'0')+' / '+scenes.length
 $('prev').disabled=index===0
 $('next').firstChild.nodeValue=index===scenes.length-1?'回全景 ':'下一镜 '
 Array.from($('chapters').children).forEach((b,i)=>b.setAttribute('aria-current',i===s.chapter))
 $('legend').innerHTML=(index?'<span><i></i>红军主力</span>':'')+([8,9,10,11].includes(index)?'<span><i class="gold"></i>佯动</span>':'')+(s.enemy.length?'<span><i class="blue"></i>敌军动向</span>':'')+'<span>'+(index?'态势示意':'双环 · 渡口示意')+'</span>'
 lessonUI();campaignUI(s);lectureControls();status()
 document.dispatchEvent(new CustomEvent('chishui:scene',{detail:{index,scene:s}}))
}
function tick(now){
 if(stopped)return
 requestAnimationFrame(tick)
 if(reading||$('report').open||$('menu').open||$('info').open)return
 if(finalShow){drawFinal(now);return}
 const delta=now-last
 if(film){drawIntro(now);return}
 if(!dirty&&(paused||elapsed>=duration()||delta<(tween<1?12:30)))return
 if(paused)last=0
 const dt=last?Math.min(delta,1000)/1000:0
 last=now
 if(!paused&&elapsed<duration()){
  elapsed=Math.min(duration(),elapsed+dt*speed);clock+=dt*speed
  if(elapsed===duration())status()
 }
 if(tween<1&&!paused){
  tween=prog(tween+dt*speed/(currentScene().step===undefined?1.65:journey[leg].live.length?3.6:2.2))
  cam=origin.map((x,i)=>x+(goal[i]-x)*smooth(tween))
  const pulse=Math.sin(tween*Math.PI)
  cam[2]+=pulse*(currentScene().step===undefined?.065:.13)*goal[2]
  const route=currentScene().step===undefined?null:paths[journey[leg].live[0]]
  if(route&&tween<1){
   const f=prog((elapsed-lead)/4.9)*(route.length-1),p=route[Math.floor(f)].clone().lerp(route[Math.ceil(f)],f%1)
   cam[0]+=clamp(p.x-cam[0],-35,35)*pulse*.46
   cam[1]+=clamp(p.z-cam[1],-30,30)*pulse*.46
  }
  dirty=true
 }
 frame()
}
function resize(){
 W=innerWidth;H=innerHeight;small=W<=720||H<=520
 dpr=Math.min(window.devicePixelRatio||1,1.8,Math.sqrt(3400000/(W*H)))
 scalePx=clamp(Math.min(W/1180,H/680),.7,1.65)*(large?1.14:1)
 renderer.setPixelRatio(dpr);renderer.setSize(W,H,false)
 labels.width=Math.round(W*dpr);labels.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0)
 if(reading||finalShow){dirty=true;return}
 fly(true)
}
function handlers(){
 campaignControls();setupConsole()
 const act=(id,fn)=>$(id).onclick=e=>{fn();if(e.detail>0)e.currentTarget.blur()}
 ;chapterNames.forEach((t,i)=>{
  const b=document.createElement('button')
  b.innerHTML='<small>0'+i+'</small>'+t;b.title='数字 '+i+' · '+t
  if(i>=3){b.classList.add('archive');b.title+=' · 含'+['苟坝夜议','茅台实景','电文摘录'][i-3]}
  b.onclick=e=>{enter(scenes.findIndex(s=>s.chapter===i),true);if(e.detail>0)b.blur()}
  $('chapters').append(b)
 })
 $('storyBtn').onclick=e=>{if(e.detail)$('storyBtn').blur();showStory()};$('returnMap').onclick=hideStory
 act('opening',playIntro);act('filmPlay',toggleFilm);act('filmAgain',playIntro);act('skip',finishIntro)
 act('eco',toggleEco)
 act('deploy',toggleField)
 act('review',()=>switchMode('review'));act('model',()=>switchMode('model'))
 act('prev',()=>advance(-1))
 act('next',forward)
 act('play',()=>{if(elapsed===duration())enter(index);else{paused=!paused;last=0;dirty=true;status()}})
 act('reset',()=>{fly(true)})
 function rate(i){speed=rates[i];status()}
 act('rate',()=>rate((rates.indexOf(speed)+1)%rates.length))
 act('large',()=>{large=body.classList.toggle('large');$('large').setAttribute('aria-pressed',large);scalePx*=large?1.14:1/1.14;dirty=true})
 function toggleClean(){clean=body.classList.toggle('clean');dirty=true}
 act('clean',toggleClean);act('resume',toggleClean)
 act('full',async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
  catch{$('full').title='此环境限制全屏，请使用浏览器全屏功能';$('fsNotice').hidden=false;if(!film&&!finalShow&&!reading&&!$('info').open)showHelp()}
 })
 function showHelp(){playingBeforeHelp=!paused;paused=true;$('info').showModal();status()}
 act('help',showHelp);act('close',()=>$('info').close())
 $('info').onclose=()=>{paused=!playingBeforeHelp;last=0;status()}
 addEventListener('keydown',e=>{
  if($('menu').open)return
  if($('report').open){if(e.key.toLowerCase()==='k'){e.preventDefault();$('report').close()}return}
  if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.target.isContentEditable||e.target.closest('input,textarea,select,[role=textbox]')||$('info').open)return
  if((e.key===' '||e.key==='Enter')&&e.target.closest('button,a,summary')&&(!finalShow||e.target.matches(':focus-visible')))return
  if(e.repeat)return
  const k=({PageDown:'arrowright',PageUp:'arrowleft'})[e.key]||e.key.toLowerCase()
  if(['arrowright','arrowleft','end'].includes(k)&&e.target.matches('button'))e.target.blur()
  if(finalShow){finalKey(k,e);return}
  const action={arrowleft:'prev',arrowright:'next',' ':'play',r:'reset',l:'large',h:'clean',f:'full','?':'help'}[k]
  if(reading){
   if(k==='s'||k==='escape')hideStory()
   else if(k==='arrowright'||k==='arrowleft'){hideStory();advance(k==='arrowright'?1:-1)}
   else if(k==='h'){hideStory();toggleClean()}
   else if(k==='f')$('full').click()
   else if(k==='l')$('large').click()
   else if(k==='tab')$('returnMap').focus()
   else return
   e.preventDefault();return
  }
  if(k==='k'&&atEvent()){report();e.preventDefault();return}
  if(k==='s'&&!film&&!clean&&archive[storyKey()]){showStory();e.preventDefault();return}
  if(film){
   if(k===' '){toggleFilm()}
   else if(k==='b'||k==='i'){playIntro()}
   else if(['escape','arrowright','arrowleft','0'].includes(k)){finishIntro()}
   else if(k==='f')$('full').click()
   else if(k==='g')toggleEco()
   else return
  }
  else if(k==='end')startFinal()
  else if(k==='b')enter(index)
  else if(k==='d'||k==='escape'&&phase>=0&&!clean)toggleField()
  else if(k==='c'&&currentScene().cam===netCam){
   const n=leg===13?21:13
   if(linking)bridge(fieldOrder.indexOf('j'+n));else enter(journey[n].base,false,n)
   if(tween<1)fly(true);elapsed=duration();status()
  }
  else if(k==='c'&&phase>=0){if(synchronized())fieldStep(phase===operations.length-2?operations.length-4:operations.length-2,true)}
  else if(k==='v'||k==='a')switchMode(k==='v'?'review':'model')
  else if(k==='escape'&&mode&&!clean)switchMode('')
  else if(k==='i'&&index===0)playIntro()
  else if(k==='g')toggleEco()
  else if(action==='play'&&elapsed>=duration())enter(index);else if(action)$(action).click()
  else if(k==='escape'&&clean)toggleClean()
  else if(k==='c'&&(index===8||index===9)){enter(index===8?9:8,false,index===8?16:14);if(tween<1)fly(true);elapsed=duration();status()}
  else if(!mode&&/^[0-5]$/.test(k))$('chapters').children[Number(k)].click()
  else if(['-','=','+'].includes(k))rate(clamp(rates.indexOf(speed)+(k==='-'?-1:1),0,rates.length-1))
  else return
  e.preventDefault()
 })
 const pointers=new Map()
 const dist=()=>{const [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
 const adjust=f=>{previewMotion();tween=1;cam[2]=clamp(cam[2]*f,46,preset()[2]*1.9);dirty=true}
 canvas.oncontextmenu=e=>e.preventDefault()
 let bankPress=null
 canvas.onpointerdown=e=>{
  bankPress=!pointers.size&&e.button===0&&atBank(e.clientX,e.clientY)?[e.clientX,e.clientY]:null
  canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
 }
 canvas.onpointerup=e=>{
  pointers.delete(e.pointerId)
  if(bankPress&&Math.hypot(bankPress[0]-e.clientX,bankPress[1]-e.clientY)<6&&atBank(e.clientX,e.clientY))showStory()
  bankPress=null
 }
 canvas.onpointercancel=canvas.onlostpointercapture=e=>{pointers.delete(e.pointerId);bankPress=null}
 canvas.onpointermove=e=>{
  const q=pointers.get(e.pointerId)
  if(!q){canvas.style.cursor=atBank(e.clientX,e.clientY)?'pointer':'';return}
  if(bankPress&&Math.hypot(bankPress[0]-e.clientX,bankPress[1]-e.clientY)<6)return
  bankPress=null
  const two=pointers.size===2,before=two?dist():0
  const dx=e.clientX-q.x,dy=e.clientY-q.y
  q.x=e.clientX;q.y=e.clientY;previewMotion();tween=1;dirty=true
  if(two){if(before&&dist())adjust(before/dist());return}
  if(e.shiftKey||e.buttons===2){
   const a=cam[3]*Math.PI/180,c=Math.cos(a),s=Math.sin(a),v=cam[2]*.69/H
   cam[0]=clamp(cam[0]-(dx*c+dy*s)*v,-180,180);cam[1]=clamp(cam[1]-(dy*c-dx*s)*v,-205,205)
  }else{cam[3]-=dx*.28;cam[4]=clamp(cam[4]+dy*.2,26,89)}
 }
 canvas.addEventListener('wheel',e=>{e.preventDefault();adjust(Math.exp(clamp(e.deltaY*(e.deltaMode?15:1)*.0012,-.45,.45)))},{passive:false})
 addEventListener('resize',resize)
 document.addEventListener('visibilitychange',()=>last=0)
}
async function start(){
 try{
  const gl=canvas.getContext('webgl2',{antialias:true,alpha:false})||canvas.getContext('webgl',{antialias:true,alpha:false})
  if(!gl||(!window.WebGL2RenderingContext||!(gl instanceof WebGL2RenderingContext))&&!gl.getExtension('OES_element_index_uint'))return fail('浏览器未提供可用的 WebGL 三维绘图环境。')
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();stopped=true;fail('显卡上下文已丢失。请刷新本页，或打开原版。')})
  renderer=new THREE.WebGLRenderer({canvas,context:gl,antialias:true})
  scene=new THREE.Scene();scene.background=new THREE.Color(0x0c1d1f)
  camera=new THREE.PerspectiveCamera()
  texture=await new THREE.TextureLoader().loadAsync('data:image/jpeg;base64,'+data.texture)
  const localImage=await new THREE.ImageLoader().loadAsync('data:image/jpeg;base64,'+data.local[4])
  relief(localImage);prepare();handlers();resize();enter(0,true)
  body.classList.add('ready');$('loading').hidden=true;ready=true
  frame();requestAnimationFrame(tick)
 }catch(error){console.error(error);fail('本地地形或三维绘图初始化失败。请确认已完整复制本文件。')}
}
start()
