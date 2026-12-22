const assert = require('node:assert/strict');
const vm = require('node:vm');
const parameters = require('../devices/decapitator/parameters.json');
const frozen = require('./frozen.cjs')('decapitator');
const source = frozen.boxes.ctrl.code;
const close = (a,b) => Math.abs(a-b) < 1e-6;

function instance(trimSource, auto, drive, trim, audioRunning=true, trimAutomation=0) {
    const values = {trimOrigin:trimSource,trimAutomation};
    parameters.forEach((p,i) => { values['param'+i] = p.initial; });
    Object.assign(values,{param1:drive,param7:auto,param10:trim});
    const emitted=[],messages=[],scheduled=new Map(),hidden={},writes=[];
    const plugin=new Map();
    class LiveAPI {
        constructor(_,p){this.id=p==='this_device'?1:Number(p.split(' ')[1]);}
        get(k){
            if(k==='parameters')return parameters.flatMap((_,i)=>['id',i+100]);
            const i=this.id-100;
            if(k==='name')return parameters[i].name;
            if(k==='value')return values['param'+i];
            if(k==='is_enabled')return values.macro===i?0:1;
            if(k==='automation_state')return i===10 ? values.trimAutomation : 0;
        }
        set(k,v){assert.equal(k,'value');values['param'+(this.id-100)]=v;writes.push(this.id-100);}
    }
    const ctx=vm.createContext({
        parameters,LiveAPI,Task:class {
            constructor(callback){this.callback=callback;}
            cancel(){scheduled.delete(this);}
            schedule(ms){scheduled.set(this,ms);}
            repeat(){}
        },
        outlet:(...args)=>{
            emitted.push(args);
            if(args[0]===0&&args[1]==='param')plugin.set(args[2],args[3]);
        },
        patcher:{
            bringtofront(){},
            getattr(name){return values[name];},
            setattr(name,value){values[name]=value;messages.push([name,'setattr',value]);},
            getnamed(name){return {
                set hidden(value){hidden[name]=value;},
                get hidden(){return hidden[name];},
                setboxattr(){},
                getvalueof:()=>values[name],
                message(op,...args){
                    messages.push([name,op,...args]);
                    if (op==='float'||op==='set'||op==='int')values[name]=args[0];
                }
            };}
        }
    });
    vm.runInContext(source,ctx);
    if(audioRunning)ctx.audioStarted();
    ctx.ready();
    const sent=()=>emitted.filter(e=>e[0]===0&&e[1]==='param').map(e=>[e[2],e[3]]);
    // Scheduler Tasks advance with Live's audio clock.
    const audio=()=>{for(const [task] of Array.from(scheduled)){scheduled.delete(task);task.callback();}};
    return {ctx,values,emitted,messages,scheduled,hidden,writes,plugin,sent,audio};
}
const banks = ({emitted,messages}) => emitted.filter(e=>e[1]==='snapshot').length +
    messages.filter(m=>m[0]==='bankTurn'&&m[1]!=='liveTurnEnded').length;

{
    const {ctx,values,emitted,hidden,plugin}=instance(0,1,2.3,-5);
    for (const compact of [false,true,false]) {
        ctx.applyView(compact);
        for (const index of [0,2,7,8,9]) {
            assert.equal(hidden['param'+index],compact);
            for (let v=0; v<=parameters[index].high; v++) {
                ctx.control(index,v);
                assert.equal(plugin.get(index),v/parameters[index].high);
            }
        }
        assert.equal(hidden.deltaListen,compact);
    }
    values.deltaListen=1;
    ctx.audition(1);
    ctx.load();
    assert.equal(values.deltaListen,1);
    ctx.ready();
    assert.deepEqual(emitted.filter(e=>e[1]==='audition').map(e=>e[2]),[1,0,1]);
    ctx.action();
    assert.deepEqual(emitted.at(-1),[0,'openPlugin']);
}

