"""Original Sunwake adventurer. Run blender -b -t 2 -P forge.py from this folder.
Y up, +Z forward. Export indexed glTF directly for stable wardrobe ranges."""
import bpy, math, struct, json, gzip, pathlib
from math import sin,cos,pi
from mathutils import Vector
bones={}
def joint(n,parent,x,y,z=0): bones[n]=(parent,(x,y,z))
joint('Root',None,0,0)
joint('Hips','Root',0,.88)
joint('Spine','Hips',0,1.01)
joint('Chest','Spine',0,1.25)
joint('Neck','Chest',0,1.47)
joint('Head','Neck',0,1.53)
joint('Fringe','Head',0,1.73)
joint('Sash','Hips',.14,1.02,.10)
for s in [-1,1]:
    def J(n,p,x,y,z=0):joint(n+str(s),p if p in bones else p+str(s),x*s,y,z)
    J('Clav','Chest',.095,1.414)
    J('Arm','Clav',.199,1.405)
    J('Fore','Arm',.253,1.136,.002)
    J('Hand','Fore',.276,.949,.044)
    J('Grip','Hand',.277,.879,.06)
    for f in range(5):
        prev='Hand'
        for j in range(3):
            n='Digit%d_%d_'%(f,j)
            J(n,prev,.274,.886-j*.022,.019+f*.018);prev=n
    J('Thigh','Hips',.101,.899)
    J('Shin','Thigh',.111,.506,.023)
    J('Foot','Shin',.115,.092)
    J('Toe','Foot',.115,.042,.12)
    J('Hem','Hips',.12,1,-.06)
    J('Ear','Head',.115,1.64)
    J('Wing','Chest',.14,1.36,-.12)
assert 50<=len(bones)<=70
# Sweep elliptical sections. Each row is height, radii, offsets and a joint.
def loft(tone,bone,rows,n=None,slot='base',arc=(-pi,pi),fold=0):
    start=len(I);n=n or seg
    for j,row in enumerate(rows):
        y,w,d,x,z,*rest=row
        bind=rest[0] if rest else bone
        if type(bind)==tuple: a,b,t=bind
        else:a=b=bind;t=0
        for k in range(n+1):
            u=k/n;ang=arc[0]+u*(arc[1]-arc[0])
            r=1+fold*sin(ang*7+j*.6)
            xx=x+w*sin(ang)*r;zz=z+d*cos(ang)*r
            if slot in ['eye','lid','brow']:
                zz+=.0045-(abs(xx)-.044)*.36
                if slot=='eye':zz+=.003
            if slot=='scar':zz+=.004
            if slot=='eye':
                y0=y;y+=.14*(abs(xx)-.044)
            idx=len(P);P.append((xx,y,zz))
            JI.append((names.index(a),names.index(b),0,0));W.append((round((1-t)*255),round(t*255),0,0))
            UV.append((u,j/(len(rows)-1)))
            blink=1.65-y if slot=='eye' else 0
            smile=abs(xx)*.34 if slot=='mouth' else 0
            M[0].append((0,blink,0));M[1].append((0,smile,0))
            if slot=='eye':y=y0
            if j and k:
                l=idx-n-2;I.extend([l,l+1,idx,l,idx,idx-1])
    groups.append([start,len(I)-start,tone,slot])
def orb(c,b,x,y,z,w,h,d,slot='base',n=None,m=None,lean=0):
    rows=[];m=m or rings
    for i in range(m+1):
        a=pi*(i/m-.5);q=max(.004,cos(a))
        rows.append((y+h*sin(a),w*q,d*q,x+lean*sin(a),z))
    loft(c,b,rows,n,slot)
def rod(c,b,p,q,r,slot='base',n=6):
    x,y,z=p;u,v,w=q
    if y>v:x,y,z,u,v,w=u,v,w,x,y,z
    loft(c,b,[(y,r,r,x,z),(v,r,r,u,w)],n,slot)
