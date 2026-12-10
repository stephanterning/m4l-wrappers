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
    const direct=device==='oxford-inflator';
    const dials=new Map(), live=new Map(), turns=[], writes=[], snapshots=[], pluginValues=new Map(), actives=[], sent=[];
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
            if(port===0&&cmd==='param'){pluginValues.set(i,v);sent.push(i);}
        }
    });
    vm.runInContext([path.join(dir,'controller.js'),...['editor-state','missing-plugin','meter-controls'].map(f=>path.join(root,'shared',f+'.js'))].map(f=>fs.readFileSync(f,'utf8')).join('\n'),ctx);
    // Oxford does not track its window, so its edits must reach Live without it.
    vm.runInContext('phase="ready";editorShowing='+!direct,ctx);
    for(const [i,v] of edits)ctx.edited(i,v);
    if(direct){
        // Oxford writes vendor edits to Live at once. Only the Macro correction waits for the
        // next UI turn, because the plug-in can override a write sent while it reports.
        assert.deepEqual(turns,['returnRejectedEdits']);
        assert.ok(!sent.includes(3),'the Macro value was sent inside the plug-in report');
        ctx[turns.shift()]();
    }
    else{assert.deepEqual(turns,['captureEditedBank']);ctx[turns.shift()]();}
    for(const [i,,expected] of edits){
        // Like a direct VST3, an Oxford editor edit takes over automation.
        if(i===3||i===2&&!direct)assert.ok(!writes.includes(i), names[i]+' must stay with automation or its macro');
        else assert.ok(Math.abs(live.get(i)-expected)<1e-5, names[i]+' failed to reach Live');
    }
    if(direct){
        // Live returns the written value through the control. The plug-in already holds it.
        sent.length=0;
        ctx.control(1,live.get(1));
        assert.deepEqual(sent,[],'Live echoed an editor edit back to the plug-in');
        // The plug-in reports each value the wrapper sends. That report is not an editor edit.
        const writesBefore=writes.length;
        ctx.control(0,6);
        ctx.edited(0,pluginValues.get(0));
        assert.equal(writes.length,writesBefore,'a plug-in echo was written to Live');
        // During a drag Live returns both writes after the plug-in reported its second value.
        sent.length=0;
        ctx.edited(1,.7);ctx.edited(1,.3);
        ctx.control(1,70);ctx.control(1,30);
        assert.deepEqual(sent,[],'a delayed Live return moved the plug-in back during a drag');
        assert.ok(Math.abs(live.get(1)-30)<1e-9);
        // A later automation or Undo value still reaches the plug-in.
        ctx.control(1,70);
        assert.deepEqual(sent,[1]);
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
    if(!direct){
        vm.runInContext('editorWindow(0)',ctx);
        assert.equal(snapshots.length,2,'closing the editor saves the bank');
        actives.length=0;
        vm.runInContext('editorWindow(1)',ctx);
        assert.ok(actives.some(([n,v])=>v===0&&!n.startsWith('match')),'controls deactivated while the editor is open');
    }
    assert.equal(writes.length,direct?edits.length-1+2:edits.length-2);
    const patch=JSON.parse(fs.readFileSync(path.join(dir,'device.maxpat'))).patcher;
    for(const [id,target] of [['hostTurn','maxHostControl'],['bankTurn','ox-ctrl']]){
        assert.ok(patch.boxes.some(b=>b.box.id===id&&b.box.text==='deferlow'));
        assert.ok(patch.lines.some(l=>l.patchline.source[0]===id&&l.patchline.destination[0]===target));
    }
    assert.equal(JSON.parse(fs.readFileSync(path.join(dir,'device.json'))).product.uiQueueStartup,true);
    console.log(device+' editor changes reach Live and the saved bank with the audio clock stopped.');
}