// Live's parameters and trimOrigin restore the plug-in from its defaults. A new
// instance saves no bank, so inserting it is one Undo step.
for(const origin of [0,-1,1.81,3.81]){
    const automatic=instance(origin,1,8.8,-10.5);
    const on=automatic.sent();
    assert.deepEqual(on[0],[7,1]);
    assert.ok(on.some(([i,v])=>i===1&&close(v,.88)));
    // With AutoGain on Soundtoys derives the trim, unless a manual trim followed.
    assert.equal(on.filter(([i])=>i===10).length,origin<0?1:0);
    if(origin<0)assert.deepEqual(on.at(-1),[10,(24-10.5)/24]);
    assert.equal(banks(automatic),0);
    const manual=instance(origin,0,3.6,-7);
    const wet=()=>manual.emitted.filter(e=>e[1]==='holdWet').map(e=>e[2]);
    if(origin>=1){
        // The automatic trim from before AutoGain was turned off is recreated first. Soundtoys
        // applies it only after processing audio, so the rest waits for the audio clock, dry.
        const first=manual.sent();
        assert.deepEqual(first.map(([i])=>i),[7,1,2]);
        assert.ok(close(first[1][1],.81));
        assert.equal(first[2][1],origin>=3?1:0);
        assert.deepEqual(wet(),[1]);
        assert.deepEqual([...manual.scheduled.values()],[100]);
        // A Live change meanwhile waits too, so AutoGain cannot apply it to the trim.
        manual.values.param4=3;manual.ctx.control(4,3);
        assert.equal(manual.sent().length,3);
        // AutoGain goes off in its own audio block, so the new Drive cannot move the trim.
        manual.audio();
        assert.deepEqual(manual.sent().slice(3),[[7,0]]);
        assert.deepEqual(wet(),[1]);
        assert.deepEqual([...manual.scheduled.values()],[100]);
        manual.audio();
        assert.deepEqual(wet(),[1,0]);
        assert.ok(manual.sent().slice(4).every(([i])=>i!==7));
        assert.ok(manual.sent().some(([i,v])=>i===1&&close(v,.36)));
        assert.ok(manual.sent().some(([i,v])=>i===4&&close(v,.625)));
    } else {
        assert.deepEqual(manual.sent()[0],[7,0]);
        assert.deepEqual(wet(),[]);
    }
    const off=manual.sent();
    assert.equal(off.filter(([i])=>i===10).length,origin<0?1:0);
    if(origin<0)assert.equal(off.at(-1)[0],10);
    assert.equal(banks(manual),0);
}

// While a Set opens, the recreated trim waits for this device's audio to start.
{
    const opening=instance(1.81,0,3.6,-7,false);
    assert.deepEqual(opening.sent().map(([i])=>i),[7,1,2]);
    assert.equal(opening.scheduled.size,0);
    opening.ctx.audioStarted();
    assert.deepEqual([...opening.scheduled.values()],[100]);
    opening.audio();
    assert.deepEqual(opening.sent().slice(3),[[7,0]]);
    opening.audio();
    assert.ok(opening.sent().some(([i,v])=>i===1&&close(v,.36)));
    assert.deepEqual(opening.emitted.filter(e=>e[1]==='holdWet').map(e=>e[2]),[1,0]);
}

// A Drive drag in the Soundtoys window with AutoGain on reports the new trim first.
// Both reach Live as ordinary parameter writes, and Live's returns stay out of the plug-in.
{
    const {ctx,values,writes,plugin,sent}=instance(1.23,1,2.3,-3.7);
    const before=sent().length;
    ctx.edited(10,.6875);ctx.edited(1,.47);
    assert.deepEqual(writes,[10,1]);
    assert.ok(close(values.param10,-7.5) && close(values.param1,4.7));
    assert.ok(close(values.trimOrigin,1.47));
    ctx.control(10,-7.5);ctx.control(1,4.7);
    assert.equal(sent().length,before,'Live returned an editor edit to the plug-in');
    // An echo of a value the wrapper sent is not an edit.
    ctx.control(4,6);
    ctx.edited(4,plugin.get(4));
    assert.deepEqual(writes,[10,1]);
    // A trim report on its own is a manual trim in the window.
    ctx.edited(10,.5);
    assert.deepEqual(writes,[10,1,10]);
    assert.equal(values.trimOrigin,-1);
}

