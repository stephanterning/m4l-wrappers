const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');

for (const [device, names, edits] of [
    ['oxford-inflator', ['Input','Effect','Curve','Output','Effect In','Band Split','Clip 0 dB'],
        [[0,.5,3],[1,.65,65],[2,.25,-25],[3,.25,-9],[4,0,0],[5,1,1],[6,0,0]]],
    ['decapitator', ['Style','Drive','Punish','Low Cut','Tone','High Cut','Mix','AutoGain','Thump','High Cut Slope','OutputTrim'],
        [[0,.25,1],[1,.34,3.4],[2,1,1],[3,.5,Math.sqrt(20*1000)],[4,.75,6],[10,.75,-6]]],
]) {
    const dir=path.join(root,'devices',device);
    const parameters=device==='decapitator'?JSON.parse(fs.readFileSync(path.join(dir,'parameters.json'))):[];
    const dials=new Map(), live=new Map(), turns=[], writes=[], snapshots=[], pluginValues=new Map(), actives=[];
    parameters.forEach((p,i)=>{dials.set("param"+i,p.initial);live.set(i,p.initial);});
    class LiveAPI {
        constructor(_,p){this.id=p==='this_device'?1:Number(p.split(' ')[1]);}
        get(k){
            if(k==='parameters')return names.flatMap((_,i)=>['id',i+100]);
            const i=this.id-100;
            if(k==='automation_state')return i===2?1:0;
            if(k==='is_enabled')return i===3?0:1; // Controlled by a Rack Macro.
            if(k==='name')return names[i];
            if(k==='value')return live.get(i)??-1;
        }
        set(k,v){assert.equal(k,'value');live.set(this.id-100,v);writes.push(this.id-100);}
    }
    const ctx=vm.createContext({parameters, LiveAPI,
        Task:class{schedule(){throw Error('audio clock used by an editor change');}cancel(){}},
        patcher:{getnamed(n){return {getvalueof:()=>dials.get(n)??-1,message:(m,v)=>{
            if(n==='bankTurn')turns.push(m);
            if(m==='active')actives.push([n,v]);
            if(m==='set'||m==='float'||m==='int')dials.set(n,v);
        }}},bringtofront(){}},
        outlet:(port,cmd,i,v)=>{
            if(port===0&&cmd==='snapshot')snapshots.push(cmd);
            if(port===0&&cmd==='param')pluginValues.set(i,v);
        }
    });
    vm.runInContext([path.join(dir,'controller.js'),...['editor-state','missing-plugin','meter-controls'].map(f=>path.join(root,'shared',f+'.js'))].map(f=>fs.readFileSync(f,'utf8')).join('\n'),ctx);
    vm.runInContext('phase="ready";editorShowing=true',ctx);
    for(const [i,v] of edits)ctx.edited(i,v);
    assert.deepEqual(turns,['captureEditedBank']);
    ctx[turns.shift()]();
    for(const [i,,expected] of edits){
        if(i===2||i===3)assert.ok(!writes.includes(i), names[i]+' must stay with automation or its macro');
        else assert.ok(Math.abs(live.get(i)-expected)<1e-5, names[i]+' failed to reach Live');
    }
    // The vendor already applied the Macro-controlled edit. Live's value must win in the plug-in too.
    const macroValue=live.get(3)??-1;
    assert.ok(Math.abs(pluginValues.get(3)-ctx.toPlugin(3,macroValue))<1e-9, names[3]+' kept the rejected vendor value');
    assert.equal(dials.get(ctx.controlName(3)),macroValue);
    // Oxford's Live parameters carry its whole state. A bank write would add an Undo step.
    const banks=device==='oxford-inflator'?0:1;
    assert.equal(snapshots.length,banks);
    ctx.captureEditedBank();
    assert.equal(snapshots.length,banks);
    vm.runInContext('editorShowing=true;editorWindow(0)',ctx);
    assert.equal(snapshots.length,device==='oxford-inflator'?0:2, 'closing the editor saves the bank only where edits need it');
    // Undo and automation reach an Oxford parameter only while its live.* control stays active.
    actives.length=0;
    vm.runInContext('editorWindow(1)',ctx);
    const deactivated=actives.filter(([n,v])=>v===0&&!n.startsWith('match')).length;
    assert.equal(deactivated>0, device!=='oxford-inflator', 'controls deactivated while the editor is open');
    assert.equal(writes.length,edits.length-2);
    const patch=JSON.parse(fs.readFileSync(path.join(dir,'device.maxpat'))).patcher;
    for(const [id,target] of [['hostTurn','maxHostControl'],['bankTurn','ox-ctrl']]){
        assert.ok(patch.boxes.some(b=>b.box.id===id&&b.box.text==='deferlow'));
        assert.ok(patch.lines.some(l=>l.patchline.source[0]===id&&l.patchline.destination[0]===target));
    }
    assert.equal(JSON.parse(fs.readFileSync(path.join(dir,'device.json'))).product.uiQueueStartup,true);
    console.log(device+' editor changes reach Live and the saved bank with the audio clock stopped.');
}
