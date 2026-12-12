"""Run blender -b -t 2 -P bestiary.py, then node compress.cjs wild-*.glb."""
import sys,os
sys.path.insert(0,os.getcwd())
import forge as f
from mathutils import Vector
from math import sin,cos,pi
from forge import orb,loft,joint

def sweep(color,bone,points,n=7,slot='base'):
    """Taper section rings along a centreline; keep the local frame continuous."""
    start=len(f.I);axis=Vector((1,0,0))
    for j,(*pos,r) in enumerate(points):
        a=Vector(points[max(0,j-1)][:3]);b=Vector(points[min(len(points)-1,j+1)][:3])
        tangent=(b-a).normalized()
        if abs(axis.dot(tangent))>.97:axis=Vector((0,0,1)) if abs(tangent.z)<.9 else Vector((0,1,0))
        normal=tangent.cross(axis).normalized();axis=normal.cross(tangent).normalized()
        for k in range(n):
            angle=k*2*pi/n
            i=len(f.P);f.P.append(tuple(Vector(pos)+r*(axis*cos(angle)+normal*sin(angle))))
            f.JI.append((f.names.index(bone),0,0,0));f.W.append((255,0,0,0))
            f.UV.append((k/n,j/(len(points)-1)))
            for m in f.M:m.append((0,0,0))
            if j:
                h=i+1 if k<n-1 else i+1-n
                f.I.extend([i-n,h-n,h,h,i,i-n])
    f.groups.append([start,len(f.I)-start,color,slot])

def bone(name,x,y,z,parent='Chest'):
    joint(name,parent,x,y,z);f.names.append(name);return name

def head(y,z,dragon=False):
    h=bone('Mask',0,y,z)
    jaw=bone('Jaw',0,y-.12,z+.11,h)
    orb('hide',h,0,y,z,.41,.377,.421)
    orb('dark',jaw,0,y-.204,z+.394,.258,.109,.293)
    orb('light',jaw,0,y-.256,z+.445,.215,.081,.245)
    orb('light',h,0,y-.069,z+.412,.246,.139,.303)
    orb('dark',h,0,y-.023,z+.659,.173,.089,.091)
    for s in [-1,1]:
        orb('void',h,s*.209,y+.04,z+.325,.145,.105,.083,lean=s*.047)
        orb('gem',h,s*.208,y+.045,z+.389,.093,.057,.04,lean=s*.039)
        orb('void',h,s*.208,y+.044,z+.424,.014,.049,.008,n=5,m=4)
        orb('ivory',h,s*.185,y+.069,z+.433,.018,.015,.012,n=5,m=3)
        sweep('plate',h,[(s*.024,y+.076,z+.395,.029),(s*.232,y+.152,z+.315,.089),(s*.441,y+.237,z+.153,.004)])
        sweep('ivory',h,[(s*.179,y-.099,z+.55,.058),(s*.198,y-.213,z+.588,.043),(s*.172,y-.364,z+.642,.002)])
        sweep('dark',h,[(s*.208,y+.154,z,.149),(s*.33,y+.35,z-.055,.137),(s*.44,y+.636,z-.232,.002)])
        sweep('gem',h,[(s*.241,y+.274,z+.128,.073),(s*.397,y+.541,z-.12,.001)])
        for j in range(3):
            sweep('accent' if j==1 else 'plate',h,[(s*.276,y+.131-j*.137,z+.046,.154),(s*.419,y+.076-j*.156,z-.024,.12),(s*(.637-.06*j),y-.04-j*.21,z-.211,.002)])
        sweep('gold',h,[(s*.214,y+.236,z-.065,.134),(s*.519,y+.523,z-.229,.081),(s*.59,y+.78,z-.199,.003)],7,'royal')
        if dragon:
            sweep('ivory',h,[(s*.29,y+.19,z-.09,.107),(s*.52,y+.34,z-.454,.086),(s*.61,y+.49,z-.803,.004)])
    orb('gem',h,0,y+.239,z+.334,.082,.13,.043,n=5,m=4)

def legs():
    for s in [-1,1]:
        for j in range(2):
            x=.33*s;z=.566-j*1.124
            leg=bone('Paw'+str(j)+str(s),x,.942,z)
            orb('hide',leg,x,.784,z,.23,.342,.244)
            sweep('plate',leg,[(x,.849,z,.178),(x,.516,z-.114,.152),(x,.186,z+.019,.117)])
            orb('dark',leg,x,.139,z+.083,.189,.137,.236)
            for i in [-1,0,1]:
                sweep('ivory',leg,[(x+i*.088,.147,z+.216,.059),(x+i*.092,.091,z+.312,.039),(x+i*.1,.039,z+.381,.001)],5)