// As with a directly hosted VST3, a window drag on a Drive that a Rack Macro controls stays
// in the plug-in. Live keeps the Macro value, and the trim Soundtoys reports reaches Live.
// A later Macro change reaches the plug-in.
{
    const {ctx,values,writes,plugin,sent}=instance(1.31,1,3.1,-6);
    values.macro=1;
    ctx.edited(10,.5);ctx.edited(1,.7);
    assert.deepEqual(writes,[10]);
    assert.ok(close(values.param1,3.1));
    const before=sent().length;
    ctx.control(10,-12);
    assert.equal(sent().length,before,'Live returned the reported trim to the plug-in');
    values.param1=4;ctx.control(1,4);
    assert.ok(close(plugin.get(1),.4));
}

// A panel drag reaches the plug-in at once and Live through one write per value.
// Live returns the earlier values late. They reach neither the plug-in nor the panel.
{
    const {ctx,values,messages,writes,plugin,sent,scheduled}=instance(0,0,0,0);
    const faces=()=>messages.filter(m=>m[0]==='face'&&m[1]==='values').length;
    const before=sent().length;
    ctx.param(1,.25);ctx.param(1,.5);
    assert.deepEqual(sent().slice(before),[[1,.25],[1,.5]]);
    assert.deepEqual(writes,[1,1]);
    const shown=faces();
    ctx.control(1,2.5);ctx.control(1,5);
    assert.equal(sent().length,before+2,'a delayed Live return reached the plug-in during a panel drag');
    assert.equal(faces(),shown,'a delayed Live return moved the panel during a drag');
    assert.ok(close(values.param1,5));
    // A choice from the panel snaps to Live's step before it reaches the plug-in.
    ctx.param(0,.3);
    assert.equal(plugin.get(0),.25);
    assert.equal(values.param0,1);
    // Undo returns the start value, which reaches the plug-in.
    ctx.control(1,0);
    assert.equal(plugin.get(1),0);
    assert.equal(scheduled.size,0,'a panel edit used the audio clock');
}

// A and the dash protect both the native slider and the painted panel. The
// underlying Live parameter must still accept a deliberate external change.
assert.match(frozen.boxes.param10.annotation,/read-only/);
for(const mode of [1,2]) {
    const {ctx,values,messages,writes,sent,hidden}=instance(-1,mode===1?1:0,5,-8);
    ctx.autoTrim(mode);
    assert.deepEqual(messages.at(-1),['face','autoTrim',mode]);
    ctx.applyView(true);ctx.applyView(false);
    assert.equal(hidden.param10,true);
    assert.equal(hidden.param7,false);
    const before=sent().length;
    ctx.param(10,16/24);ctx.param(10,0.5);ctx.param(10,1);
    assert.equal(sent().length,before);
    assert.deepEqual(writes,[]);
    assert.equal(values.param10,-8);
    // Live may retain a reference to the former slider until a track change.
    // Its accessibility step and Undo must not change the audio or trim source.
    values.trimOrigin=1.5;
    for (const db of [-9,-8]) {
        values.param10=db;
        ctx.control(10,db);ctx.liveTurnEnded();
    }
    assert.equal(values.trimOrigin,1.5);
    assert.equal(sent().length,before);
    assert.deepEqual(writes,[]);
    // AutoGain may have changed the effective trim even if Live repeats -8 dB.
    values.macro=10;
    ctx.control(10,-8);ctx.liveTurnEnded();
    assert.deepEqual(sent().slice(before),[[10,16/24]]);
    assert.deepEqual(writes,[]);
    delete values.macro;
    ctx.applyView(true);
    ctx.autoTrim(0);ctx.edited(10,0.5);
    assert.equal(hidden.param10,true);
    ctx.applyView(false);
    assert.equal(hidden.param10,false);
    assert.equal(values.param10,-12);
    ctx.param(10,0.75);
    assert.deepEqual(sent().at(-1),[10,0.75]);
    assert.equal(values.param10,-6);
}
{
    const {ctx,values,writes}=instance(1.88,1,8.8,-10.5);
    ctx.autoTrim(1);ctx.autoTrim(0);ctx.edited(10,0.5625);
    assert.equal(values.trimOrigin,-1,'an editor edit matching the old Live value is still manual');
    assert.deepEqual(writes,[]);
}
for(const auto of [0,1]){
    for(const source of ['macro','curve','overridden']){
        const {ctx,values,sent,writes}=instance(-1,auto,5,-8);
        const before=sent().length;
        ctx.autoTrim(auto?1:2);
        if(source==='macro')values.macro=10;
        else values.trimAutomation=source==='curve'?1:2;
        ctx.control(1,8);ctx.control(10,-6);ctx.liveTurnEnded();
        const expected=source==='overridden'?[[1,.8]]:[[1,.8],[10,.75]];
        assert.deepEqual(sent().slice(before),expected);
        assert.deepEqual(writes,[]);
    }
}
console.log('Decapitator trim locks, stale accessibility steps, editor confirmation and external control passed.');

