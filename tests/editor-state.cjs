const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');

function definitions(dir) {
    const file=path.join(dir,'parameters.json');
    if(fs.existsSync(file))return JSON.parse(fs.readFileSync(file));
    const inline=fs.readFileSync(path.join(dir,'controller.js'),'utf8').match(/^const parameters = (\[.*\]);$/m);
    return inline?JSON.parse(inline[1]):null;
}

for (const [device, edits] of [
    ['oxford-inflator', [[0,.5,3],[1,.65,65],[2,.25,-25],[3,.25,-9],[4,0,0],[5,1,1],[6,0,0]]],
    ['spectre', [[0,.5,Math.sqrt(20*20000)],[1,.65,7.8],[2,.25,2.575],[3,0,0],[7,.5,6],[32,.3,30],[33,1,1]]],
    ['decapitator', [[0,.25,1],[1,.34,3.4],[2,1,1],[3,.5,Math.sqrt(20*1000)],[4,.75,6],[10,.75,-6]]],
]) {
    const dir=path.join(root,'devices',device);
    const parameters=definitions(dir);
    const names=parameters?parameters.map(p=>p.name):['Input','Effect','Curve','Output','Effect In','Band Split','Clip 0 dB'];
    const dials=new Map(), live=new Map(), turns=[], writes=[], snapshots=[], pluginValues=new Map(), actives=[], sent=[], face=[];
    (parameters||[]).forEach((p,i)=>{dials.set("param"+i,p.initial);live.set(i,p.initial);});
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
    const globals={LiveAPI,
        Task:class{schedule(){throw Error('audio clock used by an editor change');}cancel(){}repeat(){}},
        patcher:{getnamed(n){return {getvalueof:()=>dials.get(n)??-1,message:(m,...a)=>{
            if(n==='bankTurn')turns.push(m);
            if(n==='face')face.push([m,...a]);
            if(m==='active')actives.push([n,a[0]]);
            if(m==='set'||m==='float'||m==='int')dials.set(n,a[0]);
        }}},bringtofront(){}},
        outlet:(port,cmd,i,v)=>{
            if(port===0&&cmd==='snapshot')snapshots.push(cmd);
            if(port===0&&cmd==='param'){pluginValues.set(i,v);sent.push(i);}
        }
    };
    // The build prepends parameters.json to the controller.
    if(fs.existsSync(path.join(dir,'parameters.json')))globals.parameters=parameters;
    const ctx=vm.createContext(globals);
    vm.runInContext([path.join(dir,'controller.js'),...['editor-state','missing-plugin','meter-controls'].map(f=>path.join(root,'shared',f+'.js'))].map(f=>fs.readFileSync(f,'utf8')).join('\n'),ctx);
    vm.runInContext('phase="ready"',ctx);
    for(const [i,v] of edits)ctx.edited(i,v);
    // A vendor edit is written to Live at once, with no work left for a later UI turn.
    assert.deepEqual(turns,[]);
    for(const [i,,expected] of edits){
        // Like a direct VST3, an editor edit takes over automation, and an edit to a
        // Macro-controlled parameter stays in the plug-in while Live keeps the Macro value.
        if(i===3)assert.ok(!writes.includes(i)&&!sent.includes(i), names[i]+' must stay with its macro');
        else assert.ok(Math.abs(live.get(i)-expected)<1e-5, names[i]+' failed to reach Live');
    }
    const fromLive=(i,v)=>{live.set(i,v);dials.set(ctx.controlName(i),v);ctx.control(i,v);};
    const endTurns=()=>{while(turns.length)ctx[turns.shift()]();};
    {
        const toLive=(i,v)=>ctx.toLive(i,v);
        // Live returns the written value through the control. The plug-in already holds it.
        sent.length=0;
        ctx.control(1,live.get(1));
        assert.deepEqual(sent,[],'Live echoed an editor edit back to the plug-in');
        // The plug-in reports each value the wrapper sends. That report is not an editor edit.
        const writesBefore=writes.length;
        fromLive(0,toLive(0,.6));
        ctx.edited(0,pluginValues.get(0));
        assert.equal(writes.length,writesBefore,'a plug-in echo was written to Live');
        // During a drag Live returns both writes after the plug-in reported its second value.
        sent.length=0;
        ctx.edited(1,.7);ctx.edited(1,.3);
        ctx.control(1,toLive(1,.7));ctx.control(1,toLive(1,.3));
        assert.deepEqual(sent,[],'a delayed Live return moved the plug-in back during a drag');
        assert.ok(Math.abs(live.get(1)-toLive(1,.3))<1e-9);
        // A later automation or Undo value still reaches the plug-in.
        fromLive(1,toLive(1,.7));
        assert.deepEqual(sent,[1]);
    }
    // Live's parameters carry the whole state of the device. A bank write would add an Undo step.
    // A value that came from Live is not written back to it.
    endTurns();
    assert.equal(snapshots.length,0);
    assert.equal(writes.length,edits.length-1+2);
    if(device==='spectre'){
        // A panel drag reaches the plug-in at once and Live through one write per value.
        // Live returns the earlier values late. They reach neither the plug-in nor the panel,
        // because the panel drags relative to the value it shows.
        const writesBefore=writes.length;
        sent.length=0;face.length=0;
        ctx.param(13,.25);ctx.param(13,.5);
        assert.deepEqual(sent,[13,13]);
        assert.equal(writes.length,writesBefore+2);
        ctx.control(13,ctx.toLive(13,.25));ctx.control(13,ctx.toLive(13,.5));
        assert.deepEqual(sent,[13,13],'a delayed Live return reached the plug-in during a panel drag');
        assert.deepEqual(face,[],'a delayed Live return moved the panel during a drag');
        assert.ok(Math.abs(live.get(13)-6)<1e-9);
        // A choice from the panel snaps to Live's step before it reaches the plug-in.
        ctx.param(4,.32);
        assert.equal(pluginValues.get(4),.3);
        assert.equal(live.get(4),3);
        // Undo returns the start value, which reaches both.
        const undoWrites=writes.length;
        fromLive(13,0);
        assert.equal(pluginValues.get(13),0);
        assert.deepEqual(face.at(-1),['param',13,0]);
        endTurns();
        assert.equal(writes.length,undoWrites,'an Undo value was written back to Live');
        assert.equal(snapshots.length,0,'a panel edit saved the bank');
    }
    {
        // With the audio engine off, Live does not take a value from its live.* control. The
        // wrapper writes it at the end of the UI turn, except where a Macro holds the parameter.
        const [a,b]=[0,1].map(i=>ctx.toLive(i,.15));
        const macro=ctx.toLive(3,.9), heldByMacro=live.get(3);
        sent.length=0;
        for(const [i,v] of [[0,a],[1,b],[3,macro]]){dials.set(ctx.controlName(i),v);ctx.control(i,v);}
        assert.deepEqual(sent,[0,1,3],'a control change must still reach the plug-in');
        assert.equal(turns.filter(t=>t==='controlsChanged').length,1);
        const before=writes.length;
        endTurns();
        assert.deepEqual(writes.slice(before),[0,1]);
        assert.ok(Math.abs(live.get(0)-a)<1e-9&&Math.abs(live.get(1)-b)<1e-9);
        assert.equal(live.get(3),heldByMacro);
        // Live returns the written values through the controls. That return is no new change.
        ctx.control(0,a);ctx.control(1,b);
        assert.deepEqual(turns,[]);
        // While the scheduler runs, so does the engine, and Live takes the value itself.
        vm.runInContext('lastClockTick=Date.now()',ctx);
        dials.set(ctx.controlName(0),ctx.toLive(0,.85));ctx.control(0,ctx.toLive(0,.85));
        assert.deepEqual(turns,[]);
    }
    const patch=JSON.parse(fs.readFileSync(path.join(dir,'device.maxpat'))).patcher;
    for(const [id,target] of [['hostTurn','maxHostControl'],['bankTurn','ox-ctrl']]){
        assert.ok(patch.boxes.some(b=>b.box.id===id&&b.box.text==='deferlow'));
        assert.ok(patch.lines.some(l=>l.patchline.source[0]===id&&l.patchline.destination[0]===target));
    }
    assert.equal(JSON.parse(fs.readFileSync(path.join(dir,'device.json'))).product.uiQueueStartup,true);
    console.log(device+' editor changes reach Live without a bank, with the audio clock stopped.');
}