def wings():
    for s in [-1,1]:
        b=bone('Sail'+str(s),s*.316,1.19,-.21)
        for j in range(5):
            a=j*.285
            sweep('accent' if j%2 else 'plate',b,[(s*.25,1.177,-.144,.111),(s*(.69+.104*j),1.717-.157*j,-.338,.189),(s*(1.034+.72*sin(a)),2.594-.375*j,-.743,.004)],6)
        sweep('gold',b,[(s*.289,1.222,-.13,.146),(s*.816,1.997,-.336,.082),(s*1.23,2.602,-.561,.006)])

def prowler(drake):
    orb('hide','Chest',0,1.001,0,.472,.494,1.006)
    orb('light','Chest',0,.923,.489,.481,.532,.496)
    legs();head(1.37, .833,drake)
    for s in [-1,1]:
        for j in range(4):
            sweep('plate' if j%2 else 'hide','Chest',[(s*.251,1.339-.118*j,.57,.202),(s*.533,1.269-.122*j,.473,.159),(s*.688,1.197-.198*j,.138,.002)])
        if not drake:
            for j in range(3):
                sweep('accent','Chest',[(s*.286,1.169,.22-.26*j,.105),(s*.582,1.479,.049-.26*j,.092),(s*.68,1.677,-.102-.26*j,.001)],5)
    for j in range(5):
        sweep('accent' if j%2 else 'plate','Chest',[(0,1.323,.562-.28*j,.195),(0,1.611-.047*j,.439-.28*j,.11),(0,1.788-.048*j,.218-.28*j,.002)])
    b=bone('Tail',0,1,-.73)
    sweep('hide',b,[(0,1,-.653,.192),(0,.934,-1.11,.124),(.1,1.171,-1.457,.089),(.35,1.39,-1.731,.065)])
    sweep('accent',b,[(.286,1.319,-1.639,.051),(.386,1.491,-1.807,.163),(.56,1.736,-1.899,.002)])
    if drake:
        wings()
        for j in range(3):
            sweep('gold','Mask',[(0,1.61,1.026-.133*j,.087),(0,1.923,.896-.146*j,.051),(0,2.061,.718-.146*j,.001)],6)

def scorpion():
    orb('hide','Chest',0,.662,0,.62,.4,.95)
    for j in range(5):
        orb('plate','Chest',0,.827,.45-j*.26,.611-.05*j,.279,.246)
        orb('accent','Chest',0,1.027,.45-j*.26,.131,.109,.129,n=6,m=4)
    for s in [-1,1]:
        for j in range(4):
            z=.54-j*.352
            leg=bone('Leg'+str(j)+str(s),.401*s,.635,z)
            sweep('dark',leg,[(.385*s,.59,z,.096),(.94*s,.759,z,.112),(1.154*s,.539,z+.08,.082),(1.304*s,.014,z+.175,.006)])
            orb('accent',leg,.941*s,.759,z,.136,.132,.147,n=7,m=4)
        b=bone('Pincer'+str(s),s*.356,.61,.371)
        sweep('hide',b,[(s*.302,.61,.36,.19),(s*.886,.61,.86,.138),(s*.782,.753,1.299,.179)])
        orb('plate',b,s*.761,.757,1.326,.301,.246,.382)
        for k in [-1,1]:
            sweep('gold' if k==1 else 'light',b,[(s*.759,.761+k*.09,1.404,.152),(s*.639,.76+k*.219,1.677,.101),(s*.463,.76+k*.037,1.985,.004)])
        for j in range(3):orb('gem','Chest',s*(.091+.112*j),.744+.046*j,.899-.043*j,.057,.063,.071)
        sweep('ivory','Chest',[(s*.108,.61,.878,.101),(s*.186,.45,1.016,.07),(s*.063,.325,1.081,.002)])
    b=bone('Tail',0,.767,-.656)
    for j in range(7):
        a=j*.461
        orb('accent' if j%2 else 'plate',b,0,1.469-.797*cos(a),-.652-.716*sin(a),.239-.011*j,.254,.257)
    sweep('gold',b,[(0,2.174,-.989,.178),(0,2.399,-.527,.169),(0,2.263,-.102,.129),(0,1.884,.161,.003)])
    for s in [-1,1]:sweep('gem',b,[(0,2.294,-.57,.108),(s*.32,2.647,-.643,.001)],6,'royal')

