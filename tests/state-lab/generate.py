"""Generate isolated, silent state-recall probes. No dependency on production controllers."""
import sys, json, argparse
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(ROOT))
from build import freeze

def probe(out,label,name="Oxford Inflator",visibility=1,autosave=0,panel=None,dynamic=False,feedback='always'):
    p=json.loads((ROOT/'devices/oxford-inflator/device.maxpat').read_text())['patcher']
    old={b['box']['id']:b['box'] for b in p['boxes']}
    p.update(boxes=[],lines=[],parameters={},dependency_cache=[],devicewidth=185,rect=[0,0,185,169],openrect=[0,0,185,169],
             description="Silent VST3 recall experiment",digest=label,tags="State Lab")
    def add(id,kind,text=None,r=None,**kw):
        n=len(p['boxes'])
        b=dict(id=id,maxclass=kind,patching_rect=[10+160*(n%4),200+45*(n//4),150,22],**kw)
        if text is not None:b['text']=text
        if r:b.update(presentation=1,presentation_rect=r)
        p['boxes'].append({'box':b})
        return b
    def wire(src,i,dst,j=0):
        p['lines'].append({'patchline':dict(source=[src,i],destination=[dst,j])})
    h=old['maxPlugin']
    plug='' if dynamic else ' "C74_VST3:/'+name+'"'
    h['text']=f'vst~ 2 2{plug} @prefer VST3 @autosave {autosave} @parameter_enable 1'
    h['saved_attribute_attributes']['valueof'].update(parameter_longname="Lab host",parameter_shortname="Host",parameter_invisible=visibility)
    p['parameters']['maxPlugin']=['Lab host','Host',0]
    p['boxes'].append({'box':h})
    cfg=dict(name=name,label=label,log=str(out/'events.jsonl'),dynamic=dynamic,panel=panel,
             feedback=feedback,target='Dry Wet' if name=='Spectre' else 'Effect')
    script="const cfg="+json.dumps(cfg)+";\n"+Path(__file__).with_name('observe.js').read_text()
    add('observer','v8.codebox',code=script,numinlets=3,numoutlets=1,outlettype=[''],varname='observer',saved_object_attributes={'parameter_enable':0})
    add('start','newobj','live.thisdevice')
    add('boot','message','boot')
    wire('start',0,'boot');wire('boot',0,'observer')
    wire('observer',0,'maxPlugin');wire('maxPlugin',2,'observer',1);wire('maxPlugin',3,'observer',2)
    add('in','newobj','plugin~')
    add('tone','newobj','cycle~ 997')
    add('amp','newobj','*~ 0.05')
    add('silence','newobj','*~ 0.')
    add('out','newobj','plugout~')
    add('meter','newobj','peakamp~ 250')
    add('level','newobj','prepend level')
    wire('tone',0,'amp')
    for ch in range(2):
        wire('amp',0,'maxPlugin',ch);wire('silence',0,'out',ch)
    wire('maxPlugin',0,'silence');wire('maxPlugin',0,'meter');wire('meter',0,'level');wire('level',0,'observer')
    add('title','comment',label,[6,2,109,20])
    add('retry','message','retry',[122,2,54,20])
    wire('retry',0,'observer')
    if name=='StateLabGain':
        add('scan','message','scan 0',[111,128,60,21])
        wire('scan',0,'maxPlugin')
    for id,op,x,y,w in [('show','open',7,26,52),('close','wclose',65,26,60),('read','check',130,26,49),
                        ('a','testA',7,54,49),('b','testB',61,54,49),('unload','unplug',116,54,62)]:
        add(id,'message',op,[x,y,w,21])
        wire(id,0,'maxPlugin' if id in ('show','close','unload') else 'observer')
    add('display','comment','Waiting',[6,80,172,20],varname='display')
    add('metertext','comment','Peak',[6,100,172,20],varname='metertext')
    if panel is not None:
        add('dial','live.numbox',r=[8,129,78,24],varname='dial',parameter_enable=1,numinlets=1,numoutlets=2,outlettype=['','float'],
            saved_attribute_attributes={'valueof':dict(parameter_longname='Lab Effect',parameter_shortname='Lab Effect',
                parameter_mmin=0.,parameter_mmax=100.,parameter_type=0,parameter_unitstyle=5,parameter_modmode=0,
                parameter_initial=[11.],parameter_initial_enable=1,parameter_invisible=panel,
                **({'parameter_visible_undoable':0} if panel==4 else {}))})
        p['parameters']['dial']=['Lab Effect','Lab Effect',0]
        add('ui','newobj','prepend panelEdit')
        wire('dial',0,'ui');wire('ui',0,'observer')
        add('caption','comment','Effect %',[90,129,85,23])
    freeze(p,out/(label+'.amxd'),[])
    print(label)
if __name__=='__main__':
    a=argparse.ArgumentParser()
    a.add_argument('--output',type=Path,default=ROOT/'build/State Lab Project')
    a.add_argument('--fixture',action='store_true',help='Build only the removable VST3 probe')
    args=a.parse_args()
    out=args.output.resolve()
    out.mkdir(exist_ok=True,parents=True)
    (out/'events.jsonl').touch()
    if args.fixture:
        probe(out,'Lab Gain','StateLabGain',dynamic=True)
        sys.exit()
    probe(out,'Lab Oxford')
    probe(out,'Lab Hidden',visibility=2)
    probe(out,'Lab Snapshot',autosave=1)
    probe(out,'Lab Spectre','Spectre')
    probe(out,'Lab Dynamic',dynamic=True)
    probe(out,'Lab Panel',panel=2)
    probe(out,'Lab Mapped',panel=0)
    probe(out,'Lab Visible',panel=4)
    probe(out,'Lab Guard',panel=0,feedback='changed')
    probe(out,'Lab Split',panel=0,feedback='never')