def build():
    h='Head';c='Chest';p='Hips'
    # Sculpt chin, cheekbones and forehead
    loft('skin',h,[(1.512,.005,.006,0,.05),(1.524,.047,.058,0,.043),(1.559,.085,.092,0,.021),(1.613,.111,.112,0,.009),(1.664,.118,.114,0,.006),(1.72,.114,.112,0,0),(1.779,.075,.078,0,0),(1.79,.001,.001,0,0)],seg*2)
    loft('skin','Neck',[(1.398,.084,.079,0,0),(1.476,.059,.061,0,0),(1.564,.063,.06,0,0)])
    loft('skin',h,[(1.594,.002,.003,0,.124),(1.602,.014,.017,0,.121),(1.635,.003,.006,0,.116)],6)
    for s in [-1,1]:
        orb('skin',h,s*.111,1.615,0,.023,.039,.023)
        orb('gold',h,s*.123,1.576,.011,.009,.019,.01,'jewel',6,4)
        orb('white',h,s*.048,1.645,.103,.036,.022,.011,'eye',10,5)
        orb('iris',h,s*.044,1.645,.112,.017,.021,.007,'eye',8,5)
        orb('ink',h,s*.044,1.646,.118,.009,.016,.004,'eye',6,4)
        orb('white',h,s*.039,1.654,.122,.004,.005,.002,'eye',5,3)
        rod('ink',h,(s*.011,1.658,.12),(s*.09,1.67,.111),.005,'lid')
        rod('hair',h,(s*.016,1.675,.12),(s*.087,1.70,.105),.006,'brow')
        rod('ink',h,(0,1.566,.117),(s*.03,1.569,.111),.0025,'mouth')
        rod('mark',h,(s*.058,1.59,.105),(s*.079,1.62,.096),.003,'scar')
        rod('mark',h,(s*.05,1.61,.111),(s*.079,1.599,.097),.0025,'scar')
        orb('hair',h,s*.039,1.544,.093,.041,.021,.016,'beard',8,4,s*.019)
    loft('hair',h,[(1.63,.123,.113,0,-.027),(1.71,.141,.145,0,-.012),(1.79,.119,.121,0,-.013),(1.835,.054,.069,0,-.017),(1.843,.001,.001,0,0)],seg+4,'hair')
    for s in [-1,1]:
        for j in range(3):
            loft('hair',h,[(1.552+.042*j,.001,.001,s*(.177+.013*j),-.108),(1.604+.039*j,.043,.039,s*.116,-.081),(1.69+.03*j,.047,.047,s*.101,-.06)],small,'spikes')
    for j in range(14 if lod!=2 else 10):
        a=2*pi*j/(14 if lod!=2 else 10);x=sin(a);z=cos(a)
        tip=1.56+.132*max(0,z)**4+.021*sin(j*12.3)
        loft('hair','Fringe',[(tip,.001,.001,x*.155-.048,z*.155),(tip+.069,.037,.028,x*.14-.018,z*.15),(1.722,.049,.037,x*.129,z*.137),(1.78,.055,.048,x*.094+.022,z*.1),(1.822,.006,.006,x*.036,z*.03)],small,'locks')
        if z<.8 or j%2:
            loft('shine',h,[(1.693,.014,.012,x*.105,z*.103),(1.751,.054,.046,x*.121,z*.118),(1.783,.032,.029,x*.148-.013,z*.134),(1.808+.037*sin(a*5),.001,.001,x*.216-.048,z*.179)],small,'spikes')
    orb('hair',h,0,1.724,-.169,.079,.091,.081,'bun')
    loft('hair',h,[(1.31,.004,.005,.074,-.239),(1.45,.073,.056,.03,-.196),(1.7,.121,.073,0,-.111)],seg,'long')
    loft('coat',h,[(1.711,.149,.151,0,0),(1.722,.214,.191,0,0),(1.745,.216,.194,0,0),(1.75,.142,.14,0,0),(1.856,.124,.121,0,0),(1.863,.002,.002,0,0)],seg+4,'hat')
    loft('gold',h,[(1.747,.15,.148,0,0),(1.774,.147,.145,0,0)],seg+4,'hat')
    body=[(.979,.15,.105,0,0,p),(1,.135,.099,0,0,p),(1.066,.128,.092,0,0,'Spine'),(1.145,.142,.099,0,0,'Spine'),(1.245,.176,.12,0,.002,('Spine',c,.65)),(1.345,.201,.132,0,0,c),(1.408,.192,.106,0,0,c),(1.445,.074,.064,0,0,c)]
    loft('shirt',c,body,seg+4,'shirt',fold=.025)
    loft('skin',c,body,seg+4,'torso')
    for s in [-1,1]:
        def B(n):return n+str(s)
        A=B('Arm');F=B('Fore');H=B('Hand');L=B('Thigh');K=B('Shin');D=B('Foot')
        arc=(.41,pi+.03) if s>0 else (-pi-.03,-.41)
        loft('coat',c,[(y,w+.019,d+.022,x,z,b) for y,w,d,x,z,b in body[1:]],seg,'coat',arc,.018)
        for f in [.415,.53]:
            loft('gold' if f<.5 else 'lining',c,[(y,.006 if f<.5 else .014,.009,s*(w+.024)*sin(f),z+(d+.026)*cos(f),b) for y,w,d,x,z,b in body[1:]],small,'coat')
        loft('lining',c,[(1.285,.004,.004,.078*s,.134),(1.397,.044,.027,.104*s,.113),(1.465,.039,.041,.088*s,.048),(1.502,.003,.005,.135*s,.025)],small,'coat')
        for j in range(3):orb('gold',c,s*(.103+j*.019),1.195+j*.073,.116,.012,.013,.009,'coat',small,3)
        hem=[(.554,.309,.219,0,-.069),(.589,.301,.215,0,-.066),(.785,.236,.17,0,-.034),(.932,.197,.15,0,-.011),(1.018,.158,.13,0,0,p)]
        arc=(.93,pi+.018) if s>0 else (-pi-.018,-.93)
        loft('coat',B('Hem'),hem[1:],seg,'tails',arc,.044)
        loft('gold',B('Hem'),hem[:2],seg,'tails',arc,.044)
        loft('coat',A,[(1.134,.079,.08,.252*s,0),(1.175,.096,.096,.245*s,0),(1.192,.083,.085,.244*s,0),(1.306,.082,.083,.22*s,0),(1.386,.096,.099,.2*s,0),(1.44,.078,.081,.188*s,0),(1.464,.001,.001,.173*s,0)],seg,'sleeve',fold=.045)
        loft('lining',A,[(1.112,.074,.078,.254*s,0),(1.127,.096,.096,.253*s,0),(1.159,.099,.099,.25*s,0),(1.17,.086,.085,.25*s,0)],seg,'sleeve',fold=.035)
        loft('skin',A,[(1.109,.056,.057,.254*s,0),(1.29,.067,.068,.221*s,0),(1.413,.078,.073,.193*s,0),(1.454,.008,.009,.18*s,0)],seg,'bare')
        loft('skin',F,[(.921,.036,.034,.277*s,.05),(.986,.043,.043,.272*s,.036),(1.073,.061,.06,.259*s,.015),(1.139,.052,.055,.253*s,0),(1.179,.044,.043,.247*s,0,A)],seg)
        for y,col in [(.948,'gold'),(.971,'leather')]:
            loft(col,F,[(y,.047,.05,.275*s,.041),(y+.021,.049,.052,.273*s,.037)],seg)
        orb('hand',H,.277*s,.912,.052,.039,.063,.051)
        for f in range(5):
            z=.019+f*.018
            if f==4:
                loft('hand',H,[(.851,.004,.005,.247*s,.111,'Digit4_2_'+str(s)),(.872,.017,.016,.255*s,.106,'Digit4_1_'+str(s)),(.908,.021,.019,.27*s,.089,'Digit4_0_'+str(s)),(.926,.013,.012,.27*s,.079)],small)
                continue
            loft('hand',H,[(.81+abs(f-2)*.011,.005,.006,.256*s,z,'Digit%d_2_'%f+str(s)),(.842+abs(f-2)*.009,.012,.011,.273*s,z,'Digit%d_1_'%f+str(s)),(.884,.015,.012,.28*s,z,'Digit%d_0_'%f+str(s)),(.905,.011,.012,.281*s,z)],small)
        loft('pants',L,[(.444,.091,.089,.111*s,.02,K),(.501,.106,.105,.111*s,.022,(L,K,.42)),(.545,.119,.113,.11*s,.022),(.582,.106,.109,.109*s,.02),(.659,.114,.113,.107*s,.015),(.822,.109,.12,.101*s,0),(.916,.103,.113,.096*s,0),(.976,.077,.089,.084*s,0,p)],seg,fold=.035)
        loft('lining',K,[(.433,.086,.085,.111*s,.017),(.453,.105,.107,.111*s,.018),(.49,.114,.115,.111*s,.021)],seg,'cuffs',fold=.057)
        loft('skin',K,[(.075,.042,.047,.115*s,0),(.196,.05,.05,.115*s,0),(.33,.071,.071,.112*s,-.004),(.479,.062,.063,.111*s,.021)],seg,'leg')
        loft('leather',K,[(.067,.061,.073,.115*s,0),(.153,.059,.061,.115*s,0),(.354,.087,.086,.112*s,0),(.402,.099,.098,.112*s,.004),(.457,.089,.091,.111*s,.011)],seg,'boot')
        for y in [.113,.156]:
            loft('leather',K,[(y,.061,.065,.115*s,0),(y+.021,.059,.063,.115*s,0)],seg)
        loft('leather',D,[(0,.057,.122,.115*s,.059),(.029,.072,.134,.115*s,.059),(.051,.068,.131,.115*s,.058),(.085,.061,.084,.115*s,.017),(.112,.042,.048,.115*s,0)],seg)
        loft('gold',D,[(.041,.072,.066,.115*s,.117),(.076,.059,.032,.115*s,.111)],seg)
    loft('pants',p,[(.805,.135,.08,0,0),(.872,.199,.127,0,0),(.96,.182,.129,0,0),(.998,.164,.12,0,0)],seg)
    for j in range(3):
        y=.965+j*.033
        loft('sash',p,[(y,.17,.13,0,0),(y+.017,.178,.14,0,0),(y+.043,.166,.134,0,0)],seg+4,fold=.017)
    orb('gold',p,.123,1.023,.099,.048,.044,.036)
    loft('sash','Sash',[(.525,.026,.012,.242,.148),(.714,.054,.021,.181,.166),(.997,.046,.03,.13,.113)],small,'ribbon')
    orb('gold',c,0,1.319,.146,.038,.043,.012,'jewel')
    orb('iris',c,0,1.319,.158,.021,.025,.011,'jewel')
    for s in [-1,1]:rod('leather',c,(0,1.335,.168),(.069*s,1.446,.096),.006,'jewel')
    for s in [-1,1]:
        loft('gold',h,[(1.724,.055,.061,.099*s,0),(1.815,.044,.045,.141*s,-.02),(1.949,.001,.001,.172*s,-.083)],5,'horn')
        for j in range(4):
            loft('aura','Wing'+str(s),[(1.2,.026,.04,.116*s,-.129),(1.39-j*.079,.111,.04,(.355+j*.042)*s,-.187),(1.94-j*.219,.001,.001,(.709+j*.014)*s,-.362)],5,'wings')
        for j in range(3):
            loft('gold','Hand'+str(s),[(.746,.001,.001,.257*s,.065+j*.018),(.852,.016,.016,.281*s,.021+j*.022),(.891,.012,.011,.278*s,.02+j*.019)],4,'claws')
    loft('aura',p,[(.31,.012,.009,.22,-.774),(.417,.078,.064,.182,-.646),(.474,.053,.049,.152,-.617),(.761,.056,.053,.073,-.331),(.922,.072,.07,0,-.108)],7,'tail')
    # A complete sea-drake head replaces the face during Dragon form.
    loft('aura',h,[(1.512,.048,.048,0,.042),(1.543,.088,.117,0,.106),(1.59,.1,.126,0,.114),(1.628,.083,.077,0,.099),(1.736,.038,.041,0,.094)],8,'drake')
    for s in [-1,1]:
        orb('ink',h,.044*s,1.589,.222,.017,.009,.008,'drake',6,3)
        orb('gold',h,.083*s,1.656,.127,.039,.013,.014,'drake',6,4,.014*s)
        loft('white',h,[(1.51,.001,.001,s*.063,.197),(1.557,.014,.012,s*.067,.197)],5,'drake')
        for j in range(3):
            loft('aura',h,[(1.569+j*.028,.012,.01,s*.084,.036),(1.617+j*.036,.036,.041,s*.114,.02),(1.663+j*.047,.001,.001,s*.206,-.087)],5,'drake')
        loft('skin',h,[(1.61,.012,.016,s*.114,0),(1.647,.036,.031,s*.134,0),(1.752,.001,.001,s*.197,-.024)],6,'ears')
    orb('leather',c,0,1.24,-.158,.185,.221,.066,'pack')
    orb('gold',c,0,1.248,-.217,.102,.115,.02,'pack')