// Live changed Drive with AutoGain on, so Live's OutputTrim of 0 dB is older than the trim
// Soundtoys applies. Undo and Redo of a later window drag restore trim and Drive in one
// turn. AutoGain then derives the trim, as it did before the drag.
{
    const {ctx,values,messages,plugin,sent}=instance(1.78,1,7.8,0);
    ctx.edited(10,(24-4.8)/24);ctx.edited(1,.3);
    assert.ok(close(values.trimOrigin,1.3));
    ctx.control(10,-4.8);ctx.control(1,3);
    for (const [trim,drive] of [[0,7.8],[-4.8,3]]) {
        const before=sent().length;
        values.param10=trim;values.param1=drive;
        ctx.control(10,trim);ctx.control(1,drive);
        assert.ok(messages.some(m=>m[0]==='bankTurn'&&m[1]==='liveTurnEnded'));
        ctx.liveTurnEnded();
        assert.deepEqual(sent().slice(before).map(([i])=>i),[1],'Live sent its trim with Drive');
        assert.ok(close(plugin.get(1),drive/10));
        assert.ok(close(values.trimOrigin,1+drive/10));
    }
    // A trim from Live on its own is a manual trim.
    values.param10=-2;
    ctx.control(10,-2);
    ctx.liveTurnEnded();
    assert.ok(close(plugin.get(10),22/24));
    assert.equal(values.trimOrigin,-1);
}

// A playing OutputTrim envelope wins over AutoGain on recall and during a
// simultaneous Drive or Punish gesture. Overridden automation must not bypass Undo protection.
for (const state of [0,1,2]) {
    const {ctx,values,sent,writes}=instance(1.2,1,2,-3,true,state);
    assert.equal(sent().some(([i])=>i===10),state===1);
    for (const [i,v,db] of [[1,8,-9],[2,1,-7]]) {
        const before=sent().length;
        if(i===1)ctx.control(10,db);
        ctx.control(i,v);
        if(i===2)ctx.control(10,db);
        ctx.liveTurnEnded();
        const events=sent().slice(before);
        assert.deepEqual(events.map(([slot])=>slot),state===1?[i,10]:[i]);
        if(state===1)assert.ok(close(events.at(-1)[1],1+db/24));
    }
    assert.deepEqual(writes,[]);
    values.trimAutomation=0;
    const before=sent().length;
    ctx.control(1,5);
    ctx.control(10,0);
    ctx.liveTurnEnded();
    assert.deepEqual(sent().slice(before).map(([i])=>i),[1]);
}
{
    const {sent,emitted}=instance(1.88,0,4,-9,true,1);
    assert.deepEqual(sent().at(-1),[10,0.625]);
    assert.ok(!emitted.some(e=>e[1]==='holdWet'));
}

// A Macro or MIDI controller moves Drive in many steps. Any other parameter write between
// them makes Live record each step in Undo, so trimOrigin follows once Drive has settled.
{
    const {ctx,values,messages,scheduled}=instance(1.23,1,2.3,-6);
    vm.runInContext('lastClockTick=Date.now()',ctx);
    const before=messages.filter(m=>m[0]==='trimOrigin').length;
    for (let drive=2.4; drive<=6; drive+=.1) { values.param1=drive; ctx.control(1,drive); }
    assert.equal(messages.filter(m=>m[0]==='trimOrigin').length,before);
    assert.deepEqual([...scheduled.values()],[500]);
    for (const [task] of scheduled) task.callback();
    assert.equal(messages.filter(m=>m[0]==='trimOrigin').length,before+1);
    assert.ok(close(values.trimOrigin,1+values.param1/10));
}

