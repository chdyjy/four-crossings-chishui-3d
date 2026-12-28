"""Rebuild the standalone classroom map. Cache files live outside the project."""
from pathlib import Path
import sys, hashlib, urllib.request, tarfile, json, io, base64
import numpy as np
from scipy.ndimage import gaussian_filter, minimum_filter
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
import tifffile
from PIL import Image

root=Path(__file__).resolve().parent
cache=Path(sys.argv[1]); cache.mkdir(parents=True,exist_ok=True)
def obtain(name,url):
    p=cache/name
    if not p.exists():
        print("Downloading",name,flush=True)
        data=urllib.request.urlopen(url,timeout=180).read()
        p.write_bytes(data)
    return p

def tile(y,x):
    n=f'Copernicus_DSM_COG_30_N{y}_00_E{x}_00_DEM'
    p=obtain(n+'.tif',f'https://copernicus-dem-90m.s3.eu-central-1.amazonaws.com/{n}/{n}.tif')
    with tifffile.TiffFile(p) as f:
        t=f.pages[0]
        assert t.shape==(1200,1200) and t.tags[33922].value[3:5]==(x,y+1)
        assert np.allclose(t.tags[33550].value[:2],1/1200)
        return t.asarray()
def build_data():
    dem=np.block([[tile(y,x) for x in range(104,108)] for y in range(29,25,-1)])
    assert np.isfinite(dem).all() and dem.min()>0 and dem.max()<4000
    assert hashlib.sha256(dem.tobytes()).hexdigest()=='c933f69f01e428bf647fb5cb602cd31abc17906d266372326bee9fbf41b823bd', 'DSM revision changed; review before bundling'
    print('DSM',dem.shape,dem.min(),dem.max(),hashlib.sha256(dem.tobytes()).hexdigest(),flush=True)

    # Trace low-cost valley paths in the original 3 arcsec raster between river anchors.
    def snap(x,y,r):
        i,j=round((30-y)*1200),round((x-104)*1200)
        z=dem[i-r:i+r+1,j-r:j+r+1]
        v,u=np.mgrid[-r:r+1,-r:r+1]
        dy,dx=np.unravel_index((z+0.025*(u*u+v*v)).argmin(),z.shape)
        return i+dy-r,j+dx-r

    def trace(a,b):
        top,left=np.maximum(np.minimum(a,b)-200,0)
        bottom,right=np.maximum(a,b)+201
        z=dem[top:bottom,left:right]
        w=z.shape[1]
        ids=np.arange(z.size,dtype='i').reshape(z.shape)
        index=lambda p:(p[0]-top)*w+p[1]-left
        src,dst=index(a),index(b)
        rel=z-minimum_filter(z,31)
        cost=1+np.minimum(500,(rel/5)**2)
        rows=[];cols=[];weights=[]
        for di,dj in [(0,1),(1,0),(1,1),(1,-1)]:
            u=ids[0:len(z)-di,max(0,-dj):w-max(0,dj)].ravel()
            v=u+di*w+dj
            dist=(di*di+.78*dj*dj)**.5
            e=dist*(cost.ravel()[u]+cost.ravel()[v])*.5+np.abs(z.ravel()[v]-z.ravel()[u])*.6
            rows.append(u);cols.append(v);weights.append(e)
        graph=coo_matrix((np.concatenate(weights),(np.concatenate(rows),np.concatenate(cols))),shape=(z.size,z.size)).tocsr()
        _,prev=dijkstra(graph,directed=False,indices=src,return_predecessors=True)
        i=dst; points=[]
        while True:
            points.append((top+i//w,left+i%w))
            if i==src:break
            i=prev[i];assert i>=0
        return points[::-1]

    def river(name,anchors):
        points=[]
        anchors=[snap(*p) for p in anchors]
        for a,b in zip(anchors,anchors[1:]):
            part=trace(a,b)
            points+=part[:-1]
            heights=dem[tuple(np.array(part).T)]
            print(name,a,b,'m',round(heights[0]),round(heights[-1]),'peak',round(max(heights)),flush=True)
        points.append(anchors[-1])
        y,x=np.array(points).T
        return np.round(np.stack((104+x/1200,30-y/1200),axis=1),5)

    def streams():
        return [
            river('赤水河',[(105.71,27.706,35),(105.972,27.745,40),(106.21,27.77,65),(106.369,27.857,12),(106.17,28.15,24),(106.038,28.14,16),(105.995,28.28,17),(105.976,28.341,30),(105.70,28.59,46),(105.844,28.803,20)]),
            river('长江',[(104.65,28.77,65),(105.23,28.75,65),(105.44,28.87,22),(105.844,28.803,20),(106.25,29.28,38),(106.55,29.56,30)]),
            river('乌江',[(106.394,27.111,15),(106.48,27.2,37),(106.60,27.27,32),(106.77,27.3,32),(107.40,27.31,30)])]

    paths=streams()
    sites={}
    for k,x,y in [('土城',105.995,28.28),('茅台',106.369,27.857),('太平渡',106.038,28.14),('二郎滩',106.17,28.15),('九溪口',106.064,28.146),('乌江',106.55,27.25)]:
        path=paths[2 if k=='乌江' else 0]
        dist=np.linalg.norm((path-[x,y])*[98.3,111.2],axis=1)
        a,b=path[dist.argmin()]
        sites[k]=[float(a),float(b)]
        print(k,sites[k],round(dist.min(),2),'km',round(dem[round((30-b)*1200),round((a-104)*1200)]),'m')
    np.savez(cache/'rivers.npz',*paths)

    # Both textures and mesh are sampled from the same point grid (north to south).
    def make_relief():
        a=gaussian_filter(dem,.85)[::2,::2]
        slope=np.zeros_like(a)
        for radius,wt in [(0,.55),(2,.30),(7,.15)]:
            dy,dx=np.gradient(gaussian_filter(a,radius))
            slope+=wt*np.tanh((dx+dy)/90)
        stops=[0,250,550,900,1250,1700,2250,3000]
        colors=np.array([[25,60,65],[37,77,77],[49,93,83],[76,111,88],[113,131,96],[155,149,108],[185,161,116],[219,192,156]])
        img=np.stack([np.interp(a,stops,ch) for ch in colors.T],axis=2)
        img+=slope[:,:,None]*[66,63,49]
        img+=np.minimum(0,slope[:,:,None])*[3,-6,-18]
        out=io.BytesIO()
        Image.fromarray(np.clip(img,0,255).astype('uint8')).save(out,format='JPEG',quality=94,subsampling=0)
        return out.getvalue()

    relief=make_relief()
    # 0.6 degree close-up centered on the Maotai reach. The 6:1 ratio
    # puts its perimeter exactly on global mesh edges.
    xi,yi,span=413,352,120
    x0,y0,s=xi*6,yi*6,span*6
    area=dem[y0:y0+s+1,x0:x0+s+1]
    fine=np.rint(gaussian_filter(area,.65)).astype('<u2')
    gy,gx=np.gradient(gaussian_filter(area,.5))
    relief_detail=np.clip(128+np.tanh((gx+gy)/51)*103,0,255).astype('uint8')
    shade=io.BytesIO()
    Image.fromarray(relief_detail).save(shade,format='JPEG',quality=93)
    print('Closeup',fine.shape,fine.min(),fine.max())
    grid=np.rint(gaussian_filter(dem,2)[::6,::6]).astype('<u2')
    print('Mesh',grid.shape,grid.min(),grid.max(),'texture',len(relief))
    def encode(b):return base64.b64encode(b).decode()
    def simplify(r):
        indexes=set(range(0,len(r),3))|{len(r)-1}
        for site in sites.values():
            match=np.flatnonzero(np.all(r==site,axis=1))
            indexes.update(match.tolist())
        return r[sorted(indexes)].tolist()
    data={'local':[xi,yi,span,encode(fine.tobytes()),encode(shade.getvalue())],'rivers':[simplify(r) for r in paths],'sites':sites,'dem':encode(grid.tobytes()),'texture':encode(relief)}
    (cache/'terrain.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')))