def titan():
    c='Chest'
    orb('dark',c,0,1.319,0,.524,.621,.382)
    for j in range(4):orb('plate',c,0,1.126+j*.18,0,.47+j*.066,.207,.403,n=8,m=4)
    for s in [-1,1]:
        b=bone('Stride'+str(s),s*.308,1,0)
        sweep('dark',b,[(s*.371,.093,0,.221),(s*.4,.485,0,.257),(s*.302,.951,0,.224)],6)
        orb('plate',b,s*.378,.204,.081,.346,.217,.442,n=7,m=4)
        orb('accent',b,s*.367,.561,.175,.207,.24,.164,n=6,m=4)
        b=bone('Fist'+str(s),s*.663,1.628,0)
        sweep('dark',b,[(s*.63,1.661,0,.253),(s*.938,1.121,.046,.219),(s*1.023,.696,.302,.241)])
        for j in range(3):
            orb('plate',b,s*(.976+.039*j),1.173-.221*j,.191+.056*j,.368,.226,.372,n=7,m=4)
            orb('dark',b,s*(.932+.134*j),.536,.364,.148,.211,.228,n=6,m=4)
            sweep('accent',b,[(s*.712,1.68,-.314+j*.247,.217),(s*(1.154-.087*j),2.392-.158*j,-.313+j*.296,.002)],5)
        for j in range(2):
            orb('gold',b,s*(.984+j*.066),1.051-j*.29,.201+j*.065,.359,.079,.384,n=8,m=4,slot='royal')
        orb('plate',b,s*.723,1.682,0,.472,.359,.432,n=8,m=4)
    h=bone('Mask',0,1.839,0)
    for j in range(7):
        a=(j-3)*.396
        sweep('gold',c,[(.75*sin(a),1.79+.75*cos(a),-.376,.092),(.884*sin(a),1.79+.884*cos(a),-.376,.118),(1.079*sin(a),1.79+1.079*cos(a),-.376,.001)],5,'royal')
    for j in [-1,0,1]:
        sweep('accent',h,[(.092*j,1.855,.216,.019),(.099*j,1.981,.295,.026)],5)
    orb('dark',h,0,2.054,0,.336,.403,.297,n=8,m=5)
    for s in [-1,1]:
        orb('gem',h,.131*s,2.072,.277,.125,.047,.039,lean=.048*s)
        sweep('gold',h,[(.145*s,2.246,0,.137),(.387*s,2.564,0,.011)],5,'royal')
        sweep('plate',h,[(.029*s,2.145,.262,.062),(.226*s,2.273,.19,.138),(.331*s,2.527,.032,.001)],5)
    orb('gold',c,0,1.511,.432,.27,.354,.118,n=5,m=4)
    orb('gem',c,0,1.511,.529,.206,.282,.091,n=5,m=4)

def serpent():
    head(1.345,.175,True)
    sweep('hide','Chest',[(0,.019,-.414,.376),(0,.688,-.243,.35),(0,1.312,.094,.29)],10)
    for s in [-1,1]:
        sweep('gold','Mask',[(s*.141,1.26,.649,.035),(s*.446,1.159,.766,.029),(s*.843,1.217,.827,.025),(s*1.028,1.52,.753,.001)])
        for k in range(3):
            sweep('plate','Chest',[(s*.18,1.13-k*.211,0,.145),(s*.481,1.115-k*.211,-.097,.09),(s*.682,1.431-k*.252,-.291,.004)])
    for i in range(5):
        orb('light','Chest',0,.251+i*.208,.006+.104*i,.269,.145,.092)
    for s in [-1,1]:
        fin=bone('Sail'+str(s),0,.716,-.168)
        for j in range(3):
            sweep('accent',fin,[(0,.803,-.105-j*.097,.181),(s*(.931+j*.14),1.753-j*.419,-.25-j*.15,.002)])
    for j in range(9):
        z=-.55-.394*j;y=.092+.17*sin(j)
        b=bone('Wake'+str(j),0,y,z)
        orb('hide',b,0,y,z,.459-j*.034,.481-j*.035,.427)
        sweep('accent',b,[(0,y+.214,z,.177),(0,y+.722-.04*j,z-.215,.002)],6)

for species in ['prowler','drake','scorpion','titan','serpent']:
    f.bones.clear();joint('Root',None,0,0);joint('Chest','Root',0,1,0)
    f.names=list(f.bones);f.seg=10;f.rings=6
    f.P=[];f.I=[];f.JI=[];f.W=[];f.UV=[];f.M=[[],[]];f.groups=[]
    if species in ('prowler','drake'):prowler(species=='drake')
    elif species=='scorpion':scorpion()
    elif species=='titan':titan()
    else:serpent()
    f.export('wild-'+species+'.glb')