const {ctx,values,messages}=instance(0,1,2.3,-5);
ctx.latency(62); ctx.latency(110); ctx.latency(110); ctx.latency(62);
for (const invalid of [NaN, Infinity, -1, 62.5]) ctx.latency(invalid);
assert.deepEqual(messages.filter(m=>m[0]==='latency').map(m=>m[2]),[62,110,62]);
ctx.edited(7,1);ctx.edited(1,.23);
ctx.control(1,8.1);ctx.liveTurnEnded();
assert.ok(Math.abs(values.trimOrigin-1.81)<1e-6);
ctx.control(10,-4);ctx.liveTurnEnded();assert.equal(values.trimOrigin,-1);
ctx.control(1,8.1);assert.equal(values.trimOrigin,-1);
ctx.control(2,1);assert.ok(Math.abs(values.trimOrigin-3.81)<1e-6);
ctx.control(7,0);ctx.control(1,2);
assert.ok(Math.abs(values.trimOrigin-3.81)<1e-6);
assert.ok(messages.filter(m=>m[0]==='trimOrigin').every(m=>m[1]==='float'));
console.log('Decapitator restore ordering, direct editor and panel paths, manual trim and automatic compensation provenance passed.');

// The v8ui can receive gestures around the live.slider, including a double
// click. A drag interrupted by AutoGain must not resume after it unlocks.
{
    const events=[],labels=[];
    const graphics=new Proxy({size:[506,169],text_measure:s=>[s.length*5],show_text:s=>labels.push(s)}, {
        get:(o,k)=>k in o?o[k]:(()=>{})
    });
    const panel=vm.createContext({mgraphics:graphics,outlet:(...args)=>events.push(args)});
    vm.runInContext(frozen.entries.get(frozen.boxes.face.filename).toString(),panel);
    panel.status('ready');
    panel.values(0,.88,0,0,.5,1,1,1,0,0,.5625);
    for (const mode of [1,2]) {
        panel.onclick(393,48,1);
        panel.autoTrim(mode);
        panel.paint();
        assert.ok(labels.includes(mode===1?'Auto':'—'));
        assert.ok(!labels.includes('-10.5 dB'));
        panel.autoTrim(0);panel.ondrag(393,60,1);
        panel.autoTrim(mode);
        panel.onclick(393,48,1);panel.ondrag(393,72,1);
        panel.autoTrim(0);panel.ondrag(393,60,1);
        panel.autoTrim(mode);panel.ondblclick(393,48);
        assert.deepEqual(events,[]);
        panel.onclick(433,50,1);
        assert.equal(events.pop()[2],7);
        panel.autoTrim(0);
        labels.length=0;
    }
    panel.paint();
    assert.ok(labels.includes('-10.5 dB'));
    panel.onclick(393,48,1);panel.ondrag(393,61,1);panel.ondblclick(393,48);
    assert.deepEqual(events,[[0,'param',10,.4625],[0,'param',10,1]]);
}

// A compact face is a read-only overview, including drag and reset gestures.
{
    const events=[],labels=[];
    const graphics=new Proxy({size:[224,169],text_measure:s=>[s.length*5],show_text:s=>labels.push(s)}, {
        get:(o,k)=>k in o?o[k]:(()=>{})
    });
    const panel=vm.createContext({mgraphics:graphics,outlet:(...args)=>events.push(args)});
    vm.runInContext(frozen.entries.get(frozen.boxes.face.filename).toString(),panel);
    panel.status('ready');panel.layoutmode(1);panel.pretrim(2);panel.posttrim(-1);
    panel.paint();
    for(const s of ['Expand','Pre Gain +2.0 dB   Post Gain ','-1.0 dB','MIX','LOW CUT','TONE','HIGH CUT']) assert.ok(labels.includes(s),s);
    panel.onclick(112,12,1);panel.onclick(37,54,1);panel.ondrag(37,61,1);panel.ondblclick(37,54);
    panel.onclick(12,154,1);panel.onclick(150,154,1);
    assert.deepEqual(events,[[0,'action'],[0,'wrapperLayout',0],[0,'wrapperLayout',0]]);
    console.log('Compact Decapitator readouts, editor, Expand and read-only gestures passed.');
}