def export(filename=None):
    mesh=bpy.data.meshes.new('Sunwake')
    mesh.from_pydata(P,[],[I[i:i+3] for i in range(0,len(I),3)])
    assert not mesh.validate() and len(mesh.polygons)==len(I)//3
    mesh.update()
    data=bytearray();views=[];acc=[]
    def add(rows,typ,code='f',norm=False):
        while len(data)%4:data.append(0)
        offset=len(data)
        for row in rows:data.extend(struct.pack('<'+code*len(row),*row))
        a=dict(bufferView=len(views),componentType={'f':5126,'H':5123,'B':5121}[code],count=len(rows),type=typ)
        if norm:a['normalized']=True
        if typ=='VEC3':
            a.update(min=list(map(min,zip(*rows))),max=list(map(max,zip(*rows))))
        views.append(dict(buffer=0,byteOffset=offset,byteLength=len(data)-offset))
        acc.append(a);return len(acc)-1
    # Average seam normals before export.
    normals={}
    for v in mesh.vertices:normals.setdefault(tuple(v.co),Vector()).__iadd__(v.normal)
    N=[tuple(normals[tuple(v.co)].normalized()) for v in mesh.vertices]
    attrs=dict(POSITION=add(P,'VEC3'),NORMAL=add(N,'VEC3'),TEXCOORD_0=add(UV,'VEC2'),JOINTS_0=add(JI,'VEC4','B'),WEIGHTS_0=add(W,'VEC4','B',True))
    targets=[dict(POSITION=add(m,'VEC3')) for m in M]
    prim=dict(attributes=attrs,indices=add([(i,) for i in I],'SCALAR','H'),targets=targets,material=0)
    nodes=[];inv=[]
    for n,(parent,pos) in bones.items():
        origin=bones[parent][1] if parent else (0,0,0)
        node=dict(name=n,translation=[a-b for a,b in zip(pos,origin)])
        children=[names.index(k) for k,(pn,_) in bones.items() if pn==n]
        if children:node['children']=children
        nodes.append(node)
        x,y,z=pos;inv.append((1,0,0,0,0,1,0,0,0,0,1,0,-x,-y,-z,1))
    skin=dict(joints=list(range(len(nodes))),skeleton=0,inverseBindMatrices=add(inv,'MAT4'))
    nodes.append(dict(name='Voyager',mesh=0,skin=0,extras=dict(parts=groups)))
    gl=dict(asset=dict(version='2.0',generator='Sunwake / Blender'),scene=0,scenes=[dict(nodes=[0,len(nodes)-1])],nodes=nodes,skins=[skin],meshes=[dict(primitives=[prim],weights=[0,0],extras=dict(targetNames=['Blink','Smile']))],materials=[dict(doubleSided=True,pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=.68))],accessors=acc,bufferViews=views,buffers=[dict(byteLength=len(data))])
    meta=json.dumps(gl,separators=(',',':')).encode()
    meta+=b' '*(-len(meta)%4);data+=b'\0'*(-len(data)%4)
    blob=struct.pack('<4sIII4s',b'glTF',2,28+len(meta)+len(data),len(meta),b'JSON')+meta+struct.pack('<I4s',len(data),b'BIN\0')+data
    file=pathlib.Path(filename or 'voyager%d.glb'%lod);file.write_bytes(blob)
    print(file,len(bones),len(I)//3,sum(k for _,k,_,slot in groups if slot not in ['hat','pack','bare','boot','bun','long','torso','beard','wings','claws','tail','horn','drake','ears'])//3,len(gzip.compress(blob)))
    bpy.data.meshes.remove(mesh)
names=list(bones)
if __name__=='__main__':
    for lod,(seg,rings,small) in enumerate([(22,11,10),(11,6,6),(5,3,4)]):
        P=[];I=[];JI=[];W=[];UV=[];M=[[],[]];groups=[]
        build();export()