def bundle():
    archive=obtain('three.tgz','https://registry.npmjs.org/three/-/three-0.160.1.tgz')
    assert hashlib.sha256(archive.read_bytes()).hexdigest()=='d462f9bb4a53d0a75f5ebba49ec1c69847f166cd1bd6cbfdd98ce0b5b7988609'
    with tarfile.open(archive) as tar:
        js=tar.extractfile('package/build/three.min.js').read().decode()
        license_text=tar.extractfile('package/LICENSE').read().decode()
    # Keep upstream MIT notice and UMD expression; drop the browser build deprecation warning.
    js='!'+js[js.index('/**'):]
    photo=obtain('maotai-2016.jpg','https://upload.wikimedia.org/wikipedia/commons/6/60/Chishui_River_Bank_in_Maotai%28Moutai%29_Town%2C_Renhuai_City%2C_Zunyi%2C_Guizhou.jpg').read_bytes()
    assert hashlib.sha256(photo).hexdigest()=='0603d47e8dfb1caf1b5412e11b98f6ba32fa2099f188ab5b29ff77928ec59fc9'
    page=(root/'viewer.html.in').read_text()
    page=page.replace('@@LANTERN@@',(root/'lantern.svg').read_text())
    page=page.replace('@@PHOTO@@',base64.b64encode(photo).decode())
    for pattern,content in [('@@THREE@@',js),('@@LICENSE@@',license_text),('@@SCENES@@',(root/'scenes.js').read_text()),('@@SEARCH@@',(root/'search.js').read_text()),('@@FIELD@@',(root/'deployment.js').read_text()),('@@REVIEW@@',(root/'review.js').read_text()),('@@BATTLES@@',(root/'battles.js').read_text()),('@@CAMPAIGN@@',(root/'campaign.js').read_text()),('@@CONSOLE_CSS@@',(root/'lecture.css').read_text()),('@@CONSOLE@@',(root/'lecture.js').read_text()),('@@FINALE@@',(root/'finale.js').read_text()),('@@APP@@',(root/'app.js').read_text()),('@@DATA@@',(cache/'terrain.json').read_text())]:
        assert page.count(pattern)==1
        page=page.replace(pattern,content)
    (root.parent/'四渡赤水·实景地形沙盘.html').write_text(page)
if "--reuse" not in sys.argv:build_data()
bundle()
